import {
  BlinkPreference,
  SETTINGS_STORAGE_KEY,
  STORED_SETTINGS_VERSION,
  ThemePreference,
  WorkoutCatalogKeys,
} from "@shared/data";
import { expect, test } from "./workout-runner.fixture.js";

test.describe("Workout runner", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await expect(page).toHaveURL(
      new RegExp(`/run[?&]workout=${WorkoutCatalogKeys.Default}(?:&|$)`),
    );
  });

  test("shows current and upcoming set settings from the default workout", async ({
    workoutRunner,
  }) => {
    await workoutRunner.expectReady();

    await expect(workoutRunner.sessionElapsed).toHaveText("0:02", {
      timeout: 5_000,
    });

    await expect(workoutRunner.title).toHaveText("Starter intervals");
    await expect(workoutRunner.status).toBeHidden();
    await workoutRunner.expectCurrentSet("Warm up");
    await expect(workoutRunner.currentSpeed).toHaveText("5.5");
    await expect(workoutRunner.currentIncline).toHaveText(" 0%");
    await workoutRunner.expectUpcomingSet("Interval 1");
    await expect(workoutRunner.upcomingSpeed).toHaveText("9.9");
    await expect(workoutRunner.upcomingSpeed).toHaveAttribute(
      "data-upcoming-change",
      "true",
    );
    await expect(workoutRunner.upcomingIncline).toHaveAttribute(
      "data-upcoming-change",
      "true",
    );
    await expect(workoutRunner.upcomingDuration).toHaveText("2:00");
  });

  test("requests screen wake lock while running and releases when paused", async ({
    page,
    workoutRunner,
  }) => {
    await page.addInitScript(() => {
      type WakeLockTestState = {
        active: boolean;
        requestCount: number;
        releaseCount: number;
      };
      const state: WakeLockTestState = {
        active: false,
        requestCount: 0,
        releaseCount: 0,
      };
      Object.defineProperty(navigator, "wakeLock", {
        configurable: true,
        value: {
          request: async () => {
            state.active = true;
            state.requestCount += 1;
            return {
              released: false,
              release: async () => {
                state.active = false;
                state.releaseCount += 1;
              },
              addEventListener: () => {},
              removeEventListener: () => {},
            };
          },
        },
      });
      (window as unknown as { __wakeLockTestState: WakeLockTestState }).__wakeLockTestState =
        state;
    });
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();

    await expect
      .poll(async () =>
        page.evaluate(() => {
          const win = window as Window & {
            __wakeLockTestState?: { active: boolean; requestCount: number };
          };
          return win.__wakeLockTestState?.active === true;
        }),
      )
      .toBe(true);

    await workoutRunner.pauseButton.click();

    await expect
      .poll(async () =>
        page.evaluate(() => {
          const win = window as Window & {
            __wakeLockTestState?: { active: boolean; releaseCount: number };
          };
          return (
            win.__wakeLockTestState?.active === false &&
            (win.__wakeLockTestState?.releaseCount ?? 0) >= 1
          );
        }),
      )
      .toBe(true);
  });

  test("keeps counting while timers are suspended (locked screen)", async ({
    page,
    workoutRunner,
  }) => {
    await page.clock.install();
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();

    // Fires each due timer at most once, like a closed lid or locked phone.
    await page.clock.fastForward("10:00");

    await workoutRunner.expectCurrentSet("Interval 2");
    await expect(workoutRunner.sessionElapsed).toHaveText(/^10:0\d$/);
  });

  test("shows set indicators above session controls", async ({
    workoutRunner,
    page,
  }) => {
    await workoutRunner.expectReady();
    await workoutRunner.pauseButton.click();

    await expect(workoutRunner.setIndicators).toBeVisible();
    await expect(page.getByTestId("workout-set-indicator-0")).toHaveAttribute(
      "data-indicator-state",
      "current",
    );
    await expect(page.getByTestId("workout-set-indicator-4")).toHaveAttribute(
      "data-indicator-state",
      "upcoming",
    );

    await workoutRunner.nextButton.click();
    await expect(page.getByTestId("workout-set-indicator-0")).toHaveAttribute(
      "data-indicator-state",
      "completed",
    );
    await expect(page.getByTestId("workout-set-indicator-1")).toHaveAttribute(
      "data-indicator-state",
      "current",
    );
  });

  test("pauses and resumes the session", async ({ workoutRunner }) => {
    await workoutRunner.expectReady();

    await workoutRunner.pauseButton.click();
    await expect(workoutRunner.status).toHaveText("PAUSED");
    await expect(workoutRunner.pauseButton).toHaveAttribute("aria-label", "Resume");
    await expect(workoutRunner.pauseButton).toHaveAttribute("aria-pressed", "true");

    await workoutRunner.pauseButton.click();
    await expect(workoutRunner.status).toBeHidden();
    await expect(workoutRunner.pauseButton).toHaveAttribute("aria-label", "Pause");
    await expect(workoutRunner.pauseButton).toHaveAttribute("aria-pressed", "false");
  });

  test("shows completion summary after the final set", async ({
    page,
    workoutRunner,
  }) => {
    await page.goto(
      `/run?workout=${encodeURIComponent(WorkoutCatalogKeys.E2eShort)}`,
    );
    await workoutRunner.expectReady();

    await expect(workoutRunner.title).toHaveText("E2E sprint");
    await expect(workoutRunner.completePanel).toBeVisible({ timeout: 10_000 });
    await expect(workoutRunner.setIndicators).toBeHidden();
    await expect(workoutRunner.completeTotalTime).toHaveText("0:02");
    await expect(workoutRunner.completeTotalDistance).toHaveText("0.0 km");
    await expect(workoutRunner.completeAverageSpeed).toHaveText("9.9");
    await expect(workoutRunner.completeAverageIncline).toHaveText("1.0%");

    await workoutRunner.completeRestartButton.click();
    await expect(workoutRunner.completePanel).toHaveCount(0);
    await expect(workoutRunner.setIndicators).toBeVisible();
    await workoutRunner.expectCurrentSet("Sprint");
  });

  test("returns to the last set from completion via back", async ({
    page,
    workoutRunner,
  }) => {
    await page.goto(
      `/run?workout=${encodeURIComponent(WorkoutCatalogKeys.E2eShort)}`,
    );
    await workoutRunner.expectReady();
    await expect(workoutRunner.completePanel).toBeVisible({ timeout: 10_000 });

    await workoutRunner.completeBackButton.click();
    await expect(workoutRunner.completePanel).toHaveCount(0);
    await expect(workoutRunner.status).toHaveText("PAUSED");
    await workoutRunner.expectCurrentSet("Sprint");
    await expect(page.getByTestId("workout-controls")).toBeVisible();
  });

  test("keyboard shortcuts mirror footer controls", async ({
    workoutRunner,
    page,
  }) => {
    await workoutRunner.expectReady();

    await page.keyboard.press(" ");
    await expect(workoutRunner.status).toHaveText("PAUSED");

    await page.keyboard.press(" ");
    await expect(workoutRunner.status).toBeHidden();

    await page.keyboard.press(" ");
    await expect(workoutRunner.status).toHaveText("PAUSED");

    await page.keyboard.press("ArrowRight");
    await workoutRunner.expectCurrentSet("Interval 1");

    await page.keyboard.press("ArrowLeft");
    await workoutRunner.expectCurrentSet("Warm up");
  });

  test("double-tap toggles pause on the runner surface", async ({
    workoutRunner,
  }) => {
    await workoutRunner.expectReady();
    await expect(workoutRunner.status).toBeHidden();

    await workoutRunner.gestureSurface.evaluate((el) => {
      const x = 200;
      const y = 400;
      const tap = (): void => {
        const touch = new Touch({
          identifier: 1,
          target: el,
          clientX: x,
          clientY: y,
        });
        el.dispatchEvent(
          new TouchEvent("touchstart", {
            bubbles: true,
            cancelable: true,
            touches: [touch],
          }),
        );
        el.dispatchEvent(
          new TouchEvent("touchend", {
            bubbles: true,
            cancelable: true,
            changedTouches: [touch],
          }),
        );
      };
      tap();
      tap();
    });

    await expect(workoutRunner.status).toHaveText("PAUSED");

    await workoutRunner.gestureSurface.evaluate((el) => {
      const x = 200;
      const y = 400;
      const tap = (): void => {
        const touch = new Touch({
          identifier: 1,
          target: el,
          clientX: x,
          clientY: y,
        });
        el.dispatchEvent(
          new TouchEvent("touchstart", {
            bubbles: true,
            cancelable: true,
            touches: [touch],
          }),
        );
        el.dispatchEvent(
          new TouchEvent("touchend", {
            bubbles: true,
            cancelable: true,
            changedTouches: [touch],
          }),
        );
      };
      tap();
      tap();
    });

    await expect(workoutRunner.status).toBeHidden();
  });

  test("does not highlight metrics on initial load", async ({ workoutRunner }) => {
    await workoutRunner.expectReady();
    await workoutRunner.expectNotHighlighted(workoutRunner.currentTime);
    await workoutRunner.expectNotHighlighted(workoutRunner.currentSpeed);
    await workoutRunner.expectNotHighlighted(workoutRunner.currentIncline);
  });

  test("highlights duration and changed speed and incline on next", async ({
    workoutRunner,
  }) => {
    await workoutRunner.expectReady();
    await workoutRunner.pauseButton.click();
    await workoutRunner.nextButton.click();
    await workoutRunner.expectCurrentSet("Interval 1");
    await workoutRunner.expectHighlighted(workoutRunner.currentTime);
    await workoutRunner.expectHighlighted(workoutRunner.currentSpeed);
    await workoutRunner.expectHighlighted(workoutRunner.currentIncline);
  });

  test("highlights metrics again on previous", async ({ workoutRunner }) => {
    await workoutRunner.expectReady();
    await workoutRunner.pauseButton.click();
    await workoutRunner.nextButton.click();
    await workoutRunner.previousButton.click();
    await workoutRunner.expectHighlighted(workoutRunner.currentTime);
    await workoutRunner.expectHighlighted(workoutRunner.currentSpeed);
    await workoutRunner.expectHighlighted(workoutRunner.currentIncline);
  });

  test("highlights incline but not speed when only incline changes", async ({
    page,
    workoutRunner,
  }) => {
    await page.clock.install();
    await page.goto(
      `/run?workout=${encodeURIComponent(WorkoutCatalogKeys.ProgressiveInclineWalk60)}`,
    );
    await workoutRunner.expectReady();
    await workoutRunner.pauseButton.click();
    await workoutRunner.nextButton.click();
    await workoutRunner.expectCurrentSet("02 Easy 0%");

    await workoutRunner.pauseButton.click();
    await page.clock.fastForward("00:02:00");

    await workoutRunner.expectCurrentSet("03 Incline 2%");
    await workoutRunner.expectHighlighted(workoutRunner.currentTime);
    await workoutRunner.expectNotHighlighted(workoutRunner.currentSpeed);
    await workoutRunner.expectHighlighted(workoutRunner.currentIncline);
  });

  test("applies blink animation when alerts are enabled", async ({
    workoutRunner,
  }) => {
    await workoutRunner.expectReady();
    await workoutRunner.pauseButton.click();
    await workoutRunner.nextButton.click();

    const animationName = await workoutRunner.currentTime.evaluate((el) =>
      getComputedStyle(el).animationName,
    );
    expect(animationName).toBe("blink-transition");
  });

  test("omits blink animation when both alerts are disabled", async ({
    page,
    workoutRunner,
  }) => {
    await page.addInitScript(
      ({ key, payload }) => {
        window.localStorage.setItem(key, payload);
      },
      {
        key: SETTINGS_STORAGE_KEY,
        payload: JSON.stringify({
          version: STORED_SETTINGS_VERSION,
          theme: ThemePreference.Dark,
          blinkDim: BlinkPreference.Off,
          blinkAccent: BlinkPreference.Off,
        }),
      },
    );
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();
    await workoutRunner.pauseButton.click();
    await workoutRunner.nextButton.click();

    const animationName = await workoutRunner.currentTime.evaluate((el) =>
      getComputedStyle(el).animationName,
    );
    expect(animationName).toBe("none");
  });

  test("pauses highlight animation while session is paused", async ({
    workoutRunner,
  }) => {
    await workoutRunner.expectReady();
    await workoutRunner.nextButton.click();
    await workoutRunner.pauseButton.click();

    const playState = await workoutRunner.currentTime.evaluate((el) =>
      getComputedStyle(el).animationPlayState,
    );
    expect(playState).toBe("paused");
  });

  test("hides set names in the runner panels", async ({
    workoutRunner,
    page,
  }) => {
    await workoutRunner.expectReady();

    await expect(
      page.getByTestId("set-panel-current-name"),
    ).toHaveCount(0);
    await expect(
      page.getByTestId("set-panel-upcoming-name"),
    ).toHaveCount(0);
    await expect(workoutRunner.upcomingPanel).not.toContainText("Next:");
    await expect(workoutRunner.currentPanel).not.toContainText("Warm up");
    await expect(workoutRunner.upcomingDuration).toBeVisible();

    for (let step = 0; step < 4; step += 1) {
      await workoutRunner.pauseButton.click();
      await workoutRunner.nextButton.click();
    }

    await expect(workoutRunner.upcomingDuration).toBeHidden();
    await expect(workoutRunner.upcomingEmpty).toHaveText(
      "Last set — finish strong",
    );
  });

  test("moves to the next and previous set", async ({ workoutRunner }) => {
    await workoutRunner.expectReady();

    await workoutRunner.pauseButton.click();

    await expect(workoutRunner.previousButton).toBeDisabled();
    await workoutRunner.nextButton.click();

    await workoutRunner.expectCurrentSet("Interval 1");
    await workoutRunner.expectUpcomingSet("Recovery");
    await expect(workoutRunner.previousButton).toBeEnabled();

    const elapsedBeforePrevious =
      await workoutRunner.sessionElapsed.textContent();

    await workoutRunner.previousButton.click();
    await workoutRunner.expectCurrentSet("Warm up");
    await expect(workoutRunner.sessionElapsed).toHaveText(
      elapsedBeforePrevious ?? "",
    );
  });

});
