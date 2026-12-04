"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Analytics } from "@/lib/analytics";
import { formatListDate } from "@/lib/dates";

const COLORS = ["#059669", "#0ea5e9", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#84cc16", "#f97316", "#64748b", "#a3a3a3"];

function Panel({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card p-4 ${className}`}>
      <h2 className="font-semibold">{title}</h2>
      {subtitle && <p className="text-xs text-stone-500">{subtitle}</p>}
      <div className="mt-4 h-64">{children}</div>
    </section>
  );
}

export function AnalyticsCharts({ data }: { data: Analytics }) {
  const daily = data.daily.map((d) => ({ ...d, label: formatListDate(d.date) }));
  const weekly = data.weekly.map((w) => ({ ...w, label: `Wk of ${formatListDate(w.week)}`, open: w.lists - w.done }));
  const top = [...data.topItems].reverse();

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title="Items per list day" subtitle="Added vs. checked off, by list date" className="lg:col-span-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={daily} margin={{ left: -20, right: 8 }}>
            <defs>
              <linearGradient id="gItems" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#059669" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#059669" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
            <XAxis dataKey="label" fontSize={12} tickLine={false} />
            <YAxis allowDecimals={false} fontSize={12} tickLine={false} />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey="items" name="Added" stroke="#059669" fill="url(#gItems)" strokeWidth={2} />
            <Area type="monotone" dataKey="checked" name="Checked off" stroke="#0ea5e9" fill="transparent" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Most frequent items" subtitle="Top 10 by times added">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={top} layout="vertical" margin={{ left: 10, right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" horizontal={false} />
            <XAxis type="number" allowDecimals={false} fontSize={12} tickLine={false} />
            <YAxis type="category" dataKey="name" width={100} fontSize={12} tickLine={false} />
            <Tooltip />
            <Bar dataKey="count" name="Times added" fill="#059669" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Categories" subtitle="Items grouped by type">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data.categories} dataKey="value" nameKey="name" innerRadius="45%" outerRadius="80%" paddingAngle={2}>
              {data.categories.map((c, i) => (
                <Cell key={c.name} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Items by day of week" subtitle="Based on each list's date">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.weekday} margin={{ left: -20, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
            <XAxis dataKey="day" fontSize={12} tickLine={false} />
            <YAxis allowDecimals={false} fontSize={12} tickLine={false} />
            <Tooltip />
            <Bar dataKey="items" name="Items" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <Panel title="Lists per week" subtitle="Done vs. still open (last 12 weeks)">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weekly} margin={{ left: -20, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" vertical={false} />
            <XAxis dataKey="label" fontSize={11} tickLine={false} />
            <YAxis allowDecimals={false} fontSize={12} tickLine={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="done" name="Done" stackId="a" fill="#059669" />
            <Bar dataKey="open" name="Open" stackId="a" fill="#d6d3d1" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>

      <section className="card p-4 lg:col-span-2">
        <h2 className="font-semibold">Item details</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-stone-500">
              <tr>
                <th className="py-2 pr-4">Item</th>
                <th className="py-2 pr-4">Times added</th>
                <th className="py-2 pr-4">Lists</th>
                <th className="py-2">Checked off</th>
              </tr>
            </thead>
            <tbody>
              {data.topItems.map((t) => (
                <tr key={t.name} className="border-t border-stone-100">
                  <td className="py-2 pr-4 font-medium">{t.name}</td>
                  <td className="py-2 pr-4">{t.count}</td>
                  <td className="py-2 pr-4">{t.lists}</td>
                  <td className="py-2">{t.checkRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
