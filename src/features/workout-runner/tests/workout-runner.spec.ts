import {
  BlinkPreference,
  SETTINGS_STORAGE_KEY,
  STORED_SETTINGS_VERSION,
  ThemePreference,
  WorkoutCatalogKeys,
} from "@shared/data";

import { expect, test } from "../../../tests/fixtures.js";

test.describe("Workout runner", () => {
  test.beforeEach(async ({ device, workoutRunner }) => {
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await expect
      .poll(() => device.path())
      .toMatch(new RegExp(`/run[?&]workout=${WorkoutCatalogKeys.Default}(?:&|$)`));
    await workoutRunner.waitUntilReady();
  });

  test("shows current and upcoming set settings from the default workout", async ({
    workoutRunner,
  }) => {
    await expect
      .poll(() => workoutRunner.sessionElapsed(), { timeout: 5_000 })
      .toBe("0:02");

    const title = await workoutRunner.title();
    const statusText = await workoutRunner.statusText();
    const currentSetName = await workoutRunner.currentSetName();
    const currentSpeed = await workoutRunner.currentSpeed();
    const currentIncline = await workoutRunner.currentIncline();
    const upcomingSetName = await workoutRunner.upcomingSetName();
    const upcomingSpeed = await workoutRunner.upcomingSpeed();
    const upcomingSpeedChanges = await workoutRunner.doesUpcomingSpeedChange();
    const upcomingInclineChanges =
      await workoutRunner.doesUpcomingInclineChange();
    const upcomingDuration = await workoutRunner.upcomingDuration();

    expect(title).toBe("Starter intervals");
    expect(statusText).toBeNull();
    expect(currentSetName).toBe("Warm up");
    expect(currentSpeed).toBe("5.5");
    expect(currentIncline).toBe(" 0%");
    expect(upcomingSetName).toBe("Interval 1");
    expect(upcomingSpeed).toBe("9.9");
    expect(upcomingSpeedChanges).toBe(true);
    expect(upcomingInclineChanges).toBe(true);
    expect(upcomingDuration).toBe("2:00");
  });

  test("requests screen wake lock while running and releases when paused", async ({
    wakeLock,
    workoutRunner,
  }) => {
    await expect.poll(() => wakeLock.isHeld()).toBe(true);

    await workoutRunner.pause();

    await expect.poll(() => wakeLock.isHeld()).toBe(false);
    await expect.poll(() => wakeLock.releaseCount()).toBeGreaterThanOrEqual(1);
  });

  test("keeps counting while timers are suspended (locked screen)", async ({
    device,
    workoutRunner,
  }) => {
    await device.installClock();
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();

    await device.fastForwardClock("10:00");

    await expect.poll(() => workoutRunner.currentSetName()).toBe("Interval 2");
    await expect.poll(() => workoutRunner.sessionElapsed()).toMatch(/^10:0\d$/);
  });

  test("shows set indicators above session controls", async ({
    workoutRunner,
  }) => {
    await workoutRunner.pause();

    const indicatorsVisible = await workoutRunner.areSetIndicatorsVisible();
    const firstIndicator = await workoutRunner.setIndicatorState(0);
    const lastIndicator = await workoutRunner.setIndicatorState(4);
    expect(indicatorsVisible).toBe(true);
    expect(firstIndicator).toBe("current");
    expect(lastIndicator).toBe("upcoming");

    await workoutRunner.next();
    await expect.poll(() => workoutRunner.setIndicatorState(0)).toBe("completed");
    await expect.poll(() => workoutRunner.setIndicatorState(1)).toBe("current");
  });

  test("pauses and resumes the session", async ({ workoutRunner }) => {
    await workoutRunner.pause();
    await expect.poll(() => workoutRunner.statusText()).toBe("PAUSED");
    const labelWhilePaused = await workoutRunner.pauseControlLabel();
    const pressedWhilePaused = await workoutRunner.isPauseControlPressed();
    expect(labelWhilePaused).toBe("Resume");
    expect(pressedWhilePaused).toBe(true);

    await workoutRunner.resume();
    await expect.poll(() => workoutRunner.statusText()).toBeNull();
    const labelWhileRunning = await workoutRunner.pauseControlLabel();
    const pressedWhileRunning = await workoutRunner.isPauseControlPressed();
    expect(labelWhileRunning).toBe("Pause");
    expect(pressedWhileRunning).toBe(false);
  });

  test("shows completion summary after the final set", async ({
    workoutRunner,
  }) => {
    await workoutRunner.openWorkout(WorkoutCatalogKeys.E2eShort);
    await workoutRunner.waitUntilReady();

    const title = await workoutRunner.title();
    expect(title).toBe("E2E sprint");
    await expect
      .poll(() => workoutRunner.isComplete(), { timeout: 10_000 })
      .toBe(true);
    const indicatorsVisible = await workoutRunner.areSetIndicatorsVisible();
    const totalTime = await workoutRunner.completeTotalTime();
    const totalDistance = await workoutRunner.completeTotalDistance();
    const averageSpeed = await workoutRunner.completeAverageSpeed();
    const averageIncline = await workoutRunner.completeAverageIncline();
    expect(indicatorsVisible).toBe(false);
    expect(totalTime).toBe("0:02");
    expect(totalDistance).toBe("0.0 km");
    expect(averageSpeed).toBe("9.9");
    expect(averageIncline).toBe("1.0%");

    await workoutRunner.restart();
    await expect.poll(() => workoutRunner.isComplete()).toBe(false);
    await expect.poll(() => workoutRunner.areSetIndicatorsVisible()).toBe(true);
    await expect.poll(() => workoutRunner.currentSetName()).toBe("Sprint");
  });

  test("returns to the last set from completion via back", async ({
    workoutRunner,
  }) => {
    await workoutRunner.openWorkout(WorkoutCatalogKeys.E2eShort);
    await workoutRunner.waitUntilReady();
    await expect
      .poll(() => workoutRunner.isComplete(), { timeout: 10_000 })
      .toBe(true);

    await workoutRunner.backFromCompletion();
    await expect.poll(() => workoutRunner.isComplete()).toBe(false);
    await expect.poll(() => workoutRunner.statusText()).toBe("PAUSED");
    const currentSetName = await workoutRunner.currentSetName();
    const controlsVisible = await workoutRunner.isControlsVisible();
    expect(currentSetName).toBe("Sprint");
    expect(controlsVisible).toBe(true);
  });

  test("keyboard shortcuts mirror footer controls", async ({
    device,
    workoutRunner,
  }) => {
    await device.press(" ");
    await expect.poll(() => workoutRunner.statusText()).toBe("PAUSED");

    await device.press(" ");
    await expect.poll(() => workoutRunner.statusText()).toBeNull();

    await device.press(" ");
    await expect.poll(() => workoutRunner.statusText()).toBe("PAUSED");

    await device.press("ArrowRight");
    await expect.poll(() => workoutRunner.currentSetName()).toBe("Interval 1");

    await device.press("ArrowLeft");
    await expect.poll(() => workoutRunner.currentSetName()).toBe("Warm up");
  });

  test("double-tap toggles pause on the runner surface", async ({
    workoutRunner,
  }) => {
    const statusText = await workoutRunner.statusText();
    expect(statusText).toBeNull();

    await workoutRunner.doubleTapSurface();
    await expect.poll(() => workoutRunner.statusText()).toBe("PAUSED");

    await workoutRunner.doubleTapSurface();
    await expect.poll(() => workoutRunner.statusText()).toBeNull();
  });

  test("does not highlight metrics on initial load", async ({ workoutRunner }) => {
    const timeHighlighted = await workoutRunner.isHighlighted("time");
    const speedHighlighted = await workoutRunner.isHighlighted("speed");
    const inclineHighlighted = await workoutRunner.isHighlighted("incline");
    expect(timeHighlighted).toBe(false);
    expect(speedHighlighted).toBe(false);
    expect(inclineHighlighted).toBe(false);
  });

  test("highlights duration and changed speed and incline on next", async ({
    workoutRunner,
  }) => {
    await workoutRunner.pause();
    await workoutRunner.next();
    await expect.poll(() => workoutRunner.currentSetName()).toBe("Interval 1");
    await expect.poll(() => workoutRunner.isHighlighted("time")).toBe(true);
    await expect.poll(() => workoutRunner.isHighlighted("speed")).toBe(true);
    await expect.poll(() => workoutRunner.isHighlighted("incline")).toBe(true);
  });

  test("highlights metrics again on previous", async ({ workoutRunner }) => {
    await workoutRunner.pause();
    await workoutRunner.next();
    await workoutRunner.previous();
    await expect.poll(() => workoutRunner.isHighlighted("time")).toBe(true);
    await expect.poll(() => workoutRunner.isHighlighted("speed")).toBe(true);
    await expect.poll(() => workoutRunner.isHighlighted("incline")).toBe(true);
  });

  test("highlights incline but not speed when only incline changes", async ({
    device,
    workoutRunner,
  }) => {
    await device.installClock();
    await workoutRunner.openWorkout(
      WorkoutCatalogKeys.ProgressiveInclineWalk60,
    );
    await workoutRunner.waitUntilReady();
    await workoutRunner.pause();
    await workoutRunner.next();
    await expect.poll(() => workoutRunner.currentSetName()).toBe("02 Easy 0%");

    await workoutRunner.resume();
    await device.fastForwardClock("00:02:00");

    await expect.poll(() => workoutRunner.currentSetName()).toBe("03 Incline 2%");
    await expect.poll(() => workoutRunner.isHighlighted("time")).toBe(true);
    await expect.poll(() => workoutRunner.isHighlighted("speed")).toBe(false);
    await expect.poll(() => workoutRunner.isHighlighted("incline")).toBe(true);
  });

  test("applies blink animation when alerts are enabled", async ({
    workoutRunner,
  }) => {
    await workoutRunner.pause();
    await workoutRunner.next();

    const animationName = await workoutRunner.highlightAnimationName();
    expect(animationName).toBe("blink-transition");
  });

  test("omits blink animation when both alerts are disabled", async ({
    storage,
    workoutRunner,
  }) => {
    await storage.seedJsonBeforeLoad(SETTINGS_STORAGE_KEY, {
      version: STORED_SETTINGS_VERSION,
      theme: ThemePreference.Dark,
      blinkDim: BlinkPreference.Off,
      blinkAccent: BlinkPreference.Off,
    });
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();
    await workoutRunner.pause();
    await workoutRunner.next();

    const animationName = await workoutRunner.highlightAnimationName();
    expect(animationName).toBe("none");
  });

  test("pauses highlight animation while session is paused", async ({
    workoutRunner,
  }) => {
    await workoutRunner.next();
    await workoutRunner.pause();

    const playState = await workoutRunner.highlightAnimationPlayState();
    expect(playState).toBe("paused");
  });

  test("hides set names in the runner panels", async ({ workoutRunner }) => {
    const showsSetNames = await workoutRunner.showsSetNames();
    const upcomingPanelText = await workoutRunner.upcomingPanelText();
    const currentPanelText = await workoutRunner.currentPanelText();
    const upcomingDuration = await workoutRunner.upcomingDuration();
    expect(showsSetNames).toBe(false);
    expect(upcomingPanelText).not.toContain("Next:");
    expect(currentPanelText).not.toContain("Warm up");
    expect(upcomingDuration).not.toBeNull();

    await workoutRunner.skipSets(4);

    await expect.poll(() => workoutRunner.upcomingDuration()).toBeNull();
    await expect
      .poll(() => workoutRunner.upcomingEmptyMessage())
      .toBe("Last set — finish strong");
  });

  test("moves to the next and previous set", async ({ workoutRunner }) => {
    await workoutRunner.pause();

    const previousEnabledAtStart = await workoutRunner.isPreviousEnabled();
    expect(previousEnabledAtStart).toBe(false);
    await workoutRunner.next();

    await expect.poll(() => workoutRunner.currentSetName()).toBe("Interval 1");
    const upcomingSetName = await workoutRunner.upcomingSetName();
    expect(upcomingSetName).toBe("Recovery");
    await expect.poll(() => workoutRunner.isPreviousEnabled()).toBe(true);

    const elapsedBeforePrevious = await workoutRunner.sessionElapsed();

    await workoutRunner.previous();
    await expect.poll(() => workoutRunner.currentSetName()).toBe("Warm up");
    await expect
      .poll(() => workoutRunner.sessionElapsed())
      .toBe(elapsedBeforePrevious);
  });
});
