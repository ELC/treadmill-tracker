import { useCallback, useEffect, useMemo, useState } from "react";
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

/** Steps beyond what the workout can show are normalized, and the URL rewritten to match. */
export function useUrlWorkoutIntensity(
  workout: Workout,
): WorkoutIntensityControls {
  const [searchParams, setSearchParams] = useSearchParams();

  const requested = readIntensityFromSearchParams(searchParams);
  const { speedSteps, inclineSteps } = requested.normalizedFor(workout);
  const urlNeedsRewrite =
    speedSteps !== requested.speedSteps ||
    inclineSteps !== requested.inclineSteps;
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

  useEffect(() => {
    if (urlNeedsRewrite) {
      setIntensity(intensity);
    }
  }, [intensity, setIntensity, urlNeedsRewrite]);

  return useIntensityControls(workout, intensity, setIntensity);
}

export function useLocalWorkoutIntensity(
  workout: Workout,
): WorkoutIntensityControls {
  const [intensity, setIntensity] = useState(() => WorkoutIntensity.none());
  return useIntensityControls(workout, intensity, setIntensity);
}
