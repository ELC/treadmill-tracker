import styles from "./WorkoutRunner.module.scss";
import type { ReactElement } from "react";
import { createPortal } from "react-dom";

import { useShellPortalHost } from "@shared/shell";
import {
  WorkoutSessionStatus,
  type WorkoutSessionSnapshot,
} from "../models/index.js";

const PAUSED_LABEL_LETTERS = ["P", "A", "U", "S", "E", "D"] as const;

type WorkoutRunnerPausedOverlayProps = {
  snapshot: WorkoutSessionSnapshot;
};

function pausedLabelLetterElements(): ReactElement[] {
  const letterElements: ReactElement[] = [];
  for (let letterIndex = 0; letterIndex < PAUSED_LABEL_LETTERS.length; letterIndex += 1) {
    const letter = PAUSED_LABEL_LETTERS[letterIndex];
    letterElements.push(
      <span
        key={letter}
        className={styles.workoutRunnerPausedLetter}
      >
        {letter}
      </span>,
    );
  }
  return letterElements;
}

export function WorkoutRunnerPausedOverlay({
  snapshot,
}: WorkoutRunnerPausedOverlayProps): ReactElement | null {
  const { host } = useShellPortalHost();
  const isPaused = snapshot.status === WorkoutSessionStatus.Paused;
  const pausedLabelLetters = pausedLabelLetterElements();

  if (!host) {
    return null;
  }

  return createPortal(
    <div
      className={styles.workoutRunnerPausedOverlay}
      aria-hidden={!isPaused}
    >
      <p
        className={styles.workoutRunnerPausedLabel}
        data-testid="workout-runner-status"
        aria-label="Paused"
      >
        {pausedLabelLetters}
      </p>
    </div>,
    host,
  );
}
