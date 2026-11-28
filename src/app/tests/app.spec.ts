import { WorkoutCatalogKeys } from "../../workout/index.js";
import { expect, test } from "./app.fixture.js";

test.describe("App shell", () => {
  test("shows the home menu", async ({ page, app }) => {
    await app.open();
    await app.expectReady();
    await expect(page.getByTestId("home-menu")).toBeVisible();
    await expect(page.getByTestId("home-start")).toBeVisible();
    await expect(page.getByTestId("home-plan")).toBeVisible();
  });

  test("aligns start and run shell back controls", async ({ page, app }) => {
    await app.open();
    await app.expectReady();
    await page.getByTestId("home-start").click();
    await expect(page.getByTestId("workout-start")).toBeVisible();
    const expectSameBackPosition = async (): Promise<void> => {
      const startBackBox = await page.getByTestId("workout-start-back").boundingBox();
      expect(startBackBox).not.toBeNull();

      await page.getByTestId(`workout-start-item-${WorkoutCatalogKeys.Default}`).click();
      await expect(page.getByTestId("workout-run-shell")).toBeVisible();
      const runBackBox = await page.getByTestId("workout-run-back").boundingBox();
      expect(runBackBox).not.toBeNull();
      expect(runBackBox?.x).toBe(startBackBox?.x);
      expect(runBackBox?.y).toBe(startBackBox?.y);

      await page.getByTestId("workout-run-back").click();
      await expect(page.getByTestId("workout-start")).toBeVisible();
      const startBackAgainBox = await page.getByTestId("workout-start-back").boundingBox();
      expect(startBackAgainBox).not.toBeNull();
      expect(startBackAgainBox?.x).toBe(startBackBox?.x);
    };
    await expectSameBackPosition();
  });

  test("loads the workout runner from start", async ({ page, app }) => {
    await app.open();
    await app.expectReady();
    await page.getByTestId("home-start").click();
    await expect(page.getByTestId("workout-start")).toBeVisible();
    await page.getByTestId(`workout-start-item-${WorkoutCatalogKeys.Default}`).click();
    await expect(page.getByTestId("workout-runner")).toBeVisible();
    await expect(page).toHaveURL(/\/run\?workout=default/);
  });

  test("defaults to dark theme and toggles light", async ({ page, app }) => {
    await app.open();
    await app.expectReady();
    await page.goto("/run?workout=default");

    await expect(app.documentRoot).toHaveAttribute("data-theme", "dark");
    await expect(app.themeToggle).toHaveText("☀");

    const titleDark = await page.getByTestId("workout-runner-title").evaluate(
      (el) => getComputedStyle(el).color,
    );
    const pauseDark = await page.getByTestId("workout-controls-pause").evaluate(
      (el) => getComputedStyle(el).color,
    );

    await app.themeToggle.click();
    await expect(app.documentRoot).toHaveAttribute("data-theme", "light");
    await expect(app.themeToggle).toHaveText("☾");

    const titleLight = await page.getByTestId("workout-runner-title").evaluate(
      (el) => getComputedStyle(el).color,
    );
    const pauseLight = await page.getByTestId("workout-controls-pause").evaluate(
      (el) => getComputedStyle(el).color,
    );
    expect(titleLight).not.toBe(titleDark);
    expect(pauseLight).not.toBe(pauseDark);

    await app.themeToggle.click();
    await expect(app.documentRoot).toHaveAttribute("data-theme", "dark");
  });
});
