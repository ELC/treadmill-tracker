import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement } from "react";

import { IntensityStepper } from "../IntensityStepper/IntensityStepper.js";
import { IntensityStepperSize } from "../IntensityStepper/intensityStepperSize.js";
import {
  IntensityDirection,
  IntensityMetric,
  WorkoutSessionStatus,
} from "../models/index.js";
import { useWorkoutRunnerIntensity } from "../WorkoutRunner/WorkoutRunnerIntensityContext.js";

type SetPanelIntensityAccessoryProps = {
  metric: typeof IntensityMetric.Speed | typeof IntensityMetric.Incline;
  sessionStatus: string;
};

function layerClassName(visible: boolean): string {
  if (visible) {
    return setPanelStyles.setPanelMetricIntensityLayer;
  }
  return [
    setPanelStyles.setPanelMetricIntensityLayer,
    setPanelStyles.setPanelMetricIntensityLayerHidden,
  ].join(" ");
}

export function SetPanelIntensityAccessory({
  metric,
  sessionStatus,
}: SetPanelIntensityAccessoryProps): ReactElement | null {
  const { step, canStep, editMode, onIntensityStep } =
    useWorkoutRunnerIntensity();

  if (sessionStatus === WorkoutSessionStatus.Finished) {
    return null;
  }

  const isSpeed = metric === IntensityMetric.Speed;
  const stepperPrefix = isSpeed
    ? "set-panel-current-speed"
    : "set-panel-current-incline";
  const isEditing = editMode.isEditing;

  const increase = (): void => {
    step(metric, IntensityDirection.Up);
    onIntensityStep();
  };
  const decrease = (): void => {
    step(metric, IntensityDirection.Down);
    onIntensityStep();
  };

  return (
    <div className={setPanelStyles.setPanelMetricIntensitySlot}>
      <div
        className={layerClassName(isEditing)}
        aria-hidden={!isEditing}
      >
        <IntensityStepper
          size={IntensityStepperSize.Compact}
          testIdPrefix={stepperPrefix}
          canIncrease={canStep(metric, IntensityDirection.Up)}
          canDecrease={canStep(metric, IntensityDirection.Down)}
          onIncrease={increase}
          onDecrease={decrease}
          increaseAriaLabel={
            isSpeed ? "Increase speed intensity" : "Increase incline intensity"
          }
          decreaseAriaLabel={
            isSpeed ? "Decrease speed intensity" : "Decrease incline intensity"
          }
        />
      </div>
    </div>
  );
}