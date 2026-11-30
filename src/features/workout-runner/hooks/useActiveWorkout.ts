import { useLayoutEffect } from "react";
import { useSearchParams } from "react-router-dom";

import { useWorkout } from "@shared/data";

import type { Workout } from "../models/index.js";

/** Resolves **`Workout`** from `?workout=` using the catalog and saved library. */
export function useActiveWorkout(): Workout {
  const [searchParams, setSearchParams] = useSearchParams();
  const workoutQuery = searchParams.get("workout");
  const { workout, resolvedKey } = useWorkout(workoutQuery);

  useLayoutEffect(() => {
    if (workoutQuery === null || workoutQuery === "") {
      const next = new URLSearchParams(searchParams);
      next.set("workout", resolvedKey);
      setSearchParams(next, { replace: true });
      return;
    }
    if (workoutQuery === resolvedKey) {
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.set("workout", resolvedKey);
    setSearchParams(next, { replace: true });
  }, [resolvedKey, searchParams, setSearchParams, workoutQuery]);

  return workout;
}