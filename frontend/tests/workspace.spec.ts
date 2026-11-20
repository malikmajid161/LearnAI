import { test, expect } from "@playwright/test";
test("desktop experiment fits one screen and sliders update the real prediction without a button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/");
  await page.getByLabel("Explain each step").uncheck();
  await expect(page.getByTestId("play")).toBeEnabled();
  await page.getByLabel("Playback speed").selectOption("2");
  await page.getByTestId("play").click();
  await expect(page.getByTestId("whatif")).toBeEnabled({ timeout: 40000 });
  await page.getByTestId("whatif").click();
  await page.getByLabel("Bias", { exact: true }).fill("-2");
  await expect(page.getByTestId("weight-b")).toHaveText("-2.000");
  for (const name of ["Weights", "Examples", "Test"]) {
    await page.getByRole("tab", { name, exact: true }).click();
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const panel = document.querySelector(".inspector")!;
            const canvas = document
              .querySelector("canvas")!
              .getBoundingClientRect();
            const host = document
              .querySelector(".canvas-frame")!
              .getBoundingClientRect();
            return {
              page:
                document.documentElement.scrollHeight <= window.innerHeight + 1,
              panel: panel.scrollHeight <= panel.clientHeight + 1,
              canvas:
                canvas.left >= host.left - 1 &&
                canvas.right <= host.right + 1 &&
                canvas.bottom <= host.bottom + 1,
            };
          }),
        { timeout: 500 },
      )
      .toEqual({ page: true, panel: true, canvas: true });
  }
  await expect(page.getByTestId("prediction")).toContainText("Bad");
  await page.getByLabel("Color · test", { exact: true }).fill("0.95");
  await expect(
    page.getByText("The real model's score for this mango:"),
  ).toBeVisible();
  await page.getByRole("tab", { name: "Weights", exact: true }).click();
  const started = Date.now();
  await page.getByLabel("Bias", { exact: true }).fill("2");
  await expect(page.getByTestId("weight-b")).toHaveText("2.000");
  console.log("WEIGHT_RESPONSE_MS", Date.now() - started);
  await page.getByRole("tab", { name: "Test", exact: true }).click();
  await expect(page.getByTestId("prediction")).toContainText("Good");
  await page.screenshot({ path: "../docs/compact-workspace.png" });
});
