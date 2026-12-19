// Dataset Builder rules (SRS FR-DSB-001..007): checks, splitting and image-file limits.
// Pure functions, no browser APIs, so the rules are tested without a screen.

export type Split = "train" | "validation" | "test";
export type DatasetImage = { id: string; label: string; name: string; data: string; split?: Split };
export type Dataset = {
  id: string;
  name: string;
  categories: string[];
  images: DatasetImage[];
  /** Goes up on every change, so a saved training run can say which version it used. */
  version: number;
  updated: number;
};

export const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_FILE_BYTES = 8_000_000;
export const MAX_IMAGES = 600;
export const MIN_PER_CATEGORY = 10;
/** Fewer than this and the data cannot be split into train, validation and test at all. */
export const MIN_TO_SPLIT = 5;
export const MAX_NAME = 40;

export type Problem =
  | { code: "few-categories" }
  | { code: "too-small"; category: string; have: number }
  | { code: "too-few-images"; category: string; have: number }
  | { code: "imbalanced"; largest: string; smallest: string }
  | { code: "not-split" }
  | { code: "too-many" };

/** Why a picked file cannot be added (FR-DSB-003). Empty string means it is fine. */
export function fileProblem(file: { type: string; size: number }): "" | "unsupported" | "too-large" {
  if (!ACCEPTED_TYPES.includes(file.type)) return "unsupported";
  return file.size > MAX_FILE_BYTES ? "too-large" : "";
}

/** A category or dataset name: trimmed, letters, digits, spaces, dash and underscore, 1..40. */
export function cleanName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, " ");
  if (!name || name.length > MAX_NAME) return null;
  return /^[\p{L}\p{N} _-]+$/u.test(name) ? name : null;
}

export function counts(dataset: Dataset): Record<string, number> {
  const result: Record<string, number> = Object.fromEntries(dataset.categories.map((name) => [name, 0]));
  for (const image of dataset.images) if (image.label in result) result[image.label] += 1;
  return result;
}

/** FR-DSB-005: what to tell the student. Too few examples and imbalance warn; the rest block. */
export function problems(dataset: Dataset): Problem[] {
  const found: Problem[] = [];
  const have = counts(dataset);
  const names = dataset.categories;
  if (names.length < 2) found.push({ code: "few-categories" });
  for (const category of names) {
    if (have[category] < MIN_TO_SPLIT) found.push({ code: "too-small", category, have: have[category] });
    else if (have[category] < MIN_PER_CATEGORY) found.push({ code: "too-few-images", category, have: have[category] });
  }
  if (dataset.images.length > MAX_IMAGES) found.push({ code: "too-many" });
  const sizes = names.map((name) => have[name]).filter((n) => n > 0);
  if (sizes.length >= 2 && Math.max(...sizes) > 2 * Math.min(...sizes)) {
    found.push({
      code: "imbalanced",
      largest: names.reduce((a, b) => (have[b] > have[a] ? b : a)),
      smallest: names.filter((n) => have[n] > 0).reduce((a, b) => (have[b] < have[a] ? b : a)),
    });
  }
  if (dataset.images.some((image) => !image.split)) found.push({ code: "not-split" });
  return found;
}

/** Warnings never stop training (FR-DSB-005 only asks to notify); the rest do. */
export const blocking = (found: Problem[]) => found.filter((p) => p.code !== "imbalanced" && p.code !== "too-few-images");

function seeded(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/**
 * FR-DSB-006: 70% train, 15% validation, 15% test, taken separately in every category so each
 * category appears in every part. Same seed, same split.
 */
export function splitImages(images: DatasetImage[], seed = 42): DatasetImage[] {
  const random = seeded(seed);
  const out = new Map<string, Split>();
  const byLabel = new Map<string, DatasetImage[]>();
  for (const image of images) byLabel.set(image.label, [...(byLabel.get(image.label) ?? []), image]);
  for (const group of byLabel.values()) {
    const shuffled = [...group];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const test = Math.max(1, Math.round(shuffled.length * 0.15));
    const validation = Math.max(1, Math.round(shuffled.length * 0.15));
    shuffled.forEach((image, n) => out.set(image.id, n < test ? "test" : n < test + validation ? "validation" : "train"));
  }
  return images.map((image) => ({ ...image, split: out.get(image.id) }));
}

export function splitSizes(images: DatasetImage[]): Record<Split, number> {
  const sizes = { train: 0, validation: 0, test: 0 };
  for (const image of images) if (image.split) sizes[image.split] += 1;
  return sizes;
}

/** Any edit changes the data, so the old split no longer describes it. */
export function edited(dataset: Dataset, change: Partial<Pick<Dataset, "categories" | "images" | "name">>): Dataset {
  const images = (change.images ?? dataset.images).map((image) =>
    change.images ? image : { ...image },
  );
  return { ...dataset, ...change, images, version: dataset.version + 1, updated: Date.now() };
}

export function newDataset(name: string, id: string): Dataset {
  return { id, name, categories: [], images: [], version: 1, updated: Date.now() };
}

export * from "./ml";
