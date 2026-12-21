// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { finishLab } from "../../../app/src/features/training-lab/workspace-scroll";

it("returns to the workspace start only when finishing, and respects reduced motion", () => {
  const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const heading = document.createElement("h1");
  const main = document.createElement("main");
  main.id = "workspace-main";
  heading.tabIndex = -1;
  main.append(heading);
  document.body.append(main);
  const focus = vi.spyOn(heading, "focus");
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  expect(scroll).not.toHaveBeenCalled();
  finishLab();
  expect(scroll).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
  expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  main.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
