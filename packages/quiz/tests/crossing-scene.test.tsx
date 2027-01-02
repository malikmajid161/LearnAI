// @vitest-environment jsdom
// Lesson 1.2 scene: one gold box per counted car, none while the queue drives away, caption shows the real count in both languages.
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { Crossing } from "../../../app/src/features/story-theatre/Crossing";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
async function draw(node: React.ReactElement) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  await act(async () => { root.render(node); });
  return { host, done: () => act(async () => root.unmount()) };
}

it("draws one gold box and one numbered tag per waiting car", async () => {
  for (const n of [0, 1, 7, 12]) {
    const { host, done } = await draw(<Crossing count={n} drive={false} caption={["AI counts ", " cars"]} />);
    expect(host.querySelectorAll('rect[stroke="#ffd23f"]')).toHaveLength(n);
    expect(host.querySelectorAll("use.road-car")).toHaveLength(n);
    expect(host.querySelector("text[font-size='19']")?.textContent ?? "").toBe(n ? "AI counts " + n + " cars" : "");
    await done();
  }
});
it("hides the boxes while the queue drives away and reads right to left in Urdu", async () => {
  const a = await draw(<Crossing count={5} drive={true} caption={["a", "b"]} />);
  expect(a.host.querySelectorAll('rect[stroke="#ffd23f"]')).toHaveLength(0);
  expect(a.host.querySelectorAll("use.drive-car")).toHaveLength(5);
  await a.done();
  const b = await draw(<Crossing count={5} drive={false} rtl caption={["اے آئی کی گنتی: ", " گاڑیاں"]} />);
  expect((b.host.querySelector("text[font-size='19']") as SVGTextElement).style.direction).toBe("rtl");
  await b.done();
});
