import { describe, expect, test } from "vitest";
import {
  blocking, cleanName, counts, fileProblem, newDataset, problems, splitImages, splitSizes,
  type Dataset, type DatasetImage,
} from "../src/index";

function make(per: Record<string, number>): Dataset {
  const images: DatasetImage[] = [];
  for (const [label, n] of Object.entries(per))
    for (let i = 0; i < n; i++) images.push({ id: `${label}${i}`, label, name: `${label}${i}.png`, data: "x" });
  return { ...newDataset("Fruit", "d1"), categories: Object.keys(per), images };
}

describe("files", () => {
  test("only png, jpeg and webp under the size limit", () => {
    expect(fileProblem({ type: "image/png", size: 1000 })).toBe("");
    expect(fileProblem({ type: "image/gif", size: 1000 })).toBe("unsupported");
    expect(fileProblem({ type: "application/pdf", size: 1000 })).toBe("unsupported");
    expect(fileProblem({ type: "image/jpeg", size: 9_000_000 })).toBe("too-large");
  });
  test("names are trimmed and limited to safe characters", () => {
    expect(cleanName("  Red   apples ")).toBe("Red apples");
    expect(cleanName("سیب")).toBe("سیب");
    expect(cleanName("<b>")).toBeNull();
    expect(cleanName("")).toBeNull();
    expect(cleanName("x".repeat(41))).toBeNull();
  });
});

describe("checks", () => {
  test("needs two categories", () => {
    expect(problems(make({ cat: 12 })).map((p) => p.code)).toContain("few-categories");
  });
  test("fewer than ten pictures only warns; fewer than five blocks", () => {
    const warn = problems(make({ cat: 12, dog: 7 }));
    expect(warn).toContainEqual({ code: "too-few-images", category: "dog", have: 7 });
    expect(blocking(warn).map((p) => p.code)).not.toContain("too-few-images");
    const stop = problems(make({ cat: 12, dog: 4 }));
    expect(stop).toContainEqual({ code: "too-small", category: "dog", have: 4 });
    expect(blocking(stop).map((p) => p.code)).toContain("too-small");
  });
  test("five pictures per category can still be split and used", () => {
    const data = make({ cat: 5, dog: 5 });
    data.images = splitImages(data.images);
    expect(splitSizes(data.images)).toEqual({ train: 6, validation: 2, test: 2 });
    expect(blocking(problems(data))).toEqual([]);
  });
  test("warns, but does not block, when one category is more than twice another", () => {
    const split = { ...make({ cat: 30, dog: 12 }) };
    split.images = splitImages(split.images);
    const found = problems(split);
    expect(found).toContainEqual({ code: "imbalanced", largest: "cat", smallest: "dog" });
    expect(blocking(found)).toEqual([]);
  });
  test("a clean, split dataset has no problems", () => {
    const data = make({ cat: 20, dog: 20 });
    data.images = splitImages(data.images);
    expect(problems(data)).toEqual([]);
    expect(counts(data)).toEqual({ cat: 20, dog: 20 });
  });
  test("an unsplit dataset must be split first", () => {
    expect(problems(make({ cat: 20, dog: 20 }))).toContainEqual({ code: "not-split" });
  });
});

describe("split", () => {
  test("about 70/15/15 with every category in every part", () => {
    const images = splitImages(make({ cat: 20, dog: 20 }).images);
    expect(splitSizes(images)).toEqual({ train: 28, validation: 6, test: 6 });
    for (const label of ["cat", "dog"])
      for (const part of ["train", "validation", "test"])
        expect(images.some((i) => i.label === label && i.split === part)).toBe(true);
  });
  test("is repeatable for the same seed and differs for another", () => {
    const base = make({ cat: 20, dog: 20 }).images;
    const a = splitImages(base, 1).map((i) => i.split).join();
    expect(splitImages(base, 1).map((i) => i.split).join()).toBe(a);
    expect(splitImages(base, 2).map((i) => i.split).join()).not.toBe(a);
  });
  test("never puts one image in two parts", () => {
    const images = splitImages(make({ cat: 15, dog: 15 }).images);
    expect(new Set(images.map((i) => i.id)).size).toBe(30);
    expect(images.every((i) => i.split)).toBe(true);
  });
});
