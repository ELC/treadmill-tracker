import {
  LEGACY_THEME_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  STORED_SETTINGS_VERSION,
} from "@shared/data";

import { expect, test } from "../../../tests/fixtures.js";

type StoredSettingsSnippet = {
  version: number;
  theme: string;
};

test.describe("Settings", () => {
  test.beforeEach(async ({ settings }) => {
    await settings.open();
    await settings.waitUntilReady();
  });

  test("back control returns to home", async ({ settings, home }) => {
    await settings.back();
    await home.waitUntilReady();
    const homeVisible = await home.isVisible();
    expect(homeVisible).toBe(true);
  });

  test("shows intensity edit timeout presets", async ({ settings }) => {
    const timeoutListed = await settings.isIntensityEditTimeoutListed();
    const defaultTimeoutSelected = await settings.isIntensityEditTimeoutSelected(30);
    expect(timeoutListed).toBe(true);
    expect(defaultTimeoutSelected).toBe(true);
  });

  test("toggles blink dim preference and persists", async ({
    settings,
    documentRoot,
    device,
  }) => {
    await expect.poll(() => documentRoot.blinkDim()).toBe("on");

    await settings.toggle("blink-dim");
    await expect.poll(() => settings.isOn("blink-dim")).toBe(false);
    await expect.poll(() => documentRoot.blinkDim()).toBe("off");

    await device.reload();
    await settings.waitUntilReady();
    await expect.poll(() => documentRoot.blinkDim()).toBe("off");
  });

  test("toggles keep screen awake preference and persists", async ({
    settings,
    device,
  }) => {
    await expect.poll(() => settings.isOn("keep-screen-awake")).toBe(true);

    await settings.toggle("keep-screen-awake");
    await expect.poll(() => settings.isOn("keep-screen-awake")).toBe(false);

    await device.reload();
    await settings.waitUntilReady();
    await expect.poll(() => settings.isOn("keep-screen-awake")).toBe(false);
  });

  test("toggles blink accent preference and persists", async ({
    settings,
    documentRoot,
    device,
  }) => {
    await expect.poll(() => documentRoot.blinkAccent()).toBe("on");

    await settings.toggle("blink-accent");
    await expect.poll(() => settings.isOn("blink-accent")).toBe(false);
    await expect.poll(() => documentRoot.blinkAccent()).toBe("off");

    await device.reload();
    await settings.waitUntilReady();
    await expect.poll(() => documentRoot.blinkAccent()).toBe("off");
  });

  test("migrates legacy theme storage into unified settings", async ({
    settings,
    documentRoot,
    storage,
  }) => {
    await storage.seedRawBeforeLoad(LEGACY_THEME_STORAGE_KEY, "light");
    await storage.removeBeforeLoad(SETTINGS_STORAGE_KEY);
    await settings.open();
    await settings.waitUntilReady();
    await expect.poll(() => documentRoot.theme()).toBe("light");

    const storedSettings = await storage.readJson(SETTINGS_STORAGE_KEY);
    const stored = storedSettings as StoredSettingsSnippet | null;
    expect(stored).not.toBeNull();
    expect(stored?.version).toBe(STORED_SETTINGS_VERSION);
    expect(stored?.theme).toBe("light");
  });

  test("toggles allow analytics preference and persists", async ({
    settings,
    device,
  }) => {
    await expect.poll(() => settings.isOn("allow-analytics")).toBe(true);

    await settings.toggle("allow-analytics");
    await expect.poll(() => settings.isOn("allow-analytics")).toBe(false);

    await device.reload();
    await settings.waitUntilReady();
    await expect.poll(() => settings.isOn("allow-analytics")).toBe(false);
  });

  test("toggles theme and persists after reload", async ({
    settings,
    documentRoot,
    device,
  }) => {
    await expect.poll(() => documentRoot.theme()).toBe("dark");

    await settings.toggleTheme();
    await expect.poll(() => documentRoot.theme()).toBe("light");

    await device.reload();
    await settings.waitUntilReady();
    await expect.poll(() => documentRoot.theme()).toBe("light");
  });
});
