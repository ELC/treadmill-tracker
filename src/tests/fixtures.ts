/**
 * Root test entry: every spec imports `test` / `expect` from here, so specs
 * receive all views and drivers as fixtures and never touch Playwright's `page`.
 *
 * Add a new feature's fixture to the `mergeTests` call below.
 */
import { expect, mergeTests } from "@playwright/test";

import { test as appTest } from "../app/tests/app.fixture.js";
import { test as feedbackTest } from "../features/feedback/tests/feedback.fixture.js";
import { test as settingsTest } from "../features/settings/tests/settings.fixture.js";
import { test as workoutEditorTest } from "../features/workout-editor/tests/workout-editor.fixture.js";
import { test as workoutRunnerTest } from "../features/workout-runner/tests/workout-runner.fixture.js";
import { test as supportTest } from "./support/support.fixture.js";

export const test = mergeTests(
  supportTest,
  appTest,
  workoutRunnerTest,
  workoutEditorTest,
  settingsTest,
  feedbackTest,
);

export { expect };
