// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { LiveEvidence } from "../src/features/chapter-01/activity/LiveEvidence";
import {
  act as modelAction,
  type RecognizerState,
} from "@learnai/widgets-sim/recognizer";

test("live evidence changes immediately on teaching, relabelling, removal and query changes without recording a trial", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  const root = createRoot(host);
  let model: RecognizerState = {
    examples: [],
    query: [0.8, 0.9],
    tests: 0,
    prediction: null,
  };
  const render = async () => {
    await act(async () =>
      root.render(<LiveEvidence model={model} lang="en" />),
    );
  };
  try {
    await render();
    expect(
      host.querySelector(".live-prediction strong")?.textContent,
    ).toContain("know");
    model = modelAction(model, {
      type: "teach",
      example: { id: "a", label: "usb", features: [0.8, 0.9] },
    });
    await render();
    expect(host.querySelector(".live-prediction strong")?.textContent).toBe(
      "USB drive",
    );
    model = modelAction(model, { type: "relabel", id: "a", label: "mouse" });
    await render();
    expect(host.querySelector(".live-prediction strong")?.textContent).toBe(
      "Mouse",
    );
    model = modelAction(model, { type: "query", features: [0.1, 0.1] });
    await render();
    expect(
      host.querySelector(".live-prediction strong")?.textContent,
    ).toContain("know");
    model = modelAction(model, { type: "remove", id: "a" });
    await render();
    expect(model.tests).toBe(0);
    expect(model.prediction).toBeNull();
    expect(host.querySelectorAll("svg line")).toHaveLength(0);
  } finally {
    await act(async () => root.unmount());
    vi.unstubAllGlobals();
  }
});
