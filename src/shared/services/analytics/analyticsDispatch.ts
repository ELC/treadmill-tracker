import type { AnalyticsEventInput, AnalyticsEventParams } from "./analyticsEvent.js";
import { GtagAnalytics, NoopAnalytics } from "./analyticsClient.js";
import { OfflineAnalyticsQueue } from "./offlineAnalyticsQueue.js";

export type AnalyticsDispatchOptions = {
  client: NoopAnalytics | GtagAnalytics;
  queue: OfflineAnalyticsQueue;
  enabled: boolean;
};

export class AnalyticsDispatchController {
  private readonly client: NoopAnalytics | GtagAnalytics;

  private readonly queue: OfflineAnalyticsQueue;

  private enabled: boolean;

  constructor(options: AnalyticsDispatchOptions) {
    this.client = options.client;
    this.queue = options.queue;
    this.enabled = options.enabled;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.queue.clear();
      if (this.client instanceof GtagAnalytics) {
        this.client.disable();
      }
      return;
    }
    if (this.client instanceof GtagAnalytics) {
      this.client.load();
      this.client.enable();
    }
  }

  trackEvent(input: AnalyticsEventInput): void {
    try {
      if (!this.enabled || this.client instanceof NoopAnalytics) {
        return;
      }
      const params = { ...input.params };
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        this.queue.enqueue(input.name, params);
        return;
      }
      this.client.event(input.name, params);
    } catch {
      // fire-and-forget
    }
  }

  trackPageView(path: string, title: string, location: string): void {
    try {
      if (!this.enabled || this.client instanceof NoopAnalytics) {
        return;
      }
      const params: AnalyticsEventParams = {
        page_path: path,
        page_title: title,
        page_location: location,
      };
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        this.queue.enqueue("page_view", params);
        return;
      }
      this.client.pageView(path, title, location);
    } catch {
      // fire-and-forget
    }
  }

  flushQueue(): void {
    try {
      if (!this.enabled || this.client instanceof NoopAnalytics) {
        return;
      }
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        return;
      }
      const drained = this.queue.drain();
      for (const queued of drained) {
        const replayedParams: AnalyticsEventParams = {
          ...queued.params,
          original_timestamp: queued.originalTimestamp,
          replayed: true,
        };
        this.client.event(queued.name, replayedParams);
      }
    } catch {
      // fire-and-forget
    }
  }
}