import { JsonStorageController } from "../../json/jsonStorageController.js";
import { LocalStorageController } from "../../localStorage/localStorageController.js";
import type { StorageEntityAdapter } from "../storageEntityAdapter.js";
import type { VersionedCollectionConfig } from "../versionedCollectionConfig.js";
import {
  STORED_WORKOUTS_VERSION,
  WORKOUTS_COLLECTION_FIELD,
} from "./workoutStored.js";

export const WORKOUT_STORAGE_KEY = "treadmill-tracker-workouts";

export const UNREADABLE_WORKOUT_STORAGE_KEY =
  "treadmill-tracker-workouts-unreadable";

const workoutCollectionConfig: VersionedCollectionConfig = {
  version: STORED_WORKOUTS_VERSION,
  itemsField: WORKOUTS_COLLECTION_FIELD,
};

export function createWorkoutLocalStorageController<TEntity>(
  adapter: StorageEntityAdapter<TEntity>,
): LocalStorageController<TEntity> {
  const jsonStorage = new JsonStorageController(adapter, workoutCollectionConfig);
  return new LocalStorageController(
    WORKOUT_STORAGE_KEY,
    UNREADABLE_WORKOUT_STORAGE_KEY,
    jsonStorage,
  );
}