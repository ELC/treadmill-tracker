import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

import type { Workout, WorkoutId } from "../models/index.js";
import type { WorkoutCatalogKey } from "../data/workoutCatalog.js";
import {
  workoutLibraryController,
  WorkoutListSources,
  type WorkoutListEntry,
} from "../library/workoutLibrary.js";
import { startWorkoutOptions, type StartWorkoutOption } from "../library/startWorkoutOptions.js";

type WorkoutDataContextValue = {
  listOptions: readonly StartWorkoutOption[];
  revision: number;
  savedWorkouts: readonly Workout[];
  resolveByKey: (
    key: string | null,
  ) => { workout: Workout; key: string } | null;
  defaultRunWorkoutKey: () => WorkoutCatalogKey;
  saveWorkout: (workout: Workout) => void;
  deleteWorkout: (workoutId: WorkoutId) => void;
  createEmptyWorkout: () => Workout;
  isCatalogWorkoutKey: (key: string) => key is WorkoutCatalogKey;
};

const WorkoutDataContext = createContext<WorkoutDataContextValue | null>(null);

function useWorkoutDataContext(): WorkoutDataContextValue {
  const value = useContext(WorkoutDataContext);
  if (!value) {
    throw new Error("Workout data hooks require WorkoutDataProvider");
  }
  return value;
}

export function WorkoutDataProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const [savedWorkouts, setSavedWorkouts] = useState<readonly Workout[]>(() =>
    workoutLibraryController.loadSnapshot().savedWorkouts,
  );
  const [revision, setRevision] = useState(0);

  const bump = useCallback((nextSaved: readonly Workout[]) => {
    setSavedWorkouts(nextSaved);
    setRevision((value) => value + 1);
  }, []);

  const saveWorkout = useCallback(
    (workout: Workout) => {
      const next = workoutLibraryController.upsertSavedWorkout(
        savedWorkouts,
        workout,
      );
      bump(next);
    },
    [bump, savedWorkouts],
  );

  const deleteWorkout = useCallback(
    (workoutId: WorkoutId) => {
      const next = workoutLibraryController.deleteSavedWorkout(
        savedWorkouts,
        workoutId,
      );
      bump(next);
    },
    [bump, savedWorkouts],
  );

  const value = useMemo((): WorkoutDataContextValue => {
    const listOptions = startWorkoutOptions(savedWorkouts);
    return {
      listOptions,
      revision,
      savedWorkouts,
      resolveByKey: (key) => {
        if (key === null || key === "") {
          return null;
        }
        const workout = workoutLibraryController.resolveWorkoutByKey(
          key,
          savedWorkouts,
        );
        if (!workout) {
          return null;
        }
        return { workout, key };
      },
      defaultRunWorkoutKey: () => workoutLibraryController.defaultRunWorkoutKey(),
      saveWorkout,
      deleteWorkout,
      createEmptyWorkout: () => workoutLibraryController.createEmptySavedWorkout(),
      isCatalogWorkoutKey: (key) =>
        workoutLibraryController.isCatalogWorkoutKey(key),
    };
  }, [deleteWorkout, revision, saveWorkout, savedWorkouts]);

  return (
    <WorkoutDataContext.Provider value={value}>
      {children}
    </WorkoutDataContext.Provider>
  );
}

export function useWorkoutList(): {
  options: readonly StartWorkoutOption[];
  revision: number;
} {
  const { listOptions, revision } = useWorkoutDataContext();
  return { options: listOptions, revision };
}

export function useWorkout(queryKey: string | null): {
  workout: Workout;
  resolvedKey: string;
} {
  const ctx = useWorkoutDataContext();
  const resolved = ctx.resolveByKey(queryKey);
  if (resolved) {
    return { workout: resolved.workout, resolvedKey: resolved.key };
  }
  const fallbackKey = ctx.defaultRunWorkoutKey();
  const fallback = ctx.resolveByKey(fallbackKey);
  if (!fallback) {
    throw new Error("Default workout must exist in catalog");
  }
  return { workout: fallback.workout, resolvedKey: fallback.key };
}

export function useSaveWorkout(): (workout: Workout) => void {
  return useWorkoutDataContext().saveWorkout;
}

export function useDeleteWorkout(): (workoutId: WorkoutId) => void {
  return useWorkoutDataContext().deleteWorkout;
}

export function useCreateEmptyWorkout(): () => Workout {
  return useWorkoutDataContext().createEmptyWorkout;
}

export function useWorkoutByKey(key: string | null | undefined): Workout | null {
  const ctx = useWorkoutDataContext();
  if (key === null || key === undefined || key === "") {
    return null;
  }
  const resolved = ctx.resolveByKey(key);
  return resolved?.workout ?? null;
}

export function useIsCatalogWorkoutKey(): (key: string) => key is WorkoutCatalogKey {
  return useWorkoutDataContext().isCatalogWorkoutKey;
}

export { WorkoutListSources, type WorkoutListEntry, type StartWorkoutOption };