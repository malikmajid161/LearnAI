import { readAccessSession, type AccessSession } from "../access/preview-access";
// Saves datasets in this computer's browser storage (IndexedDB), so they survive a restart
// and are isolated by account. Training runs on this device. Owner: Majid.
import type { Dataset } from "../../../../packages/widgets/dataset-builder/src/index";
import { collectionFromStored, type Collection } from "./collection";

export function datasetOwnerKey(session: AccessSession | null = readAccessSession()) {
  return encodeURIComponent(JSON.stringify(session ? [session.remote ? "school" : "local", session.classId, session.role, session.id] : ["preview"]));
}
const databaseName = () => "learnai-datasets." + datasetOwnerKey();
export const selectTrainingDataset = (id: string) => { try { sessionStorage.setItem("learnai.training-selection." + datasetOwnerKey(), id); } catch { /* The training picker remains available. */ } };
export const selectedTrainingDataset = () => { try { return sessionStorage.getItem("learnai.training-selection." + datasetOwnerKey()); } catch { return null; } };
const STORE = "datasets";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName(), 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, act: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = act(transaction.objectStore(STORE));
    transaction.oncomplete = () => { db.close(); resolve(request.result); };
    transaction.onabort = transaction.onerror = () => { db.close(); reject(transaction.error ?? new Error("storage-failed")); };
  });
}

export const listDatasets = () => run<(Dataset | Collection)[]>("readonly", (s) => s.getAll() as IDBRequest<(Dataset | Collection)[]>).then(list => list.map(collectionFromStored));
export const saveDataset = (dataset: Collection) => run("readwrite", (s) => s.put(dataset)).then(() => undefined);
export const deleteDataset = (id: string) => run("readwrite", (s) => s.delete(id)).then(() => undefined);

/** A small JPEG of the picked file (64 px), so a whole dataset stays light. Null if unreadable. */
export async function shrink(file: File): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.fillStyle = "#fff";
    context.fillRect(0, 0, 64, 64);
    const side = Math.min(bitmap.width, bitmap.height);
    context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 64, 64);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    return null;
  }
}

/** A saved picture as 24 x 24 colour numbers (0..1) for the in-app models. */
export function pixels(dataUrl: string): Promise<Float32Array> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 24;
      const context = canvas.getContext("2d");
      if (!context) return reject(new Error("no-canvas"));
      context.drawImage(image, 0, 0, 24, 24);
      const raw = context.getImageData(0, 0, 24, 24).data;
      const out = new Float32Array(24 * 24 * 3);
      for (let i = 0, j = 0; i < raw.length; i += 4) { out[j++] = raw[i] / 255; out[j++] = raw[i + 1] / 255; out[j++] = raw[i + 2] / 255; }
      resolve(out);
    };
    image.onerror = () => reject(new Error("unreadable-image"));
    image.src = dataUrl;
  });
}

// ---- Prepared collections (FR-DSB-002): drawn here, so there is nothing to download or license.
export type Sample = { id: string; label: string; name: string; data: string };
function random(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}
const PALETTE = ["#1f2d4d", "#16202d", "#2a3b66"];

function drawOne(kind: string, r: () => number): string {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const c = canvas.getContext("2d")!;
  c.fillStyle = r() < 0.5 ? "#ffffff" : "#f3efe4";
  c.fillRect(0, 0, 64, 64);
  const colour = PALETTE[Math.floor(r() * PALETTE.length)];
  c.fillStyle = colour; c.strokeStyle = colour; c.lineWidth = 3;
  const size = 38 + r() * 8, x = 30 + r() * 4, y = 32 + r() * 4;
  if (kind === "Circles") { c.beginPath(); c.arc(x, y, size / 2, 0, 7); c.fill(); }
  else if (kind === "Squares") { c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.2); c.fillRect(-size / 2, -size / 2, size, size); c.restore(); }
  else if (kind === "Triangles") { c.beginPath(); c.moveTo(x, y - size / 1.5); c.lineTo(x + size / 1.2, y + size / 2); c.lineTo(x - size / 1.2, y + size / 2); c.closePath(); c.fill(); }
  else if (kind === "Stripes") { const gap = 8 + r() * 2, vertical = false; for (let i = 4; i < 64; i += gap) { c.beginPath(); vertical ? (c.moveTo(i, 4), c.lineTo(i, 60)) : (c.moveTo(4, i), c.lineTo(60, i)); c.stroke(); } }
  else if (kind === "Dots") { const gap = 11 + r() * 2; for (let i = gap / 2; i < 64; i += gap) for (let j = gap / 2; j < 64; j += gap) { c.beginPath(); c.arc(i, j, 2.5, 0, 7); c.fill(); } }
  else { const cell = 8 + Math.floor(r() * 2) * 4; for (let i = 0; i < 64; i += cell) for (let j = 0; j < 64; j += cell) if (((i + j) / cell) % 2 === 0) c.fillRect(i, j, cell, cell); }
  return canvas.toDataURL("image/jpeg", 0.85);
}

export const SAMPLE_SETS: { id: string; en: string; ur: string; categories: string[] }[] = [
  { id: "shapes", en: "Shapes: circles, squares, triangles", ur: "شکلیں: دائرے، چوکور، تکون", categories: ["Circles", "Squares", "Triangles"] },
  { id: "patterns", en: "Patterns: stripes, dots, checks", ur: "نمونے: دھاریاں، نقطے، خانے", categories: ["Stripes", "Dots", "Checks"] },
];

/** 30 pictures per category, always the same ones for the same set. */
export function makeSample(setId: string, perCategory = 30): { categories: string[]; images: Sample[] } {
  const set = SAMPLE_SETS.find((s) => s.id === setId)!;
  const r = random(setId === "shapes" ? 11 : 23);
  const images = set.categories.flatMap((label) =>
    Array.from({ length: perCategory }, (_, i) => ({ id: crypto.randomUUID(), label, name: `${label.toLowerCase()}-${i + 1}`, data: drawOne(label, r) })));
  return { categories: set.categories, images };
}

/** Mirror and brighten/darken a picture: same thing, seen a little differently (FR-DSB-004 growth). */
export async function variants(data: string): Promise<string[]> {
  const image = await new Promise<HTMLImageElement>((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = reject; i.src = data; });
  const make = (flip: boolean, filter: string) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const c = canvas.getContext("2d")!;
    c.filter = filter;
    if (flip) { c.translate(64, 0); c.scale(-1, 1); }
    c.drawImage(image, 0, 0, 64, 64);
    return canvas.toDataURL("image/jpeg", 0.85);
  };
  return [make(true, "none"), make(false, "brightness(1.2)"), make(false, "brightness(0.8)"), make(true, "brightness(1.15)")];
}

export type TrainingMode = "classification" | "clustering" | "regression";
export function chooseTrainingMode(mode:TrainingMode){try{sessionStorage.setItem("learnai.training-mode."+datasetOwnerKey(),mode);}catch{}}
export function selectedTrainingMode():TrainingMode{try{const value=sessionStorage.getItem("learnai.training-mode."+datasetOwnerKey());return value==="clustering"||value==="regression"?value:"classification";}catch{return "classification";}}
