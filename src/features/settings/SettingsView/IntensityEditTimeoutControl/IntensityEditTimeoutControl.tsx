import type { ReactElement } from "react";

import styles from "./IntensityEditTimeoutControl.module.scss";

import { IntensityEditTimeout, useSettings } from "@shared/data";

const TIMEOUT_OPTIONS: readonly IntensityEditTimeout[] = [
  IntensityEditTimeout.Seconds5,
  IntensityEditTimeout.Seconds10,
  IntensityEditTimeout.Seconds30,
  IntensityEditTimeout.Seconds60,
  IntensityEditTimeout.Never,
];

function timeoutOptionLabel(value: IntensityEditTimeout): string {
  if (value === IntensityEditTimeout.Never) {
    return "Never";
  }
  return `${value}s`;
}

export function IntensityEditTimeoutControl(): ReactElement {
  const { intensityEditTimeout, setIntensityEditTimeout } = useSettings();

  const optionButtons = TIMEOUT_OPTIONS.map((option) => {
    const isSelected = intensityEditTimeout === option;
    const className = isSelected
      ? [
          styles.intensityEditTimeoutControlOption,
          styles.intensityEditTimeoutControlOptionSelected,
        ].join(" ")
      : styles.intensityEditTimeoutControlOption;

    return (
      <button
        key={option}
        type="button"
        className={className}
        data-testid={`settings-intensity-edit-timeout-${option}`}
        aria-pressed={isSelected}
        onClick={() => {
          setIntensityEditTimeout(option);
        }}
      >
        {timeoutOptionLabel(option)}
      </button>
    );
  });

  return (
    <div
      className={styles.intensityEditTimeoutControl}
      data-testid="settings-intensity-edit-timeout"
    >
      <p className={styles.intensityEditTimeoutControlLegend}>
        Intensity edit auto-close
      </p>
      <div className={styles.intensityEditTimeoutControlOptions}>{optionButtons}</div>
    </div>
  );
}