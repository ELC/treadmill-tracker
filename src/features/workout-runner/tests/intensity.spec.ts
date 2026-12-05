import {
  SETTINGS_STORAGE_KEY,
  STORED_SETTINGS_VERSION,
  WorkoutCatalogKeys,
} from "@shared/data";

import { expect, test } from "./workout-runner.fixture.js";

test.describe("Workout intensity", () => {
  test("start page combined step shows labels and passes URL params", async ({
    page,
    workoutStart,
    workoutRunner,
  }) => {
    await page.goto("/start");
    await workoutStart.expectReady();

    const workoutKey = WorkoutCatalogKeys.InclineLadder60;
    await workoutStart.intensityUp(workoutKey).click();
    await expect(workoutStart.speedIntensityLabel(workoutKey)).toHaveText("+1");
    await expect(workoutStart.inclineIntensityLabel(workoutKey)).toHaveText("+1");

    await workoutStart.openRun(workoutKey);
    await workoutRunner.expectReady();
    await expect(page).toHaveURL(/speedIntensity=1/);
    await expect(page).toHaveURL(/inclineIntensity=1/);
    await expect(workoutRunner.currentSpeed).toHaveText("4.1");
    await expect(workoutRunner.currentIncline).toContainText("1%");
  });

  test("runner edit mode adjusts speed only without pausing", async ({
    page,
    workoutRunner,
  }) => {
    await page.goto(
      `/run?workout=${WorkoutCatalogKeys.Default}&speedIntensity=0&inclineIntensity=0`,
    );
    await workoutRunner.expectReady();
    await expect(workoutRunner.status).toBeHidden();

    await workoutRunner.intensityEditButton.click();
    await workoutRunner.currentSpeedIntensityUp.click();
    await expect(workoutRunner.currentSpeed).toHaveText("5.6");
    await expect(workoutRunner.currentIncline).toHaveText(" 0%");
    await expect(workoutRunner.status).toBeHidden();
    await expect(workoutRunner.currentSpeedIntensityUp).toBeVisible();
  });

  test("closing edit mode shows intensity label beside metrics", async ({
    page,
    workoutRunner,
  }) => {
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();
    await workoutRunner.intensityEditButton.click();
    await workoutRunner.currentSpeedIntensityUp.click();
    await workoutRunner.intensityEditButton.click();

    await expect(workoutRunner.currentSpeedIntensityLabel).toHaveText("+1");
    await expect(workoutRunner.currentSpeedIntensityUp).toBeHidden();
  });

  test("ArrowUp applies combined intensity while running", async ({
    page,
    workoutRunner,
  }) => {
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();
    await page.keyboard.press("ArrowUp");
    await expect(workoutRunner.currentSpeed).toHaveText("5.6");
    await expect(workoutRunner.currentIncline).toContainText("1%");
    await expect(page).toHaveURL(/speedIntensity=1/);
  });

  test("edit mode closes when advancing to the next set", async ({
    page,
    workoutRunner,
  }) => {
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();
    await workoutRunner.intensityEditButton.click();
    await expect(workoutRunner.currentSpeedIntensityUp).toBeVisible();

    await workoutRunner.nextButton.click();
    await expect(workoutRunner.currentSpeedIntensityUp).toBeHidden();
  });

  test("idle timeout closes edit mode", async ({ page, workoutRunner }) => {
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();
    await workoutRunner.intensityEditButton.click();
    await expect(workoutRunner.currentSpeedIntensityUp).toBeVisible();

    await page.clock.fastForward("00:31");
    await expect(workoutRunner.currentSpeedIntensityUp).toBeHidden();
  });

  test("idle timeout does not run while paused", async ({
    page,
    workoutRunner,
  }) => {
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();
    await workoutRunner.intensityEditButton.click();
    await workoutRunner.pauseButton.click();
    await page.clock.fastForward("00:45");
    await expect(workoutRunner.currentSpeedIntensityUp).toBeVisible();
  });

  test("shorter settings timeout closes edit mode sooner", async ({
    page,
    workoutRunner,
  }) => {
    await page.addInitScript(
      ({ storageKey, version }) => {
        localStorage.setItem(
          storageKey,
          JSON.stringify({
            version,
            theme: "dark",
            blinkDim: "on",
            blinkAccent: "on",
            intensityEditTimeout: "5",
          }),
        );
      },
      {
        storageKey: SETTINGS_STORAGE_KEY,
        version: STORED_SETTINGS_VERSION,
      },
    );
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();
    await workoutRunner.intensityEditButton.click();
    await page.clock.fastForward("00:06");
    await expect(workoutRunner.currentSpeedIntensityUp).toBeHidden();
  });

  test("restart keeps intensity from URL", async ({ page, workoutRunner }) => {
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.goto(
      `/run?workout=${WorkoutCatalogKeys.E2eShort}&speedIntensity=2&inclineIntensity=1`,
    );
    await workoutRunner.expectReady();
    await page.clock.fastForward("00:05");
    await workoutRunner.completeRestartButton.click();
    await workoutRunner.expectReady();
    await expect(workoutRunner.currentIncline).toContainText("2%");
    await expect(page).toHaveURL(/inclineIntensity=1/);
  });
});