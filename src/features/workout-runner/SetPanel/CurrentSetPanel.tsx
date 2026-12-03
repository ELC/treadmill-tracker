import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement } from "react";

import { useSetTransitionHighlight } from "../hooks/index.js";
import { formatDuration } from "../lib/formatDuration.js";
import { SetHighlightMetric } from "../lib/setTransitionHighlight.js";
import type { WorkoutSessionSnapshot } from "../models/index.js";
import { SetPanelMetricsVariant } from "./setPanelMetricsVariant.js";
import { SetPanelMetrics } from "./SetPanelMetrics.js";

type CurrentSetPanelProps = {
  snapshot: WorkoutSessionSnapshot;
};

export function CurrentSetPanel({
  snapshot,
}: CurrentSetPanelProps): ReactElement {
  const remainingTimeLabel = formatDuration(snapshot.remainingSeconds);
  const highlight = useSetTransitionHighlight(snapshot);
  const durationHighlighted = highlight.has(SetHighlightMetric.Duration);

  return (
    <section
      className={[setPanelStyles.setPanel, setPanelStyles.setPanelCurrent].join(" ")}
      data-testid="set-panel-current"
      data-session-status={snapshot.status}
    >
      <h2 className={setPanelStyles.setPanelName} data-testid="set-panel-current-name">
        {snapshot.currentSet.name}
      </h2>
      <p
        key={durationHighlighted ? highlight.transitionId : undefined}
        className={setPanelStyles.setPanelTime}
        data-testid="set-panel-current-time"
        {...(durationHighlighted ? { "data-highlighted": "true" } : {})}
      >
        {remainingTimeLabel}
      </p>
      <SetPanelMetrics
        set={snapshot.currentSet}
        variant={SetPanelMetricsVariant.Current}
        highlight={highlight}
      />
    </section>
  );
}
