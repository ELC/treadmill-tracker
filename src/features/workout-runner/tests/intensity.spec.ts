import {
  SETTINGS_STORAGE_KEY,
  STORED_SETTINGS_VERSION,
  WorkoutCatalogKeys,
} from "@shared/data";

import { expect, test } from "../../../tests/fixtures.js";

const clockStart = new Date("2026-01-01T00:00:00Z");

test.describe("Workout intensity", () => {
  test("start page combined step shows labels and passes URL params", async ({
    device,
    workoutStart,
    workoutRunner,
  }) => {
    await workoutStart.open();
    await workoutStart.waitUntilReady();

    const workoutKey = WorkoutCatalogKeys.InclineLadder60;
    await workoutStart.increaseIntensity(workoutKey);
    await expect.poll(() => workoutStart.speedIntensityLabel(workoutKey)).toBe("+1");
    await expect
      .poll(() => workoutStart.inclineIntensityLabel(workoutKey))
      .toBe("+1");

    await workoutStart.startWorkout(workoutKey);
    await workoutRunner.waitUntilReady();
    await expect.poll(() => device.path()).toMatch(/speedIntensity=1/);
    await expect.poll(() => device.path()).toMatch(/inclineIntensity=1/);
    await expect.poll(() => workoutRunner.currentSpeed()).toBe("4.1");
    await expect.poll(() => workoutRunner.currentIncline()).toContain("1%");
  });

  test("start page intensity belongs to one workout card", async ({
    device,
    workoutStart,
    workoutRunner,
  }) => {
    await workoutStart.open();
    await workoutStart.waitUntilReady();

    await workoutStart.increaseIntensity(WorkoutCatalogKeys.InclineLadder60);
    await expect
      .poll(() =>
        workoutStart.speedIntensityLabel(WorkoutCatalogKeys.InclineLadder60),
      )
      .toBe("+1");
    const defaultHasLabels = await workoutStart.hasIntensityLabels(
      WorkoutCatalogKeys.Default,
    );
    expect(defaultHasLabels).toBe(false);

    await workoutStart.startWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();
    const runPath = device.path();
    expect(runPath).not.toMatch(/Intensity=/);
  });

  test("hand-typed intensity past the limits shrinks to this workout's max", async ({
    device,
    workoutRunner,
  }) => {
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default, {
      speedIntensity: 999,
      inclineIntensity: 999,
    });
    await workoutRunner.waitUntilReady();

    await expect.poll(() => workoutRunner.speedIntensityLabel()).toBe("+49");
    await expect.poll(() => workoutRunner.inclineIntensityLabel()).toBe("+20");
    await expect.poll(() => device.path()).toMatch(/speedIntensity=49(?:&|$)/);
    await expect.poll(() => device.path()).toMatch(/inclineIntensity=20(?:&|$)/);
    await expect.poll(() => workoutRunner.currentSpeed()).toBe("9.9");

    await workoutRunner.toggleIntensityEdit();
    await workoutRunner.decreaseSpeedIntensity();
    await workoutRunner.toggleIntensityEdit();
    await expect.poll(() => workoutRunner.speedIntensityLabel()).toBe("+48");
    await expect.poll(() => device.path()).toMatch(/speedIntensity=48(?:&|$)/);
  });

  test("hand-typed negative intensity shrinks to this workout's min", async ({
    device,
    workoutRunner,
  }) => {
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default, {
      speedIntensity: -999,
      inclineIntensity: -999,
    });
    await workoutRunner.waitUntilReady();

    await expect.poll(() => workoutRunner.speedIntensityLabel()).toBe("-89");
    await expect.poll(() => workoutRunner.inclineIntensityLabel()).toBe("-3");
    await expect.poll(() => device.path()).toMatch(/speedIntensity=-89(?:&|$)/);
    await expect.poll(() => device.path()).toMatch(/inclineIntensity=-3(?:&|$)/);
  });

  test("intensity is normalized when the workout param is also missing", async ({
    device,
    workoutRunner,
  }) => {
    await workoutRunner.openWithSearch("speedIntensity=999");
    await workoutRunner.waitUntilReady();

    await expect.poll(() => device.path()).toMatch(/workout=default/);
    await expect.poll(() => device.path()).toMatch(/speedIntensity=49(?:&|$)/);
    await expect.poll(() => workoutRunner.speedIntensityLabel()).toBe("+49");
  });

  test("runner edit mode adjusts speed only without pausing", async ({
    workoutRunner,
  }) => {
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default, {
      speedIntensity: 0,
      inclineIntensity: 0,
    });
    await workoutRunner.waitUntilReady();
    await expect.poll(() => workoutRunner.statusText()).toBeNull();

    await workoutRunner.toggleIntensityEdit();
    await workoutRunner.increaseSpeedIntensity();
    await expect.poll(() => workoutRunner.currentSpeed()).toBe("5.6");
    await expect.poll(() => workoutRunner.currentIncline()).toBe(" 0%");
    const statusText = await workoutRunner.statusText();
    const intensityEditOpen = await workoutRunner.isIntensityEditOpen();
    expect(statusText).toBeNull();
    expect(intensityEditOpen).toBe(true);
  });

  test("closing edit mode shows intensity label beside metrics", async ({
    workoutRunner,
  }) => {
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();
    await workoutRunner.toggleIntensityEdit();
    await workoutRunner.increaseSpeedIntensity();
    await workoutRunner.toggleIntensityEdit();

    await expect.poll(() => workoutRunner.speedIntensityLabel()).toBe("+1");
    await expect.poll(() => workoutRunner.isIntensityEditOpen()).toBe(false);
  });

  test("ArrowUp applies combined intensity while running", async ({
    device,
    workoutRunner,
  }) => {
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();
    await device.press("ArrowUp");
    await expect.poll(() => workoutRunner.currentSpeed()).toBe("5.6");
    await expect.poll(() => workoutRunner.currentIncline()).toContain("1%");
    await expect.poll(() => device.path()).toMatch(/speedIntensity=1/);
  });

  test("edit mode closes when advancing to the next set", async ({
    workoutRunner,
  }) => {
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();
    await workoutRunner.toggleIntensityEdit();
    await expect.poll(() => workoutRunner.isIntensityEditOpen()).toBe(true);

    await workoutRunner.next();
    await expect.poll(() => workoutRunner.isIntensityEditOpen()).toBe(false);
  });

  test("idle timeout closes edit mode", async ({ device, workoutRunner }) => {
    await device.installClock(clockStart);
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();
    await workoutRunner.toggleIntensityEdit();
    await expect.poll(() => workoutRunner.isIntensityEditOpen()).toBe(true);

    await device.fastForwardClock("00:31");
    await expect.poll(() => workoutRunner.isIntensityEditOpen()).toBe(false);
  });

  test("idle timeout does not run while paused", async ({
    device,
    workoutRunner,
  }) => {
    await device.installClock(clockStart);
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();
    await workoutRunner.toggleIntensityEdit();
    await workoutRunner.pause();
    await device.fastForwardClock("00:45");
    const intensityEditOpen = await workoutRunner.isIntensityEditOpen();
    expect(intensityEditOpen).toBe(true);
  });

  test("shorter settings timeout closes edit mode sooner", async ({
    device,
    storage,
    workoutRunner,
  }) => {
    await storage.seedJsonBeforeLoad(SETTINGS_STORAGE_KEY, {
      version: STORED_SETTINGS_VERSION,
      theme: "dark",
      blinkDim: "on",
      blinkAccent: "on",
      intensityEditTimeout: "5",
    });
    await device.installClock(clockStart);
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();
    await workoutRunner.toggleIntensityEdit();
    await device.fastForwardClock("00:06");
    await expect.poll(() => workoutRunner.isIntensityEditOpen()).toBe(false);
  });

  test("restart keeps intensity from URL", async ({ device, workoutRunner }) => {
    await device.installClock(clockStart);
    await workoutRunner.openWorkout(WorkoutCatalogKeys.E2eShort, {
      speedIntensity: 2,
      inclineIntensity: 1,
    });
    await workoutRunner.waitUntilReady();
    await device.fastForwardClock("00:05");
    await workoutRunner.restart();
    await workoutRunner.waitUntilReady();
    await expect.poll(() => workoutRunner.currentIncline()).toContain("2%");
    await expect.poll(() => device.path()).toMatch(/inclineIntensity=1/);
  });
});
