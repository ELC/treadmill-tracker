import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  readIntensityFromSearchParams,
  withIntensitySearchParams,
} from "../lib/intensityUrlParams.js";
import {
  WorkoutIntensity,
  type IntensityDirection,
  type IntensityMetric,
  type Workout,
} from "../models/index.js";

export type WorkoutIntensityControls = {
  intensity: WorkoutIntensity;
  step: (metric: IntensityMetric, direction: IntensityDirection) => void;
  canStep: (metric: IntensityMetric, direction: IntensityDirection) => boolean;
};

function useIntensityControls(
  workout: Workout,
  intensity: WorkoutIntensity,
  setIntensity: (next: WorkoutIntensity) => void,
): WorkoutIntensityControls {
  const step = useCallback(
    (metric: IntensityMetric, direction: IntensityDirection) => {
      const next = intensity.withStep(metric, direction, workout);
      if (next !== intensity) {
        setIntensity(next);
      }
    },
    [intensity, setIntensity, workout],
  );

  const canStep = useCallback(
    (metric: IntensityMetric, direction: IntensityDirection) =>
      intensity.canStep(metric, direction, workout),
    [intensity, workout],
  );

  return useMemo(
    () => ({ intensity, step, canStep }),
    [canStep, intensity, step],
  );
}

export function useUrlWorkoutIntensity(
  workout: Workout,
): WorkoutIntensityControls {
  const [searchParams, setSearchParams] = useSearchParams();

  const { speedSteps, inclineSteps } = readIntensityFromSearchParams(searchParams);
  const intensity = useMemo(
    () => WorkoutIntensity.of(speedSteps, inclineSteps),
    [inclineSteps, speedSteps],
  );

  const setIntensity = useCallback(
    (next: WorkoutIntensity) => {
      setSearchParams(
        (current) => withIntensitySearchParams(current, next),
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return useIntensityControls(workout, intensity, setIntensity);
}

export function useLocalWorkoutIntensity(
  workout: Workout,
): WorkoutIntensityControls {
  const [intensity, setIntensity] = useState(() => WorkoutIntensity.none());
  return useIntensityControls(workout, intensity, setIntensity);
}
