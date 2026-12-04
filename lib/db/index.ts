import "server-only";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { runMigrations } from "./migrate.mjs";

let client: NeonQueryFunction<false, false> | null = null;
let ready: Promise<unknown> | null = null;

function getClient() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("Database is not configured");
    client = neon(url);
  }
  return client;
}

/** Returns a SQL client after ensuring app-owned migrations are applied. */
export async function db() {
  const sql = getClient();
  if (!ready) {
    ready = runMigrations(sql).catch((err) => {
      ready = null;
      throw err;
    });
  }
  await ready;
  return sql;
}
