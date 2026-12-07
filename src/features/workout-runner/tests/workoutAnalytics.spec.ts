import { WorkoutCatalogKeys } from "@shared/data";
import {
  blockGoogleTagManager,
  findGtagEventParams,
  readDataLayer,
} from "@tests/support";

import { expect, test } from "./workout-runner.fixture.js";

test.describe("Workout session analytics", () => {
  test.beforeEach(async ({ page }) => {
    await blockGoogleTagManager(page);
  });

  test("emits workout lifecycle and intensity events", async ({
    page,
    workoutRunner,
    workoutStart,
  }) => {
    await page.clock.install();
    await page.goto("/start");
    await workoutStart.expectReady();
    await workoutStart.openRun(WorkoutCatalogKeys.E2eShort);
    await workoutRunner.expectReady();

    let layer = await readDataLayer(page);
    const starts = findGtagEventParams(layer, "workout_start");
    expect(starts.length).toBeGreaterThanOrEqual(1);
    expect(starts[0]?.workout_source).toBe("catalog");
    expect(starts[0]?.workout_name).toBe("e2e sprint");

    await workoutRunner.pauseButton.click();
    layer = await readDataLayer(page);
    expect(findGtagEventParams(layer, "workout_pause").length).toBeGreaterThanOrEqual(
      1,
    );

    await workoutRunner.pauseButton.click();
    layer = await readDataLayer(page);
    expect(findGtagEventParams(layer, "workout_resume").length).toBeGreaterThanOrEqual(
      1,
    );

    await workoutRunner.intensityEditButton.click();
    await workoutRunner.currentInclineIntensityUp.click();
    layer = await readDataLayer(page);
    const intensityChanges = findGtagEventParams(layer, "intensity_change");
    expect(intensityChanges.length).toBeGreaterThanOrEqual(1);

    await page.clock.fastForward("00:03");
    layer = await readDataLayer(page);
    expect(
      findGtagEventParams(layer, "workout_complete").length,
    ).toBeGreaterThanOrEqual(1);

    await workoutRunner.completeRestartButton.click();
    layer = await readDataLayer(page);
    expect(
      findGtagEventParams(layer, "workout_restart").length,
    ).toBeGreaterThanOrEqual(1);
  });

  test("emits workout_set_view for manual next and timer advance", async ({
    page,
    workoutRunner,
  }) => {
    await page.clock.install();
    await page.goto(`/run?workout=${WorkoutCatalogKeys.Default}`);
    await workoutRunner.expectReady();

    await workoutRunner.nextButton.click();
    let layer = await readDataLayer(page);
    const manualViews = findGtagEventParams(layer, "workout_set_view").filter(
      (params) =>
        params.transition_kind === "manual" && params.manual_direction === "next",
    );
    expect(manualViews.length).toBeGreaterThanOrEqual(1);
    expect(manualViews[0]?.set_index).toBe(1);

    await workoutRunner.expectCurrentSet("Interval 1");
    await page.clock.fastForward("02:05");
    await expect
      .poll(async () => {
        const tickLayer = await readDataLayer(page);
        return findGtagEventParams(tickLayer, "workout_set_view").filter(
          (params) => params.transition_kind === "timer",
        ).length;
      })
      .toBeGreaterThanOrEqual(1);
    layer = await readDataLayer(page);
    const timerViews = findGtagEventParams(layer, "workout_set_view").filter(
      (params) => params.transition_kind === "timer",
    );
    expect(timerViews.at(-1)?.set_index).toBe(2);
  });

  test("emits workout_abandon when leaving the runner", async ({
    page,
    workoutRunner,
    workoutStart,
  }) => {
    await page.goto("/start");
    await workoutStart.expectReady();
    await workoutStart.openRun(WorkoutCatalogKeys.E2eShort);
    await workoutRunner.expectReady();
    await page.goBack();

    await expect
      .poll(async () => {
        const layer = await readDataLayer(page);
        return findGtagEventParams(layer, "workout_abandon").length;
      })
      .toBeGreaterThanOrEqual(1);
  });
});