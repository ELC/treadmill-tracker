import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";

import { workoutCatalogKeyFromString } from "@shared/data";
import {
  AnalyticsEventName,
  useAnalytics,
  workoutEventBaseParams,
} from "@shared/shell";

import {
  WorkoutSessionStatus,
  type SessionRunStatistics,
  type Workout,
  type WorkoutIntensity,
  type WorkoutSessionSnapshot,
} from "../models/index.js";

type WorkoutAnalyticsSourceValue = "catalog" | "custom";

function workoutSourceFromKey(workoutKey: string): WorkoutAnalyticsSourceValue {
  if (workoutCatalogKeyFromString(workoutKey) !== null) {
    return "catalog";
  }
  return "custom";
}

export type UseWorkoutAnalyticsInput = {
  workout: Workout;
  workoutKey: string;
  snapshot: WorkoutSessionSnapshot;
  intensity: WorkoutIntensity;
  sessionStatistics: SessionRunStatistics;
  restartSession: () => void;
};

export type UseWorkoutAnalyticsReturn = {
  restartSession: () => void;
};

export function useWorkoutAnalytics(
  input: UseWorkoutAnalyticsInput,
): UseWorkoutAnalyticsReturn {
  const { trackEvent } = useAnalytics();
  const { workout, workoutKey, snapshot, intensity, sessionStatistics, restartSession } =
    input;

  const baseInput = useMemo(() => {
    const completion = workout.completionStats();
    return {
      workoutName: String(workout.name),
      workoutSource: workoutSourceFromKey(workoutKey),
      setCount: workout.sets.length,
      plannedSeconds: completion.totalDurationSeconds,
    };
  }, [workout, workoutKey]);

  const baseParams = useMemo(
    () => workoutEventBaseParams(baseInput),
    [baseInput],
  );

  const intensityParams = useCallback(
    () => ({
      speed_intensity: intensity.speedSteps,
      incline_intensity: intensity.inclineSteps,
    }),
    [intensity],
  );

  const snapshotRef = useRef(snapshot);
  const statisticsRef = useRef(sessionStatistics);
  const baseInputRef = useRef(baseInput);
  const intensityRef = useRef(intensity);

  useLayoutEffect(() => {
    snapshotRef.current = snapshot;
    statisticsRef.current = sessionStatistics;
    baseInputRef.current = baseInput;
    intensityRef.current = intensity;
  });

  const prevStatusRef = useRef(snapshot.status);
  const intensityTrackedRef = useRef(false);

  useEffect(() => {
    trackEvent({
      name: AnalyticsEventName.WorkoutStart,
      params: {
        ...workoutEventBaseParams(baseInputRef.current),
        speed_intensity: intensityRef.current.speedSteps,
        incline_intensity: intensityRef.current.inclineSteps,
      },
    });
    return () => {
      const currentSnapshot = snapshotRef.current;
      if (currentSnapshot.status === WorkoutSessionStatus.Finished) {
        return;
      }
      trackEvent({
        name: AnalyticsEventName.WorkoutAbandon,
        params: {
          ...workoutEventBaseParams(baseInputRef.current),
          set_index: currentSnapshot.currentSetIndex,
          elapsed_seconds: statisticsRef.current.sessionElapsedSeconds,
        },
      });
    };
  }, [trackEvent]);

  useEffect(() => {
    const previousStatus = prevStatusRef.current;
    const nextStatus = snapshot.status;
    prevStatusRef.current = nextStatus;

    if (previousStatus === WorkoutSessionStatus.Running) {
      if (nextStatus === WorkoutSessionStatus.Paused) {
        trackEvent({
          name: AnalyticsEventName.WorkoutPause,
          params: {
            ...baseParams,
            set_index: snapshot.currentSetIndex,
          },
        });
      }
    }

    if (previousStatus === WorkoutSessionStatus.Paused) {
      if (nextStatus === WorkoutSessionStatus.Running) {
        trackEvent({
          name: AnalyticsEventName.WorkoutResume,
          params: {
            ...baseParams,
            set_index: snapshot.currentSetIndex,
          },
        });
      }
    }

    if (
      nextStatus === WorkoutSessionStatus.Finished &&
      previousStatus !== WorkoutSessionStatus.Finished
    ) {
      trackEvent({
        name: AnalyticsEventName.WorkoutComplete,
        params: {
          ...baseParams,
          elapsed_seconds: sessionStatistics.sessionElapsedSeconds,
        },
      });
    }
  }, [
    baseParams,
    sessionStatistics.sessionElapsedSeconds,
    snapshot.currentSetIndex,
    snapshot.status,
    trackEvent,
  ]);

  useEffect(() => {
    if (!intensityTrackedRef.current) {
      intensityTrackedRef.current = true;
      return;
    }
    trackEvent({
      name: AnalyticsEventName.IntensityChange,
      params: {
        ...baseParams,
        ...intensityParams(),
        set_index: snapshot.currentSetIndex,
      },
    });
  }, [
    baseParams,
    intensity.inclineSteps,
    intensity.speedSteps,
    intensityParams,
    snapshot.currentSetIndex,
    trackEvent,
  ]);

  const wrappedRestart = useCallback(() => {
    trackEvent({
      name: AnalyticsEventName.WorkoutRestart,
      params: {
        ...baseParams,
        ...intensityParams(),
      },
    });
    restartSession();
  }, [baseParams, intensityParams, restartSession, trackEvent]);

  return { restartSession: wrappedRestart };
}