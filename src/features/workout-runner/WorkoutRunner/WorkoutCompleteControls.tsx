import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";

import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";
import type { WorkoutSessionActions } from "../hooks/index.js";

type WorkoutCompleteControlsProps = {
  actions: WorkoutSessionActions;
};

export function WorkoutCompleteControls({
  actions,
}: WorkoutCompleteControlsProps): ReactElement {
  return (
    <div className={styles.workoutRunnerControls}>
      <button
        type="button"
        className={[styles.workoutRunnerControl, styles.workoutRunnerControlNav, styles.workoutRunnerControlNavPrevious].join(" ")}
        data-testid="workout-complete-back"
        aria-label="Back"
        onClick={actions.backFromCompletion}
      >
        {SHELL_NAV_CHEVRON_ICON}
      </button>
      <span
        className={styles.workoutRunnerControlSpacer}
        aria-hidden="true"
      />
      <button
        type="button"
        className={[styles.workoutRunnerControl, styles.workoutRunnerControlPrimary, styles.workoutRunnerControlRestart].join(" ")}
        data-testid="workout-complete-restart"
        aria-label="Restart"
        onClick={actions.restartSession}
      >
        ↻
      </button>
    </div>
  );
}
