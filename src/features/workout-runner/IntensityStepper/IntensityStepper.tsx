import type { ReactElement } from "react";

import styles from "./IntensityStepper.module.scss";

import {
  IntensityChevronDownIcon,
  IntensityChevronUpIcon,
} from "../lib/intensityIcons.js";
import {
  IntensityStepperSize,
  type IntensityStepperSize as IntensityStepperSizeValue,
} from "./intensityStepperSize.js";

type IntensityStepperProps = {
  size: IntensityStepperSizeValue;
  testIdPrefix: string;
  canIncrease: boolean;
  canDecrease: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
  increaseAriaLabel: string;
  decreaseAriaLabel: string;
};

function stepperClassName(size: IntensityStepperSizeValue): string {
  if (size === IntensityStepperSize.Compact) {
    return [
      styles.intensityStepper,
      styles.intensityStepperCompact,
    ].join(" ");
  }
  return styles.intensityStepper;
}

export function IntensityStepper({
  size,
  testIdPrefix,
  canIncrease,
  canDecrease,
  onIncrease,
  onDecrease,
  increaseAriaLabel,
  decreaseAriaLabel,
}: IntensityStepperProps): ReactElement {
  const rootClassName = stepperClassName(size);

  return (
    <div className={rootClassName}>
      <button
        type="button"
        className={styles.intensityStepperButton}
        data-testid={`${testIdPrefix}-up`}
        disabled={!canIncrease}
        aria-label={increaseAriaLabel}
        onPointerDown={(event) => {
          event.preventDefault();
        }}
        onClick={onIncrease}
      >
        <IntensityChevronUpIcon />
      </button>
      <button
        type="button"
        className={styles.intensityStepperButton}
        data-testid={`${testIdPrefix}-down`}
        disabled={!canDecrease}
        aria-label={decreaseAriaLabel}
        onPointerDown={(event) => {
          event.preventDefault();
        }}
        onClick={onDecrease}
      >
        <IntensityChevronDownIcon />
      </button>
    </div>
  );
}