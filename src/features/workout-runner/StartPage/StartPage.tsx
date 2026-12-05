import { useCallback, useState, type ReactElement } from "react";
import { Link } from "react-router-dom";

import styles from "./StartPage.module.scss";

import { useWorkoutList, type Workout } from "@shared/data";

import { WorkoutStartListItem } from "./WorkoutStartListItem/WorkoutStartListItem.js";
import {
  IntensityDirection,
  WorkoutIntensity,
} from "../models/index.js";
import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";

export function StartPage(): ReactElement {
  const { options, revision } = useWorkoutList();
  const [intensityByKey, setIntensityByKey] = useState(
    () => new Map<string, WorkoutIntensity>(),
  );

  const stepIntensityForCard = useCallback(
    (workoutKey: string, workout: Workout, direction: IntensityDirection) => {
      setIntensityByKey((prior) => {
        const current = prior.get(workoutKey) ?? WorkoutIntensity.none();
        const next = current.withCombinedStep(direction, workout);
        if (next === current) {
          return prior;
        }
        const updated = new Map(prior);
        updated.set(workoutKey, next);
        return updated;
      });
    },
    [],
  );

  const workoutListItems = options.map((option) => {
    const intensity =
      intensityByKey.get(option.entry.key) ?? WorkoutIntensity.none();

    return (
      <WorkoutStartListItem
        key={`${option.entry.source}-${option.entry.key}-${String(revision)}`}
        option={option}
        intensity={intensity}
        onIntensityStep={stepIntensityForCard}
      />
    );
  });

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