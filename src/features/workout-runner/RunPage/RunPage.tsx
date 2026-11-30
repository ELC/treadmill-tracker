import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import styles from "./RunPage.module.scss";

import { WorkoutRunner } from "../WorkoutRunner/index.js";
import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";

export function RunPage(): ReactElement {
  const backControl = (
    <Link
      className={styles.workoutRunShellBack}
      data-testid="workout-run-back"
      to="/start"
      aria-label="Back to workouts"
    >
      {SHELL_NAV_CHEVRON_ICON}
    </Link>
  );

  return (
    <div className={styles.workoutRunShell} data-testid="workout-run-shell">
      <header className={styles.workoutRunShellHeader}>{backControl}</header>
      <div className={styles.workoutRunShellRunner}>
        <WorkoutRunner />
      </div>
    </div>
  );
}