// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { GuidancePanel } from "../src/features/guidance/GuidancePanel";
import { retrieveGuidance } from "@learnai/progress/guidance";
import knowledge from "../../../content/chapters/ch01_what_is_ai/chatbot/knowledge.json";

test("every suggested question retrieves its own bilingual knowledge entry", () => {
  for (const entry of knowledge)
    for (const lang of ["en", "ur"] as const) {
      expect(
        retrieveGuidance(knowledge, {
          query: entry.question[lang],
          lang,
          chapter: 1,
          assessment: false,
        }),
      ).toMatchObject({ status: "found", source: entry.id });
    }
});

test("guidance gives a hint then explanation, clears on assessment navigation and locks retrieval", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  window.history.replaceState(null, "", "#/lesson/1.1");
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const button = (value: string) =>
    Array.from(host.querySelectorAll<HTMLButtonElement>("button")).find(
      (item) => item.textContent?.includes(value),
    )!;
  const click = async (element: HTMLElement) => {
    await act(async () => element.click());
  };
  try {
    await act(async () => root.render(<GuidancePanel />));
    await click(button("Learning help"));
    await click(button("Why can a wrong label"));
    expect(host.textContent).toContain("Inspect the name attached");
    expect(host.textContent).not.toContain("a nearby USB can be called");
    await click(button("Explain with an example"));
    expect(host.textContent).toContain("a nearby USB can be called");
    expect(host.textContent).toContain("1.labels");
    await act(async () => {
      window.history.replaceState(null, "", "#/chapter/1/quiz");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(host.querySelector("section")).toBeNull();
    await click(button("Learning help"));
    expect(host.textContent).toContain("unavailable during a scored quiz");
    expect(host.querySelector("input")).toBeNull();
    expect(host.textContent).not.toContain("a nearby USB can be called");
    await act(async () => {
      window.history.replaceState(null, "", "#/lesson/1.1");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    await click(button("Learning help"));
    expect(host.querySelector<HTMLInputElement>("input")?.value).toBe("");
    expect(host.textContent).not.toContain("1.labels");
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});

test("basic AI questions retrieve the definition rather than a rule-filter hint", () => {
  for (const query of ["What is AI?", "AI", "Explain AI"])
    expect(
      retrieveGuidance(knowledge, {
        query,
        lang: "en",
        chapter: 1,
        assessment: false,
      }),
    ).toMatchObject({ status: "found", source: "1.ai" });
  expect(
    retrieveGuidance(knowledge, {
      query: "AI kya hai?",
      lang: "ur",
      chapter: 1,
      assessment: false,
    }),
  ).toMatchObject({
    status: "found",
    source: "1.ai",
    hint: expect.stringContaining("artificial intelligence"),
  });
});
