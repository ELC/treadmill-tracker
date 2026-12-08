import { useEffect, useLayoutEffect, useMemo, useRef } from "react";

import { workoutCatalogKeyFromString } from "@shared/data";
import {
  AnalyticsEventName,
  useAnalytics,
  workoutEventBaseParams,
  type WorkoutAnalyticsSource,
} from "@shared/shell";

import {
  WorkoutSessionStatus,
  type Workout,
  type WorkoutIntensity,
} from "../models/index.js";
import {
  workoutSessionAnalyticsEvents,
  type WorkoutSession,
} from "../session/index.js";

function workoutSourceFromKey(workoutKey: string): WorkoutAnalyticsSource {
  if (workoutCatalogKeyFromString(workoutKey) !== null) {
    return "catalog";
  }
  return "custom";
}

export type UseWorkoutAnalyticsInput = {
  workout: Workout;
  workoutKey: string;
  session: WorkoutSession;
  intensity: WorkoutIntensity;
};

/**
 * Reports `workout_start` / `workout_abandon` for the runner's lifetime,
 * `intensity_change` per Step, and every session step via
 * {@link workoutSessionAnalyticsEvents}.
 */
export function useWorkoutAnalytics(input: UseWorkoutAnalyticsInput): void {
  const { trackEvent } = useAnalytics();
  const { workout, workoutKey, session, intensity } = input;

  const baseParams = useMemo(
    () =>
      workoutEventBaseParams({
        workoutName: String(workout.name),
        workoutSource: workoutSourceFromKey(workoutKey),
        setCount: workout.sets.length,
        plannedSeconds: workout.completionStats().totalDurationSeconds,
      }),
    [workout, workoutKey],
  );

  const sessionRef = useRef(session);
  const baseParamsRef = useRef(baseParams);
  const intensityRef = useRef(intensity);

  useLayoutEffect(() => {
    baseParamsRef.current = baseParams;
    intensityRef.current = intensity;
  });

  useEffect(() => {
    trackEvent({
      name: AnalyticsEventName.WorkoutStart,
      params: {
        ...baseParamsRef.current,
        speed_intensity: intensityRef.current.speedSteps,
        incline_intensity: intensityRef.current.inclineSteps,
      },
    });
    return () => {
      const currentSession = sessionRef.current;
      if (currentSession.state.status === WorkoutSessionStatus.Finished) {
        return;
      }
      trackEvent({
        name: AnalyticsEventName.WorkoutAbandon,
        params: {
          ...baseParamsRef.current,
          set_index: currentSession.state.currentSetIndex,
          elapsed_seconds: currentSession.statistics.sessionElapsedSeconds,
        },
      });
    };
  }, [trackEvent]);

  useEffect(() => {
    const prior = sessionRef.current;
    sessionRef.current = session;
    const events = workoutSessionAnalyticsEvents(prior, session, {
      baseParams: baseParamsRef.current,
      intensity: intensityRef.current,
    });
    for (const event of events) {
      trackEvent(event);
    }
  }, [session, trackEvent]);

  const trackedIntensityRef = useRef(intensity);

  useEffect(() => {
    const tracked = trackedIntensityRef.current;
    if (
      tracked.speedSteps === intensity.speedSteps &&
      tracked.inclineSteps === intensity.inclineSteps
    ) {
      return;
    }
    trackedIntensityRef.current = intensity;
    trackEvent({
      name: AnalyticsEventName.IntensityChange,
      params: {
        ...baseParamsRef.current,
        speed_intensity: intensity.speedSteps,
        incline_intensity: intensity.inclineSteps,
        set_index: sessionRef.current.state.currentSetIndex,
      },
    });
  }, [intensity, trackEvent]);
}
