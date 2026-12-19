// Saves datasets in this computer's browser storage (IndexedDB), so they survive a restart
// and nothing is sent anywhere (NFR-SEC-008). Owner: Majid.
import type { Dataset } from "../../../../packages/widgets/dataset-builder/src/index";

const DB = "learnai-datasets";
const STORE = "datasets";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, act: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const request = act(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export const listDatasets = () => run<Dataset[]>("readonly", (s) => s.getAll() as IDBRequest<Dataset[]>);
export const saveDataset = (dataset: Dataset) => run("readwrite", (s) => s.put(dataset)).then(() => undefined);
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
