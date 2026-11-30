import { AppFeature } from "@shared/shell";

import { RunPage } from "./RunPage/RunPage.js";
import { StartPage } from "./StartPage/StartPage.js";

export const workoutRunnerFeature = new AppFeature({
  id: "workout-runner",
  routes: [
    { path: "start", element: <StartPage /> },
    { path: "run", element: <RunPage /> },
  ],
  homeEntries: [
    {
      path: "/start",
      label: "Start",
      icon: "▶",
      testId: "home-start",
    },
  ],
});