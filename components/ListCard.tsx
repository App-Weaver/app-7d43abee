import Link from "next/link";
import { formatListDate } from "@/lib/dates";
import type { ListSummary } from "@/lib/types";

export function ListCard({ list }: { list: ListSummary }) {
  const pct = list.itemCount ? Math.round((list.checkedCount / list.itemCount) * 100) : 0;
  return (
    <Link href={`/lists/${list.id}`} className="card block p-4 transition hover:border-brand-500 hover:shadow">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className={`truncate font-semibold ${list.isDone ? "text-stone-500" : ""}`}>{list.title}</h3>
          <p className="text-xs text-stone-500">{formatListDate(list.listDate)}</p>
        </div>
        {list.isDone ? (
          <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-600">Done</span>
        ) : (
          <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">Active</span>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-stone-500">
        <span>
          {list.checkedCount}/{list.itemCount} items
        </span>
        <span>{pct}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-100">
        <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
      </div>
    </Link>
  );
}
