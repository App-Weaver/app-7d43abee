import { NextResponse } from "next/server";
import { getUser } from "@/lib/session";
import { callAi } from "@/lib/ai";
import { getAnalytics } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const EXTRACT_INSTRUCTIONS =
  "Extract the grocery or shopping items someone would need to buy from this text. Return one item per line as short plain text (e.g. '2 lbs chicken thighs'). No numbering, bullets, headings, or commentary.";

const INSIGHTS_INSTRUCTIONS =
  "Summarize this person's shopping habits in 3-5 short plain-text sentences: what they buy most, patterns by day, and completion habits. Be friendly and practical. No markdown.";

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return json({ error: "unauthorized" }, 401);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }

  const task = body?.task;
  let result;
  if (task === "extract-items") {
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text) return json({ error: "bad_request" }, 400);
    if (text.length > 8000) return json({ error: "too_long" }, 400);
    result = await callAi({ operation: "extract", input: text, instructions: EXTRACT_INSTRUCTIONS, maxOutputTokens: 400 });
  } else if (task === "insights") {
    const a = await getAnalytics(user.id);
    if (a.totals.items === 0) return json({ error: "no_data" }, 400);
    const input = [
      `Lists: ${a.totals.lists} (${a.totals.doneLists} marked done).`,
      `Items added: ${a.totals.items}; checked off: ${a.totals.checkedItems}; unique items: ${a.totals.uniqueItems}.`,
      `Most frequent items: ${a.topItems.map((t) => `${t.name} x${t.count}`).join(", ")}.`,
      `Items by weekday: ${a.weekday.map((d) => `${d.day} ${d.items}`).join(", ")}.`,
      `Categories: ${a.categories.map((c) => `${c.name} ${c.value}`).join(", ")}.`,
    ].join("\n");
    result = await callAi({ operation: "summarize", input, instructions: INSIGHTS_INSTRUCTIONS, maxOutputTokens: 300 });
  } else {
    return json({ error: "bad_request" }, 400);
  }

  if (!result.ok) return json({ error: result.code }, result.status);
  const output = result.output.slice(0, 4000);
  if (task === "extract-items") {
    const items = output
      .split(/\r?\n/)
      .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").replace(/[\u0000-\u001f\u007f]/g, "").trim())
      .filter((l) => l.length > 0 && l.length <= 200)
      .slice(0, 50);
    return json({ items });
  }
  return json({ output });
}
