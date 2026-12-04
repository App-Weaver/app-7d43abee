"use client";

import { useState } from "react";

export type AiState = "idle" | "loading" | "disabled" | "quota" | "busy" | "unavailable" | "error";

const MESSAGES: Record<string, { state: AiState; message: string }> = {
  ai_disabled: { state: "disabled", message: "AI features are disabled for this app." },
  quota_exceeded: { state: "quota", message: "You've reached your AI usage quota. Try again later." },
  platform_quota_exceeded: { state: "quota", message: "The AI quota for this app has been reached. Try again later." },
  rate_limited: { state: "busy", message: "Too many AI requests right now. Please wait a moment and retry." },
  concurrency_limited: { state: "busy", message: "Another AI request is still running. Please wait and retry." },
  unavailable: { state: "unavailable", message: "AI is temporarily unavailable. Please try again later." },
  unauthorized: { state: "error", message: "Your session expired. Please sign in again." },
  no_data: { state: "error", message: "Add some items to your lists first." },
  too_long: { state: "error", message: "That text is too long (8,000 characters max)." },
};

/** States that should keep the AI button disabled until the page is reloaded. */
export const BLOCKING_STATES: AiState[] = ["disabled", "quota"];

export function useAi<T>() {
  const [state, setState] = useState<AiState>("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function run(payload: Record<string, unknown>): Promise<T | null> {
    setState("loading");
    setMessage(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const m = MESSAGES[data?.error as string] ?? { state: "error" as AiState, message: "Something went wrong with the AI request." };
        setState(m.state);
        setMessage(m.message);
        return null;
      }
      setState("idle");
      return data as T;
    } catch {
      setState("unavailable");
      setMessage(MESSAGES.unavailable.message);
      return null;
    }
  }

  return { state, message, run, blocked: BLOCKING_STATES.includes(state), loading: state === "loading" };
}
