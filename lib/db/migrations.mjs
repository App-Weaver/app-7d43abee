// App-owned schema migrations. Never touch the managed neon_auth schema.
// Each migration is a list of idempotent statements applied in order.
export const migrations = [
  {
    id: "0001_shopping_lists",
    statements: [
      `CREATE TABLE IF NOT EXISTS app_schema_migrations (
        id text PRIMARY KEY,
        applied_at timestamptz NOT NULL DEFAULT now()
      )`,
      `CREATE TABLE IF NOT EXISTS shopping_lists (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id text NOT NULL,
        title text NOT NULL,
        list_date date NOT NULL,
        is_done boolean NOT NULL DEFAULT false,
        done_at timestamptz,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT shopping_lists_title_len CHECK (char_length(title) BETWEEN 1 AND 120)
      )`,
      `CREATE INDEX IF NOT EXISTS shopping_lists_user_idx
        ON shopping_lists (user_id, is_done, list_date DESC, created_at DESC)`,
      `CREATE TABLE IF NOT EXISTS list_items (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        list_id uuid NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
        user_id text NOT NULL,
        text text NOT NULL,
        normalized text NOT NULL,
        checked boolean NOT NULL DEFAULT false,
        checked_at timestamptz,
        position integer NOT NULL DEFAULT 0,
        created_at timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT list_items_text_len CHECK (char_length(text) BETWEEN 1 AND 200)
      )`,
      `CREATE INDEX IF NOT EXISTS list_items_list_idx ON list_items (list_id, position)`,
      `CREATE INDEX IF NOT EXISTS list_items_user_norm_idx ON list_items (user_id, normalized)`,
    ],
  },
];
