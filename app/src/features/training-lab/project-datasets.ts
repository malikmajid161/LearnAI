import { PUBLIC_WEB } from "../access/public-web";
import { readAccessSession } from "../access/preview-access";
import { onlineRequest, type OnlineTable } from "./online";

export async function projectDataset(id: string, signal?: AbortSignal): Promise<OnlineTable> {
  if (!["iris", "seeds", "yacht"].includes(id)) throw new Error("dataset-not-found");
  if (!PUBLIC_WEB || readAccessSession()?.remote) return onlineRequest<OnlineTable>("datasets/" + id, undefined, signal);
  const base = new URL(import.meta.env.BASE_URL, window.location.href);
  const response = await fetch(new URL("datasets/" + id + ".json", base), { signal });
  if (!response.ok) throw new Error("dataset-unavailable");
  return response.json();
}
