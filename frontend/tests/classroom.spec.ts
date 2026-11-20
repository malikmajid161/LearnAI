import { test, expect } from "@playwright/test";
test("teacher demonstration and student lab share real updates and movable character parts", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByTestId("classroom-watch")).toBeEnabled();
  await page
    .locator("#class-guess")
    .fill("The line will change after a wrong prediction.");
  await page.getByLabel("Playback speed").selectOption("2");
  const first = await page.evaluate(() => window.__learnaiDiagnostics!.read());
  expect(Object.keys(first.motion).sort()).toEqual(["abbu"]);
  await page.getByTestId("classroom-watch").click();
  await expect
    .poll(
      async () => {
        const d = await page.evaluate(() =>
          window.__learnaiDiagnostics!.read(),
        );
        const pose = d.motion.abbu;
        if (!pose.heldSample) return false;
        const mango = d.world.positions[pose.heldSample];
        return Math.hypot(mango.x - pose.hand.x, mango.y - pose.hand.y) < 0.01;
      },
      { timeout: 20000 },
    )
    .toBe(true);
  await page.getByTestId("pause").click();
  await page
    .locator(".canvas-frame")
    .screenshot({ path: "../docs/teacher-pickup.png" });
  await page.getByTestId("pause").click();
  await expect(
    page.getByRole("img", { name: "Training mistake history", exact: true }),
  ).toBeVisible();
  await expect
    .poll(async () => Number(await page.getByTestId("updates").innerText()), {
      timeout: 40000,
    })
    .toBeGreaterThan(2);
  const moving = await page.evaluate(() => window.__learnaiDiagnostics!.read());
  expect(moving.motion.abbu.headAngle).not.toBe(first.motion.abbu.headAngle);
  await page.getByTestId("classroom-lab").click();
  await expect(
    page.getByText("Student's investigation", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Bias", { exact: true })).toBeEnabled();
  const paused = await page.evaluate(() => window.__learnaiDiagnostics!.read());
  await page.waitForTimeout(350);
  expect(
    (await page.evaluate(() => window.__learnaiDiagnostics!.read())).motion,
  ).toEqual(paused.motion);
  await page.getByLabel("Bias", { exact: true }).fill("-2");
  await page.getByRole("button", { name: "Predict", exact: true }).click();
  await expect(page.getByTestId("prediction")).toContainText("Bad");
  await expect(
    page.getByText(
      "Your prediction: The line will change after a wrong prediction.",
      { exact: true },
    ),
  ).toBeVisible();
  await page
    .locator(".canvas-frame")
    .screenshot({ path: "../docs/classroom-board.png" });
});
