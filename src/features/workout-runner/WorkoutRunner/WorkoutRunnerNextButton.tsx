import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";

import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";
import type { WorkoutSessionActions } from "../hooks/index.js";
import type { WorkoutSessionSnapshot } from "../models/index.js";

type WorkoutRunnerNextButtonProps = {
  snapshot: WorkoutSessionSnapshot;
  actions: WorkoutSessionActions;
};

export function WorkoutRunnerNextButton({
  snapshot,
  actions,
}: WorkoutRunnerNextButtonProps): ReactElement {
  const disabled = snapshot.upcoming === null;

  return (
    <button
      type="button"
      className={[styles.workoutRunnerControl, styles.workoutRunnerControlNav].join(" ")}
      data-testid="workout-controls-next"
      aria-label="Next set"
      disabled={disabled}
      onClick={actions.goToNextSet}
    >
      {SHELL_NAV_CHEVRON_ICON}
    </button>
  );
}
