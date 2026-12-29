"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@/lib/dnd-modifiers";
import { CSS } from "@dnd-kit/utilities";
import {
  addItems,
  deleteItem,
  deleteList,
  renameList,
  reorderItems,
  setListDone,
  toggleItem,
  updateItemText,
} from "@/app/actions";
import { formatListDate } from "@/lib/dates";
import type { ListDetail, ListItem } from "@/lib/types";
import { AiExtract } from "./AiExtract";
import { PasteImport } from "./PasteImport";

function SortableRow({
  item,
  onToggle,
  onDelete,
  onEdit,
}: {
  item: ListItem;
  onToggle: (item: ListItem) => void;
  onDelete: (item: ListItem) => void;
  onEdit: (item: ListItem, text: string) => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(item.text);

  function commit() {
    setEditing(false);
    const t = draft.trim();
    if (t && t !== item.text) onEdit(item, t);
    else setDraft(item.text);
  }

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group flex items-center gap-3 border-b border-stone-100 bg-white px-3 py-2.5 last:border-b-0 ${
        isDragging ? "relative z-10 rounded-xl shadow-lg ring-1 ring-brand-500" : ""
      }`}
    >
      <button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600 active:cursor-grabbing"
        aria-label={`Drag to reorder ${item.text}`}
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden>
          <circle cx="7" cy="5" r="1.5" />
          <circle cx="13" cy="5" r="1.5" />
          <circle cx="7" cy="10" r="1.5" />
          <circle cx="13" cy="10" r="1.5" />
          <circle cx="7" cy="15" r="1.5" />
          <circle cx="13" cy="15" r="1.5" />
        </svg>
      </button>
      <input
        type="checkbox"
        checked={item.checked}
        onChange={() => onToggle(item)}
        className="h-5 w-5 shrink-0 cursor-pointer rounded accent-brand-600"
        aria-label={`Mark ${item.text} as ${item.checked ? "not bought" : "bought"}`}
      />
      {editing ? (
        <input
          autoFocus
          className="input flex-1 py-1"
          value={draft}
          maxLength={200}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") {
              setDraft(item.text);
              setEditing(false);
            }
          }}
        />
      ) : (
        <span
          onDoubleClick={() => setEditing(true)}
          className={`flex-1 break-words text-sm ${item.checked ? "text-stone-400 line-through" : ""}`}
        >
          {item.text}
        </span>
      )}
      <div className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
        <button
          onClick={() => setEditing(true)}
          className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          aria-label={`Edit ${item.text}`}
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
            <path d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5z" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          onClick={() => onDelete(item)}
          className="rounded p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
          aria-label={`Delete ${item.text}`}
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
            <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </li>
  );
}

export function ListEditor({ initial }: { initial: ListDetail }) {
  const router = useRouter();
  const [items, setItems] = useState<ListItem[]>(initial.items);
  const [title, setTitle] = useState(initial.title);
  const [isDone, setIsDone] = useState(initial.isDone);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [importPanel, setImportPanel] = useState<"none" | "paste" | "ai">("none");
  const [, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function fail(message: string, rollback?: () => void) {
    rollback?.();
    setError(message);
  }

  async function add(texts: string[]): Promise<boolean> {
    const clean = texts.map((t) => t.trim()).filter(Boolean);
    if (!clean.length) return false;
    setError(null);
    try {
      const created = await addItems(initial.id, clean);
      setItems((prev) => [...prev, ...created]);
      return true;
    } catch (e) {
      fail(e instanceof Error && e.message === "This list is full" ? "This list is full." : "Couldn't add the item.");
      return false;
    }
  }

  async function onAdd(e: React.FormEvent) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText("");
    await add([value]);
    inputRef.current?.focus();
  }

  function onToggle(item: ListItem) {
    const prev = items;
    setItems((list) => list.map((i) => (i.id === item.id ? { ...i, checked: !i.checked } : i)));
    toggleItem(item.id, !item.checked).catch(() => fail("Couldn't update the item.", () => setItems(prev)));
  }

  function onDelete(item: ListItem) {
    const prev = items;
    setItems((list) => list.filter((i) => i.id !== item.id));
    deleteItem(item.id).catch(() => fail("Couldn't delete the item.", () => setItems(prev)));
  }

  function onEdit(item: ListItem, value: string) {
    const prev = items;
    setItems((list) => list.map((i) => (i.id === item.id ? { ...i, text: value } : i)));
    updateItemText(item.id, value).catch(() => fail("Couldn't rename the item.", () => setItems(prev)));
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const prev = items;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(items, oldIndex, newIndex);
    setItems(next);
    reorderItems(
      initial.id,
      next.map((i) => i.id),
    ).catch(() => fail("Couldn't save the new order.", () => setItems(prev)));
  }

  function onRename() {
    const value = title.trim();
    if (!value) {
      setTitle(initial.title);
      return;
    }
    if (value === initial.title) return;
    renameList(initial.id, value).catch(() => fail("Couldn't rename the list."));
  }

  function onToggleDone() {
    const next = !isDone;
    setIsDone(next);
    setListDone(initial.id, next)
      .then(() => startTransition(() => router.refresh()))
      .catch(() => fail("Couldn't update the list.", () => setIsDone(!next)));
  }

  async function onDeleteList() {
    if (!window.confirm(`Delete “${title}” and all its items?`)) return;
    try {
      await deleteList(initial.id);
      router.push("/lists");
    } catch {
      fail("Couldn't delete the list.");
    }
  }

  const checked = items.filter((i) => i.checked).length;
  const pct = items.length ? Math.round((checked / items.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/lists" className="text-sm text-stone-500 hover:text-stone-800">
        ← All lists
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={onRename}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
            maxLength={120}
            aria-label="List name"
            className="w-full rounded-lg bg-transparent px-1 text-2xl font-bold tracking-tight outline-none hover:bg-stone-100 focus:bg-white focus:ring-2 focus:ring-brand-100"
          />
          <p className="px-1 text-sm text-stone-500">
            {formatListDate(initial.listDate)} · {checked}/{items.length} checked
            {isDone && <span className="ml-2 rounded-full bg-stone-200 px-2 py-0.5 text-xs font-medium">Done</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={onToggleDone} className={isDone ? "btn-secondary" : "btn-primary"}>
            {isDone ? "Reopen list" : "Mark list done"}
          </button>
          <button onClick={onDeleteList} className="btn-ghost text-red-600 hover:bg-red-50" aria-label="Delete list">
            Delete
          </button>
        </div>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-stone-200">
        <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
      </div>

      {error && (
        <p role="alert" className="flex items-center justify-between rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
          <button onClick={() => setError(null)} className="text-red-500 hover:text-red-800" aria-label="Dismiss">
            ×
          </button>
        </p>
      )}

      <form onSubmit={onAdd} className="flex gap-2">
        <input
          ref={inputRef}
          className="input flex-1"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={200}
          placeholder="Add an item, e.g. Milk"
          aria-label="New item"
        />
        <button className="btn-primary" disabled={!text.trim()}>
          Add
        </button>
      </form>

      <div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setImportPanel((p) => (p === "paste" ? "none" : "paste"))}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
            aria-expanded={importPanel === "paste"}
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
              <path d="M7 4h6a1 1 0 0 1 1 1v1H6V5a1 1 0 0 1 1-1z" />
              <rect x="4" y="5" width="12" height="12" rx="2" />
              <path d="M7.5 10h5M7.5 13h3.5" strokeLinecap="round" />
            </svg>
            {importPanel === "paste" ? "Hide pasted text import" : "Import pasted text"}
          </button>
          <button
            type="button"
            onClick={() => setImportPanel((p) => (p === "ai" ? "none" : "ai"))}
            className="text-sm font-medium text-brand-700 hover:underline"
            aria-expanded={importPanel === "ai"}
          >
            {importPanel === "ai" ? "Hide recipe import" : "Import from recipe (AI)"}
          </button>
        </div>
        {importPanel === "paste" && (
          <PasteImport existingItems={items.map((i) => i.text)} onAdd={add} />
        )}
        {importPanel === "ai" && <AiExtract onAdd={add} />}
      </div>

      <div className="card overflow-hidden">
        {items.length === 0 ? (
          <p className="p-8 text-center text-sm text-stone-500">No items yet. Add your first item above.</p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd} modifiers={[restrictToVerticalAxis]}>
            <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
              <ul>
                {items.map((item) => (
                  <SortableRow key={item.id} item={item} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </div>
      {items.length > 1 && <p className="text-center text-xs text-stone-400">Drag the handle to reorder · double-click an item to edit</p>}
    </div>
  );
}
