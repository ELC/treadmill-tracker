import type { ReactElement } from "react";

import styles from "./RunPage.module.scss";

import { WorkoutRunner } from "../WorkoutRunner/index.js";

export function RunPage(): ReactElement {
  return (
    <div className={styles.workoutRunShell} data-testid="workout-run-shell">
      <WorkoutRunner />
    </div>
  );
}