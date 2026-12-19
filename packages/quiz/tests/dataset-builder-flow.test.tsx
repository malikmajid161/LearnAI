/// <reference types="vite/client" />
// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import type { Collection } from "../../../app/src/features/dataset-builder/collection";
import { DatasetBuilder } from "../../../app/src/features/dataset-builder/DatasetBuilder";
const state = vi.hoisted(() => ({
  language: "en",
  saved: [] as Collection[],
  fail: false,
}));
vi.mock("../../../app/src/InterfaceLanguage", () => ({
  useInterfaceLanguage: () => ({ language: state.language }),
}));
vi.mock("../../../app/src/CourseInterface", () => ({
  CourseHeader: () => <header>LearnAI</header>,
}));
vi.mock("../../../app/src/CourseBack", () => ({
  CourseBack: () => <a href="#/home">Back</a>,
}));
vi.mock("../../../app/src/features/dataset-builder/store", () => ({
  listDatasets: async () =>
    state.saved.map((dataset) => structuredClone(dataset)),
  saveDataset: async (dataset: Collection) => {
    if (state.fail) throw Error("full");
    state.saved = [
      ...state.saved.filter((item) => item.id !== dataset.id),
      structuredClone(dataset),
    ];
  },
  deleteDataset: vi.fn(),
  selectTrainingDataset: vi.fn(),
  shrink: vi.fn(),
  variants: vi.fn(),
  makeSample: vi.fn(),
  SAMPLE_SETS: [],
}));
afterEach(() => {
  state.saved = [];
  state.fail = false;
  vi.unstubAllGlobals();
});
async function mount() {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  HTMLElement.prototype.scrollIntoView = vi.fn();
  const node = document.createElement("div");
  document.body.append(node);
  const root = createRoot(node);
  await act(async () => root.render(<DatasetBuilder />));
  const click = async (text: string) => {
    const button = Array.from(node.querySelectorAll("button")).find((item) =>
      item.textContent?.includes(text),
    );
    if (!button) throw Error("Missing button: " + text);
    await act(async () => button.click());
  };
  const fill = async (
    element: HTMLInputElement | HTMLTextAreaElement,
    value: string,
  ) => {
    const prototype =
      element instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    await act(async () => {
      Object.getOwnPropertyDescriptor(prototype, "value")!.set!.call(
        element,
        value,
      );
      element.dispatchEvent(new Event("input", { bubbles: true }));
    });
  };
  return {
    node,
    click,
    fill,
    close: () => {
      act(() => root.unmount());
      node.remove();
    },
  };
}
it.each(["en", "ur"])(
  "guides a real text dataset through preparation before enabling training in %s",
  async (language) => {
    state.language = language;
    const ui = await mount();
    try {
      expect(ui.node.querySelectorAll(".dataset-type-card")).toHaveLength(4);
      await ui.click(
        language === "en" ? "Sentences, messages" : "جملے، پیغامات",
      );
      await ui.fill(ui.node.querySelector("input")!, "Greetings");
      await ui.click(
        language === "en" ? "Create & continue" : "بنائیں اور آگے چلیں",
      );
      expect(state.saved[0].kind).toBe("text");
      for (const label of ["Greeting", "Question"]) {
        await ui.fill(ui.node.querySelector("input:not([type=file])")!, label);
        await ui.click(language === "en" ? "Add category" : "زمرہ بنائیں");
        const card = Array.from(
          ui.node.querySelectorAll(".dataset-builder-category"),
        ).find((item) => item.querySelector("h3")?.textContent === label)!;
        await ui.fill(
          card.querySelector("textarea")!,
          Array.from(
            { length: 5 },
            (_, index) => label + " sample " + index,
          ).join("\n"),
        );
        await act(async () =>
          Array.from(card.querySelectorAll("button"))
            .find((button) =>
              button.textContent?.includes(
                language === "en"
                  ? "Save these examples"
                  : "یہ مثالیں محفوظ کریں",
              ),
            )!
            .click(),
        );
      }
      expect(state.saved[0].examples).toHaveLength(10);
      expect(
        (
          ui.node.querySelector(
            ".dataset-builder-steps li:last-child button",
          ) as HTMLButtonElement
        ).disabled,
      ).toBe(true);
      await ui.click(language === "en" ? "Check my data" : "میرا ڈیٹا جانچیں");
      await ui.click(
        language === "en"
          ? "Make train / validation / test parts"
          : "ٹریننگ / ویلیڈیشن / ٹیسٹ حصے بنائیں",
      );
      const assigned = state.saved[0].examples;
      expect(
        assigned.filter((example) => example.split === "test"),
      ).toHaveLength(2);
      expect(
        assigned.filter((example) => example.split === "train"),
      ).toHaveLength(6);
      await ui.click(
        language === "en" ? "Continue to training" : "ٹریننگ کی طرف چلیں",
      );
      expect(
        ui.node.querySelector('a[href="#/image-training"]'),
      ).not.toBeNull();
    } finally {
      ui.close();
    }
  },
);
it("does not claim creation or advance the wizard after storage fails", async () => {
  state.language = "en";
  state.fail = true;
  const ui = await mount();
  try {
    await ui.fill(ui.node.querySelector("input")!, "My data");
    await ui.click("Create & continue");
    expect(state.saved).toHaveLength(0);
    expect(ui.node.textContent).toContain("Could not save");
    expect(ui.node.querySelector(".dataset-current")).toBeNull();
    expect(ui.node.querySelectorAll(".dataset-type-card")).toHaveLength(4);
  } finally {
    ui.close();
  }
});
