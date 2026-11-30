import setPanelStyles from "./SetPanel.module.scss";
import type { ReactElement } from "react";

import { formatDuration } from "../lib/formatDuration.js";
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

  return (
    <section className={[setPanelStyles.setPanel, setPanelStyles.setPanelCurrent].join(" ")} data-testid="set-panel-current">
      <h2 className={setPanelStyles.setPanelName} data-testid="set-panel-current-name">
        {snapshot.currentSet.name}
      </h2>
      <p className={setPanelStyles.setPanelTime} data-testid="set-panel-current-time">
        {remainingTimeLabel}
      </p>
      <SetPanelMetrics
        set={snapshot.currentSet}
        variant={SetPanelMetricsVariant.Current}
      />
    </section>
  );
}
