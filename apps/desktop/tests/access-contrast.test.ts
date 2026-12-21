// @vitest-environment jsdom
import accessStyles from "../src/features/access/access.css?inline";
import globalStyles from "../src/styles.css?inline";
import { expect, test } from "vitest";
const css = (source: string) =>
  source
    .replaceAll(":hover", "[data-hover]")
    .replaceAll(":active", "[data-active]")
    .replaceAll(":focus-visible", "[data-focus]");
function contrast(a: string, b: string) {
  const lum = (c: string) => {
    const rgb = c
      .match(/\d+/g)!
      .slice(0, 3)
      .map((n) => {
        const x = Number(n) / 255;
        return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
test("global hover cannot wash out access actions in either stylesheet load order", () => {
  const access = css(accessStyles),
    global = css(globalStyles);
  for (const order of [
    [access, global],
    [global, access],
  ]) {
    const style = document.createElement("style");
    style.textContent = order.join("\n");
    document.head.append(style);
    const host = document.createElement("div");
    host.className = "access-screen";
    host.innerHTML =
      '<section class="access-card"><button class="access-primary">Continue as student</button><div class="access-roles"><button aria-pressed="true">Student</button></div></section>';
    document.body.append(host);
    try {
      for (const button of Array.from(host.querySelectorAll("button")))
        for (const state of ["", "data-hover", "data-focus", "data-active"]) {
          button.removeAttribute("data-hover");
          button.removeAttribute("data-focus");
          button.removeAttribute("data-active");
          if (state) button.setAttribute(state, "");
          const c = getComputedStyle(button);
          expect(contrast(c.color, c.backgroundColor)).toBeGreaterThanOrEqual(
            4.5,
          );
        }
      const primary = host.querySelector(
        ".access-primary",
      ) as HTMLButtonElement;
      primary.disabled = true;
      const c = getComputedStyle(primary);
      expect(c.opacity).toBe("1");
      expect(contrast(c.color, c.backgroundColor)).toBeGreaterThanOrEqual(4.5);
    } finally {
      host.remove();
      style.remove();
    }
  }
});
