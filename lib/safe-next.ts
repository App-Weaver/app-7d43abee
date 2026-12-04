/** Only allow same-origin relative paths for post-auth redirects. */
export function safeNext(value: string | null | undefined, fallback = "/lists"): string {
  if (!value || typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.startsWith("/auth") || value.startsWith("/api")) return fallback;
  return value;
}
