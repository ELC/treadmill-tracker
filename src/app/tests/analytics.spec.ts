import {
  BlinkPreference,
  SETTINGS_STORAGE_KEY,
  STORED_SETTINGS_VERSION,
  ThemePreference,
  IntensityEditTimeout,
} from "@shared/data";
import {
  ANALYTICS_QUEUE_STORAGE_KEY,
  blockGoogleTagManager,
  findGtagEventParams,
  readDataLayer,
} from "@tests/support";

import { expect, test } from "./app.fixture.js";

test.describe("Analytics", () => {
  test.beforeEach(async ({ page }) => {
    await blockGoogleTagManager(page);
  });

  test("records page_view on route changes", async ({ page, app }) => {
    await app.open();
    await app.expectReady();
    await page.getByTestId("home-settings").click();
    await expect(page.getByTestId("settings-view")).toBeVisible();

    await expect
      .poll(async () => {
        const layer = await readDataLayer(page);
        return findGtagEventParams(layer, "page_view").length;
      })
      .toBeGreaterThanOrEqual(2);
  });

  test("does not load gtag when analytics is disabled", async ({ page }) => {
    let gtagRequestCount = 0;
    page.on("request", (request) => {
      if (request.url().includes("googletagmanager.com")) {
        gtagRequestCount += 1;
      }
    });

    await page.addInitScript(
      ({ settingsKey, payload }) => {
        window.localStorage.setItem(settingsKey, JSON.stringify(payload));
      },
      {
        settingsKey: SETTINGS_STORAGE_KEY,
        payload: {
          version: STORED_SETTINGS_VERSION,
          theme: ThemePreference.Dark,
          blinkDim: BlinkPreference.On,
          blinkAccent: BlinkPreference.On,
          keepScreenAwake: BlinkPreference.On,
          allowAnalytics: BlinkPreference.Off,
          intensityEditTimeout: IntensityEditTimeout.Seconds30,
        },
      },
    );
    await page.goto("/");
    await expect(page.getByTestId("home-menu")).toBeVisible();
    await page.getByTestId("home-settings").click();
    await expect(page.getByTestId("settings-view")).toBeVisible();

    const layerBefore = await readDataLayer(page);
    const eventsBefore = layerBefore.length;
    await page.getByTestId("settings-back").click();
    const layerAfter = await readDataLayer(page);
    expect(layerAfter.length).toBe(eventsBefore);
    expect(gtagRequestCount).toBe(0);
  });

  test("queues events offline and replays with replayed metadata", async ({
    page,
    app,
  }) => {
    await app.open();
    await app.expectReady();
    await page.getByTestId("home-settings").click();
    await expect(page.getByTestId("settings-view")).toBeVisible();

    await page.context().setOffline(true);
    await page.getByTestId("settings-back").click();
    await expect(page.getByTestId("home-menu")).toBeVisible();

    const queuedRaw = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      ANALYTICS_QUEUE_STORAGE_KEY,
    );
    expect(queuedRaw).not.toBeNull();

    await page.context().setOffline(false);

    await expect
      .poll(async () => {
        const layer = await readDataLayer(page);
        return findGtagEventParams(layer, "page_view").filter(
          (params) => params.replayed === true,
        ).length;
      })
      .toBeGreaterThanOrEqual(1);
  });

  test("clears the offline queue when analytics is turned off", async ({
    page,
    app,
  }) => {
    await app.open();
    await app.expectReady();
    await page.getByTestId("home-settings").click();
    await page.context().setOffline(true);
    await page.getByTestId("settings-back").click();
    await page.context().setOffline(false);
    await page.getByTestId("home-settings").click();

    await page.getByTestId("settings-allow-analytics-toggle").click();
    const queuedRaw = await page.evaluate(
      (key) => window.localStorage.getItem(key),
      ANALYTICS_QUEUE_STORAGE_KEY,
    );
    expect(queuedRaw).toBeNull();
  });
});