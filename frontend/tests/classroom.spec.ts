import { test, expect } from "@playwright/test";
test("teacher demonstration and student lab share real updates and movable character parts", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Explain each step").uncheck();
  await page.locator(".guide-drawer > summary").click();
  await expect(page.getByTestId("classroom-watch")).toBeEnabled();
  await page
    .locator("#class-guess")
    .fill("The line will change after a wrong prediction.");
  await page.getByLabel("Playback speed").selectOption("2");
  const first = await page.evaluate(() => window.__learnaiDiagnostics!.read());
  expect(Object.keys(first.motion).sort()).toEqual(["abbu"]);
  await page.getByTestId("classroom-watch").click();
  expect(first.motion.abbu.renderedLayers).toBe(1);
  await expect(
    page.getByRole("img", {
      name: "Training mistake history",
      exact: true,
      includeHidden: true,
    }),
  ).toHaveCount(1);
  await expect
    .poll(async () => Number(await page.getByTestId("updates").innerText()), {
      timeout: 40000,
    })
    .toBeGreaterThan(2);
  const moving = await page.evaluate(() => window.__learnaiDiagnostics!.read());
  expect(moving.motion.abbu.imageAngle).not.toBe(first.motion.abbu.imageAngle);
  await page.locator(".guide-drawer > summary").click();
  await page.getByTestId("classroom-lab").click();
  await expect(
    page.getByText("Student's investigation", { exact: true }),
  ).toHaveCount(1);
  await expect(page.getByLabel("Bias", { exact: true })).toBeEnabled();
  const paused = await page.evaluate(() => window.__learnaiDiagnostics!.read());
  await page.waitForTimeout(350);
  expect(
    (await page.evaluate(() => window.__learnaiDiagnostics!.read())).motion,
  ).toEqual(paused.motion);
  await page.getByLabel("Bias", { exact: true }).fill("-2");
  await page.getByRole("tab", { name: "Test", exact: true }).click();
  await page.getByRole("button", { name: "Predict", exact: true }).click();
  await expect(page.getByTestId("prediction")).toContainText("Bad");
  await page.locator(".guide-drawer > summary").click();
  await expect(
    page.getByText(
      "Your prediction: The line will change after a wrong prediction.",
      { exact: true },
    ),
  ).toBeVisible();
  await page.locator(".guide-drawer > summary").click();
  await page
    .locator(".canvas-frame")
    .screenshot({ path: "../docs/classroom-board.png" });
});
