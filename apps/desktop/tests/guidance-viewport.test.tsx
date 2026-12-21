// @vitest-environment jsdom
// Verifies response-first scrolling and a single conversation viewport. Owner: Majid.
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { GuidancePanel } from "../src/features/guidance/GuidancePanel";

test("suggestions share the conversation scroll region; new answers scroll smoothly to their beginning", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const scroll = vi.fn();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Object.defineProperty(HTMLElement.prototype, "scrollTo", {
    value: scroll,
    configurable: true,
  });
  const host = document.createElement("div"),
    root = createRoot(host);
  window.history.replaceState(null, "", "#/lesson/1.1");
  try {
    await act(async () => root.render(<GuidancePanel />));
    await act(async () =>
      host.querySelector<HTMLButtonElement>(".guidance-trigger")!.click(),
    );
    const conversation = host.querySelector(".guidance-conversation")!;
    expect(
      conversation.contains(host.querySelector(".guidance-suggested")),
    ).toBe(true);
    expect(
      conversation.contains(host.querySelector(".guidance-composer")),
    ).toBe(false);
    const suggestions = host.querySelector<HTMLDetailsElement>("details")!;
    suggestions.open = true;
    await act(async () =>
      host
        .querySelector<HTMLButtonElement>(".guidance-suggestions button")!
        .click(),
    );
    expect(suggestions.open).toBe(false);
    expect(
      host.querySelector(".guidance-response p")?.textContent,
    ).toBeTruthy();
    expect(scroll).toHaveBeenLastCalledWith({ top: 0, behavior: "smooth" });
  } finally {
    await act(async () => root.unmount());
    delete (HTMLElement.prototype as { scrollTo?: unknown }).scrollTo;
    vi.unstubAllGlobals();
  }
});
