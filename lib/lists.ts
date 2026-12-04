import "server-only";
import { db } from "@/lib/db";
import type { ListDetail, ListItem, ListSummary } from "@/lib/types";

type Row = Record<string, unknown>;

function toSummary(r: Row): ListSummary {
  return {
    id: String(r.id),
    title: String(r.title),
    listDate: String(r.list_date),
    isDone: Boolean(r.is_done),
    doneAt: r.done_at ? new Date(r.done_at as string).toISOString() : null,
    createdAt: new Date(r.created_at as string).toISOString(),
    itemCount: Number(r.item_count ?? 0),
    checkedCount: Number(r.checked_count ?? 0),
  };
}

export async function getLists(userId: string): Promise<ListSummary[]> {
  const sql = await db();
  const rows = await sql`
    SELECT l.id, l.title, l.list_date::text AS list_date, l.is_done, l.done_at, l.created_at,
           COUNT(i.id)::int AS item_count,
           COUNT(i.id) FILTER (WHERE i.checked)::int AS checked_count
    FROM shopping_lists l
    LEFT JOIN list_items i ON i.list_id = l.id
    WHERE l.user_id = ${userId}
    GROUP BY l.id
    ORDER BY l.is_done ASC, l.list_date DESC, l.created_at DESC
    LIMIT 500`;
  return rows.map(toSummary);
}

export async function getList(userId: string, listId: string): Promise<ListDetail | null> {
  if (!isUuid(listId)) return null;
  const sql = await db();
  const [listRows, itemRows] = await Promise.all([
    sql`
      SELECT l.id, l.title, l.list_date::text AS list_date, l.is_done, l.done_at, l.created_at,
             (SELECT COUNT(*) FROM list_items i WHERE i.list_id = l.id)::int AS item_count,
             (SELECT COUNT(*) FROM list_items i WHERE i.list_id = l.id AND i.checked)::int AS checked_count
      FROM shopping_lists l
      WHERE l.id = ${listId} AND l.user_id = ${userId}`,
    sql`
      SELECT id, text, checked, position
      FROM list_items
      WHERE list_id = ${listId} AND user_id = ${userId}
      ORDER BY position ASC, created_at ASC`,
  ]);
  if (!listRows[0]) return null;
  const items: ListItem[] = itemRows.map((r) => ({
    id: String(r.id),
    text: String(r.text),
    checked: Boolean(r.checked),
    position: Number(r.position),
  }));
  return { ...toSummary(listRows[0]), items };
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
