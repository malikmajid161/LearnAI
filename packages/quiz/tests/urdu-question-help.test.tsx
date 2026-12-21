/// <reference types="vite/client" />
// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { UrduQuestionHelp } from "../../../app/src/features/assessment/UrduQuestionHelp";
vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language: "ur" }) }));
it("keeps Urdu wording optional, RTL, and closed again on the next question", () => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  const host = document.createElement("div"); document.body.append(host);
  const root = createRoot(host);
  act(() => root.render(<UrduQuestionHelp questionId="one" text="سوال کی عبارت"/>));
  const detail = host.querySelector("details")!;
  expect(detail.open).toBe(false); expect(detail.dir).toBe("rtl"); expect(detail.lang).toBe("ur");
  expect(host.querySelector("summary")?.textContent).toContain("اردو");
  detail.open = true;
  act(() => root.render(<UrduQuestionHelp questionId="two" text="اگلا سوال"/>));
  expect(host.querySelector("details")!.open).toBe(false);
  expect(host.textContent).not.toContain("سوال کی عبارت");
  act(() => root.unmount()); host.remove();
});
