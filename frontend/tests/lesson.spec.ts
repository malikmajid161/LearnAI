import { test, expect } from "@playwright/test";
test("engine animates parts, learns, pauses, edits the real model and supports Urdu", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) errors.push(m.text());
  });
  await page.goto("/");
  await page.getByLabel("Explain each step").uncheck();
  await expect(page.getByTestId("play")).toBeEnabled();
  await expect(page.locator("canvas")).toHaveCount(1);
  const initial = await page.evaluate(() =>
    window.__learnaiDiagnostics!.read(),
  );
  await page.waitForTimeout(300);
  const animated = await page.evaluate(() =>
    window.__learnaiDiagnostics!.read(),
  );
  expect(animated.motion.abbu.imageAngle).not.toEqual(
    initial.motion.abbu.imageAngle,
  );
  await page.getByLabel("Playback speed").selectOption("2");
  await page.getByTestId("play").click();
  await expect
    .poll(async () => Number(await page.getByTestId("updates").innerText()), {
      timeout: 40000,
    })
    .toBeGreaterThan(2);
  await page.getByTestId("pause").click();
  await expect(page.getByTestId("pause")).toHaveText("Resume");
  await page.waitForTimeout(150);
  const paused = await page.evaluate(() => window.__learnaiDiagnostics!.read());
  await page.waitForTimeout(700);
  const still = await page.evaluate(() => window.__learnaiDiagnostics!.read());
  expect(still.updates).toBe(paused.updates);
  expect(still.motion).toEqual(paused.motion);
  await page.getByTestId("whatif").click();
  await expect(page.getByLabel("Bias", { exact: true })).toBeEnabled();
  await page.getByLabel("Bias", { exact: true }).fill("-2");
  await expect(page.getByTestId("weight-b")).toHaveText("-2.000");
  await page.getByRole("tab", { name: "Test", exact: true }).click();
  await page.getByRole("button", { name: "Predict", exact: true }).click();
  await expect(page.getByTestId("prediction")).toContainText("Bad");
  await page.getByRole("tab", { name: "Examples", exact: true }).click();
  await page
    .getByRole("button", { name: "Apply label & teach", exact: true })
    .click();
  await expect
    .poll(async () => Number(await page.getByTestId("updates").innerText()))
    .toBeGreaterThan(still.updates);
  await page.getByRole("button", { name: "Switch to Urdu" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(
    page.getByRole("heading", { name: "اے آئی کی کلاس میں" }),
  ).toBeVisible();
  await expect(page.locator(".canvas-frame")).toHaveAttribute("dir", "ltr");
  await page.getByRole("button", { name: "Switch to English" }).click();
  await page.getByRole("button", { name: "Learn from my changes" }).click();
  await expect(page.getByTestId("accuracy")).toHaveText("100%", {
    timeout: 90000,
  });
  await expect(
    page.getByText("All training examples are now separated.", { exact: true }),
  ).toBeVisible({ timeout: 30000 });
  await page.waitForTimeout(2000);
  const perf = await page.evaluate(
    () => window.__learnaiDiagnostics!.read().performance,
  );
  console.log("PERFORMANCE", JSON.stringify(perf));
  expect(perf.frames).toBeGreaterThan(120);
  expect(perf.meanFps).toBeGreaterThan(50);
  expect(errors).toEqual([]);
  await page
    .locator(".canvas-frame")
    .screenshot({ path: "../docs/classroom-board.png" });
  await page.screenshot({ path: "../docs/preview.png", fullPage: true });
});
test("bundled production build makes no external requests and works on a small Urdu screen", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (r) => {
    if (
      /^https?:/.test(r.url()) &&
      !r.url().startsWith("http://127.0.0.1:4321")
    )
      external.push(r.url());
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel("Explain each step").uncheck();
  await expect(page.getByTestId("play")).toBeEnabled();
  await page.getByRole("button", { name: "Switch to Urdu" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ur");
  const fits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth + 1,
  );
  expect(fits).toBe(true);
  expect(external).toEqual([]);
});
