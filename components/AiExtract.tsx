"use client";

import { useState } from "react";
import { useAi } from "./useAi";

export function AiExtract({ onAdd }: { onAdd: (texts: string[]) => Promise<boolean | void> }) {
  const ai = useAi<{ items: string[] }>();
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [adding, setAdding] = useState(false);

  async function extract() {
    const data = await ai.run({ task: "extract-items", text });
    if (data) {
      const items = Array.isArray(data.items) ? data.items.filter((i): i is string => typeof i === "string") : [];
      setSuggestions(items);
      setSelected(new Set(items.map((_, i) => i)));
    }
  }

  async function addSelected() {
    setAdding(true);
    await onAdd(suggestions.filter((_, i) => selected.has(i)));
    setSuggestions([]);
    setSelected(new Set());
    setText("");
    setAdding(false);
  }

  const disabled = ai.blocked || ai.loading;

  return (
    <div className="card mt-3 space-y-3 p-4">
      <p className="text-sm text-stone-600">Paste a recipe or note and AI will suggest items. You choose what gets added.</p>
      <textarea
        className="input min-h-28"
        value={text}
        maxLength={8000}
        onChange={(e) => setText(e.target.value)}
        placeholder="e.g. Tacos for 4: 1 lb ground beef, tortillas, cheddar, lettuce, salsa…"
        disabled={ai.blocked}
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-stone-400">{text.length}/8000</span>
        <button onClick={extract} disabled={disabled || !text.trim()} className="btn-secondary">
          {ai.loading ? "Extracting…" : ai.blocked ? "AI unavailable" : "Suggest items"}
        </button>
      </div>
      {ai.message && (
        <p
          role="status"
          className={`rounded-lg px-3 py-2 text-sm ${
            ai.blocked ? "bg-amber-50 text-amber-800" : "bg-stone-100 text-stone-700"
          }`}
        >
          {ai.message}
        </p>
      )}
      {suggestions.length > 0 && (
        <div className="space-y-2">
          <ul className="max-h-64 space-y-1 overflow-auto rounded-xl border border-stone-200 p-2">
            {suggestions.map((s, i) => (
              <li key={i}>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-stone-50">
                  <input
                    type="checkbox"
                    className="accent-brand-600"
                    checked={selected.has(i)}
                    onChange={() =>
                      setSelected((prev) => {
                        const next = new Set(prev);
                        if (next.has(i)) next.delete(i);
                        else next.add(i);
                        return next;
                      })
                    }
                  />
                  {s}
                </label>
              </li>
            ))}
          </ul>
          <div className="flex justify-end gap-2">
            <button onClick={() => setSuggestions([])} className="btn-ghost">
              Discard
            </button>
            <button onClick={addSelected} disabled={adding || selected.size === 0} className="btn-primary">
              {adding ? "Adding…" : `Add ${selected.size} item${selected.size === 1 ? "" : "s"}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
