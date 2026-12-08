import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react";

import type { Workout, WorkoutId } from "../models/index.js";
import { WorkoutCatalogKeys, type WorkoutCatalogKey } from "../data/workoutCatalog.js";
import {
  workoutLibrary,
  WorkoutListSources,
  type StartWorkoutOption,
  type WorkoutLibrarySnapshot,
  type WorkoutListEntry,
} from "../library/index.js";

const WorkoutDataContext = createContext<WorkoutLibrarySnapshot | null>(null);

function useLibrarySnapshot(): WorkoutLibrarySnapshot {
  const snapshot = useContext(WorkoutDataContext);
  if (!snapshot) {
    throw new Error("Workout data hooks require WorkoutDataProvider");
  }
  return snapshot;
}

export function WorkoutDataProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const snapshot = useSyncExternalStore(
    workoutLibrary.subscribe,
    workoutLibrary.snapshot,
  );
  return (
    <WorkoutDataContext.Provider value={snapshot}>
      {children}
    </WorkoutDataContext.Provider>
  );
}

export function useWorkoutList(): {
  options: readonly StartWorkoutOption[];
  revision: number;
} {
  const { startOptions, revision } = useLibrarySnapshot();
  return { options: startOptions, revision };
}

export function useWorkout(queryKey: string | null): {
  workout: Workout;
  resolvedKey: string;
} {
  const snapshot = useLibrarySnapshot();
  const workout = snapshot.resolve(queryKey);
  if (workout && queryKey !== null) {
    return { workout, resolvedKey: queryKey };
  }
  const fallback = snapshot.resolve(WorkoutCatalogKeys.Default);
  if (!fallback) {
    throw new Error("Default workout must exist in catalog");
  }
  return { workout: fallback, resolvedKey: WorkoutCatalogKeys.Default };
}

export function useSaveWorkout(): (workout: Workout) => void {
  return workoutLibrary.save;
}

export function useDeleteWorkout(): (workoutId: WorkoutId) => void {
  return workoutLibrary.delete;
}

export function useCreateEmptyWorkout(): () => Workout {
  return workoutLibrary.createEmptyWorkout;
}

export function useWorkoutByKey(key: string | null | undefined): Workout | null {
  return useLibrarySnapshot().resolve(key);
}

export function useIsCatalogWorkoutKey(): (key: string) => key is WorkoutCatalogKey {
  return workoutLibrary.isCatalogWorkoutKey;
}

export { WorkoutListSources, type WorkoutListEntry, type StartWorkoutOption };
