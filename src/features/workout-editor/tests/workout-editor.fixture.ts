import { test as base } from "@playwright/test";

import { WorkoutEditorView } from "./WorkoutEditorView.js";
import { WorkoutPlanView } from "./WorkoutPlanView.js";

type WorkoutEditorFixtures = {
  workoutPlan: WorkoutPlanView;
  workoutEditor: WorkoutEditorView;
};

export const test = base.extend<WorkoutEditorFixtures>({
  workoutPlan: async ({ page }, use) => {
    await use(new WorkoutPlanView(page));
  },
  workoutEditor: async ({ page }, use) => {
    await use(new WorkoutEditorView(page));
  },
});
