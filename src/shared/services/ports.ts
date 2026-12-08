import { GtagAnalytics, type AnalyticsTransport } from "./analytics/analyticsClient.js";
import {
  BrowserScreenWakeLock,
  type ScreenWakeLock,
} from "./wakeLock/screenWakeLock.js";

export type AnalyticsTransportFactory = (
  measurementId: string,
) => AnalyticsTransport;

let screenWakeLock: ScreenWakeLock = new BrowserScreenWakeLock();
let analyticsTransportFactory: AnalyticsTransportFactory = (measurementId) =>
  new GtagAnalytics(measurementId);

/** Composition root hooks: production uses the defaults; e2e builds override them. */
export function getScreenWakeLock(): ScreenWakeLock {
  return screenWakeLock;
}

export function overrideScreenWakeLock(replacement: ScreenWakeLock): void {
  screenWakeLock = replacement;
}

export function createAnalyticsTransport(
  measurementId: string,
): AnalyticsTransport {
  return analyticsTransportFactory(measurementId);
}

export function overrideAnalyticsTransportFactory(
  replacement: AnalyticsTransportFactory,
): void {
  analyticsTransportFactory = replacement;
}
