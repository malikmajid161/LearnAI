// @vitest-environment jsdom
// Verifies Lesson 1.1 interface language and computed experiment continuity. Owner: Majid.
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import {
  InterfaceProvider,
  InterfaceLanguageSwitch,
} from "../src/InterfaceLanguage";
import { LearningWhatIf } from "../src/features/chapter-01/visual-learning/LearningLayout";
import strings from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/interface.json";

test("changing interface language preserves changed evidence and its computed prediction", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div"),
    root = createRoot(host);
  const onOpen = vi.fn();
  const click = async (label: string) => {
    const control = Array.from(host.querySelectorAll("button")).find(
      (button) => button.textContent === label,
    );
    expect(control).toBeTruthy();
    await act(async () => control!.click());
  };
  try {
    await act(async () =>
      root.render(
        <InterfaceProvider>
          <InterfaceLanguageSwitch />
          <LearningWhatIf onOpen={onOpen} />
        </InterfaceProvider>,
      ),
    );
    await click("English");
    await click(strings.openExperiment.en);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe(
      strings.unknown.en,
    );
    await click(strings.differentDesign.en);
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe(
      strings.usb.en,
    );
    await click("اردو");
    expect(host.textContent).toContain(strings.experimentTitle.ur);
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe(
      strings.usb.ur,
    );
    expect(host.textContent).toContain(strings.measurementLimit.ur);
    await click(strings.incorrectLabel.ur);
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe(
      strings.mouse.ur,
    );
    await click("English");
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe(
      strings.mouse.en,
    );
    expect(host.textContent).toContain(strings.incorrectLabelExplanation.en);
  } finally {
    await act(async () => root.unmount());
    localStorage.clear();
    vi.unstubAllGlobals();
  }
});
