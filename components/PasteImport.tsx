"use client";

import { useMemo, useState } from "react";
import {
  AI_IMPORT_PROMPT_TEMPLATE,
  BASKET_IMPORT_EXAMPLE,
  MAX_IMPORT_ITEMS,
  parseImportedItems,
} from "@/lib/import-items";

export function PasteImport({
  existingItems,
  onAdd,
}: {
  existingItems: string[];
  onAdd: (texts: string[]) => Promise<boolean | void>;
}) {
  const [raw, setRaw] = useState("");
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [excluded, setExcluded] = useState<Set<number>>(new Set());
  const [showTemplate, setShowTemplate] = useState(false);
  const [copied, setCopied] = useState(false);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const parsed = useMemo(
    () => parseImportedItems(raw, { existingItems, skipDuplicates }),
    [raw, existingItems, skipDuplicates],
  );

  const selectedItems = useMemo(
    () => parsed.items.filter((_, index) => !excluded.has(index)),
    [parsed.items, excluded],
  );

  function updateRaw(next: string) {
    setRaw(next);
    setExcluded(new Set());
    setNotice(null);
  }

  function toggleIndex(index: number) {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function toggleAll() {
    if (selectedItems.length === parsed.items.length) {
      setExcluded(new Set(parsed.items.map((_, i) => i)));
    } else {
      setExcluded(new Set());
    }
  }

  async function copyTemplate() {
    try {
      await navigator.clipboard.writeText(AI_IMPORT_PROMPT_TEMPLATE);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = AI_IMPORT_PROMPT_TEMPLATE;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  async function handleImport() {
    if (selectedItems.length === 0 || adding) return;
    setAdding(true);
    setNotice(null);
    const count = selectedItems.length;
    try {
      const ok = await onAdd(selectedItems);
      if (ok !== false) {
        setRaw("");
        setExcluded(new Set());
        setNotice(`Added ${count} item${count === 1 ? "" : "s"}.`);
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="card animate-fade-up mt-3 space-y-4 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-stone-900">Import from pasted text</h2>
          <p className="mt-0.5 text-xs text-stone-500">
            Paste one item per line (bullets, numbers, or checkboxes work). Optional{" "}
            <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-[11px] text-stone-700"># Category</code>{" "}
            headings are skipped.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button type="button" onClick={copyTemplate} className="btn-secondary px-3 py-1.5 text-xs">
            {copied ? (
              <>
                <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-brand-600" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
                  <path d="M4.5 10.5l3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Copied prompt
              </>
            ) : (
              <>
                <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
                  <rect x="7" y="7" width="9" height="10" rx="1.5" />
                  <path d="M4 13V4.5A1.5 1.5 0 0 1 5.5 3H13" strokeLinecap="round" />
                </svg>
                Copy AI prompt
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setShowTemplate((v) => !v)}
            className="btn-ghost px-2.5 py-1.5 text-xs"
            aria-expanded={showTemplate}
          >
            {showTemplate ? "Hide template" : "View template"}
          </button>
        </div>
      </div>

      {showTemplate && (
        <div className="animate-fade-up space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-stone-700">Share this prompt with ChatGPT, Claude, or any AI</span>
            <button
              type="button"
              onClick={() => updateRaw(BASKET_IMPORT_EXAMPLE)}
              className="text-xs font-medium text-brand-700 hover:underline"
            >
              Load example
            </button>
          </div>
          <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg border border-stone-200 bg-white p-2.5 font-mono text-xs leading-relaxed text-stone-700">
            {AI_IMPORT_PROMPT_TEMPLATE}
          </pre>
        </div>
      )}

      <textarea
        className="input min-h-32 font-mono text-xs leading-relaxed"
        value={raw}
        onChange={(e) => updateRaw(e.target.value)}
        placeholder={"- 2 lbs chicken breast\n- 1 gallon whole milk\n- 1 dozen eggs\n- Sourdough bread"}
        aria-label="Paste shopping list items"
      />

      {notice && (
        <p role="status" className="animate-fade-up rounded-lg bg-brand-50 px-3 py-2 text-xs font-medium text-brand-700">
          {notice}
        </p>
      )}

      {raw.trim().length > 0 && (
        <div className="animate-fade-up space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-medium text-stone-700">
                {parsed.items.length} item{parsed.items.length === 1 ? "" : "s"} detected
              </span>
              {parsed.duplicateCount > 0 && (
                <span>
                  {parsed.duplicateCount} duplicate{parsed.duplicateCount === 1 ? "" : "s"} skipped
                </span>
              )}
              {parsed.overflowCount > 0 && (
                <span className="text-amber-700">
                  Limit {MAX_IMPORT_ITEMS} per import ({parsed.overflowCount} extra omitted)
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <label className="flex cursor-pointer items-center gap-1.5 select-none">
                <input
                  type="checkbox"
                  className="accent-brand-600"
                  checked={skipDuplicates}
                  onChange={(e) => {
                    setSkipDuplicates(e.target.checked);
                    setExcluded(new Set());
                  }}
                />
                Skip duplicates
              </label>
              {parsed.items.length > 0 && (
                <button type="button" onClick={toggleAll} className="font-medium text-brand-700 hover:underline">
                  {selectedItems.length === parsed.items.length ? "Deselect all" : "Select all"}
                </button>
              )}
            </div>
          </div>

          {parsed.items.length === 0 ? (
            <p className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-4 text-center text-xs text-stone-500">
              {parsed.duplicateCount > 0
                ? "All pasted items are already on this list. Uncheck “Skip duplicates” to add them anyway."
                : "No importable items found in the pasted text."}
            </p>
          ) : (
            <ul className="max-h-56 space-y-0.5 overflow-auto rounded-xl border border-stone-200 p-2">
              {parsed.items.map((item, index) => (
                <li key={`${index}-${item}`}>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm transition hover:bg-stone-50">
                    <input
                      type="checkbox"
                      className="accent-brand-600"
                      checked={!excluded.has(index)}
                      onChange={() => toggleIndex(index)}
                    />
                    <span className="break-words">{item}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => updateRaw("")} className="btn-ghost text-xs">
              Clear
            </button>
            <button
              type="button"
              onClick={handleImport}
              disabled={adding || selectedItems.length === 0}
              className="btn-primary text-xs"
            >
              {adding
                ? "Importing…"
                : `Import ${selectedItems.length} item${selectedItems.length === 1 ? "" : "s"}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
