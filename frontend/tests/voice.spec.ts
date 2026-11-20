import { test, expect } from "@playwright/test";
test("lesson narration loads locally and the live Roman Urdu explanation follows a real update", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByTestId("play")).toBeEnabled();
  await expect(page.getByLabel("Explain each step")).toBeChecked();
  await page.getByRole("tab", { name: "Samjho", exact: true }).click();
  const audio = page.getByLabel("Lesson explanation voice");
  await expect
    .poll(() =>
      audio.evaluate(
        (a: HTMLAudioElement) =>
          Number.isFinite(a.duration) && a.duration > 5 && a.duration < 30,
      ),
    )
    .toBe(true);
  await expect(
    page.getByRole("heading", { name: "1. Hum kya seekh rahe hain?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Agla →", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "2. Aam board par kahan aata hai?" }),
  ).toBeVisible();
  await page.getByLabel("Playback speed").selectOption("2");
  await page.getByTestId("play").click();
  await expect
    .poll(async () => Number(await page.getByTestId("updates").innerText()), {
      timeout: 40000,
    })
    .toBeGreaterThan(0);
  await expect(page.getByTestId("live-explanation")).toContainText(
    "Error 0 − 1 = -1",
  );
  await expect(page.getByTestId("live-explanation")).toContainText(
    "Rang ke weight mein",
  );
  await expect
    .poll(async () =>
      page.evaluate(() => {
        const v = window.__learnaiDiagnostics!.read().voice;
        return v.playing && v.currentTime > 0.05 && !v.muted && v.volume > 0;
      }),
    )
    .toBe(true);
  const count = await page.getByTestId("updates").innerText();
  await page.waitForTimeout(500);
  expect(await page.getByTestId("updates").innerText()).toBe(count);
  await page.getByTestId("pause").click();
  expect(
    await page.evaluate(
      () => window.__learnaiDiagnostics!.read().voice.playing,
    ),
  ).toBe(false);
  await page.screenshot({ path: "../docs/roman-urdu-classroom.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".mobile-step-explanation")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
});
