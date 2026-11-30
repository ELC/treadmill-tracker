import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import pickerStyles from "../WorkoutPickerCard/WorkoutPickerCard.module.scss";
import styles from "./WorkoutStartListItem.module.scss";

import { WorkoutPickerCardContent } from "../WorkoutPickerCard/WorkoutPickerCardContent.js";
import type { StartWorkoutOption } from "@shared/data";

type WorkoutStartListItemProps = {
  option: StartWorkoutOption;
};

export function WorkoutStartListItem({
  option,
}: WorkoutStartListItemProps): ReactElement {
  const { entry, workout } = option;
  const runPath = `/run?workout=${encodeURIComponent(entry.key)}`;

  return (
    <li className={styles.workoutStartItem}>
      <Link
        className={pickerStyles.workoutPickerCard}
        data-testid={`workout-start-item-${entry.key}`}
        to={runPath}
      >
        <WorkoutPickerCardContent workout={workout} />
      </Link>
    </li>
  );
}
