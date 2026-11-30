import { useEffect, useRef } from "react";

import {
  workoutRunnerInvokeNext,
  workoutRunnerInvokePauseToggle,
  workoutRunnerInvokePrevious,
} from "../lib/workoutRunnerSessionControl.js";
import type { WorkoutSessionSnapshot } from "../models/index.js";
import type { WorkoutSessionActions } from "./workoutSessionActions.js";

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

/** Keyboard shortcuts for the runner (arrows, space) — same rules as footer controls. */
export function useWorkoutRunnerSessionControls(
  snapshot: WorkoutSessionSnapshot,
  actions: WorkoutSessionActions,
): void {
  const snapshotRef = useRef(snapshot);
  const actionsRef = useRef(actions);

  useEffect(() => {
    snapshotRef.current = snapshot;
    actionsRef.current = actions;
  }, [actions, snapshot]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (isEditableTarget(event.target)) {
        return;
      }
      const currentSnapshot = snapshotRef.current;
      const currentActions = actionsRef.current;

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
}