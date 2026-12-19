import { readAccessSession, type AccessSession } from "../access/preview-access";
// Saves datasets in this computer's browser storage (IndexedDB), so they survive a restart
// and are isolated by account. Training uses the authenticated school server. Owner: Majid.
import type { Dataset } from "../../../../packages/widgets/dataset-builder/src/index";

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
