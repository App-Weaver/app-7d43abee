"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createList } from "@/app/actions";
import { formatListDate, localTodayIso } from "@/lib/dates";

export function NewListForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [today, setToday] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setToday(localTodayIso()), []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { id } = await createList({ title, date: today ?? localTodayIso() });
      router.push(`/lists/${id}`);
    } catch {
      setError("Couldn't create the list. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <input
        className="input flex-1"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={120}
        placeholder={today ? `New list name (default: ${formatListDate(today)})` : "New list name"}
        aria-label="New list name"
      />
      <button className="btn-primary" disabled={busy}>
        {busy ? "Creating…" : today ? `New list for ${formatListDate(today)}` : "New list"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
