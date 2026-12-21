import type { Collection, Example } from "./collection";
export type GraphFeature = { name: string; minimum?: number; scale?: number };
export type Encoder = {
  graphFeatures?: GraphFeature[];
  encode: (example: Example) => Float32Array;
  description: string;
  dimensions: number;
};
const words = (text: string) =>
  text.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
/** Every learned vocabulary, range and category is fitted on the training partition only. */
export function fitEncoder(collection: Collection): Encoder {
  const training = collection.examples.filter(
    (example) => example.split === "train",
  );
  if (!training.length) throw Error("no-training-data");
  if (collection.kind === "images" || collection.kind === "audio") {
    const size = training[0].features?.length;
    if (
      !size ||
      collection.examples.some(
        (example) =>
          example.features?.length !== size ||
          example.features.some((value) => !Number.isFinite(value)),
      )
    )
      throw Error("missing-features");
    return {
      dimensions: size,
      description: collection.kind,
      encode: (example) => {
        if (example.features?.length !== size) throw Error("missing-features");
        return Float32Array.from(example.features);
      },
    };
  }
  if (collection.kind === "text") {
    const frequency = new Map<string, number>();
    for (const example of training)
      for (const word of new Set(words(example.text ?? "")))
        frequency.set(word, (frequency.get(word) ?? 0) + 1);
    const vocabulary = [...frequency]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 256)
      .map(([word]) => word);
    if (!vocabulary.length) throw Error("empty-text");
    return {
      graphFeatures: vocabulary.map((name) => ({ name })),
      dimensions: vocabulary.length,
      description: "text",
      encode: (example) => {
        const present = new Set(words(example.text ?? ""));
        return Float32Array.from(vocabulary, (word) =>
          present.has(word) ? 1 : 0,
        );
      },
    };
  }
  const selected = collection.featureColumns ?? [];
  if (!selected.length || selected.includes(collection.target!))
    throw Error("features");
  const transforms = selected.map((column) => {
    const name = collection.columns?.[column] ?? "F" + (column + 1);
    const values = training.map(
      (example) => example.values?.[column]?.trim() ?? "",
    );
    if (
      values.every((value) => value !== "" && Number.isFinite(Number(value)))
    ) {
      let minimum = Infinity,
        maximum = -Infinity;
      for (const value of values) {
        minimum = Math.min(minimum, Number(value));
        maximum = Math.max(maximum, Number(value));
      }
      return {
        features: [{ name, minimum, scale: maximum - minimum || 1 }],
        size: 1,
        encode: (example: Example) => {
          const value = example.values?.[column]?.trim();
          if (!value || !Number.isFinite(Number(value)))
            throw Error("numeric-input");
          return [
            Math.max(
              0,
              Math.min(1, (Number(value) - minimum) / (maximum - minimum || 1)),
            ),
          ];
        },
      };
    }
    const categories = [...new Set(values)].slice(0, 15);
    return {
      features: [...categories, "…"].map((value) => ({
        name: name + " = " + value,
      })),
      size: categories.length + 1,
      encode: (example: Example) => {
        const index = categories.indexOf(
          example.values?.[column]?.trim() ?? "",
        );
        return Array.from({ length: categories.length + 1 }, (_, i) =>
          Number(i === (index < 0 ? categories.length : index)),
        );
      },
    };
  });
  return {
    dimensions: transforms.reduce((sum, transform) => sum + transform.size, 0),
    description: "table",
    graphFeatures: transforms.flatMap<GraphFeature>(
      (transform) => transform.features,
    ),
    encode: (example) =>
      Float32Array.from(
        transforms.flatMap((transform) => transform.encode(example)),
      ),
  };
}
