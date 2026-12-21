// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test, vi } from "vitest";
import { AppEntry } from "../src/AppEntry";
vi.mock("../src/App", () => ({
  App: () => <div data-testid="application">Home</div>,
}));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  sessionStorage.clear();
});
async function launch(reduced = false) {
  sessionStorage.setItem(
    "learnai.preview.access.v1",
    JSON.stringify({
      role: "student",
      id: "student01",
      name: "Student",
      classId: "local-class-1",
    }),
  );
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: reduced }));
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => root.render(<AppEntry />));
  return {
    host,
    close: async () => {
      await act(async () => root.unmount());
      host.remove();
    },
  };
}
test("startup shows owner branding without a skip button and enters automatically", async () => {
  const view = await launch();
  try {
    expect(view.host.querySelector(".startup-symbol")).not.toBeNull();
    expect(view.host.querySelector("button")).toBeNull();
    expect(view.host.textContent).toContain("LearnAI");
    expect(view.host.querySelector('[data-testid="application"]')).toBeNull();
    await act(async () => vi.advanceTimersByTime(2700));
    expect(
      view.host.querySelector('[data-testid="application"]')?.textContent,
    ).toBe("Home");
    expect(view.host.querySelector(".guidance-trigger")).not.toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  } finally {
    await view.close();
  }
});
test("reduced-motion users bypass the animated delay", async () => {
  const view = await launch(true);
  try {
    await act(async () => vi.advanceTimersByTime(200));
    expect(
      view.host.querySelector('[data-testid="application"]')?.textContent,
    ).toBe("Home");
  } finally {
    await view.close();
  }
});
