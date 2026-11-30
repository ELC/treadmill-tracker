import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";

import type { WorkoutSessionActions } from "../hooks/index.js";
import {
  WorkoutSessionStatus,
  type Workout,
  type WorkoutSessionSnapshot,
} from "../models/index.js";
import { WorkoutRunnerSetIndicators } from "../WorkoutRunnerSetIndicators/WorkoutRunnerSetIndicators.js";
import { WorkoutCompleteControls } from "./WorkoutCompleteControls.js";
import { WorkoutRunnerNextButton } from "./WorkoutRunnerNextButton.js";
import { WorkoutRunnerPauseButton } from "./WorkoutRunnerPauseButton.js";
import { WorkoutRunnerPreviousButton } from "./WorkoutRunnerPreviousButton.js";

type WorkoutRunnerFooterProps = {
  workout: Workout;
  snapshot: WorkoutSessionSnapshot;
  actions: WorkoutSessionActions;
};

export function WorkoutRunnerFooter({
  workout,
  snapshot,
  actions,
}: WorkoutRunnerFooterProps): ReactElement | null {
  const isFinished = snapshot.status === WorkoutSessionStatus.Finished;
  if (isFinished) {
    return (
      <div className={styles.workoutRunnerFooter}>
        <WorkoutCompleteControls actions={actions} />
      </div>
    );
  }

  return (
    <div className={styles.workoutRunnerFooter}>
      <WorkoutRunnerSetIndicators workout={workout} snapshot={snapshot} />
      <div className={styles.workoutRunnerControls} data-testid="workout-controls">
        <WorkoutRunnerPreviousButton snapshot={snapshot} actions={actions} />
        <WorkoutRunnerPauseButton snapshot={snapshot} actions={actions} />
        <WorkoutRunnerNextButton snapshot={snapshot} actions={actions} />
      </div>
    </div>
  );
}
