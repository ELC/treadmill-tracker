import {
  WORKOUT_CATALOG,
  workoutCatalogKeyFromString,
  workoutFromCatalogKey,
  type WorkoutCatalogKey,
} from "../data/index.js";
import { randomWorkoutName } from "./randomWorkoutName.js";
import {
  newWorkoutId,
  Workout,
  WorkoutSet,
  type WorkoutId,
} from "../models/index.js";
import { workoutStorageController } from "../workoutStorage.js";

export const WorkoutListSources = {
  Catalog: "catalog",
  Saved: "saved",
} as const;

export type WorkoutListSource =
  (typeof WorkoutListSources)[keyof typeof WorkoutListSources];

export type StartWorkoutOption = {
  entry: WorkoutListEntry;
  workout: Workout;
};

export class WorkoutListEntry {
  readonly key: string;
  readonly name: string;
  readonly setCount: number;
  readonly source: WorkoutListSource;

  constructor(
    key: string,
    name: string,
    setCount: number,
    source: WorkoutListSource,
  ) {
    this.key = key;
    this.name = name;
    this.setCount = setCount;
    this.source = source;
  }
}

function startWorkoutOption(
  key: string,
  workout: Workout,
  source: WorkoutListSource,
): StartWorkoutOption {
  return {
    entry: new WorkoutListEntry(key, workout.name, workout.sets.length, source),
    workout,
  };
}

export type WorkoutCollectionStorage = {
  load(): Workout[];
  save(workouts: readonly Workout[]): void;
};

/** Immutable; every save or delete replaces it with the next revision. */
export class WorkoutLibrarySnapshot {
  readonly savedWorkouts: readonly Workout[];
  readonly revision: number;
  readonly startOptions: readonly StartWorkoutOption[];

  constructor(savedWorkouts: readonly Workout[], revision: number) {
    this.savedWorkouts = savedWorkouts;
    this.revision = revision;
    this.startOptions = [
      ...[...WORKOUT_CATALOG.entries()].map(([key, workout]) =>
        startWorkoutOption(key, workout, WorkoutListSources.Catalog),
      ),
      ...savedWorkouts.map((workout) =>
        startWorkoutOption(workout.id, workout, WorkoutListSources.Saved),
      ),
    ];
  }

  /** Catalog key or saved workout id. */
  resolve(key: string | null | undefined): Workout | null {
    if (key === null || key === undefined || key === "") {
      return null;
    }
    const catalogKey = workoutCatalogKeyFromString(key);
    if (catalogKey !== null) {
      return workoutFromCatalogKey(catalogKey);
    }
    return this.savedWorkouts.find((workout) => workout.id === key) ?? null;
  }
}

export class WorkoutLibrary {
  private readonly storage: WorkoutCollectionStorage;
  private readonly listeners = new Set<() => void>();
  private current: WorkoutLibrarySnapshot | null = null;

  constructor(storage: WorkoutCollectionStorage) {
    this.storage = storage;
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** Loads from storage on first read; stable until the next save or delete. */
  readonly snapshot = (): WorkoutLibrarySnapshot => {
    this.current ??= new WorkoutLibrarySnapshot(this.storage.load(), 0);
    return this.current;
  };

  /** Replaces the saved workout with the same **`id`** in place, or appends it. */
  readonly save = (workout: Workout): void => {
    const saved = [...this.snapshot().savedWorkouts];
    const existingIndex = saved.findIndex((item) => item.id === workout.id);
    if (existingIndex === -1) {
      saved.push(workout);
    } else {
      saved[existingIndex] = workout;
    }
    this.commit(saved);
  };

  readonly delete = (workoutId: WorkoutId): void => {
    this.commit(
      this.snapshot().savedWorkouts.filter((workout) => workout.id !== workoutId),
    );
  };

  readonly createEmptyWorkout = (): Workout =>
    new Workout(
      randomWorkoutName(),
      [
        new WorkoutSet("Warm up", 60, 3.5, 1),
        new WorkoutSet("Cool down", 60, 3.5, 0),
      ],
      newWorkoutId(),
    );

  readonly isCatalogWorkoutKey = (key: string): key is WorkoutCatalogKey =>
    workoutCatalogKeyFromString(key) !== null;

  private commit(savedWorkouts: readonly Workout[]): void {
    this.storage.save(savedWorkouts);
    this.current = new WorkoutLibrarySnapshot(
      savedWorkouts,
      this.snapshot().revision + 1,
    );
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const workoutLibrary = new WorkoutLibrary(workoutStorageController);
