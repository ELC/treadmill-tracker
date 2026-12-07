import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";

import { workoutCatalogKeyFromString } from "@shared/data";
import {
  AnalyticsEventName,
  useAnalytics,
  WorkoutSetManualDirection,
  WorkoutSetTransitionKind,
  workoutEventBaseParams,
  workoutSetViewParams,
} from "@shared/shell";
import type {
  WorkoutSetManualDirection as WorkoutSetManualDirectionValue,
  WorkoutSetViewTransition,
} from "@shared/shell";

import {
  WorkoutSessionStatus,
  type SessionRunStatistics,
  type Workout,
  type WorkoutIntensity,
  type WorkoutSessionSnapshot,
} from "../models/index.js";

type WorkoutAnalyticsSourceValue = "catalog" | "custom";

type PendingManualSetTransition = {
  manualDirection: WorkoutSetManualDirectionValue;
};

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
  goToNextSet: () => void;
  goToPreviousSet: () => void;
  restartSession: () => void;
};

export type UseWorkoutAnalyticsReturn = {
  goToNextSet: () => void;
  goToPreviousSet: () => void;
  restartSession: () => void;
};

export function useWorkoutAnalytics(
  input: UseWorkoutAnalyticsInput,
): UseWorkoutAnalyticsReturn {
  const { trackEvent } = useAnalytics();
  const {
    workout,
    workoutKey,
    snapshot,
    intensity,
    sessionStatistics,
    goToNextSet,
    goToPreviousSet,
    restartSession,
  } = input;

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
  const prevSetIndexRef = useRef(snapshot.currentSetIndex);
  const setIndexTrackedRef = useRef(false);
  const pendingManualRef = useRef<PendingManualSetTransition | null>(null);
  const suppressNextSetViewRef = useRef(false);

  const trackSetView = useCallback(
    (setIndex: number, transition: WorkoutSetViewTransition) => {
      trackEvent({
        name: AnalyticsEventName.WorkoutSetView,
        params: workoutSetViewParams(baseParams, setIndex, transition),
      });
    },
    [baseParams, trackEvent],
  );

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
    const setIndex = snapshot.currentSetIndex;
    if (!setIndexTrackedRef.current) {
      setIndexTrackedRef.current = true;
      prevSetIndexRef.current = setIndex;
      return;
    }
    if (prevSetIndexRef.current === setIndex) {
      return;
    }

    if (suppressNextSetViewRef.current) {
      suppressNextSetViewRef.current = false;
      prevSetIndexRef.current = setIndex;
      pendingManualRef.current = null;
      return;
    }

    const pendingManual = pendingManualRef.current;
    pendingManualRef.current = null;

    let transition: WorkoutSetViewTransition;
    if (pendingManual !== null) {
      transition = {
        transitionKind: WorkoutSetTransitionKind.Manual,
        manualDirection: pendingManual.manualDirection,
      };
    } else {
      transition = { transitionKind: WorkoutSetTransitionKind.Timer };
    }

    trackSetView(setIndex, transition);
    prevSetIndexRef.current = setIndex;
  }, [snapshot.currentSetIndex, trackSetView]);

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

  const wrappedGoToNextSet = useCallback(() => {
    pendingManualRef.current = {
      manualDirection: WorkoutSetManualDirection.Next,
    };
    goToNextSet();
  }, [goToNextSet]);

  const wrappedGoToPreviousSet = useCallback(() => {
    pendingManualRef.current = {
      manualDirection: WorkoutSetManualDirection.Previous,
    };
    goToPreviousSet();
  }, [goToPreviousSet]);

  const wrappedRestart = useCallback(() => {
    suppressNextSetViewRef.current = true;
    trackEvent({
      name: AnalyticsEventName.WorkoutRestart,
      params: {
        ...baseParams,
        ...intensityParams(),
      },
    });
    restartSession();
  }, [baseParams, intensityParams, restartSession, trackEvent]);

  return {
    goToNextSet: wrappedGoToNextSet,
    goToPreviousSet: wrappedGoToPreviousSet,
    restartSession: wrappedRestart,
  };
}