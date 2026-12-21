/// <reference types="vite/client" />
// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { GuidancePanel } from "../../../app/src/features/guidance/GuidancePanel";
vi.mock("@learnai/stage/classroom", () => ({ CastArt: () => <span/> }));
vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language: "en" }) }));
it("blocks an active chapter attempt, then restores help on its result page and in practice", () => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  window.location.hash = "#/chapter/1/quiz";
  const host = document.createElement("div"); document.body.append(host); const root = createRoot(host);
  act(() => root.render(<GuidancePanel/>));
  const click = () => act(() => host.querySelector<HTMLButtonElement>(".guidance-trigger")!.click());
  click(); expect(host.querySelector("input")).not.toBeNull();
  act(() => window.dispatchEvent(new CustomEvent("learnai:assessment-status", { detail: true })));
  click(); expect(host.querySelector("input")).toBeNull();
  act(() => window.dispatchEvent(new CustomEvent("learnai:assessment-status", { detail: false })));
  click(); expect(host.querySelector("input")).not.toBeNull();
  act(() => { window.location.hash = "#/lesson/1.1/quiz"; window.dispatchEvent(new HashChangeEvent("hashchange")); window.dispatchEvent(new CustomEvent("learnai:assessment-status", { detail: true })); });
  click(); expect(host.querySelector("input")).not.toBeNull();
  act(() => root.unmount()); host.remove();
});
