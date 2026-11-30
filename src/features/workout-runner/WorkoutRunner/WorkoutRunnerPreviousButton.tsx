import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";

import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";
import type { WorkoutSessionActions } from "../hooks/index.js";
import type { WorkoutSessionSnapshot } from "../models/index.js";

type WorkoutRunnerPreviousButtonProps = {
  snapshot: WorkoutSessionSnapshot;
  actions: WorkoutSessionActions;
};

export function WorkoutRunnerPreviousButton({
  snapshot,
  actions,
}: WorkoutRunnerPreviousButtonProps): ReactElement {
  const disabled = snapshot.currentSetIndex === 0;

  return (
    <button
      type="button"
      className={[styles.workoutRunnerControl, styles.workoutRunnerControlNav, styles.workoutRunnerControlNavPrevious].join(" ")}
      data-testid="workout-controls-previous"
      aria-label="Previous set"
      disabled={disabled}
      onClick={actions.goToPreviousSet}
    >
      {SHELL_NAV_CHEVRON_ICON}
    </button>
  );
}
