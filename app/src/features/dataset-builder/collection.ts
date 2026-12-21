import type {
  Dataset,
  Split,
} from "../../../../packages/widgets/dataset-builder/src/index";

export type DataKind = "images" | "table" | "text" | "audio";
export type Example = {
  id: string;
  label: string;
  name: string;
  split?: Split;
  data?: string;
  text?: string;
  values?: string[];
  features?: number[];
  seconds?: number;
  source?: string;
};
export type Collection = {
  id: string;
  name: string;
  kind: DataKind;
  categories: string[];
  examples: Example[];
  version: number;
  updated: number;
  columns?: string[];
  target?: number;
  featureColumns?: number[];
  provenance?: { source?: string; credit: string; synthetic: boolean; changes?: string };
};
export const CSV_BYTES = 20_000_000;
export const CSV_ROWS = 100_000;
export const CSV_COLUMNS = 24;
export const EXAMPLE_LIMIT = 600;
export const makeCollection = (name: string, kind: DataKind): Collection => ({
  id: crypto.randomUUID(),
  name,
  kind,
  categories: [],
  examples: [],
  version: 1,
  updated: Date.now(),
});
export function collectionFromStored(value: Collection | Dataset): Collection {
  if ("examples" in value) return value;
  const { images, ...meta } = value;
  return { ...meta, kind: "images", examples: images };
}
export const changeCollection = (
  collection: Collection,
  patch: Partial<Collection>,
): Collection => ({
  ...collection,
  ...patch,
  examples: (patch.examples ?? collection.examples).map(
    ({ split: _split, ...example }) => example,
  ),
  version: collection.version + 1,
  updated: Date.now(),
});
export const categoryCounts = (collection: Collection) => {
  const result: Record<string, number> = Object.fromEntries(
    collection.categories.map((label) => [label, 0]),
  );
  for (const example of collection.examples)
    result[example.label] = (result[example.label] ?? 0) + 1;
  return result;
};
export function collectionIssues(collection: Collection): string[] {
  const counts = categoryCounts(collection);
  const issues: string[] = [];
  if (collection.categories.length < 2) issues.push("categories");
  if (collection.categories.length > 20) issues.push("too-many-categories");
  if (collection.categories.some((label) => counts[label] < 5))
    issues.push("examples");
  const families = new Map<string, Set<string>>();
  const owners = new Map<string, string>();
  for (const example of collection.examples) {
    if (!families.has(example.label)) families.set(example.label, new Set());
    families.get(example.label)!.add(example.source ?? example.id);
    const key = example.source ?? example.id;
    if (
      owners.has(key) &&
      owners.get(key) !== example.label &&
      !issues.includes("related-labels")
    )
      issues.push("related-labels");
    owners.set(key, example.label);
  }
  if (
    collection.categories.some(
      (label) => (families.get(label)?.size ?? 0) < 3,
    ) &&
    !issues.includes("examples")
  )
    issues.push("independent");
  if (
    !collection.examples.length ||
    collection.examples.some((example) => !example.split)
  )
    issues.push("split");
  if (
    collection.kind === "table" &&
    (!collection.featureColumns?.length ||
      collection.featureColumns.includes(collection.target!))
  )
    issues.push("features");
  return issues;
}

/** Quoted, multiline CSV with BOM and escaped quotes; no expression evaluation. */
export function parseCSV(input: string): {
  columns: string[];
  rows: string[][];
} {
  if (input.length > CSV_BYTES) throw Error("csv-size");
  const text = input.replace(/^\uFEFF/, "");
  const delimiters = [",", ";", "\t"],
    occurrences = [0, 0, 0];
  let inside = false;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '"') {
      if (inside && text[i + 1] === '"') i++;
      else inside = !inside;
    } else if (!inside) {
      if (text[i] === "\r" || text[i] === "\n") break;
      const index = delimiters.indexOf(text[i]);
      if (index >= 0) occurrences[index]++;
    }
  }
  const delimiter = delimiters[occurrences.indexOf(Math.max(...occurrences))];
  const rows: string[][] = [];
  let row: string[] = [],
    cell = "",
    quoted = false,
    closed = false;
  const pushRow = () => {
    row.push(cell.trim());
    cell = "";
    closed = false;
    if (row.some((value) => value !== "")) rows.push(row);
    row = [];
    if (rows.length > CSV_ROWS + 1) throw Error("csv-rows");
  };
  for (let i = 0; i < text.length; i++) {
    const character = text[i];
    if (quoted) {
      if (character === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
          closed = true;
        }
      } else cell += character;
    } else if (character === '"') {
      if (cell.trim() || closed) throw Error("csv-quotes");
      quoted = true;
    } else if (character === delimiter) {
      row.push(cell.trim());
      cell = "";
      closed = false;
    } else if (character === "\n" || character === "\r") {
      if (character === "\r" && text[i + 1] === "\n") i++;
      pushRow();
    } else {
      if (closed && character.trim()) throw Error("csv-quotes");
      cell += character;
    }
    if (cell.length > 4000 || row.length > CSV_COLUMNS)
      throw Error("csv-columns");
  }
  if (quoted) throw Error("csv-quotes");
  if (cell || row.length) pushRow();
  const columns = rows.shift() ?? [];
  if (
    columns.length < 2 ||
    columns.length > CSV_COLUMNS ||
    columns.some((column) => !column) ||
    new Set(columns).size !== columns.length
  )
    throw Error("csv-header");
  if (
    !rows.length ||
    rows.some(
      (record) =>
        record.length !== columns.length ||
        record.some((value) => value === ""),
    )
  )
    throw Error("csv-cells");
  return { columns, rows };
}
export function assignTable(
  collection: Collection,
  columns: string[],
  rows: string[][],
  target: number,
  featureColumns = columns
    .map((_, index) => index)
    .filter((index) => index !== target)
    .slice(0, 12),
): Collection {
  if (
    !columns[target] ||
    !featureColumns.length ||
    featureColumns.length > 12 ||
    featureColumns.includes(target)
  )
    throw Error("csv-target");
  const categories = [...new Set(rows.map((row) => row[target]))];
  if (
    categories.length < 2 ||
    categories.length > 20 ||
    categories.some((label) => label.length > 80)
  )
    throw Error("csv-target");
  return changeCollection(collection, {
    columns,
    target,
    featureColumns,
    categories,
    examples: rows.map((values, index) => ({
      id: crypto.randomUUID(),
      label: values[target],
      name: String(index + 1),
      values,
    })),
  });
}
export function splitCollection(collection: Collection, seed = 42): Collection {
  if (collectionIssues(collection).some((issue) => issue !== "split"))
    throw Error("not-ready");
  let state = seed || 1;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const assignment = new Map<string, Split>();
  const grouped = new Map<string, Example[]>();
  for (const example of collection.examples) {
    if (!grouped.has(example.label)) grouped.set(example.label, []);
    grouped.get(example.label)!.push(example);
  }
  for (const group of grouped.values()) {
    const families = new Map<string, Example[]>();
    for (const example of group) {
      const key = example.source ?? example.id;
      if (!families.has(key)) families.set(key, []);
      families.get(key)!.push(example);
    }
    const shuffled = [...families.values()];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const test = Math.max(1, Math.round(shuffled.length * 0.15)),
      validation = Math.max(1, Math.round(shuffled.length * 0.15));
    shuffled.forEach((family, index) =>
      family.forEach((example) =>
        assignment.set(
          example.id,
          index < test
            ? "test"
            : index < test + validation
              ? "validation"
              : "train",
        ),
      ),
    );
  }
  return {
    ...collection,
    version: collection.version + 1,
    updated: Date.now(),
    examples: collection.examples.map((example) => ({
      ...example,
      split: assignment.get(example.id),
    })),
  };
}
export function exportCSV(columns: string[], rows: string[][]): string {
  const cell = (value: string) => {
    // Protect spreadsheet users from formulas in uploaded text cells.
    const safe =
      /^[=+@\t\r-]/.test(value) && !Number.isFinite(Number(value))
        ? "'" + value
        : value;
    return /[",\r\n]/.test(safe) ? '"' + safe.replace(/"/g, '""') + '"' : safe;
  };
  return [columns, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}
export function practiceCSV(rows = 60): string {
  return exportCSV(
    ["length_cm", "weight_g", "category"],
    Array.from({ length: rows }, (_, i) => {
      const large = i % 2;
      return [
        (large * 12 + 2 + ((i * 0.61803398875) % 1)).toFixed(6),
        (large * 200 + 15 + ((i * 0.41421356237) % 1) * 5).toFixed(6),
        large ? "Large" : "Small",
      ];
    }),
  );
}
