"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireActionUser } from "@/lib/session";
import { isUuid } from "@/lib/lists";
import { formatListDate, isValidIsoDate } from "@/lib/dates";
import { normalizeItem } from "@/lib/categories";
import type { ListItem } from "@/lib/types";

const MAX_ITEM_LEN = 200;
const MAX_TITLE_LEN = 120;
const MAX_ITEMS_PER_LIST = 500;

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

async function assertOwnsList(userId: string, listId: string) {
  if (!isUuid(listId)) throw new Error("List not found");
  const sql = await db();
  const rows = await sql`SELECT 1 FROM shopping_lists WHERE id = ${listId} AND user_id = ${userId}`;
  if (!rows[0]) throw new Error("List not found");
  return sql;
}

export async function createList(input: { title?: string; date: string }): Promise<{ id: string }> {
  const user = await requireActionUser();
  const date = isValidIsoDate(input?.date) ? input.date : new Date().toISOString().slice(0, 10);
  const title = cleanText(input?.title, MAX_TITLE_LEN) || formatListDate(date);
  const sql = await db();
  const rows = await sql`
    INSERT INTO shopping_lists (user_id, title, list_date)
    VALUES (${user.id}, ${title}, ${date})
    RETURNING id`;
  revalidatePath("/lists");
  return { id: String(rows[0].id) };
}

export async function renameList(listId: string, title: string) {
  const user = await requireActionUser();
  const clean = cleanText(title, MAX_TITLE_LEN);
  if (!clean) throw new Error("Title is required");
  const sql = await assertOwnsList(user.id, listId);
  await sql`UPDATE shopping_lists SET title = ${clean}, updated_at = now() WHERE id = ${listId} AND user_id = ${user.id}`;
  revalidatePath("/lists");
}

export async function setListDone(listId: string, done: boolean) {
  const user = await requireActionUser();
  const sql = await assertOwnsList(user.id, listId);
  await sql`
    UPDATE shopping_lists
    SET is_done = ${!!done}, done_at = ${done ? new Date().toISOString() : null}, updated_at = now()
    WHERE id = ${listId} AND user_id = ${user.id}`;
  revalidatePath("/lists");
  revalidatePath(`/lists/${listId}`);
}

export async function deleteList(listId: string) {
  const user = await requireActionUser();
  const sql = await assertOwnsList(user.id, listId);
  await sql`DELETE FROM shopping_lists WHERE id = ${listId} AND user_id = ${user.id}`;
  revalidatePath("/lists");
}

export async function addItems(listId: string, texts: string[]): Promise<ListItem[]> {
  const user = await requireActionUser();
  const clean = (Array.isArray(texts) ? texts : [])
    .slice(0, 100)
    .map((t) => cleanText(t, MAX_ITEM_LEN))
    .filter(Boolean);
  if (clean.length === 0) return [];
  const sql = await assertOwnsList(user.id, listId);
  const [{ count, max }] = await sql`
    SELECT COUNT(*)::int AS count, COALESCE(MAX(position), -1)::int AS max
    FROM list_items WHERE list_id = ${listId}`;
  if (Number(count) + clean.length > MAX_ITEMS_PER_LIST) throw new Error("This list is full");
  const start = Number(max) + 1;
  const rows = await sql`
    INSERT INTO list_items (list_id, user_id, text, normalized, position)
    SELECT ${listId}, ${user.id}, t.text, t.norm, ${start} + t.ord - 1
    FROM unnest(${clean}::text[], ${clean.map(normalizeItem)}::text[]) WITH ORDINALITY AS t(text, norm, ord)
    RETURNING id, text, checked, position`;
  await sql`UPDATE shopping_lists SET updated_at = now() WHERE id = ${listId}`;
  revalidatePath("/lists");
  return rows
    .map((r) => ({ id: String(r.id), text: String(r.text), checked: Boolean(r.checked), position: Number(r.position) }))
    .sort((a, b) => a.position - b.position);
}

export async function toggleItem(itemId: string, checked: boolean) {
  const user = await requireActionUser();
  if (!isUuid(itemId)) throw new Error("Item not found");
  const sql = await db();
  await sql`
    UPDATE list_items
    SET checked = ${!!checked}, checked_at = ${checked ? new Date().toISOString() : null}
    WHERE id = ${itemId} AND user_id = ${user.id}`;
  revalidatePath("/lists");
}

export async function updateItemText(itemId: string, text: string) {
  const user = await requireActionUser();
  if (!isUuid(itemId)) throw new Error("Item not found");
  const clean = cleanText(text, MAX_ITEM_LEN);
  if (!clean) throw new Error("Item text is required");
  const sql = await db();
  await sql`
    UPDATE list_items SET text = ${clean}, normalized = ${normalizeItem(clean)}
    WHERE id = ${itemId} AND user_id = ${user.id}`;
}

export async function deleteItem(itemId: string) {
  const user = await requireActionUser();
  if (!isUuid(itemId)) throw new Error("Item not found");
  const sql = await db();
  await sql`DELETE FROM list_items WHERE id = ${itemId} AND user_id = ${user.id}`;
  revalidatePath("/lists");
}

export async function reorderItems(listId: string, orderedIds: string[]) {
  const user = await requireActionUser();
  const ids = (Array.isArray(orderedIds) ? orderedIds : []).filter(isUuid).slice(0, MAX_ITEMS_PER_LIST);
  if (ids.length === 0) return;
  const sql = await assertOwnsList(user.id, listId);
  await sql`
    UPDATE list_items AS i
    SET position = t.ord - 1
    FROM unnest(${ids}::uuid[]) WITH ORDINALITY AS t(id, ord)
    WHERE i.id = t.id AND i.list_id = ${listId} AND i.user_id = ${user.id}`;
}
