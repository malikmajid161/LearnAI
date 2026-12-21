// Scores practical quiz responses once per declared part, without storage. Owner: Majid.

/** A card has one destination; moving it replaces its previous placement. */
export function placeQuizCard(
  placements: Readonly<Record<string, string>>,
  card: string,
  destination: string,
  cards: readonly string[],
  destinations: readonly string[],
): Record<string, string> {
  if (!cards.includes(card) || !destinations.includes(destination))
    return { ...placements };
  return { ...placements, [card]: destination };
}

/** Reorder existing unique cards without introducing duplicates or mutating input. */
export function moveQuizCard(
  order: readonly string[],
  from: number,
  to: number,
): string[] {
  if (new Set(order).size !== order.length)
    throw new Error("duplicate_order_card");
  const next = [...order];
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    to < 0 ||
    from >= next.length ||
    to >= next.length
  )
    return next;
  const [card] = next.splice(from, 1);
  next.splice(to, 0, card);
  return next;
}

/** The rubric supplies factual answer keys; model predictions are computed separately. */
export function gradePracticalQuiz(input: {
  placements: Readonly<Record<string, string>>;
  placementKey: Readonly<Record<string, string>>;
  order: readonly string[];
  orderKey: readonly string[];
  repair: string;
  repairKey: string;
  questionCorrect: number;
  questionAvailable: number;
}) {
  const placementIds = Object.keys(input.placementKey);
  if (
    !placementIds.length ||
    !input.orderKey.length ||
    new Set(input.orderKey).size !== input.orderKey.length ||
    !Number.isInteger(input.questionCorrect) ||
    !Number.isInteger(input.questionAvailable) ||
    input.questionAvailable < 1 ||
    input.questionCorrect < 0 ||
    input.questionCorrect > input.questionAvailable
  )
    throw new Error("invalid_practical_rubric");
  const placements = placementIds.map((id) => ({
    id,
    correct: input.placements[id] === input.placementKey[id],
  }));
  const order = input.orderKey.map((id, index) => ({
    id,
    correct: input.order[index] === id,
  }));
  const repairCorrect = input.repair === input.repairKey;
  const correct =
    placements.filter((item) => item.correct).length +
    order.filter((item) => item.correct).length +
    Number(repairCorrect) +
    input.questionCorrect;
  const available =
    placements.length + order.length + 1 + input.questionAvailable;
  return {
    placements,
    order,
    repairCorrect,
    correct,
    available,
    score: correct / available,
  };
}
