import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement } from "react";

import { formatDuration } from "../lib/formatDuration.js";
import {
  formatInclinePercentMetricDisplay,
  formatSpeedKmhMetricDisplay,
} from "../lib/formatMetricDisplay.js";
import { SetHighlightMetric, type SetTransitionHighlight } from "../lib/setTransitionHighlight.js";
import type { WorkoutSet } from "../models/index.js";
import { SetPanelMetricsVariant } from "./setPanelMetricsVariant.js";

type SetPanelMetricsProps = {
  set: WorkoutSet;
  variant: (typeof SetPanelMetricsVariant)[keyof typeof SetPanelMetricsVariant];
  highlight?: SetTransitionHighlight;
};

export function SetPanelMetrics({
  set,
  variant,
  highlight,
}: SetPanelMetricsProps): ReactElement {
  const isCurrent = variant === SetPanelMetricsVariant.Current;
  const showDuration = variant === SetPanelMetricsVariant.Upcoming;
  const durationTestId =
    showDuration ? "set-panel-upcoming-duration" : undefined;
  const speedTestId =
    isCurrent ? "set-panel-current-speed" : "set-panel-upcoming-speed";
  const inclineTestId =
    isCurrent ? "set-panel-current-incline" : "set-panel-upcoming-incline";
  const durationLabel = formatDuration(set.durationSeconds);
  const speedLabel = formatSpeedKmhMetricDisplay(set.speedKmh);
  const inclineLabel = formatInclinePercentMetricDisplay(set.inclinePercent);
  const speedHighlighted =
    highlight !== undefined && highlight.has(SetHighlightMetric.Speed);
  const inclineHighlighted =
    highlight !== undefined && highlight.has(SetHighlightMetric.Incline);

  return (
    <dl className={setPanelStyles.setPanelMetrics}>
      <div className={setPanelStyles.setPanelMetric} aria-hidden={!showDuration}>
        <dt className={setPanelStyles.setPanelMetricName}>Duration</dt>
        <dd
          className={setPanelStyles.setPanelMetricValue}
          data-testid={durationTestId}
        >
          {durationLabel}
        </dd>
      </div>
      <div className={setPanelStyles.setPanelMetric}>
        <dt className={setPanelStyles.setPanelMetricName}>Speed (km/h)</dt>
        <dd
          key={speedHighlighted ? highlight.transitionId : undefined}
          className={setPanelStyles.setPanelMetricValue}
          data-testid={speedTestId}
          {...(speedHighlighted ? { "data-highlighted": "true" } : {})}
        >
          {speedLabel}
        </dd>
      </div>
      <div className={setPanelStyles.setPanelMetric}>
        <dt className={setPanelStyles.setPanelMetricName}>Incline</dt>
        <dd
          key={inclineHighlighted ? highlight.transitionId : undefined}
          className={setPanelStyles.setPanelMetricValue}
          data-testid={inclineTestId}
          {...(inclineHighlighted ? { "data-highlighted": "true" } : {})}
        >
          {inclineLabel}
        </dd>
      </div>
    </dl>
  );
}
