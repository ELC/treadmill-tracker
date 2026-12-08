import { test as base } from "@playwright/test";

import { DeviceDriver } from "./DeviceDriver.js";
import { DocumentView } from "./DocumentView.js";
import { AnalyticsDriver, WakeLockDriver } from "./FakeServicesDriver.js";
import { HomeView } from "./HomeView.js";
import { StorageDriver } from "./StorageDriver.js";

type SupportFixtures = {
  device: DeviceDriver;
  storage: StorageDriver;
  wakeLock: WakeLockDriver;
  analytics: AnalyticsDriver;
  home: HomeView;
  documentRoot: DocumentView;
};

export const test = base.extend<SupportFixtures>({
  device: async ({ page }, use) => {
    await use(new DeviceDriver(page));
  },
  storage: async ({ page }, use) => {
    await use(new StorageDriver(page));
  },
  wakeLock: async ({ page }, use) => {
    await use(new WakeLockDriver(page));
  },
  analytics: async ({ page }, use) => {
    await use(new AnalyticsDriver(page));
  },
  home: async ({ page }, use) => {
    await use(new HomeView(page));
  },
  documentRoot: async ({ page }, use) => {
    await use(new DocumentView(page));
  },
});
