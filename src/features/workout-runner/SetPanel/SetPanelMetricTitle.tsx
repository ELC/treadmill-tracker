import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement, ReactNode } from "react";

import {
  IntensityLabel,
  IntensityLabelPresentation,
} from "../IntensityLabel/IntensityLabel.js";
import { WorkoutSessionStatus } from "../models/index.js";
import { useWorkoutRunnerIntensity } from "../WorkoutRunner/WorkoutRunnerIntensityContext.js";

type SetPanelMetricTitleProps = {
  metric: "speed" | "incline";
  sessionStatus: string | undefined;
  showIntensity: boolean;
  children: ReactNode;
};

export function SetPanelMetricTitle({
  metric,
  sessionStatus,
  showIntensity,
  children,
}: SetPanelMetricTitleProps): ReactElement {
  const { intensity } = useWorkoutRunnerIntensity();

  const intensityTestId =
    metric === "speed"
      ? "set-panel-current-speed-intensity"
      : "set-panel-current-incline-intensity";
  const steps =
    metric === "speed" ? intensity.speedSteps : intensity.inclineSteps;
  const showIntensityLabelSlot =
    showIntensity &&
    sessionStatus !== undefined &&
    sessionStatus !== WorkoutSessionStatus.Finished;

  return (
    <dt className={setPanelStyles.setPanelMetricName}>
      <span className={setPanelStyles.setPanelMetricNameHeading}>
        <span className={setPanelStyles.setPanelMetricNameText}>{children}</span>
        {showIntensityLabelSlot ? (
          <span className={setPanelStyles.setPanelMetricNameIntensitySlot}>
            <IntensityLabel
              steps={steps}
              testId={intensityTestId}
              reserveSpace
              presentation={IntensityLabelPresentation.MetricTitle}
            />
          </span>
        ) : null}
      </span>
    </dt>
  );
}