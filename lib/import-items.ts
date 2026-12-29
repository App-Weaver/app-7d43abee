import { normalizeItem } from "./categories";

export const MAX_IMPORT_ITEMS = 100;
const MAX_ITEM_LEN = 200;

export const BASKET_IMPORT_EXAMPLE = `# Produce
- 2 lbs honeycrisp apples
- Baby spinach (5 oz)
- 3 avocados

# Dairy & Eggs
- 1 gallon whole milk
- 1 dozen eggs
- Greek yogurt (32 oz)

# Bakery
- Sourdough bread`;

export const AI_IMPORT_PROMPT_TEMPLATE = `Generate a shopping list I can paste into Basket.

Rules:
- Output ONLY a plain-text list, one item per line, starting each line with "- ".
- Put quantity and unit before the item name when relevant (e.g. "- 2 lbs chicken breast", "- 1 dozen eggs").
- Combine duplicate ingredients into a single line with the total quantity.
- Keep each line short (under 200 characters), with no prices, commentary, or intro/outro text.
- Optional: you may group items with "# Category" headings (they will be skipped automatically on import).

What I need:
[Describe your meals, recipes, or shopping needs here]`;

export type ParsedImportResult = {
  items: string[];
  duplicateCount: number;
  overflowCount: number;
};

function stripMarkdownWrapper(text: string): string {
  return text.replace(/^\*{1,2}([^*]+)\*{1,2}$/, "$1").replace(/^_{1,2}([^_]+)_{1,2}$/, "$1").trim();
}

function isHeaderOrDivider(line: string): boolean {
  if (/^#{1,6}\s+/.test(line)) return true;
  if (/^[-*_]{3,}$/.test(line)) return true;
  // Standalone category header like "Produce:" or "**Produce:**"
  const unwrapped = stripMarkdownWrapper(line);
  if (/^[A-Za-z0-9 &/'()-]{1,48}:$/.test(unwrapped)) return true;
  return false;
}

function stripListPrefix(line: string): string {
  let out = line;
  // Leading bullet or numbered marker
  out = out.replace(/^(?:[-*+•·–—]\s+|\d+[.)]\s+)/, "");
  // Leading markdown checkbox ([ ], [x], [X])
  out = out.replace(/^\[[ xX]\]\s+/, "");
  return out.trim();
}

export function parseImportedItems(
  raw: string,
  options?: { existingItems?: string[]; skipDuplicates?: boolean },
): ParsedImportResult {
  const skipDuplicates = options?.skipDuplicates ?? true;
  const seen = new Set<string>();

  if (skipDuplicates && options?.existingItems) {
    for (const item of options.existingItems) {
      const norm = normalizeItem(item);
      if (norm) seen.add(norm);
    }
  }

  const parsed: string[] = [];
  let duplicateCount = 0;

  for (const rawLine of raw.split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (/^(?:```|~~~)/.test(trimmed)) continue;
    if (isHeaderOrDivider(trimmed)) continue;

    const withoutPrefix = stripListPrefix(trimmed);
    const unwrapped = stripMarkdownWrapper(withoutPrefix);
    const cleaned = unwrapped
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, MAX_ITEM_LEN);

    if (!cleaned) continue;

    if (skipDuplicates) {
      const norm = normalizeItem(cleaned);
      if (seen.has(norm)) {
        duplicateCount += 1;
        continue;
      }
      seen.add(norm);
    }

    parsed.push(cleaned);
  }

  const overflowCount = Math.max(0, parsed.length - MAX_IMPORT_ITEMS);
  return {
    items: parsed.slice(0, MAX_IMPORT_ITEMS),
    duplicateCount,
    overflowCount,
  };
}
