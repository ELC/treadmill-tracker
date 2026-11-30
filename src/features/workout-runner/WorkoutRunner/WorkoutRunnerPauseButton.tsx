import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";

import type { WorkoutSessionActions } from "../hooks/index.js";
import {
  WorkoutSessionStatus,
  type WorkoutSessionSnapshot,
} from "../models/index.js";

type WorkoutRunnerPauseButtonProps = {
  snapshot: WorkoutSessionSnapshot;
  actions: WorkoutSessionActions;
};

export function WorkoutRunnerPauseButton({
  snapshot,
  actions,
}: WorkoutRunnerPauseButtonProps): ReactElement {
  const isPaused = snapshot.status === WorkoutSessionStatus.Paused;
  const ariaLabel = isPaused ? "Resume" : "Pause";
  const handleClick = isPaused ? actions.resume : actions.pause;

  return (
    <button
      type="button"
      className={[styles.workoutRunnerControl, styles.workoutRunnerControlPrimary, styles.workoutRunnerControlPause].join(" ")}
      data-testid="workout-controls-pause"
      aria-label={ariaLabel}
      aria-pressed={isPaused}
      onClick={handleClick}
    />
  );
}
