// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { Explore } from "../src/features/chapter-01/activity/Explore";
import type { Runtime } from "../src/runtime";
vi.mock("../src/runtime", () => ({ text: (key: string) => key }));
test("all four challenges advance through real controls, including next object, repair and final retest", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const runtime = {
    audio: {
      stop: vi.fn(),
      playReaction: vi.fn(),
      speaker: () => null,
      mouthPose: () => "rest",
    },
    player: { getState: () => ({ lang: "en" }) },
  } as unknown as Runtime;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const get = <T extends HTMLElement>(selector: string) => {
    const el = host.querySelector<T>(selector);
    expect(el, selector).not.toBeNull();
    return el!;
  };
  const click = async (selector: string) => {
    const b = get<HTMLButtonElement>(selector);
    expect(b.disabled, selector).not.toBe(true);
    await act(async () => b.click());
  };
  const run = async (guess: string) => {
    await click(`[data-guess="${guess}"]`);
    await click('[data-control="predict"]');
  };
  const teach = async (id: string) => {
    await click(`[data-teaching="${id}"]`);
    await click('[data-control="add-example"]');
  };
  const next = () => click('[data-control="next-mission"]');
  try {
    await act(async () => root.render(<Explore runtime={runtime} />));
    expect(
      get<HTMLButtonElement>('[data-control="next-mission"]').disabled,
    ).toBe(true);
    expect(
      get<HTMLButtonElement>('[data-control="next-object"]').disabled,
    ).toBe(true);
    for (const id of ["metal", "plastic", "mouse-example"]) await teach(id);
    await run("usb");
    await click('[data-control="next-object"]');
    expect(
      get('[data-test-object="test-mouse"]').getAttribute("aria-pressed"),
    ).toBe("true");
    await run("mouse");
    await next();
    expect(get('[data-mission="1"]').getAttribute("aria-current")).toBe("step");
    await run("usb");
    const wrong = Array.from(
      host.querySelectorAll<HTMLSelectElement>(".editable-examples select"),
    ).find(
      (s) =>
        s.value === "mouse" &&
        s.closest("article")!.getAttribute("data-example") !== "mouse-example",
    )!;
    expect(wrong.disabled).toBe(false);
    await act(async () => {
      wrong.value = "usb";
      wrong.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await run("usb");
    await next();
    await run("mouse");
    await click('[data-control="remove-mouse"]');
    await run("unknown");
    await click('[data-control="restore-mouse"]');
    await run("mouse");
    await next();
    for (let i = 0; i < 5; i++) {
      await run(i === 2 || i === 3 ? "mouse" : i === 4 ? "unknown" : "usb");
      if (i < 4) await click('[data-control="next-object"]');
    }
    expect(host.querySelector(".score-card strong")!.textContent).toBe("4 / 5");
    await click(".score-card button");
    await teach("compact-example");
    await click('[data-test-object="test-metal"]');
    for (let i = 0; i < 5; i++) {
      await run(i === 2 || i === 3 ? "mouse" : "usb");
      if (i < 4) await click('[data-control="next-object"]');
    }
    expect(host.querySelector(".score-card strong")!.textContent).toBe("5 / 5");
    expect(host.querySelector(".challenge-progress")!.textContent).toContain(
      "4 / 4",
    );
    await click('[data-mission="0"]');
    expect(
      get<HTMLButtonElement>('[data-control="next-mission"]').disabled,
    ).toBe(false);
    await next();
    expect(get('[data-mission="1"]').getAttribute("aria-current")).toBe("step");
  } finally {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
