import {
  intensityEditTimeoutMs,
  type IntensityEditTimeout,
} from "@shared/data";
import { useCallback, useEffect, useState } from "react";

import {
  WorkoutSessionStatus,
  type WorkoutSessionSnapshot,
} from "../models/index.js";
import { IntensityEditMode, type IntensityEditMode as IntensityEditModeValue } from "./intensityEditModeTypes.js";

export type UseIntensityEditModeReturn = {
  editMode: IntensityEditModeValue;
  isEditing: boolean;
  toggleEditMode: () => void;
  closeEditMode: () => void;
  notifyIntensityEditActivity: () => void;
};

export function useIntensityEditMode(
  snapshot: WorkoutSessionSnapshot,
  intensityEditTimeout: IntensityEditTimeout,
): UseIntensityEditModeReturn {
  const [editMode, setEditMode] = useState<IntensityEditModeValue>(
    IntensityEditMode.Viewing,
  );
  const [activityGeneration, setActivityGeneration] = useState(0);
  const [trackedSetIndex, setTrackedSetIndex] = useState(
    snapshot.currentSetIndex,
  );

  const closeEditMode = useCallback(() => {
    setEditMode(IntensityEditMode.Viewing);
  }, []);

  const notifyIntensityEditActivity = useCallback(() => {
    setActivityGeneration((value) => value + 1);
  }, []);

  const toggleEditMode = useCallback(() => {
    setEditMode((current) => {
      if (current === IntensityEditMode.Editing) {
        return IntensityEditMode.Viewing;
      }
      setActivityGeneration((value) => value + 1);
      return IntensityEditMode.Editing;
    });
  }, []);

  if (snapshot.currentSetIndex !== trackedSetIndex) {
    setTrackedSetIndex(snapshot.currentSetIndex);
    if (editMode === IntensityEditMode.Editing) {
      setEditMode(IntensityEditMode.Viewing);
    }
  }

  if (
    snapshot.status === WorkoutSessionStatus.Finished &&
    editMode === IntensityEditMode.Editing
  ) {
    setEditMode(IntensityEditMode.Viewing);
  }

  useEffect(() => {
    if (editMode !== IntensityEditMode.Editing) {
      return;
    }
    if (snapshot.status === WorkoutSessionStatus.Paused) {
      return;
    }
    if (snapshot.status === WorkoutSessionStatus.Finished) {
      return;
    }
    const timeoutMs = intensityEditTimeoutMs(intensityEditTimeout);
    if (timeoutMs === null) {
      return;
    }
    const timerId = window.setTimeout(closeEditMode, timeoutMs);
    return () => {
      window.clearTimeout(timerId);
    };
  }, [
    activityGeneration,
    closeEditMode,
    editMode,
    intensityEditTimeout,
    snapshot.status,
  ]);

  const isEditing = editMode === IntensityEditMode.Editing;

  return {
    editMode,
    isEditing,
    toggleEditMode,
    closeEditMode,
    notifyIntensityEditActivity,
  };
}