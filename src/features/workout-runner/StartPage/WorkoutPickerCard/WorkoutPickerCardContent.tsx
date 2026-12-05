import type { ReactElement } from "react";

import styles from "./WorkoutPickerCard.module.scss";

import type { Workout } from "@shared/data";

import { IntensityLabel } from "../../IntensityLabel/IntensityLabel.js";
import { WorkoutPickerSummaryDisplay } from "../../lib/workoutPickerSummary.js";
import type { WorkoutIntensity } from "../../models/index.js";

type WorkoutPickerCardContentProps = {
  workout: Workout;
  intensity: WorkoutIntensity;
  intensityTestIdPrefix: string;
};

function statValueClassName(accent: boolean): string {
  if (accent) {
    return [
      styles.workoutPickerCardStatValue,
      styles.workoutPickerCardStatValueAccent,
    ].join(" ");
  }
  return styles.workoutPickerCardStatValue;
}

export function WorkoutPickerCardContent({
  workout,
  intensity,
  intensityTestIdPrefix,
}: WorkoutPickerCardContentProps): ReactElement {
  const {
    totalDurationText,
    totalDistanceKmText,
    averageSpeedKmhText,
    averageInclinePercentText,
  } = new WorkoutPickerSummaryDisplay(workout);

  const showIntensityAccent =
    intensity.speedSteps !== 0 || intensity.inclineSteps !== 0;
  const distanceValueClass = statValueClassName(showIntensityAccent);
  const speedValueClass = statValueClassName(showIntensityAccent);
  const inclineValueClass = statValueClassName(showIntensityAccent);

  return (
    <>
      <h2 className={styles.workoutPickerCardName}>{workout.name}</h2>
      <dl className={styles.workoutPickerCardStats}>
        <div className={styles.workoutPickerCardStat}>
          <dt className={styles.workoutPickerCardStatTerm}>Time</dt>
          <dd className={styles.workoutPickerCardStatValue}>{totalDurationText}</dd>
        </div>
        <div className={styles.workoutPickerCardStat}>
          <dt className={styles.workoutPickerCardStatTerm}>Distance</dt>
          <dd className={distanceValueClass}>{totalDistanceKmText}</dd>
        </div>
        <div className={styles.workoutPickerCardStat}>
          <dt className={styles.workoutPickerCardStatTerm}>Speed</dt>
          <dd className={styles.workoutPickerCardStatValueRow}>
            <span className={speedValueClass}>{averageSpeedKmhText}</span>
            <IntensityLabel
              steps={intensity.speedSteps}
              testId={`${intensityTestIdPrefix}-speed-intensity`}
              reserveSpace
            />
          </dd>
        </div>
        <div className={styles.workoutPickerCardStat}>
          <dt className={styles.workoutPickerCardStatTerm}>Incline</dt>
          <dd className={styles.workoutPickerCardStatValueRow}>
            <span className={inclineValueClass}>{averageInclinePercentText}</span>
            <IntensityLabel
              steps={intensity.inclineSteps}
              testId={`${intensityTestIdPrefix}-incline-intensity`}
              reserveSpace
            />
          </dd>
        </div>
      </dl>
    </>
  );
}