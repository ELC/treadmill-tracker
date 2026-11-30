import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";

import { CurrentSetPanel, UpcomingSetPanel } from "../SetPanel/index.js";
import { WorkoutCompletePanel } from "../WorkoutCompletePanel/WorkoutCompletePanel.js";
import {
  WorkoutSessionStatus,
  type WorkoutSessionSnapshot,
} from "../models/index.js";

type WorkoutRunnerFocusProps = {
  snapshot: WorkoutSessionSnapshot;
};

export function WorkoutRunnerFocus({
  snapshot,
}: WorkoutRunnerFocusProps): ReactElement {
  const isFinished = snapshot.status === WorkoutSessionStatus.Finished;

  if (isFinished) {
    return (
      <div className={[styles.workoutRunnerFocus, styles.workoutRunnerFocusComplete].join(" ")}>
        <WorkoutCompletePanel />
      </div>
    );
  }

  return (
    <div className={styles.workoutRunnerFocus}>
      <div className={styles.workoutRunnerFocusCurrent}>
        <CurrentSetPanel snapshot={snapshot} />
      </div>
      <UpcomingSetPanel
        snapshot={snapshot}
        emptyLabel="Last set — finish strong"
      />
    </div>
  );
}
