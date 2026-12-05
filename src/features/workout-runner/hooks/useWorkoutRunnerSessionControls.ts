import { useEffect, useRef, type RefObject } from "react";

import type { Workout } from "@shared/data";

import {
  workoutRunnerInvokePauseToggle,
  workoutRunnerInvokeNext,
  workoutRunnerInvokePrevious,
  workoutRunnerSessionIsControllable,
} from "../lib/workoutRunnerSessionControl.js";
import type { WorkoutSessionSnapshot } from "../models/index.js";
import { IntensityDirection } from "../models/index.js";
import type { UseIntensityEditModeReturn } from "./useIntensityEditMode.js";
import type { UseWorkoutIntensityReturn } from "./useWorkoutIntensity.js";
import type { WorkoutSessionActions } from "./workoutSessionActions.js";

const DOUBLE_TAP_MAX_INTERVAL_MS = 300;
const DOUBLE_TAP_MAX_DISTANCE_PX = 24;

type TouchPoint = {
  x: number;
  y: number;
};

function distanceBetween(a: TouchPoint, b: TouchPoint): number {
  const deltaX = a.x - b.x;
  const deltaY = a.y - b.y;
  return Math.hypot(deltaX, deltaY);
}

function touchPointFromTouch(touch: Touch): TouchPoint {
  return { x: touch.clientX, y: touch.clientY };
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
    return true;
  }
  return target.isContentEditable;
}

/** Keyboard (arrows, space) and double-tap pause on the runner surface — same rules as footer controls. */
export function useWorkoutRunnerSessionControls(
  surfaceRef: RefObject<HTMLElement | null>,
  workout: Workout,
  snapshot: WorkoutSessionSnapshot,
  actions: WorkoutSessionActions,
  intensityState: UseWorkoutIntensityReturn,
  editModeState: UseIntensityEditModeReturn,
): void {
  const workoutRef = useRef(workout);
  const snapshotRef = useRef(snapshot);
  const actionsRef = useRef(actions);
  const intensityRef = useRef(intensityState);
  const editModeRef = useRef(editModeState);

  useEffect(() => {
    workoutRef.current = workout;
    snapshotRef.current = snapshot;
    actionsRef.current = actions;
    intensityRef.current = intensityState;
    editModeRef.current = editModeState;
  }, [actions, editModeState, intensityState, snapshot, workout]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (isEditableTarget(event.target)) {
        return;
      }
      const currentSnapshot = snapshotRef.current;
      const currentActions = actionsRef.current;

      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        if (workoutRunnerSessionIsControllable(currentSnapshot)) {
          event.preventDefault();
          const direction =
            event.key === "ArrowUp"
              ? IntensityDirection.Up
              : IntensityDirection.Down;
          const { intensity, stepCombined } = intensityRef.current;
          if (intensity.canStepCombined(direction, workoutRef.current)) {
            stepCombined(direction);
            if (editModeRef.current.isEditing) {
              editModeRef.current.notifyIntensityEditActivity();
            }
          }
        }
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        workoutRunnerInvokePrevious(currentSnapshot, currentActions);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        workoutRunnerInvokeNext(currentSnapshot, currentActions);
        return;
      }
      if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        workoutRunnerInvokePauseToggle(currentSnapshot, currentActions);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) {
      return;
    }

    let lastTap: (TouchPoint & { time: number }) | null = null;

    const onTouchEnd = (event: TouchEvent): void => {
      if (event.changedTouches.length !== 1) {
        lastTap = null;
        return;
      }
      const touchTarget = event.target;
      if (touchTarget instanceof Element && touchTarget.closest("button") !== null) {
        lastTap = null;
        return;
      }
      const endPoint = touchPointFromTouch(event.changedTouches[0]);
      const currentSnapshot = snapshotRef.current;
      const currentActions = actionsRef.current;

      const now = event.timeStamp;
      if (
        lastTap !== null &&
        now - lastTap.time <= DOUBLE_TAP_MAX_INTERVAL_MS &&
        distanceBetween(lastTap, endPoint) <= DOUBLE_TAP_MAX_DISTANCE_PX
      ) {
        workoutRunnerInvokePauseToggle(currentSnapshot, currentActions);
        lastTap = null;
        return;
      }

      lastTap = { ...endPoint, time: now };
    };

    const onTouchCancel = (): void => {
      lastTap = null;
    };

    surface.addEventListener("touchend", onTouchEnd, { passive: true });
    surface.addEventListener("touchcancel", onTouchCancel, { passive: true });

    return () => {
      surface.removeEventListener("touchend", onTouchEnd);
      surface.removeEventListener("touchcancel", onTouchCancel);
    };
  }, [surfaceRef]);
}