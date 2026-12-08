import type { Page } from "@playwright/test";

import {
  ANALYTICS_QUEUE_STORAGE_KEY,
  E2E_HANDLE_KEY,
  type AnalyticsEventParams,
  type E2eHandle,
} from "@shared/services";

async function readHandle(page: Page): Promise<E2eHandle> {
  return page.evaluate((handleKey) => {
    const handle = (window as unknown as Record<string, unknown>)[handleKey];
    return JSON.parse(JSON.stringify(handle)) as E2eHandle;
  }, E2E_HANDLE_KEY);
}

/** Observes the fake Screen Wake Lock installed by the e2e build. */
export class WakeLockDriver {
  constructor(private readonly page: Page) {}

  async isHeld(): Promise<boolean> {
    const handle = await readHandle(this.page);
    return handle.wakeLock.active;
  }

  async requestCount(): Promise<number> {
    const handle = await readHandle(this.page);
    return handle.wakeLock.requestCount;
  }

  async releaseCount(): Promise<number> {
    const handle = await readHandle(this.page);
    return handle.wakeLock.releaseCount;
  }
}

/** Observes what the real dispatch/queue layer sent to the fake analytics transport. */
export class AnalyticsDriver {
  constructor(private readonly page: Page) {}

  async events(name: string): Promise<AnalyticsEventParams[]> {
    const handle = await readHandle(this.page);
    return handle.analytics.events
      .filter((event) => event.name === name)
      .map((event) => event.params);
  }

  async eventCount(name: string): Promise<number> {
    const matching = await this.events(name);
    return matching.length;
  }

  async totalEventCount(): Promise<number> {
    const handle = await readHandle(this.page);
    return handle.analytics.events.length;
  }

  async loadCount(): Promise<number> {
    const handle = await readHandle(this.page);
    return handle.analytics.loadCount;
  }

  /** `true` after the app enabled analytics, `false` after it disabled, `null` if never set. */
  async isEnabled(): Promise<boolean | null> {
    const handle = await readHandle(this.page);
    return handle.analytics.enabled;
  }

  async hasQueuedEvents(): Promise<boolean> {
    const raw = await this.page.evaluate(
      (key) => window.localStorage.getItem(key),
      ANALYTICS_QUEUE_STORAGE_KEY,
    );
    return raw !== null;
  }
}
