import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement, ReactNode } from "react";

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
import { SetPanelMetricTitle } from "./SetPanelMetricTitle.js";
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

type MetricValueRowBodyProps = {
  showIntensityValueCluster: boolean;
  sessionStatus: string | undefined;
  intensityMetric: "speed" | "incline";
  value: ReactNode;
};

function MetricValueRowBody({
  showIntensityValueCluster,
  sessionStatus,
  intensityMetric,
  value,
}: MetricValueRowBodyProps): ReactNode {
  if (!showIntensityValueCluster || sessionStatus === undefined) {
    return value;
  }

  return (
    <div className={setPanelStyles.setPanelMetricValueAnchor}>
      {value}
      <SetPanelIntensityAccessory
        metric={intensityMetric}
        sessionStatus={sessionStatus}
      />
    </div>
  );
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

  const showIntensityChrome =
    isCurrent &&
    sessionStatus !== undefined &&
    sessionStatus !== WorkoutSessionStatus.Finished;

  const speedValueClassName = metricValueClassName(
    setPanelStyles.setPanelMetricValue,
    true,
    speedAccent,
  );
  const inclineValueClassName = metricValueClassName(
    setPanelStyles.setPanelMetricValue,
    true,
    inclineAccent,
  );

  function metricValueRowClassName(): string {
    if (!showIntensityChrome) {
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
        <SetPanelMetricTitle
          metric="speed"
          sessionStatus={sessionStatus}
          showIntensity={showIntensityChrome}
        >
          Speed
        </SetPanelMetricTitle>
        <dd className={metricValueRowClassName()}>
          <MetricValueRowBody
            showIntensityValueCluster={showIntensityChrome}
            sessionStatus={sessionStatus}
            intensityMetric="speed"
            value={
              <span
                key={speedHighlighted ? highlight.transitionId : undefined}
                className={speedValueClassName}
                data-testid={speedTestId}
                {...(speedHighlighted ? { "data-highlighted": "true" } : {})}
                {...(speedAccent ? { "data-upcoming-change": "true" } : {})}
              >
                {speedLabel}
              </span>
            }
          />
        </dd>
      </div>
      <div className={setPanelStyles.setPanelMetric}>
        <SetPanelMetricTitle
          metric="incline"
          sessionStatus={sessionStatus}
          showIntensity={showIntensityChrome}
        >
          Incline
        </SetPanelMetricTitle>
        <dd className={metricValueRowClassName()}>
          <MetricValueRowBody
            showIntensityValueCluster={showIntensityChrome}
            sessionStatus={sessionStatus}
            intensityMetric="incline"
            value={
              <span
                key={inclineHighlighted ? highlight.transitionId : undefined}
                className={inclineValueClassName}
                data-testid={inclineTestId}
                {...(inclineHighlighted ? { "data-highlighted": "true" } : {})}
                {...(inclineAccent ? { "data-upcoming-change": "true" } : {})}
              >
                {inclineLabel}
              </span>
            }
          />
        </dd>
      </div>
    </dl>
  );
}