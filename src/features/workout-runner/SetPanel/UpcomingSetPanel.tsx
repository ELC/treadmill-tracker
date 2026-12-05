import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement } from "react";

import { formatDuration } from "../lib/formatDuration.js";
import { SetTransitionHighlight } from "../lib/setTransitionHighlight.js";
import type { WorkoutSessionSnapshot } from "../models/index.js";
import { SetPanelMetricsVariant } from "./setPanelMetricsVariant.js";
import { SetPanelMetrics } from "./SetPanelMetrics.js";

type UpcomingSetPanelProps = {
  snapshot: WorkoutSessionSnapshot;
  emptyLabel: string;
};

export function UpcomingSetPanel({
  snapshot,
  emptyLabel,
}: UpcomingSetPanelProps): ReactElement {
  const upcoming = snapshot.upcoming;
  const hasUpcoming = upcoming !== null;
  const metricsSet = upcoming ?? snapshot.currentSet;
  const panelAriaLabel = hasUpcoming
    ? `Next set: ${upcoming.name}`
    : emptyLabel;
  const durationLabel = formatDuration(metricsSet.durationSeconds);
  const accentMetrics =
    hasUpcoming && upcoming !== null
      ? SetTransitionHighlight.previewMetricChanges(
          snapshot.currentSet,
          upcoming,
        )
      : undefined;

  return (
    <section
      className={[setPanelStyles.setPanel, setPanelStyles.setPanelUpcoming].join(" ")}
      data-testid="set-panel-upcoming"
      aria-label={panelAriaLabel}
    >
      <div className={setPanelStyles.setPanelUpcomingSeparator} aria-hidden="true" />
      <div
        className={setPanelStyles.setPanelUpcomingMetrics}
        aria-hidden={!hasUpcoming}
      >
        <p
          className={setPanelStyles.setPanelUpcomingTime}
          data-testid="set-panel-upcoming-duration"
        >
          {durationLabel}
        </p>
        <SetPanelMetrics
          set={metricsSet}
          variant={SetPanelMetricsVariant.Upcoming}
          accentMetrics={accentMetrics}
        />
      </div>
      <p
        className={[setPanelStyles.setPanelEmpty, setPanelStyles.setPanelEmptyUpcomingFill].join(" ")}
        aria-hidden={hasUpcoming}
        data-testid="set-panel-upcoming-empty"
      >
        {emptyLabel}
      </p>
    </section>
  );
}