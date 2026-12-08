import { type ReactElement } from "react";
import { Link } from "react-router-dom";

import styles from "./StartPage.module.scss";

import { useWorkoutList } from "@shared/data";

import { WorkoutStartListItem } from "./WorkoutStartListItem/WorkoutStartListItem.js";
import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";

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

  const backControl = (
    <Link
      className={styles.workoutStartBack}
      data-testid="workout-start-back"
      to="/"
      aria-label="Back to home"
    >
      {SHELL_NAV_CHEVRON_ICON}
    </Link>
  );

  const pageHeader = (
    <header className={styles.workoutStartHeader}>
      {backControl}
      <h1 className={styles.workoutStartTitle} data-testid="workout-start-title">
        Start workout
      </h1>
    </header>
  );

  return (
    <div className={styles.workoutStart} data-testid="workout-start">
      {pageHeader}
      {workoutList}
    </div>
  );
}
