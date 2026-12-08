import {
  UNREADABLE_WORKOUT_STORAGE_KEY,
  WORKOUT_STORAGE_KEY,
  WorkoutCatalogKeys,
  workoutIdFromName,
} from "@shared/data";

import { expect, test } from "../../../tests/fixtures.js";

const SAVED_WORKOUT_ID = "6f1c2a9e-3b7d-4c5e-9a1f-2d8b7e6c5a40";

const sampleSet = {
  name: "Walk",
  durationSeconds: 60,
  speedKmh: 5,
  inclinePercent: 1,
};

test.describe("Workout planning", () => {
  test("plan workout card border stays neutral at rest", async ({
    workoutPlan,
  }) => {
    await workoutPlan.open();
    await expect
      .poll(() => workoutPlan.isWorkoutListed(WorkoutCatalogKeys.Default))
      .toBe(true);

    const cardBorderColor = await workoutPlan.workoutCardBorderColor(
      WorkoutCatalogKeys.Default,
    );
    const accentColor = await workoutPlan.backControlColor();
    expect(cardBorderColor).not.toEqual(accentColor);
  });

  test("plan back control returns to home", async ({ workoutPlan, home }) => {
    await workoutPlan.open();
    await workoutPlan.waitUntilReady();
    await workoutPlan.back();
    await home.waitUntilReady();
    const homeVisible = await home.isVisible();
    expect(homeVisible).toBe(true);
  });

  test("editor back control returns to planning", async ({
    workoutEditor,
    workoutPlan,
  }) => {
    await workoutEditor.openNew();
    await workoutEditor.waitUntilReady();
    const editorBackVisible = await workoutEditor.isBackVisible();
    expect(editorBackVisible).toBe(true);

    await workoutEditor.back();
    await workoutPlan.waitUntilReady();
    const planVisible = await workoutPlan.isVisible();
    expect(planVisible).toBe(true);
  });

  test("creates and lists a saved workout", async ({
    workoutPlan,
    workoutEditor,
  }) => {
    await workoutPlan.open();
    await workoutPlan.waitUntilReady();
    const defaultListed = await workoutPlan.isWorkoutListed(
      WorkoutCatalogKeys.Default,
    );
    const listedBeforeAdd = await workoutPlan.listedText();
    expect(defaultListed).toBe(true);
    expect(listedBeforeAdd).toContain("Starter intervals");

    await workoutPlan.addWorkout();
    await workoutEditor.waitUntilReady();
    const setIndicatorsVisible = await workoutEditor.areSetIndicatorsVisible();
    expect(setIndicatorsVisible).toBe(true);

    await workoutEditor.rename("Gym test");
    await workoutEditor.setSetDuration(0, 90);
    await workoutEditor.save();

    await workoutPlan.waitUntilReady();
    await expect.poll(() => workoutPlan.listedText()).toContain("Gym test");
    const listedAfterSave = await workoutPlan.listedText();
    expect(listedAfterSave).toContain("2:30");
  });

  test("keeps two saved workouts that share a name", async ({
    workoutPlan,
    workoutEditor,
  }) => {
    await workoutPlan.open();

    for (let copy = 0; copy < 2; copy += 1) {
      await workoutPlan.addWorkout();
      await workoutEditor.rename("Same name");
      await workoutEditor.save();
      await workoutPlan.waitUntilReady();
    }

    await expect.poll(() => workoutPlan.countListed("Same name")).toBe(2);
  });

  test("renaming a saved workout keeps its run link", async ({
    storage,
    workoutEditor,
    workoutPlan,
    workoutRunner,
  }) => {
    await storage.seedJson(WORKOUT_STORAGE_KEY, {
      version: 1,
      workouts: [{ id: SAVED_WORKOUT_ID, name: "Hill walk", sets: [sampleSet] }],
    });

    await workoutEditor.openWorkout(SAVED_WORKOUT_ID);
    await workoutEditor.rename("Steep hill walk");
    await workoutEditor.save();
    await expect
      .poll(() => workoutPlan.workoutCardText(SAVED_WORKOUT_ID))
      .toContain("Steep hill walk");

    await workoutRunner.openWorkout(SAVED_WORKOUT_ID);
    await expect.poll(() => workoutRunner.title()).toBe("Steep hill walk");
  });

  test("loads legacy records and preserves unreadable ones", async ({
    storage,
    workoutEditor,
    workoutPlan,
    workoutRunner,
  }) => {
    const brokenRecord = { name: "Broken", sets: [] };
    await storage.seedJson(WORKOUT_STORAGE_KEY, {
      version: 1,
      workouts: [{ name: "Legacy run", sets: [sampleSet] }, brokenRecord],
    });
    const legacyId = workoutIdFromName("Legacy run");

    await workoutRunner.openWorkout(legacyId);
    await expect.poll(() => workoutRunner.title()).toBe("Legacy run");

    await workoutPlan.open();
    await workoutPlan.addWorkout();
    await workoutEditor.rename("Fresh plan");
    await workoutEditor.save();
    await expect.poll(() => workoutPlan.listedText()).toContain("Fresh plan");
    const legacyListed = await workoutPlan.isWorkoutListed(legacyId);
    expect(legacyListed).toBe(true);

    const unreadableRecords = await storage.readJson(
      UNREADABLE_WORKOUT_STORAGE_KEY,
    );
    const savedWorkouts = await storage.readJson(WORKOUT_STORAGE_KEY);
    expect(unreadableRecords).toEqual([brokenRecord]);
    expect(savedWorkouts).toMatchObject({
      version: 1,
      workouts: [
        { id: legacyId, name: "Legacy run" },
        { name: "Fresh plan" },
      ],
    });
  });
});
