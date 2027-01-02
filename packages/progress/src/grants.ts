// Teacher grants (FR-ACC-007): what a student may open out of order. The school server is the source of truth;
// this module only validates what it sent and keeps a local copy so the answer still works offline.
export type Grant = readonly ["chapter" | "lesson", string];
type Store = Pick<Storage, "getItem" | "setItem">;
interface Who { classId: string; id: string }

const TARGET = /^[1-9][0-9]?(\.[1-9][0-9]?)?$/;

/** Keep only well-formed grants; anything else from the network is ignored. */
export function parseGrants(raw: unknown): Grant[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item) =>
    Array.isArray(item) && item.length === 2 &&
    (item[0] === "chapter" || item[0] === "lesson") &&
    typeof item[1] === "string" && TARGET.test(item[1]) &&
    (item[0] === "lesson") === item[1].includes(".")
      ? [[item[0], item[1]] as Grant]
      : [],
  );
}

const key = (who: Who) => "learnai.grants.v1." + JSON.stringify([who.classId, who.id]);

export function saveGrants(store: Store, who: Who, raw: unknown) {
  try { store.setItem(key(who), JSON.stringify(parseGrants(raw))); } catch { /* storage full or blocked */ }
}

export function readGrants(store: Store, who: Who | null): Grant[] {
  if (!who) return [];
  try { return parseGrants(JSON.parse(store.getItem(key(who)) ?? "[]")); } catch { return []; }
}

export const chapterIsGranted = (grants: readonly Grant[], chapter: number) =>
  grants.some(([scope, target]) => scope === "chapter" && target === String(chapter));

export const lessonIsGranted = (grants: readonly Grant[], lesson: string) =>
  grants.some(([scope, target]) =>
    (scope === "lesson" && target === lesson) ||
    (scope === "chapter" && lesson.startsWith(target + ".")));
