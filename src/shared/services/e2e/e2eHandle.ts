import type { AnalyticsEventParams } from "../analytics/analyticsEvent.js";

/** `window` key where e2e builds expose fake-service state to Playwright drivers. */
export const E2E_HANDLE_KEY = "__treadmillE2E";

export type RecordedAnalyticsEvent = {
  name: string;
  params: AnalyticsEventParams;
};

export type FakeWakeLockState = {
  active: boolean;
  requestCount: number;
  releaseCount: number;
};

export type FakeAnalyticsState = {
  loadCount: number;
  enabled: boolean | null;
  events: RecordedAnalyticsEvent[];
};

export type E2eHandle = {
  wakeLock: FakeWakeLockState;
  analytics: FakeAnalyticsState;
};

export function createE2eHandle(): E2eHandle {
  return {
    wakeLock: { active: false, requestCount: 0, releaseCount: 0 },
    analytics: { loadCount: 0, enabled: null, events: [] },
  };
}
