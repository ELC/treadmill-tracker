import type { CSSProperties, ReactElement } from "react";

import layoutStyles from "./WorkoutSetIndicatorsLayout.module.scss";
import styles from "./WorkoutEditorSetIndicators.module.scss";

import {
  SET_INDICATOR_MAX_VISIBLE,
  setIndicatorWindow,
} from "../lib/index.js";
import { WorkoutEditorSetIndicatorDot } from "./WorkoutEditorSetIndicatorDot.js";

type WorkoutEditorSetIndicatorsProps = {
  setCount: number;
  activeSetIndex: number;
  onSelectSet: (setIndex: number) => void;
};

export function WorkoutEditorSetIndicators({
  setCount,
  activeSetIndex,
  onSelectSet,
}: WorkoutEditorSetIndicatorsProps): ReactElement {
  const { startIndex, endIndex } = setIndicatorWindow(setCount, activeSetIndex);
  const usesFixedLayout = setCount > SET_INDICATOR_MAX_VISIBLE;
  const visibleSetIndexes = Array.from(
    { length: endIndex - startIndex + 1 },
    (_, offset) => startIndex + offset,
  );
  const setIndicatorButtons = visibleSetIndexes.map((setIndex) => (
    <WorkoutEditorSetIndicatorDot
      key={`workout-editor-set-indicator-${String(setIndex)}`}
      setIndex={setIndex}
      activeSetIndex={activeSetIndex}
      onSelectSet={onSelectSet}
    />
  ));
  const omittedBefore = startIndex;
  const omittedAfter = setCount - 1 - endIndex;
  const dotsStyle = usesFixedLayout
    ? undefined
    : ({
        "--workout-set-indicator-count": String(visibleSetIndexes.length),
      } as CSSProperties);
  const rangeLabel =
    setCount > visibleSetIndexes.length
      ? `, showing sets ${String(startIndex + 1)}–${String(endIndex + 1)} of ${String(setCount)}`
      : "";

  const legendBeforeClassName = usesFixedLayout
    ? [
        layoutStyles.workoutSetIndicatorsLegend,
        layoutStyles.workoutSetIndicatorsLegendBeforeFixed,
      ].join(" ")
    : [
        layoutStyles.workoutSetIndicatorsLegend,
        layoutStyles.workoutSetIndicatorsLegendBefore,
      ].join(" ");

  const legendAfterClassName = usesFixedLayout
    ? [
        layoutStyles.workoutSetIndicatorsLegend,
        layoutStyles.workoutSetIndicatorsLegendAfterFixed,
      ].join(" ")
    : [
        layoutStyles.workoutSetIndicatorsLegend,
        layoutStyles.workoutSetIndicatorsLegendAfter,
      ].join(" ");

  const dotsClassName = usesFixedLayout
    ? [
        layoutStyles.workoutSetIndicatorsDots,
        layoutStyles.workoutSetIndicatorsDotsFixedLayout,
      ].join(" ")
    : layoutStyles.workoutSetIndicatorsDots;

  const legendBefore = (
    <span
      className={legendBeforeClassName}
      data-testid="workout-editor-set-indicators-legend-before"
      aria-hidden={omittedBefore === 0}
    >
      {omittedBefore > 0 ? `+${String(omittedBefore)}` : ""}
    </span>
  );
  const legendAfter = (
    <span
      className={legendAfterClassName}
      data-testid="workout-editor-set-indicators-legend-after"
      aria-hidden={omittedAfter === 0}
    >
      {omittedAfter > 0 ? `+${String(omittedAfter)}` : ""}
    </span>
  );
  const dotsRow = (
    <div className={dotsClassName} style={dotsStyle}>
      {setIndicatorButtons}
    </div>
  );

  const rootClassName = [
    layoutStyles.workoutSetIndicators,
    styles.workoutEditorSetIndicators,
    usesFixedLayout ? layoutStyles.workoutSetIndicatorsFixedLayout : "",
    usesFixedLayout ? "" : styles.workoutEditorSetIndicatorsSpread,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={rootClassName}
      data-testid="workout-editor-set-indicators"
      aria-label={`Sets in this workout${rangeLabel}`}
    >
      {usesFixedLayout ? (
        <div className={layoutStyles.workoutSetIndicatorsCluster}>
          {legendBefore}
          {dotsRow}
          {legendAfter}
        </div>
      ) : (
        <>
          {legendBefore}
          {dotsRow}
          {legendAfter}
        </>
      )}
    </div>
  );
}
