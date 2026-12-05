import type { WorkoutSet } from "@shared/data";

export const SetHighlightMetric = {
  Duration: "duration",
  Speed: "speed",
  Incline: "incline",
} as const;

export type SetHighlightMetric =
  (typeof SetHighlightMetric)[keyof typeof SetHighlightMetric];

export class SetTransitionHighlight {
  readonly transitionId: number;
  readonly metrics: ReadonlySet<SetHighlightMetric>;

  private constructor(transitionId: number, metrics: ReadonlySet<SetHighlightMetric>) {
    this.transitionId = transitionId;
    this.metrics = metrics;
  }

  has(metric: SetHighlightMetric): boolean {
    return this.metrics.has(metric);
  }

  static none(): SetTransitionHighlight {
    return new SetTransitionHighlight(0, new Set());
  }

  static previewMetricChanges(
    currentSet: WorkoutSet,
    upcomingSet: WorkoutSet,
  ): ReadonlySet<SetHighlightMetric> {
    const metrics = new Set<SetHighlightMetric>();
    if (currentSet.speedKmh !== upcomingSet.speedKmh) {
      metrics.add(SetHighlightMetric.Speed);
    }
    if (currentSet.inclinePercent !== upcomingSet.inclinePercent) {
      metrics.add(SetHighlightMetric.Incline);
    }
    return metrics;
  }

  static between(
    previousSet: WorkoutSet,
    nextSet: WorkoutSet,
    transitionId: number,
  ): SetTransitionHighlight {
    const metrics = new Set<SetHighlightMetric>();
    metrics.add(SetHighlightMetric.Duration);
    if (previousSet.speedKmh !== nextSet.speedKmh) {
      metrics.add(SetHighlightMetric.Speed);
    }
    if (previousSet.inclinePercent !== nextSet.inclinePercent) {
      metrics.add(SetHighlightMetric.Incline);
    }
    return new SetTransitionHighlight(transitionId, metrics);
  }
}