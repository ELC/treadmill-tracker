import { type ReactElement } from "react";

import styles from "./StartPage.module.scss";

import { useWorkoutList } from "@shared/data";

import { WorkoutStartListItem } from "./WorkoutStartListItem/WorkoutStartListItem.js";

export function StartPage(): ReactElement {
  const { options, revision } = useWorkoutList();

  const workoutListItems = options.map((option) => (
    <WorkoutStartListItem
      key={`${option.entry.source}-${option.entry.key}-${String(revision)}`}
      option={option}
    />
  ));

  const workoutList = (
    <ul className={styles.workoutStartList}>{workoutListItems}</ul>
  );

  return (
    <div className={styles.workoutStart} data-testid="workout-start">
      {workoutList}
    </div>
  );
}