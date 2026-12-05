import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement } from "react";

import {
  formatInclinePercentMetricDisplay,
  formatSpeedKmhMetricDisplay,
} from "../lib/formatMetricDisplay.js";
import { SetHighlightMetric, type SetTransitionHighlight } from "../lib/setTransitionHighlight.js";
import {
  WorkoutSessionStatus,
  type WorkoutSet,
} from "../models/index.js";
import { SetPanelIntensityAccessory } from "./SetPanelIntensityAccessory.js";
import { SetPanelMetricsVariant } from "./setPanelMetricsVariant.js";

type SetPanelMetricsProps = {
  set: WorkoutSet;
  variant: (typeof SetPanelMetricsVariant)[keyof typeof SetPanelMetricsVariant];
  highlight?: SetTransitionHighlight;
  accentMetrics?: ReadonlySet<SetHighlightMetric>;
  sessionStatus?: string;
};

function metricValueClassName(
  base: string,
  centered: boolean,
  accent: boolean,
): string {
  const tokens = [base];
  if (centered) {
    tokens.push(setPanelStyles.setPanelMetricValueCentered);
  }
  if (accent) {
    tokens.push(setPanelStyles.setPanelMetricValueAccent);
  }
  return tokens.join(" ");
}

export function SetPanelMetrics({
  set,
  variant,
  highlight,
  accentMetrics,
  sessionStatus,
}: SetPanelMetricsProps): ReactElement {
  const isCurrent = variant === SetPanelMetricsVariant.Current;
  const speedTestId =
    isCurrent ? "set-panel-current-speed" : "set-panel-upcoming-speed";
  const inclineTestId =
    isCurrent ? "set-panel-current-incline" : "set-panel-upcoming-incline";
  const speedLabel = formatSpeedKmhMetricDisplay(set.speedKmh);
  const inclineLabel = formatInclinePercentMetricDisplay(set.inclinePercent);
  const speedHighlighted =
    highlight !== undefined && highlight.has(SetHighlightMetric.Speed);
  const inclineHighlighted =
    highlight !== undefined && highlight.has(SetHighlightMetric.Incline);
  const speedAccent =
    accentMetrics !== undefined && accentMetrics.has(SetHighlightMetric.Speed);
  const inclineAccent =
    accentMetrics !== undefined && accentMetrics.has(SetHighlightMetric.Incline);
  const speedValueClassName = metricValueClassName(
    setPanelStyles.setPanelMetricValue,
    true,
    speedAccent,
  );
  const inclineValueClassName = metricValueClassName(
    setPanelStyles.setPanelMetricValue,
    false,
    inclineAccent,
  );

  const showIntensitySlot =
    isCurrent &&
    sessionStatus !== undefined &&
    sessionStatus !== WorkoutSessionStatus.Finished;

  function metricValueRowClassName(): string {
    if (!showIntensitySlot) {
      return setPanelStyles.setPanelMetricValueRow;
    }
    return [
      setPanelStyles.setPanelMetricValueRow,
      setPanelStyles.setPanelMetricValueRowWithIntensity,
    ].join(" ");
  }

  return (
    <dl className={setPanelStyles.setPanelMetrics}>
      <div className={setPanelStyles.setPanelMetric}>
        <dt className={setPanelStyles.setPanelMetricName}>Speed (km/h)</dt>
        <dd className={metricValueRowClassName()}>
          {showIntensitySlot ? (
            <span
              className={setPanelStyles.setPanelMetricValueRowBalance}
              aria-hidden="true"
            />
          ) : null}
          <span
            key={speedHighlighted ? highlight.transitionId : undefined}
            className={speedValueClassName}
            data-testid={speedTestId}
            {...(speedHighlighted ? { "data-highlighted": "true" } : {})}
            {...(speedAccent ? { "data-upcoming-change": "true" } : {})}
          >
            {speedLabel}
          </span>
          {showIntensitySlot && sessionStatus !== undefined ? (
            <SetPanelIntensityAccessory
              metric="speed"
              sessionStatus={sessionStatus}
            />
          ) : null}
        </dd>
      </div>
      <div className={setPanelStyles.setPanelMetric}>
        <dt className={setPanelStyles.setPanelMetricName}>Incline</dt>
        <dd className={metricValueRowClassName()}>
          {showIntensitySlot ? (
            <span
              className={setPanelStyles.setPanelMetricValueRowBalance}
              aria-hidden="true"
            />
          ) : null}
          <span
            key={inclineHighlighted ? highlight.transitionId : undefined}
            className={inclineValueClassName}
            data-testid={inclineTestId}
            {...(inclineHighlighted ? { "data-highlighted": "true" } : {})}
            {...(inclineAccent ? { "data-upcoming-change": "true" } : {})}
          >
            {inclineLabel}
          </span>
          {showIntensitySlot && sessionStatus !== undefined ? (
            <SetPanelIntensityAccessory
              metric="incline"
              sessionStatus={sessionStatus}
            />
          ) : null}
        </dd>
      </div>
    </dl>
  );
}