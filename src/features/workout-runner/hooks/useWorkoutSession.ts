import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  SessionRunStatistics,
  Workout,
  WorkoutIntensity,
  WorkoutSessionSnapshot,
} from "../models/index.js";
import { WorkoutSession } from "../session/index.js";
import type { WorkoutSessionActions } from "./workoutSessionActions.js";

export type { WorkoutSessionActions } from "./workoutSessionActions.js";

const MS_PER_SECOND = 1000;
const TIMER_POLL_MS = 250;

export type UseWorkoutSessionState = {
  session: WorkoutSession;
  snapshot: WorkoutSessionSnapshot;
  sessionStatistics: SessionRunStatistics;
};

export type UseWorkoutSessionReturn = WorkoutSessionActions &
  UseWorkoutSessionState;

/** React adapter for {@link WorkoutSession}: owns the wall-clock timer. */
export function useWorkoutSession(
  workout: Workout,
  intensity: WorkoutIntensity,
): UseWorkoutSessionReturn {
  const [session, setSession] = useState(() => WorkoutSession.start(workout));

  if (session.workout !== workout) {
    setSession(WorkoutSession.start(workout));
  }

  const intensityRef = useRef(intensity);
  useLayoutEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  const isTimerActive = session.isTimerActive;

  useEffect(() => {
    if (!isTimerActive) {
      return;
    }

    // Wall clock, not interval count: browsers throttle or suspend intervals in
    // background tabs and on a locked screen. `Date.now()` (unlike
    // `performance.now()`) keeps advancing across device sleep on iOS.
    let lastCountedAt = Date.now();

    const commitElapsedSeconds = (): void => {
      const now = Date.now();
      if (now < lastCountedAt) {
        lastCountedAt = now;
        return;
      }
      const dueSeconds = Math.floor((now - lastCountedAt) / MS_PER_SECOND);
      lastCountedAt += dueSeconds * MS_PER_SECOND;
      for (let tick = 0; tick < dueSeconds; tick += 1) {
        setSession((current) => current.tick(intensityRef.current));
      }
    };

    const timerId = window.setInterval(commitElapsedSeconds, TIMER_POLL_MS);
    document.addEventListener("visibilitychange", commitElapsedSeconds);

    return () => {
      window.clearInterval(timerId);
      document.removeEventListener("visibilitychange", commitElapsedSeconds);
    };
  }, [isTimerActive]);

  const snapshot = useMemo(() => session.snapshot, [session]);

  const pause = useCallback(() => {
    setSession((current) => current.pause());
  }, []);

  const resume = useCallback(() => {
    setSession((current) => current.resume());
  }, []);

  const goToNextSet = useCallback(() => {
    setSession((current) => current.goToNextSet());
  }, []);

  const goToPreviousSet = useCallback(() => {
    setSession((current) => current.goToPreviousSet());
  }, []);

  const restartSession = useCallback(() => {
    setSession((current) => current.restart());
  }, []);

  const backFromCompletion = useCallback(() => {
    setSession((current) => current.backFromCompletion());
  }, []);

  return {
    session,
    snapshot,
    sessionStatistics: session.statistics,
    pause,
    resume,
    goToNextSet,
    goToPreviousSet,
    restartSession,
    backFromCompletion,
  };
}
