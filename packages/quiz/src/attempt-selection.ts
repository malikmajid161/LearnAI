// Chooses the items of a later attempt so at least a third are new for the same concept (FR-QUZ-005). Owner: Majid.
export type SelectableItem = {
  id: string;
  concepts: readonly string[];
  level?: string;
  type?: string;
};

export type Selection<T> = {
  items: T[];
  /** Items that were not in the previous attempt. */
  replaced: number;
  /** Replacements required by the policy (one third, rounded up). */
  required: number;
  /** Replacements that were impossible because the bank had no unused item for that concept. */
  shortfall: number;
};

const concept = (item: SelectableItem) => item.concepts[0] ?? "";

/**
 * Build the next attempt from the previous one.
 * - Each replacement takes an unused item with the same main concept, preferring the same level and type.
 * - An item repeats only when the bank holds no unused item for that concept.
 * - Concept coverage and attempt size never change.
 */
export function selectNextAttempt<T extends SelectableItem>(
  bank: readonly T[],
  previousIds: readonly string[],
  everUsed: ReadonlySet<string>,
  random: () => number = Math.random,
): Selection<T> {
  const byId = new Map(bank.map((item) => [item.id, item]));
  const kept = previousIds.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
  const required = Math.ceil(kept.length / 3);
  const used = new Set([...everUsed, ...previousIds]);
  const unused = bank.filter((item) => !used.has(item.id));
  const order = [...kept].sort(() => random() - 0.5);
  const chosen = new Set(kept.map((item) => item.id));
  let replaced = 0;
  for (const old of order) {
    if (replaced >= required) break;
    const options = unused.filter((item) => concept(item) === concept(old) && !chosen.has(item.id));
    if (!options.length) continue;
    const best =
      options.find((item) => item.level === old.level && item.type === old.type) ??
      options.find((item) => item.level === old.level) ??
      options[0];
    chosen.delete(old.id);
    chosen.add(best.id);
    unused.splice(unused.indexOf(best), 1);
    replaced += 1;
  }
  const items = bank.filter((item) => chosen.has(item.id));
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return { items, replaced, required, shortfall: Math.max(0, required - replaced) };
}
