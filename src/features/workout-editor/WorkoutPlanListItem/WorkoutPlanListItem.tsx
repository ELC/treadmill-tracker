import type { ReactElement } from "react";

import pickerStyles from "../WorkoutPickerCard/WorkoutPickerCard.module.scss";
import styles from "./WorkoutPlanListItem.module.scss";

import { WorkoutPickerCardContent } from "../WorkoutPickerCard/WorkoutPickerCardContent.js";
import {
  WorkoutListSources,
  type StartWorkoutOption,
  type WorkoutListEntry,
} from "@shared/data";

type WorkoutPlanListItemProps = {
  option: StartWorkoutOption;
  onEdit: (entryKey: string) => void;
  onDelete: (entry: WorkoutListEntry) => void;
};

export function WorkoutPlanListItem({
  option,
  onEdit,
  onDelete,
}: WorkoutPlanListItemProps): ReactElement {
  const { entry, workout } = option;

  const handleEdit = (): void => {
    onEdit(entry.key);
  };

  const handleDelete = (): void => {
    onDelete(entry);
  };

  const deleteControl =
    entry.source === WorkoutListSources.Saved ?
      <button
        type="button"
        className={styles.workoutPlanItemDelete}
        data-testid={`workout-plan-delete-${entry.key}`}
        aria-label={`Delete ${entry.name}`}
        onClick={handleDelete}
      >
        Delete
      </button>
    : null;

  return (
    <li className={styles.workoutPlanItem}>
      <button
        type="button"
        className={[
          pickerStyles.workoutPickerCard,
          pickerStyles.workoutPickerCardPlan,
          styles.workoutPlanItemMain,
        ].join(" ")}
        data-testid={`workout-plan-edit-${entry.key}`}
        onClick={handleEdit}
      >
        <WorkoutPickerCardContent workout={workout} />
      </button>
      {deleteControl}
    </li>
  );
}
