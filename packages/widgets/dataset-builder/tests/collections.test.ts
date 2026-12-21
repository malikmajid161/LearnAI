import { describe, expect, it } from "vitest";
import {
  assignTable,
  changeCollection,
  collectionFromStored,
  collectionIssues,
  CSV_ROWS,
  exportCSV,
  makeCollection,
  parseCSV,
  practiceCSV,
  splitCollection,
  type Collection,
} from "../../../../app/src/features/dataset-builder/collection";
import { fitEncoder } from "../../../../app/src/features/dataset-builder/encoding";
import { soundFeatures } from "../../../../app/src/features/dataset-builder/audio";
import { trainAndReport } from "../src/ml";

describe("real collection data and CSV boundaries", () => {
  it("reads BOM, quotes, newlines, escaped quotes, semicolons and Unicode", () => {
    expect(
      parseCSV(
        '\uFEFFtext,label\r\n"hello, friend",سلام\r\n"two\nlines with ""quotes""",سوال',
      ),
    ).toEqual({
      columns: ["text", "label"],
      rows: [
        ["hello, friend", "سلام"],
        ['two\nlines with "quotes"', "سوال"],
      ],
    });
    expect(parseCSV("length;label\n12;Small").rows).toEqual([["12", "Small"]]);
    expect(parseCSV('"heading, with, commas";label\n12;Small').columns).toEqual(
      ["heading, with, commas", "label"],
    );
  });
  it.each([
    ["a,a\n1,2", "csv-header"],
    ["a,b\n1,", "csv-cells"],
    ['a,b\n"x"bad,z', "csv-quotes"],
    ['a,b\n"open,z', "csv-quotes"],
  ])("rejects malformed CSV without a partial import", (input, error) => {
    expect(() => parseCSV(input)).toThrow(error);
  });
  it("preserves all 100,000 rows across disjoint, balanced partitions", () => {
    const parsed = parseCSV(practiceCSV(CSV_ROWS));
    expect(parsed.rows).toHaveLength(100000);
    const dataset = splitCollection(
      assignTable(
        makeCollection("Large CSV", "table"),
        parsed.columns,
        parsed.rows,
        2,
      ),
      19,
    );
    expect(collectionIssues(dataset)).toEqual([]);
    expect(new Set(dataset.examples.map((example) => example.id)).size).toBe(
      100000,
    );
    for (const [part, expected] of [
      ["train", 70000],
      ["validation", 15000],
      ["test", 15000],
    ] as const)
      expect(
        dataset.examples.filter((example) => example.split === part),
      ).toHaveLength(expected);
    expect(
      changeCollection(dataset, {
        examples: dataset.examples.slice(1),
      }).examples.every((example) => !example.split),
    ).toBe(true);
  }, 20000);
  it("rejects row and byte overruns rather than sampling them", () => {
    expect(() => parseCSV("x,label\n" + "1,a\n".repeat(CSV_ROWS + 1))).toThrow(
      "csv-rows",
    );
    expect(() => parseCSV("x".repeat(20_000_001))).toThrow("csv-size");
  });
  it("quotes exports and neutralises spreadsheet formulas without changing signed numbers", () => {
    expect(
      parseCSV(
        exportCSV(
          ["text", "label"],
          [
            ["hello, friend", "a"],
            ['two "quotes"', "b"],
          ],
        ),
      ).rows,
    ).toEqual([
      ["hello, friend", "a"],
      ['two "quotes"', "b"],
    ]);
    expect(
      exportCSV(
        ["a", "b"],
        [
          ["=SUM(1)", "+10"],
          ["-cmd", "-2"],
        ],
      ),
    ).toContain("'=SUM(1),+10");
  });
  it("keeps legacy saved pictures and their splits intact", () => {
    const saved = {
      id: "old",
      name: "Leaves",
      categories: ["Healthy"],
      version: 4,
      updated: 1,
      images: [
        {
          id: "one",
          label: "Healthy",
          name: "leaf.jpg",
          data: "data:image/jpeg;base64,test",
          split: "train" as const,
        },
      ],
    };
    const current = collectionFromStored(saved);
    expect(current.kind).toBe("images");
    expect(current.examples).toEqual(saved.images);
    expect(current.version).toBe(4);
  });
  it("keeps generated copies with their original rather than leaking them into a different partition", () => {
    const dataset: Collection = {
      ...makeCollection("Copies", "images"),
      categories: ["a", "b"],
      examples: ["a", "b"].flatMap((label) =>
        Array.from({ length: 5 }, (_, index) => [
          { id: label + index, label, name: "original" },
          {
            id: label + index + "-copy",
            source: label + index,
            label,
            name: "copy",
          },
        ]).flat(),
      ),
    };
    const split = splitCollection(dataset);
    for (const copy of split.examples.filter((example) => example.source))
      expect(copy.split).toBe(
        split.examples.find((example) => example.id === copy.source)!.split,
      );
    const conflicting = {
      ...dataset,
      examples: dataset.examples.map((example, index) =>
        index === 1 ? { ...example, label: "b" } : example,
      ),
    };
    expect(collectionIssues(conflicting)).toContain("related-labels");
  });
});

it("fits numeric ranges and word vocabulary only on training data and excludes the answer", () => {
  const dataset: Collection = {
    ...makeCollection("Table", "table"),
    categories: ["a", "b"],
    columns: ["measurement", "answer"],
    target: 1,
    featureColumns: [0],
    examples: [
      { id: "1", label: "a", name: "1", values: ["10", "a"], split: "train" },
      { id: "2", label: "b", name: "2", values: ["20", "b"], split: "train" },
      { id: "3", label: "b", name: "3", values: ["1000", "b"], split: "test" },
    ],
  };
  const encoder = fitEncoder(dataset);
  expect(encoder.dimensions).toBe(1);
  expect(
    Array.from(
      encoder.encode({
        id: "p",
        name: "p",
        label: "",
        values: ["15", "CHANGED ANSWER"],
      }),
    ),
  ).toEqual([0.5]);
  expect(() => fitEncoder({ ...dataset, featureColumns: [1] })).toThrow(
    "features",
  );
  const text: Collection = {
    ...makeCollection("Words", "text"),
    categories: ["a", "b"],
    examples: [
      { id: "1", name: "1", label: "a", text: "hello سلام", split: "train" },
      { id: "2", name: "2", label: "b", text: "heldoutsecret", split: "test" },
    ],
  };
  const words = fitEncoder(text);
  expect(words.dimensions).toBe(2);
  expect(
    [...words.encode(text.examples[1])].every((value) => value === 0),
  ).toBe(true);
  expect(
    [...words.encode({ ...text.examples[0], text: "سلام" })].reduce(
      (a, b) => a + b,
    ),
  ).toBe(1);
});

it("trains a sound classifier on computed waveform features and predicts a new recording", async () => {
  const tone = (frequency: number, phase: number) =>
    Float32Array.from(
      { length: 4000 },
      (_, index) =>
        0.5 * Math.sin((2 * Math.PI * frequency * index) / 8000 + phase),
    );
  const dataset: Collection = {
    ...makeCollection("Tones", "audio"),
    categories: ["Low", "High"],
    examples: [220, 880].flatMap((frequency, category) =>
      Array.from({ length: 10 }, (_, i) => ({
        id: `${category}-${i}`,
        name: "generated test tone",
        label: category ? "High" : "Low",
        features: soundFeatures(tone(frequency + i, i), 8000),
      })),
    ),
  };
  const split = splitCollection(dataset),
    encoder = fitEncoder(split);
  const parts = { train: [], validation: [], test: [] } as Parameters<
    typeof trainAndReport
  >[0];
  for (const example of split.examples)
    parts[example.split!].push({
      id: example.id,
      label: split.categories.indexOf(example.label),
      x: encoder.encode(example),
    });
  const measured = await trainAndReport(parts, 2, {
    model: "knn",
    neighbours: 1,
    epochs: 1,
    hidden_units: 4,
    seed: 1,
  });
  expect(measured.report.accuracy.test).toBeGreaterThan(0.9);
  const probabilities = measured.model.predict(
    encoder.encode({
      id: "new",
      name: "new",
      label: "",
      features: soundFeatures(tone(884, 0.3), 8000),
    }),
  );
  expect(probabilities[1]).toBeGreaterThan(probabilities[0]);
});
