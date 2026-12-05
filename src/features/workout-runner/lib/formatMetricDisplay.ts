/** Integer field width for aligned incline in metric cells. */
const METRIC_INT_PAD = 2;

export function formatSpeedKmhMetricDisplay(speedKmh: number): string {
  return speedKmh.toFixed(1);
}

export function formatInclinePercentMetricDisplay(
  inclinePercent: number,
): string {
  const intPart = String(Math.round(inclinePercent));
  return `${intPart.padStart(METRIC_INT_PAD, " ")}%`;
}