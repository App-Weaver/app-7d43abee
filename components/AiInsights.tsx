"use client";

import { useState } from "react";
import { useAi } from "./useAi";

export function AiInsights() {
  const ai = useAi<{ output: string }>();
  const [output, setOutput] = useState<string | null>(null);

  async function generate() {
    const data = await ai.run({ task: "insights" });
    if (data && typeof data.output === "string") setOutput(data.output);
  }

  return (
    <div className="card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">✨ AI habit summary</h2>
          <p className="text-sm text-stone-500">A short plain-language summary of your shopping patterns.</p>
        </div>
        <button onClick={generate} disabled={ai.blocked || ai.loading} className="btn-secondary">
          {ai.loading ? "Thinking…" : ai.blocked ? "AI unavailable" : output ? "Regenerate" : "Summarize my habits"}
        </button>
      </div>
      {ai.message && (
        <p
          role="status"
          className={`mt-3 rounded-lg px-3 py-2 text-sm ${ai.blocked ? "bg-amber-50 text-amber-800" : "bg-stone-100 text-stone-700"}`}
        >
          {ai.message}
        </p>
      )}
      {output && <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-700">{output}</p>}
    </div>
  );
}
