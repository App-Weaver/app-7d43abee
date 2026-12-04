import "server-only";

export type AiOperation = "summarize" | "rewrite" | "classify" | "extract";

export type AiErrorCode =
  | "ai_disabled"
  | "quota_exceeded"
  | "rate_limited"
  | "concurrency_limited"
  | "platform_quota_exceeded"
  | "unavailable"
  | "bad_request";

export type AiResult = { ok: true; output: string } | { ok: false; status: number; code: AiErrorCode };

const KNOWN_429 = new Set(["quota_exceeded", "rate_limited", "concurrency_limited"]);

function readCode(body: unknown): string | undefined {
  if (!body || typeof body !== "object") return undefined;
  const b = body as Record<string, unknown>;
  if (typeof b.error === "string") return b.error;
  if (b.error && typeof b.error === "object" && typeof (b.error as Record<string, unknown>).code === "string") {
    return (b.error as Record<string, string>).code;
  }
  if (typeof b.code === "string") return b.code;
  return undefined;
}

/**
 * Calls the generator-controlled inference endpoint. Server-only: the URL and
 * token are never sent to the client, logged, or echoed in responses.
 */
export async function callAi(params: {
  operation: AiOperation;
  input: string;
  instructions?: string;
  maxOutputTokens?: number;
  idempotencyKey?: string;
}): Promise<AiResult> {
  const url = process.env.APP_GENERATOR_AI_URL;
  const token = process.env.APP_GENERATOR_AI_TOKEN;
  if (!url || !token) return { ok: false, status: 503, code: "unavailable" };

  const input = params.input.slice(0, 8000);
  if (!input.trim()) return { ok: false, status: 400, code: "bad_request" };

  const body: Record<string, unknown> = { operation: params.operation, input };
  if (params.instructions) body.instructions = params.instructions.slice(0, 400);
  if (params.maxOutputTokens) body.maxOutputTokens = Math.min(512, Math.max(16, Math.round(params.maxOutputTokens)));
  if (params.idempotencyKey && /^[A-Za-z0-9._:-]{1,256}$/.test(params.idempotencyKey)) {
    body.idempotencyKey = params.idempotencyKey;
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return { ok: false, status: 503, code: "unavailable" };
  }

  let json: unknown = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (res.ok) {
    const output = json && typeof (json as Record<string, unknown>).output === "string" ? (json as { output: string }).output : null;
    if (output === null) return { ok: false, status: 503, code: "unavailable" };
    return { ok: true, output };
  }

  const code = readCode(json);
  if (res.status === 403) return { ok: false, status: 403, code: "ai_disabled" };
  if (res.status === 429) {
    return { ok: false, status: 429, code: (code && KNOWN_429.has(code) ? code : "rate_limited") as AiErrorCode };
  }
  if (res.status === 503) {
    return { ok: false, status: 503, code: code === "platform_quota_exceeded" ? "platform_quota_exceeded" : "unavailable" };
  }
  if (res.status === 400 || res.status === 413 || res.status === 422) return { ok: false, status: 400, code: "bad_request" };
  return { ok: false, status: 503, code: "unavailable" };
}
