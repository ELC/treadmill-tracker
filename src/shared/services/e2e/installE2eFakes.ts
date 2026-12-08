import {
  overrideAnalyticsTransportFactory,
  overrideScreenWakeLock,
} from "../ports.js";
import { createE2eHandle, E2E_HANDLE_KEY } from "./e2eHandle.js";
import { FakeAnalyticsTransport } from "./fakeAnalyticsTransport.js";
import { FakeScreenWakeLock } from "./fakeScreenWakeLock.js";

/**
 * Swaps real browser services for fakes and exposes their state on `window`.
 * Only imported (dynamically) when `VITE_E2E=true`, so production bundles omit it.
 */
export function installE2eFakes(): void {
  const handle = createE2eHandle();
  (window as unknown as Record<string, unknown>)[E2E_HANDLE_KEY] = handle;
  overrideScreenWakeLock(new FakeScreenWakeLock(handle.wakeLock));
  overrideAnalyticsTransportFactory(
    () => new FakeAnalyticsTransport(handle.analytics),
  );
}
