import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

import {
  appendIntensityToSearchParams,
  readIntensityFromSearchParams,
} from "../lib/intensityUrlParams.js";
import {
  IntensityDirection,
  WorkoutIntensity,
  type Workout,
} from "../models/index.js";

export type WorkoutIntensityActions = {
  setIntensity: (intensity: WorkoutIntensity) => void;
  stepSpeed: (direction: IntensityDirection) => void;
  stepIncline: (direction: IntensityDirection) => void;
  stepCombined: (direction: IntensityDirection) => void;
};

export type UseWorkoutIntensityReturn = WorkoutIntensityActions & {
  intensity: WorkoutIntensity;
};

export function useWorkoutIntensity(workout: Workout): UseWorkoutIntensityReturn {
  const [searchParams, setSearchParams] = useSearchParams();

  const { speedSteps, inclineSteps } = useMemo(
    () => readIntensityFromSearchParams(searchParams),
    [searchParams],
  );

  const intensity = useMemo(
    () => WorkoutIntensity.of(speedSteps, inclineSteps),
    [inclineSteps, speedSteps],
  );

  const setIntensity = useCallback(
    (next: WorkoutIntensity) => {
      const nextParams = appendIntensityToSearchParams(
        searchParams,
        next.speedSteps,
        next.inclineSteps,
      );
      setSearchParams(nextParams, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const stepSpeed = useCallback(
    (direction: IntensityDirection) => {
      setIntensity(intensity.withSpeedStep(direction, workout));
    },
    [intensity, setIntensity, workout],
  );

  const stepIncline = useCallback(
    (direction: IntensityDirection) => {
      setIntensity(intensity.withInclineStep(direction, workout));
    },
    [intensity, setIntensity, workout],
  );

  const stepCombined = useCallback(
    (direction: IntensityDirection) => {
      setIntensity(intensity.withCombinedStep(direction, workout));
    },
    [intensity, setIntensity, workout],
  );

  return {
    intensity,
    setIntensity,
    stepSpeed,
    stepIncline,
    stepCombined,
  };
}