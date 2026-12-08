import { AppFeatures } from "@shared/shell";

import { workoutEditorFeature } from "./workout-editor/index.js";
import { workoutRunnerFeature } from "./workout-runner/index.js";
import { feedbackFeature } from "./feedback/index.js";
import { settingsFeature } from "./settings/index.js";

export const features = new AppFeatures([
  workoutRunnerFeature,
  workoutEditorFeature,
  feedbackFeature,
  settingsFeature,
]);