// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { EverydayControls } from "../src/features/chapter-01/visual-learning/EverydayBoard";
import { LessonLab } from "../src/features/chapter-01/visual-learning/lab";
import type { Runtime } from "../src/runtime";
vi.mock("../src/runtime", () => ({ text: (key: string) => key }));

test("changing an example pauses the story, compares real outputs and restores the guided example", async () => {
  const lab = new LessonLab();
  lab.action("scene", { number: 7 }, 0);
  lab.action("suggest", { context: "Please bring the" }, 0);
  const resume = vi.fn(),
    pause = vi.fn();
  const runtime = {
    lab,
    player: {
      getState: () => ({ paused: false }),
      pause,
      resume,
      performAction: (
        _target: string,
        name: string,
        args: Record<string, unknown>,
      ) => lab.action(name, args, 0),
    },
  } as unknown as Runtime;
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const render = () =>
    root.render(<EverydayControls runtime={runtime} lab={lab.snapshot()} />);
  const off = lab.subscribe(render);
  try {
    await act(async () => render());
    const find = (text: string) =>
      Array.from(host.querySelectorAll("button")).find(
        (b) => b.textContent === text,
      )!;
    await act(async () => find("Pack your").click());
    expect(pause).toHaveBeenCalledOnce();
    expect(lab.snapshot().suggestions[0].word).toBe("bag");
    const comparison = host.querySelector(".demo-comparison")!;
    expect(comparison.textContent).toContain("Please bring the");
    expect(comparison.textContent).toContain("book");
    expect(comparison.textContent).toContain("bag");
    await act(async () => find("demo.back_story").click());
    expect(lab.snapshot().textContext).toBe("Please bring the");
    expect(lab.snapshot().suggestions[0].word).toBe("book");
    expect(resume).toHaveBeenCalledOnce();
    expect(host.querySelector(".demo-comparison")).toBeNull();
  } finally {
    off();
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
