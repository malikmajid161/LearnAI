// @vitest-environment jsdom
// The lab component itself, for every lab (locked chapters included, nothing unlocked): renders, responds to its control, shows its visual.
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { experiments } from "../../../app/src/features/story-theatre/experiments";
import { ExperimentView } from "../../../app/src/features/story-theatre/ExperimentView";

let language = "en";
vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language }) }));
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function mount(prefix: string, onChange: () => void) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => { root.render(<ExperimentView prefix={prefix} change={onChange} />); });
  return { host, unmount: () => act(async () => root.unmount()) };
}

for (const lang of ["en", "ur"]) {
  for (const id of Object.keys(experiments)) {
    it(`${id} renders and responds to its control in ${lang}`, async () => {
      language = lang;
      const change = vi.fn();
      const { host, unmount } = await mount(id, change);
      const before = host.querySelector("output")!.textContent;
      expect(before!.length).toBeGreaterThan(0);
      expect(host.querySelector("section")!.getAttribute("dir")).toBe(lang === "ur" ? "rtl" : "ltr");
      const buttons = host.querySelectorAll("fieldset button");
      const slider = host.querySelector<HTMLInputElement>("input[type=range]");
      expect(Boolean(buttons.length) || Boolean(slider)).toBe(true);
      await act(async () => {
        if (buttons.length) (buttons[buttons.length - 1] as HTMLButtonElement).click();
        else {
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
          setter.call(slider, slider!.max);
          slider!.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
      expect(change).toHaveBeenCalled();
      expect(host.querySelector("output")!.textContent!.length).toBeGreaterThan(0);
      if (id === "l52" && lang === "ur") expect(host.querySelector("output")!.textContent).toMatch(/\u2066-?\d[\d.]*\u2069/);
      if (id === "l43") expect(host.querySelectorAll(".live-curves polyline")).toHaveLength(2);
      if (id === "l31" || id === "l33") {
        expect(host.querySelector(".live-ruler")).not.toBeNull();
        expect(host.querySelector(".live-ruler .live-pointer")).not.toBeNull();
      }
      await unmount();
    });
  }
}
