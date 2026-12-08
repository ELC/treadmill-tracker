import { memo, useMemo, type ReactElement } from "react";
import { Link } from "react-router-dom";

import pickerStyles from "../WorkoutPickerCard/WorkoutPickerCard.module.scss";
import styles from "./WorkoutStartListItem.module.scss";

import { WorkoutPickerCardContent } from "../WorkoutPickerCard/WorkoutPickerCardContent.js";
import { IntensityStepper } from "../../IntensityStepper/IntensityStepper.js";
import { IntensityStepperSize } from "../../IntensityStepper/intensityStepperSize.js";
import { useLocalWorkoutIntensity } from "../../hooks/index.js";
import { runPathWithIntensity } from "../../lib/intensityUrlParams.js";
import { IntensityDirection, IntensityMetric } from "../../models/index.js";
import type { StartWorkoutOption } from "@shared/data";

type WorkoutStartListItemProps = {
  option: StartWorkoutOption;
};

function WorkoutStartListItemInner({
  option,
}: WorkoutStartListItemProps): ReactElement {
  const { entry, workout } = option;
  const { intensity, step, canStep } = useLocalWorkoutIntensity(workout);
  const adjustedWorkout = useMemo(
    () => intensity.applyTo(workout),
    [intensity, workout],
  );
  const runPath = runPathWithIntensity(entry.key, intensity);
  const stepperPrefix = `workout-start-item-${entry.key}-intensity`;

  return (
    <li className={styles.workoutStartItem}>
      <Link
        className={pickerStyles.workoutPickerCard}
        data-testid={`workout-start-item-${entry.key}`}
        to={runPath}
        prefetch="none"
      >
        <WorkoutPickerCardContent
          workout={adjustedWorkout}
          intensity={intensity}
          intensityTestIdPrefix={`workout-start-item-${entry.key}`}
        />
      </Link>
      <IntensityStepper
        size={IntensityStepperSize.Regular}
        testIdPrefix={stepperPrefix}
        canIncrease={canStep(IntensityMetric.Combined, IntensityDirection.Up)}
        canDecrease={canStep(IntensityMetric.Combined, IntensityDirection.Down)}
        onIncrease={() => {
          step(IntensityMetric.Combined, IntensityDirection.Up);
        }}
        onDecrease={() => {
          step(IntensityMetric.Combined, IntensityDirection.Down);
        }}
        increaseAriaLabel="Increase workout intensity"
        decreaseAriaLabel="Decrease workout intensity"
      />
    </li>
  );
}

export const WorkoutStartListItem = memo(WorkoutStartListItemInner);
