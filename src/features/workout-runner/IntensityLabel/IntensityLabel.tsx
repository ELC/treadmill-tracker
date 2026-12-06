import type { ReactElement } from "react";

import styles from "./IntensityLabel.module.scss";

import { formatIntensityLabel } from "../lib/formatIntensityLabel.js";

export const IntensityLabelPresentation = {
  Default: "default",
  SetPanel: "set-panel",
  MetricTitle: "metric-title",
} as const;

export type IntensityLabelPresentation =
  (typeof IntensityLabelPresentation)[keyof typeof IntensityLabelPresentation];

type IntensityLabelProps = {
  steps: number;
  testId: string;
  /** Keeps layout width when steps are zero (start-page card stats). */
  reserveSpace?: boolean;
  presentation?: IntensityLabelPresentation;
};

function intensityLabelClassName(
  steps: number,
  presentation: IntensityLabelPresentation,
): string {
  const tokens = [styles.intensityLabel];
  if (presentation === IntensityLabelPresentation.SetPanel) {
    tokens.push(styles.intensityLabelSetPanel);
  }
  if (presentation === IntensityLabelPresentation.MetricTitle) {
    tokens.push(styles.intensityLabelMetricTitle);
  }
  if (steps === 0) {
    tokens.push(styles.intensityLabelHidden);
  }
  return tokens.join(" ");
}

export function IntensityLabel({
  steps,
  testId,
  reserveSpace = false,
  presentation = IntensityLabelPresentation.Default,
}: IntensityLabelProps): ReactElement | null {
  if (steps === 0 && !reserveSpace) {
    return null;
  }

  const className = intensityLabelClassName(steps, presentation);

  return (
    <span
      className={className}
      data-testid={steps === 0 ? undefined : testId}
      aria-hidden={steps === 0}
    >
      {steps === 0 ? "\u00a0" : formatIntensityLabel(steps)}
    </span>
  );
}