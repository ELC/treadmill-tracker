import type { Page } from "@playwright/test";

import { ANALYTICS_QUEUE_STORAGE_KEY } from "@shared/services";

export { ANALYTICS_QUEUE_STORAGE_KEY };

export type GtagDataLayerEntry = unknown;

export type GtagEventParams = Record<string, unknown>;

type DataLayerWindow = Window & {
  dataLayer?: unknown[];
};

export async function blockGoogleTagManager(page: Page): Promise<void> {
  await page.route("**/googletagmanager.com/**", (route) => route.abort());
}

export async function readDataLayer(page: Page): Promise<GtagDataLayerEntry[]> {
  return page.evaluate(() => {
    const layer = (window as DataLayerWindow).dataLayer;
    if (!Array.isArray(layer)) {
      return [];
    }
    return [...layer];
  });
}

export function findGtagEventParams(
  dataLayer: GtagDataLayerEntry[],
  eventName: string,
): GtagEventParams[] {
  const matches: GtagEventParams[] = [];
  for (const entry of dataLayer) {
    if (!Array.isArray(entry)) {
      continue;
    }
    if (entry[0] === "event" && entry[1] === eventName) {
      const paramsUnknown: unknown = entry[2];
      if (typeof paramsUnknown === "object" && paramsUnknown !== null) {
        matches.push(paramsUnknown as GtagEventParams);
      }
    }
  }
  return matches;
}

export function countGtagEvents(
  dataLayer: GtagDataLayerEntry[],
  eventName: string,
): number {
  return findGtagEventParams(dataLayer, eventName).length;
}