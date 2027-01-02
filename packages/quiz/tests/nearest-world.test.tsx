// @vitest-environment jsdom
// The 3D stage must never break a lab: without WebGL it hides itself, and it stays out of the accessibility tree.
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import NearestWorld from "../../../app/src/features/story-theatre/NearestWorld";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it("hides itself when WebGL is missing and is decorative only", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const ruler = { max: 12, marks: [[2, "A", 0], [4, "A", 0], [8, "B", 1], [10, "B", 1]] as [number, string, 0 | 1][], now: 5, nearest: [4] };
  await act(async () => { root.render(<NearestWorld ruler={ruler} />); });
  const canvas = host.querySelector("canvas.live-world") as HTMLCanvasElement;
  expect(canvas).not.toBeNull();
  expect(canvas.getAttribute("aria-hidden")).toBe("true");
  expect(canvas.hidden).toBe(true);
  await act(async () => root.unmount());
});

import { lowPower } from "../../../app/src/features/story-theatre/NearestWorld";
it("treats data-saver and weak devices as low power", () => {
  const nav = navigator as unknown as Record<string, unknown>;
  const save = Object.getOwnPropertyDescriptor(navigator, "deviceMemory");
  Object.defineProperty(navigator, "deviceMemory", { value: 2, configurable: true });
  expect(lowPower()).toBe(true);
  Object.defineProperty(navigator, "deviceMemory", { value: 8, configurable: true });
  Object.defineProperty(navigator, "hardwareConcurrency", { value: 8, configurable: true });
  expect(lowPower()).toBe(false);
  if (save) Object.defineProperty(navigator, "deviceMemory", save); else delete nav.deviceMemory;
});
