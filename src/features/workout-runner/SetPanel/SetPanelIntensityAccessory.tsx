import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement } from "react";

import {
  IntensityLabel,
  IntensityLabelPresentation,
} from "../IntensityLabel/IntensityLabel.js";
import { IntensityStepper } from "../IntensityStepper/IntensityStepper.js";
import { IntensityStepperSize } from "../IntensityStepper/intensityStepperSize.js";
import {
  IntensityDirection,
  WorkoutSessionStatus,
} from "../models/index.js";
import { useWorkoutRunnerIntensity } from "../WorkoutRunner/WorkoutRunnerIntensityContext.js";

type SetPanelIntensityAccessoryProps = {
  metric: "speed" | "incline";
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
  const {
    intensity,
    stepSpeed,
    stepIncline,
    canIncreaseSpeed,
    canDecreaseSpeed,
    canIncreaseIncline,
    canDecreaseIncline,
    editMode,
    onIntensityStep,
  } = useWorkoutRunnerIntensity();

  if (sessionStatus === WorkoutSessionStatus.Finished) {
    return null;
  }

  const isSpeed = metric === "speed";
  const steps = isSpeed ? intensity.speedSteps : intensity.inclineSteps;
  const testId = isSpeed
    ? "set-panel-current-speed-intensity"
    : "set-panel-current-incline-intensity";
  const stepperPrefix = isSpeed
    ? "set-panel-current-speed"
    : "set-panel-current-incline";
  const isEditing = editMode.isEditing;

  const increase = (): void => {
    if (isSpeed) {
      stepSpeed(IntensityDirection.Up);
    } else {
      stepIncline(IntensityDirection.Up);
    }
    onIntensityStep();
  };
  const decrease = (): void => {
    if (isSpeed) {
      stepSpeed(IntensityDirection.Down);
    } else {
      stepIncline(IntensityDirection.Down);
    }
    onIntensityStep();
  };

  return (
    <div className={setPanelStyles.setPanelMetricIntensitySlot}>
      <div
        className={layerClassName(!isEditing)}
        aria-hidden={isEditing}
      >
        <IntensityLabel
          steps={steps}
          testId={testId}
          reserveSpace
          presentation={IntensityLabelPresentation.SetPanel}
        />
      </div>
      <div
        className={layerClassName(isEditing)}
        aria-hidden={!isEditing}
      >
        <IntensityStepper
          size={IntensityStepperSize.Compact}
          testIdPrefix={stepperPrefix}
          canIncrease={isSpeed ? canIncreaseSpeed : canIncreaseIncline}
          canDecrease={isSpeed ? canDecreaseSpeed : canDecreaseIncline}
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