import { WorkoutCatalogKeys } from "@shared/data";

import { expect, test } from "../../../tests/fixtures.js";

test.describe("Workout session analytics", () => {
  test("emits workout lifecycle and intensity events", async ({
    device,
    workoutRunner,
    workoutStart,
    analytics,
  }) => {
    await device.installClock();
    await workoutStart.open();
    await workoutStart.waitUntilReady();
    await workoutStart.startWorkout(WorkoutCatalogKeys.E2eShort);
    await workoutRunner.waitUntilReady();

    const starts = await analytics.events("workout_start");
    expect(starts.length).toBeGreaterThanOrEqual(1);
    expect(starts[0]?.workout_source).toBe("catalog");
    expect(starts[0]?.workout_name).toBe("e2e sprint");

    await workoutRunner.pause();
    const pauseCount = await analytics.eventCount("workout_pause");
    expect(pauseCount).toBeGreaterThanOrEqual(1);

    await workoutRunner.resume();
    const resumeCount = await analytics.eventCount("workout_resume");
    expect(resumeCount).toBeGreaterThanOrEqual(1);

    await workoutRunner.toggleIntensityEdit();
    await workoutRunner.increaseInclineIntensity();
    const intensityChangeCount = await analytics.eventCount("intensity_change");
    expect(intensityChangeCount).toBeGreaterThanOrEqual(1);

    await device.fastForwardClock("00:03");
    await expect
      .poll(() => analytics.eventCount("workout_complete"))
      .toBeGreaterThanOrEqual(1);

    await workoutRunner.restart();
    await expect
      .poll(() => analytics.eventCount("workout_restart"))
      .toBeGreaterThanOrEqual(1);
  });

  test("emits workout_set_view for manual next and timer advance", async ({
    device,
    workoutRunner,
    analytics,
  }) => {
    await device.installClock();
    await workoutRunner.openWorkout(WorkoutCatalogKeys.Default);
    await workoutRunner.waitUntilReady();

    await workoutRunner.next();
    const setViews = await analytics.events("workout_set_view");
    const manualViews = setViews.filter(
      (params) =>
        params.transition_kind === "manual" && params.manual_direction === "next",
    );
    expect(manualViews.length).toBeGreaterThanOrEqual(1);
    expect(manualViews[0]?.set_index).toBe(1);

    await expect.poll(() => workoutRunner.currentSetName()).toBe("Interval 1");
    await device.fastForwardClock("02:05");
    await expect
      .poll(async () => {
        const views = await analytics.events("workout_set_view");
        return views.filter((params) => params.transition_kind === "timer").length;
      })
      .toBeGreaterThanOrEqual(1);
    const setViewsAfterTimer = await analytics.events("workout_set_view");
    const timerViews = setViewsAfterTimer.filter(
      (params) => params.transition_kind === "timer",
    );
    expect(timerViews.at(-1)?.set_index).toBe(2);
  });

  test("emits workout_abandon when leaving the runner", async ({
    device,
    workoutRunner,
    workoutStart,
    analytics,
  }) => {
    await workoutStart.open();
    await workoutStart.waitUntilReady();
    await workoutStart.startWorkout(WorkoutCatalogKeys.E2eShort);
    await workoutRunner.waitUntilReady();
    await device.goBack();

    await expect
      .poll(() => analytics.eventCount("workout_abandon"))
      .toBeGreaterThanOrEqual(1);
  });
});
