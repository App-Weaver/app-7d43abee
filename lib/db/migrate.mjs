import { migrations } from "./migrations.mjs";

/**
 * Applies pending migrations using a Neon serverless `sql` client.
 * @param {import("@neondatabase/serverless").NeonQueryFunction<false, false>} sql
 */
export async function runMigrations(sql) {
  await sql.query(`CREATE TABLE IF NOT EXISTS app_schema_migrations (
    id text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const rows = await sql.query(`SELECT id FROM app_schema_migrations`);
  const applied = new Set(rows.map((r) => r.id));
  const ran = [];
  for (const m of migrations) {
    if (applied.has(m.id)) continue;
    for (const statement of m.statements) {
      await sql.query(statement);
    }
    await sql.query(
      `INSERT INTO app_schema_migrations (id) VALUES ($1) ON CONFLICT (id) DO NOTHING`,
      [m.id],
    );
    ran.push(m.id);
  }
  return ran;
}
