import { type ReactElement } from "react";
import { Link, useNavigate } from "react-router-dom";

import styles from "./PlanPage.module.scss";

import {
  useDeleteWorkout,
  useWorkoutList,
  WorkoutListSources,
  workoutIdSchema,
  type WorkoutListEntry,
} from "@shared/data";

import { WorkoutPlanListItem } from "../WorkoutPlanListItem/WorkoutPlanListItem.js";
import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";

export function PlanPage(): ReactElement {
  const navigate = useNavigate();
  const { options, revision } = useWorkoutList();
  const deleteWorkout = useDeleteWorkout();

  const handleDelete = (entry: WorkoutListEntry): void => {
    if (entry.source !== WorkoutListSources.Saved) {
      return;
    }
    deleteWorkout(workoutIdSchema.parse(entry.key));
  };

  const handleEdit = (entryKey: string): void => {
    void navigate(`/plan/${encodeURIComponent(entryKey)}`);
  };

  const planHeader = (
    <header className={styles.workoutPlanHeader}>
      <Link
        className={styles.workoutPlanBack}
        data-testid="workout-plan-back"
        to="/"
        aria-label="Back to home"
      >
        {SHELL_NAV_CHEVRON_ICON}
      </Link>
      <h1 className={styles.workoutPlanTitle}>Workout planning</h1>
      <Link
        className={styles.workoutPlanAdd}
        data-testid="workout-plan-add"
        to="/plan/new"
      >
        Add workout
      </Link>
    </header>
  );

  const planListItems = options.map((option) => (
    <WorkoutPlanListItem
      key={`${option.entry.source}-${option.entry.key}-${String(revision)}`}
      option={option}
      onEdit={handleEdit}
      onDelete={handleDelete}
    />
  ));

  const planWorkoutList = (
    <ul className={styles.workoutPlanList}>{planListItems}</ul>
  );

  return (
    <div className={styles.workoutPlan} data-testid="workout-plan">
      {planHeader}
      {planWorkoutList}
    </div>
  );
}