import "server-only";
import { db } from "@/lib/db";
import { categorize } from "@/lib/categories";

export type Analytics = {
  totals: { lists: number; doneLists: number; items: number; checkedItems: number; uniqueItems: number };
  daily: Array<{ date: string; items: number; checked: number }>;
  weekly: Array<{ week: string; lists: number; done: number }>;
  topItems: Array<{ name: string; count: number; lists: number; checkRate: number }>;
  weekday: Array<{ day: string; items: number }>;
  categories: Array<{ name: string; value: number }>;
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export async function getAnalytics(userId: string): Promise<Analytics> {
  const sql = await db();
  const [totalsRows, dailyRows, weeklyRows, topRows, weekdayRows, normRows] = await Promise.all([
    sql`
      SELECT
        (SELECT COUNT(*) FROM shopping_lists WHERE user_id = ${userId})::int AS lists,
        (SELECT COUNT(*) FROM shopping_lists WHERE user_id = ${userId} AND is_done)::int AS done_lists,
        (SELECT COUNT(*) FROM list_items WHERE user_id = ${userId})::int AS items,
        (SELECT COUNT(*) FROM list_items WHERE user_id = ${userId} AND checked)::int AS checked_items,
        (SELECT COUNT(DISTINCT normalized) FROM list_items WHERE user_id = ${userId})::int AS unique_items`,
    sql`
      SELECT l.list_date::text AS date, COUNT(i.id)::int AS items,
             COUNT(i.id) FILTER (WHERE i.checked)::int AS checked
      FROM shopping_lists l
      LEFT JOIN list_items i ON i.list_id = l.id
      WHERE l.user_id = ${userId} AND l.list_date >= (SELECT MAX(list_date) FROM shopping_lists WHERE user_id = ${userId}) - 59
      GROUP BY l.list_date
      ORDER BY l.list_date`,
    sql`
      SELECT date_trunc('week', list_date)::date::text AS week, COUNT(*)::int AS lists,
             COUNT(*) FILTER (WHERE is_done)::int AS done
      FROM shopping_lists
      WHERE user_id = ${userId}
      GROUP BY 1 ORDER BY 1 DESC LIMIT 12`,
    sql`
      SELECT MIN(text) AS name, COUNT(*)::int AS count, COUNT(DISTINCT list_id)::int AS lists,
             AVG(CASE WHEN checked THEN 1 ELSE 0 END)::float AS check_rate
      FROM list_items
      WHERE user_id = ${userId}
      GROUP BY normalized
      ORDER BY count DESC, name ASC
      LIMIT 10`,
    sql`
      SELECT EXTRACT(ISODOW FROM l.list_date)::int AS dow, COUNT(i.id)::int AS items
      FROM shopping_lists l JOIN list_items i ON i.list_id = l.id
      WHERE l.user_id = ${userId}
      GROUP BY 1`,
    sql`
      SELECT normalized, COUNT(*)::int AS count
      FROM list_items WHERE user_id = ${userId}
      GROUP BY normalized
      LIMIT 2000`,
  ]);

  const t = totalsRows[0] ?? {};
  const weekdayMap = new Map(weekdayRows.map((r) => [Number(r.dow), Number(r.items)]));
  const catMap = new Map<string, number>();
  for (const r of normRows) {
    const c = categorize(String(r.normalized));
    catMap.set(c, (catMap.get(c) ?? 0) + Number(r.count));
  }

  return {
    totals: {
      lists: Number(t.lists ?? 0),
      doneLists: Number(t.done_lists ?? 0),
      items: Number(t.items ?? 0),
      checkedItems: Number(t.checked_items ?? 0),
      uniqueItems: Number(t.unique_items ?? 0),
    },
    daily: dailyRows.map((r) => ({ date: String(r.date), items: Number(r.items), checked: Number(r.checked) })),
    weekly: weeklyRows
      .map((r) => ({ week: String(r.week), lists: Number(r.lists), done: Number(r.done) }))
      .reverse(),
    topItems: topRows.map((r) => ({
      name: String(r.name),
      count: Number(r.count),
      lists: Number(r.lists),
      checkRate: Math.round(Number(r.check_rate) * 100),
    })),
    weekday: DAYS.map((day, idx) => ({ day, items: weekdayMap.get(idx + 1) ?? 0 })),
    categories: [...catMap.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value),
  };
}
