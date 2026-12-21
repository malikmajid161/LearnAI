// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { ModelDiagram } from "../../../../app/src/features/image-training/ModelDiagram";

it("explores fitted splits, changes trees and resets the path", () => {
  Object.assign(globalThis, { React, IS_REACT_ACT_ENVIRONMENT: true });
  const host = document.createElement("div");
  const root = createRoot(host);
  act(() =>
    root.render(
      <ModelDiagram
        ur={false}
        labels={["Pear", "Apple"]}
        graph={{
          kind: "random_forest",
          trees: [
            [
              [2, 0.3, 1, 2, 0],
              [-1, 0, -1, -1, 0],
              [-1, 0, -1, -1, 1],
            ],
            [[-1, 0, -1, -1, 1]],
          ],
        }}
      />,
    ),
  );
  expect(host.querySelector(".md-root")?.textContent).toContain("F3 ≤ 0.3");
  act(() => host.querySelector<HTMLButtonElement>(".md-fork button")!.click());
  expect(host.querySelector(".md-root")?.textContent).toContain("Pear");
  const select = host.querySelector("select")!;
  act(() => {
    select.value = "1";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  expect(host.querySelector(".md-root")?.textContent).toContain("Apple");
  act(() => root.unmount());
});
