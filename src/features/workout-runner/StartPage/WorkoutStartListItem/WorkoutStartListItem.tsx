import { memo, useCallback, useMemo, type ReactElement } from "react";
import { Link } from "react-router-dom";

import pickerStyles from "../WorkoutPickerCard/WorkoutPickerCard.module.scss";
import styles from "./WorkoutStartListItem.module.scss";

import { WorkoutPickerCardContent } from "../WorkoutPickerCard/WorkoutPickerCardContent.js";
import { IntensityStepper } from "../../IntensityStepper/IntensityStepper.js";
import { IntensityStepperSize } from "../../IntensityStepper/intensityStepperSize.js";
import { buildRunPathWithIntensity } from "../../lib/intensityUrlParams.js";
import {
  IntensityDirection,
  type WorkoutIntensity,
} from "../../models/index.js";
import type { StartWorkoutOption, Workout } from "@shared/data";

type WorkoutStartListItemProps = {
  option: StartWorkoutOption;
  intensity: WorkoutIntensity;
  onIntensityStep: (
    workoutKey: string,
    workout: Workout,
    direction: IntensityDirection,
  ) => void;
};

function WorkoutStartListItemInner({
  option,
  intensity,
  onIntensityStep,
}: WorkoutStartListItemProps): ReactElement {
  const { entry, workout } = option;
  const adjustedWorkout = useMemo(
    () => intensity.applyTo(workout),
    [intensity, workout],
  );
  const runPath = useMemo(
    () =>
      buildRunPathWithIntensity(
        entry.key,
        intensity.speedSteps,
        intensity.inclineSteps,
      ),
    [entry.key, intensity.inclineSteps, intensity.speedSteps],
  );
  const stepperPrefix = `workout-start-item-${entry.key}-intensity`;

  const increase = useCallback(() => {
    onIntensityStep(entry.key, workout, IntensityDirection.Up);
  }, [entry.key, onIntensityStep, workout]);

  const decrease = useCallback(() => {
    onIntensityStep(entry.key, workout, IntensityDirection.Down);
  }, [entry.key, onIntensityStep, workout]);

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
        canIncrease={intensity.canStepCombined(IntensityDirection.Up, workout)}
        canDecrease={intensity.canStepCombined(
          IntensityDirection.Down,
          workout,
        )}
        onIncrease={increase}
        onDecrease={decrease}
        increaseAriaLabel="Increase workout intensity"
        decreaseAriaLabel="Decrease workout intensity"
      />
    </li>
  );
}

export const WorkoutStartListItem = memo(WorkoutStartListItemInner);