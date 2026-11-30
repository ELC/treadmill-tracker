import type { CSSProperties, ReactElement } from "react";

import layoutStyles from "./WorkoutSetIndicatorsLayout.module.scss";
import styles from "./WorkoutEditorSetIndicators.module.scss";

type WorkoutEditorSetIndicatorDotProps = {
  setIndex: number;
  activeSetIndex: number;
  onSelectSet: (setIndex: number) => void;
};

export function WorkoutEditorSetIndicatorDot({
  setIndex,
  activeSetIndex,
  onSelectSet,
}: WorkoutEditorSetIndicatorDotProps): ReactElement {
  const testId = `workout-editor-set-indicator-${String(setIndex)}`;
  const ariaLabel = `Edit set ${String(setIndex + 1)}`;

  const handleClick = (): void => {
    onSelectSet(setIndex);
  };

  if (setIndex < activeSetIndex) {
    return (
      <button
        type="button"
        className={[
          layoutStyles.workoutSetIndicatorsDot,
          layoutStyles.workoutSetIndicatorsDotCompleted,
          styles.workoutEditorSetIndicatorsDot,
        ].join(" ")}
        data-testid={testId}
        data-indicator-state="completed"
        aria-label={ariaLabel}
        onClick={handleClick}
      />
    );
  }

  if (setIndex === activeSetIndex) {
    const progressStyle = {
      "--workout-set-indicator-ratio": "1",
    } as CSSProperties;
    return (
      <button
        type="button"
        className={[
          layoutStyles.workoutSetIndicatorsDot,
          layoutStyles.workoutSetIndicatorsDotCurrent,
          styles.workoutEditorSetIndicatorsDot,
        ].join(" ")}
        data-testid={testId}
        data-indicator-state="current"
        style={progressStyle}
        aria-label={ariaLabel}
        aria-current="step"
        onClick={handleClick}
      />
    );
  }

  return (
    <button
      type="button"
      className={[
        layoutStyles.workoutSetIndicatorsDot,
        layoutStyles.workoutSetIndicatorsDotUpcoming,
        styles.workoutEditorSetIndicatorsDot,
      ].join(" ")}
      data-testid={testId}
      data-indicator-state="upcoming"
      aria-label={ariaLabel}
      onClick={handleClick}
    />
  );
}