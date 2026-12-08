import {
  BlinkPreference,
  SETTINGS_STORAGE_KEY,
  STORED_SETTINGS_VERSION,
  ThemePreference,
  IntensityEditTimeout,
} from "@shared/data";

import { expect, test } from "../../tests/fixtures.js";

test.describe("Analytics", () => {
  test("records page_view on route changes", async ({
    app,
    home,
    settings,
    analytics,
  }) => {
    await app.open();
    await app.waitUntilReady();
    await home.open("settings");
    await settings.waitUntilReady();

    await expect
      .poll(() => analytics.eventCount("page_view"))
      .toBeGreaterThanOrEqual(2);
  });

  test("does not load analytics when it is disabled", async ({
    app,
    home,
    settings,
    storage,
    analytics,
  }) => {
    await storage.seedJsonBeforeLoad(SETTINGS_STORAGE_KEY, {
      version: STORED_SETTINGS_VERSION,
      theme: ThemePreference.Dark,
      blinkDim: BlinkPreference.On,
      blinkAccent: BlinkPreference.On,
      keepScreenAwake: BlinkPreference.On,
      allowAnalytics: BlinkPreference.Off,
      intensityEditTimeout: IntensityEditTimeout.Seconds30,
    });
    await app.open();
    await home.waitUntilReady();
    await home.open("settings");
    await settings.waitUntilReady();

    const eventsBefore = await analytics.totalEventCount();
    await settings.back();
    await home.waitUntilReady();

    const eventsAfter = await analytics.totalEventCount();
    const loadCount = await analytics.loadCount();
    const analyticsEnabled = await analytics.isEnabled();

    expect(eventsAfter).toBe(eventsBefore);
    expect(loadCount).toBe(0);
    expect(analyticsEnabled).toBe(false);
  });

  test("queues events offline and replays with replayed metadata", async ({
    app,
    home,
    settings,
    device,
    analytics,
  }) => {
    await app.open();
    await app.waitUntilReady();
    await home.open("settings");
    await settings.waitUntilReady();

    await device.goOffline();
    await settings.back();
    await home.waitUntilReady();

    const queuedWhileOffline = await analytics.hasQueuedEvents();
    expect(queuedWhileOffline).toBe(true);

    await device.goOnline();

    await expect
      .poll(async () => {
        const pageViews = await analytics.events("page_view");
        return pageViews.filter((params) => params.replayed === true).length;
      })
      .toBeGreaterThanOrEqual(1);
  });

  test("clears the offline queue when analytics is turned off", async ({
    app,
    home,
    settings,
    device,
    analytics,
  }) => {
    await app.open();
    await app.waitUntilReady();
    await home.open("settings");
    await device.goOffline();
    await settings.back();
    await device.goOnline();
    await home.open("settings");

    await settings.toggle("allow-analytics");
    const queuedAfterOptOut = await analytics.hasQueuedEvents();
    expect(queuedAfterOptOut).toBe(false);
  });
});
