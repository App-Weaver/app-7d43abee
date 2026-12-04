import type { NeonQueryFunction } from "@neondatabase/serverless";
export function runMigrations(sql: NeonQueryFunction<false, false>): Promise<string[]>;
