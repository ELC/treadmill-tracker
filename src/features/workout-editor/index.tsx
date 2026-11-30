import { AppFeature } from "@shared/shell";

import { PlanPage } from "./PlanPage/PlanPage.js";
import {
  WorkoutEditPage,
  WorkoutEditPageModes,
} from "./WorkoutEditPage/WorkoutEditPage.js";

export const workoutEditorFeature = new AppFeature({
  id: "workout-editor",
  routes: [
    { path: "plan", element: <PlanPage /> },
    {
      path: "plan/new",
      element: <WorkoutEditPage mode={WorkoutEditPageModes.Create} />,
    },
    {
      path: "plan/:workoutKey",
      element: <WorkoutEditPage mode={WorkoutEditPageModes.Edit} />,
    },
  ],
  homeEntries: [
    {
      path: "/plan",
      label: "Plan",
      icon: "✎",
      testId: "home-plan",
    },
  ],
});