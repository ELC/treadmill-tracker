import styles from "./WorkoutRunner.module.scss";
import { useRef, type ReactElement } from "react";

import {
  useWorkoutRunnerSessionControls,
  type UseIntensityEditModeReturn,
  type WorkoutIntensityControls,
  type WorkoutSessionActions,
} from "../hooks/index.js";
import { WorkoutRunnerIntensityProvider } from "./WorkoutRunnerIntensityContext.js";
import type {
  SessionRunStatistics,
  Workout,
  WorkoutSessionSnapshot,
} from "../models/index.js";
import { WorkoutRunnerFocus } from "./WorkoutRunnerFocus.js";
import { WorkoutRunnerFooter } from "./WorkoutRunnerFooter.js";
import { WorkoutRunnerHeader } from "./WorkoutRunnerHeader.js";
import { WorkoutRunnerSessionProvider } from "./WorkoutRunnerSessionContext.js";

type WorkoutRunnerBodyProps = {
  snapshot: WorkoutSessionSnapshot;
  displaySnapshot: WorkoutSessionSnapshot;
  workout: Workout;
  sessionStatistics: SessionRunStatistics;
  actions: WorkoutSessionActions;
  intensityControls: WorkoutIntensityControls;
  editModeState: UseIntensityEditModeReturn;
};

export function WorkoutRunnerBody({
  snapshot,
  displaySnapshot,
  workout,
  sessionStatistics,
  actions,
  intensityControls,
  editModeState,
}: WorkoutRunnerBodyProps): ReactElement {
  const gestureSurfaceRef = useRef<HTMLDivElement>(null);
  useWorkoutRunnerSessionControls(
    gestureSurfaceRef,
    snapshot,
    actions,
    intensityControls,
    editModeState,
  );

  return (
    <WorkoutRunnerSessionProvider sessionStatistics={sessionStatistics}>
      <WorkoutRunnerIntensityProvider
        intensityControls={intensityControls}
        editModeState={editModeState}
      >
        <div
          ref={gestureSurfaceRef}
          className={styles.workoutRunner}
          data-testid="workout-runner"
        >
          <WorkoutRunnerHeader workout={workout} snapshot={snapshot} />
          <div className={styles.workoutRunnerBody}>
            <WorkoutRunnerFocus snapshot={displaySnapshot} />
          </div>
          <WorkoutRunnerFooter
            workout={workout}
            snapshot={snapshot}
            actions={actions}
          />
        </div>
      </WorkoutRunnerIntensityProvider>
    </WorkoutRunnerSessionProvider>
  );
}
