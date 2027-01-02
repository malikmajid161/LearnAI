// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { LiveMoment } from "../../../app/src/features/story-theatre/LiveMoment";

vi.mock("../../../app/src/InterfaceLanguage", () => ({ useInterfaceLanguage: () => ({ language: "en" }) }));
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it("1.2 moment: the celebration appears only when the goal is reached and goes away when it is left", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => { root.render(<LiveMoment prefix="l12" resume={() => {}} />); });
  const plus = () => [...host.querySelectorAll("button")].find((b) => b.textContent?.startsWith("+"))!;
  const minus = () => [...host.querySelectorAll("button")].find((b) => b.textContent?.startsWith("−"))!;
  expect(host.querySelector(".moment-burst")).toBeNull();
  for (let i = 0; i < 4; i++) await act(async () => { plus().click(); });
  expect(host.querySelector(".moment-goal")!.textContent).toContain("Challenge complete");
  expect(host.querySelectorAll(".moment-burst i")).toHaveLength(18);
  expect(host.querySelector(".moment-burst")!.getAttribute("aria-hidden")).toBe("true");
  await act(async () => { minus().click(); });
  expect(host.querySelector(".moment-burst")).toBeNull();
  expect(host.querySelector(".moment-goal")!.textContent).not.toContain("complete");
  await act(async () => root.unmount());
});
