import Link from "next/link";
import { AnalyticsCharts } from "@/components/AnalyticsCharts";
import { AiInsights } from "@/components/AiInsights";
import { getAnalytics } from "@/lib/analytics";
import { requireUser } from "@/lib/session";

export const dynamic = "force-dynamic";

function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
      {hint && <p className="text-xs text-stone-400">{hint}</p>}
    </div>
  );
}

export default async function AnalyticsPage() {
  const user = await requireUser("/analytics");
  const a = await getAnalytics(user.id);
  const t = a.totals;

  if (t.items === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <div className="card p-10 text-center">
          <p className="text-stone-600">No data yet. Add items to a list and your shopping trends will show up here.</p>
          <Link href="/lists" className="btn-primary mt-4">Go to lists</Link>
        </div>
      </div>
    );
  }

  const completion = t.lists ? Math.round((t.doneLists / t.lists) * 100) : 0;
  const checkRate = t.items ? Math.round((t.checkedItems / t.items) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-stone-500">What you put on your lists over time.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Lists" value={t.lists} hint={`${t.doneLists} done`} />
        <Stat label="Items added" value={t.items} />
        <Stat label="Unique items" value={t.uniqueItems} />
        <Stat label="Avg items / list" value={t.lists ? (t.items / t.lists).toFixed(1) : "0"} />
        <Stat label="Checked off" value={`${checkRate}%`} hint={`${completion}% of lists done`} />
      </div>
      <AiInsights />
      <AnalyticsCharts data={a} />
    </div>
  );
}
