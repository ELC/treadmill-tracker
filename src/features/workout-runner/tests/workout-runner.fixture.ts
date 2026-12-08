import { test as base } from "@playwright/test";

import { WorkoutRunnerView } from "./WorkoutRunnerView.js";
import { WorkoutStartView } from "./WorkoutStartView.js";

type WorkoutRunnerFixtures = {
  workoutRunner: WorkoutRunnerView;
  workoutStart: WorkoutStartView;
};

export const test = base.extend<WorkoutRunnerFixtures>({
  workoutRunner: async ({ page }, use) => {
    await use(new WorkoutRunnerView(page));
  },
  workoutStart: async ({ page }, use) => {
    await use(new WorkoutStartView(page));
  },
});
