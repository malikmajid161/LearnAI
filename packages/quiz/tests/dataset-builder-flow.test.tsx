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

async function pictureWorkspace() {
  state.language = "en";
  state.saved = [{ id: "pictures", name: "My pictures", kind: "images", version: 1, updated: 1,
    categories: ["Circles", "Squares"],
    examples: Array.from({ length: 9 }, (_, i) => ({ id: `picture-${i}`, name: `Picture ${i}`, label: i < 8 ? "Circles" : "Squares", data: "data:image/png;base64,AA==" })),
  }];
  const ui = await mount();
  const select = ui.node.querySelector<HTMLSelectElement>('select[aria-label="Or continue a saved dataset"]')!;
  await act(async () => { select.value = "pictures"; select.dispatchEvent(new Event("change", { bubbles: true })); });
  return ui;
}
async function dragPicture(node: HTMLElement) {
  const transfer = { files: [], setData: vi.fn(), effectAllowed: "", dropEffect: "" };
  const dispatch = async (element: Element, type: string) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, "dataTransfer", { value: transfer });
    await act(async () => { element.dispatchEvent(event); });
  };
  await dispatch(node.querySelector('[data-example="picture-0"]')!, "dragstart");
  const target = node.querySelector('[data-category="Squares"]')!;
  const upload = target.querySelector(".dataset-dropzone")!;
  await dispatch(upload, "dragover");
  expect(transfer.dropEffect).toBe("move");
  expect(target.classList.contains("is-receiving")).toBe(true);
  expect(upload.textContent).toContain("Release to move");
  await dispatch(upload, "drop");
  return target;
}
it("makes full categories usable drop targets and confirms a saved move beside its target", async () => {
  const ui = await pictureWorkspace();
  try {
    expect(ui.node.querySelector('[data-category="Circles"]')!.querySelectorAll(".is-draggable")).toHaveLength(6);
    expect(ui.node.querySelectorAll(".dataset-picture-target")).toHaveLength(2);
    const target = await dragPicture(ui.node);
    expect(state.saved[0].examples).toHaveLength(9);
    expect(state.saved[0].examples.find(item => item.id === "picture-0")!.label).toBe("Squares");
    expect(target.querySelector('[data-tone="success"]')!.textContent).toContain("Saved; both counts are updated");
    expect(target.querySelector(".just-moved")).not.toBeNull();
    expect(ui.node.querySelector(".dataset-builder-message")).toBeNull();
  } finally { ui.close(); }
});
it("keeps a failed picture move unchanged and shows the error at the drop target", async () => {
  const ui = await pictureWorkspace();
  state.fail = true;
  try {
    const target = await dragPicture(ui.node);
    expect(state.saved[0].examples.find(item => item.id === "picture-0")!.label).toBe("Circles");
    expect(target.querySelector('[role="alert"]')!.textContent).toContain("Could not save");
    expect(target.querySelector('[data-tone="success"]')).toBeNull();
    expect(ui.node.querySelector(".just-moved")).toBeNull();
  } finally { ui.close(); }
});

it("supports selecting a picture with the keyboard and choosing its destination", async () => {
  const ui = await pictureWorkspace();
  try {
    const picture = ui.node.querySelector<HTMLElement>('[data-example="picture-0"]')!;
    await act(async () => { picture.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); });
    expect(picture.getAttribute("aria-pressed")).toBe("true");
    const destination = ui.node.querySelector<HTMLButtonElement>('[data-category="Squares"] .dataset-picture-target')!;
    await act(async () => destination.click());
    expect(state.saved[0].examples.find(item => item.id === "picture-0")!.label).toBe("Squares");
    expect(ui.node.querySelector('[data-category="Squares"] [data-tone="success"]')).not.toBeNull();
  } finally { ui.close(); }
});
