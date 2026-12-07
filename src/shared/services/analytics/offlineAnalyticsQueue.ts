import { z } from "zod";

import type { AnalyticsEventParams } from "./analyticsEvent.js";

export const ANALYTICS_QUEUE_STORAGE_KEY = "treadmill-tracker-analytics-queue";

export const STORED_ANALYTICS_QUEUE_VERSION = 1;

export type QueuedAnalyticsEvent = {
  name: string;
  params: AnalyticsEventParams;
  originalTimestamp: string;
};

const scalarSchema = z.union([z.string(), z.number(), z.boolean()]);

const queuedEventSchema = z.object({
  name: z.string(),
  params: z.record(scalarSchema),
  originalTimestamp: z.string(),
});

const storedQueueSchema = z.object({
  version: z.literal(STORED_ANALYTICS_QUEUE_VERSION),
  events: z.array(queuedEventSchema),
});

export class OfflineAnalyticsQueue {
  enqueue(name: string, params: AnalyticsEventParams): void {
    if (typeof window === "undefined") {
      return;
    }
    try {
      const events = this.readEvents();
      events.push({
        name,
        params,
        originalTimestamp: new Date().toISOString(),
      });
      this.writeEvents(events);
    } catch {
      // ignore storage errors
    }
  }

  readEvents(): QueuedAnalyticsEvent[] {
    if (typeof window === "undefined") {
      return [];
    }
    try {
      const raw = window.localStorage.getItem(ANALYTICS_QUEUE_STORAGE_KEY);
      if (raw === null || raw === "") {
        return [];
      }
      const parsed: unknown = JSON.parse(raw);
      const result = storedQueueSchema.safeParse(parsed);
      if (!result.success) {
        return [];
      }
      return result.data.events as QueuedAnalyticsEvent[];
    } catch {
      return [];
    }
  }

  clear(): void {
    if (typeof window === "undefined") {
      return;
    }
    try {
      window.localStorage.removeItem(ANALYTICS_QUEUE_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  drain(): QueuedAnalyticsEvent[] {
    const events = this.readEvents();
    this.clear();
    return events;
  }

  private writeEvents(events: QueuedAnalyticsEvent[]): void {
    const payload = storedQueueSchema.parse({
      version: STORED_ANALYTICS_QUEUE_VERSION,
      events,
    });
    window.localStorage.setItem(
      ANALYTICS_QUEUE_STORAGE_KEY,
      JSON.stringify(payload),
    );
  }
}