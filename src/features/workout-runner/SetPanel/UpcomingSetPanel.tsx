import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement } from "react";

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
  const upcomingNameLabel = upcoming?.name ?? "";
  return (
    <section
      className={[setPanelStyles.setPanel, setPanelStyles.setPanelUpcoming].join(" ")}
      data-testid="set-panel-upcoming"
    >
      <div className={setPanelStyles.setPanelUpcomingSeparator} aria-hidden="true" />
      <div className={setPanelStyles.setPanelUpcomingHead}>
        <p className={setPanelStyles.setPanelUpcomingLead} aria-hidden={!hasUpcoming}>
          <span className={setPanelStyles.setPanelHeading}>Next:</span>
          <span
            className={setPanelStyles.setPanelUpcomingName}
            data-testid="set-panel-upcoming-name"
          >
            {upcomingNameLabel}
          </span>
        </p>
      </div>
      <div
        className={setPanelStyles.setPanelUpcomingMetrics}
        aria-hidden={!hasUpcoming}
      >
        <SetPanelMetrics
          set={metricsSet}
          variant={SetPanelMetricsVariant.Upcoming}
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
