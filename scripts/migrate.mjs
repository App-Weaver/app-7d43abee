import { neon } from "@neondatabase/serverless";
import { runMigrations } from "../lib/db/migrate.mjs";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] DATABASE_URL not set; skipping migrations (they also run lazily at runtime).");
  process.exit(0);
}

try {
  const ran = await runMigrations(neon(url));
  console.log(ran.length ? `[migrate] applied: ${ran.join(", ")}` : "[migrate] schema up to date");
} catch (err) {
  console.error("[migrate] failed:", err instanceof Error ? err.message : "unknown error");
  // Non-fatal at build time; migrations are retried lazily at runtime.
  process.exit(0);
}
