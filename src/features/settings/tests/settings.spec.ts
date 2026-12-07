import {
  LEGACY_THEME_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  STORED_SETTINGS_VERSION,
} from "@shared/data";

import { expect, test } from "./settings.fixture.js";

test.describe("Settings", () => {
  test("back control returns to home", async ({ page, settingsPage }) => {
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await page.getByTestId("settings-back").click();
    await expect(page.getByTestId("home-menu")).toBeVisible();
  });

  test("shows intensity edit timeout presets", async ({ settingsPage }) => {
    await expect(settingsPage.getByTestId("settings-intensity-edit-timeout")).toBeVisible();
    await expect(
      settingsPage.getByTestId("settings-intensity-edit-timeout-30"),
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("toggles blink dim preference and persists", async ({ page, settingsPage }) => {
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(page.getByTestId("document-root")).toHaveAttribute(
      "data-blink-dim",
      "on",
    );

    await page.getByTestId("settings-blink-dim-toggle").click();
    await expect(page.getByTestId("settings-blink-dim-toggle")).toHaveAttribute(
      "aria-checked",
      "false",
    );
    await expect(page.getByTestId("document-root")).toHaveAttribute(
      "data-blink-dim",
      "off",
    );

    await page.reload();
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(page.getByTestId("document-root")).toHaveAttribute(
      "data-blink-dim",
      "off",
    );
  });

  test("toggles keep screen awake preference and persists", async ({
    page,
    settingsPage,
  }) => {
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(
      page.getByTestId("settings-keep-screen-awake-toggle"),
    ).toHaveAttribute("aria-checked", "true");

    await page.getByTestId("settings-keep-screen-awake-toggle").click();
    await expect(
      page.getByTestId("settings-keep-screen-awake-toggle"),
    ).toHaveAttribute("aria-checked", "false");

    await page.reload();
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(
      page.getByTestId("settings-keep-screen-awake-toggle"),
    ).toHaveAttribute("aria-checked", "false");
  });

  test("toggles blink accent preference and persists", async ({
    page,
    settingsPage,
  }) => {
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(page.getByTestId("document-root")).toHaveAttribute(
      "data-blink-accent",
      "on",
    );

    await page.getByTestId("settings-blink-accent-toggle").click();
    await expect(page.getByTestId("settings-blink-accent-toggle")).toHaveAttribute(
      "aria-checked",
      "false",
    );
    await expect(page.getByTestId("document-root")).toHaveAttribute(
      "data-blink-accent",
      "off",
    );

    await page.reload();
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(page.getByTestId("document-root")).toHaveAttribute(
      "data-blink-accent",
      "off",
    );
  });

  test("migrates legacy theme storage into unified settings", async ({
    page,
    settingsPage,
  }) => {
    await page.addInitScript(
      ({ legacyKey, settingsKey }) => {
        window.localStorage.setItem(legacyKey, "light");
        window.localStorage.removeItem(settingsKey);
      },
      {
        legacyKey: LEGACY_THEME_STORAGE_KEY,
        settingsKey: SETTINGS_STORAGE_KEY,
      },
    );
    await page.goto("/settings");
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(page.getByTestId("document-root")).toHaveAttribute(
      "data-theme",
      "light",
    );

    const stored = await page.evaluate((key) => window.localStorage.getItem(key), SETTINGS_STORAGE_KEY);
    expect(stored).not.toBeNull();
    const parsed = JSON.parse(stored ?? "{}") as { version: number; theme: string };
    expect(parsed.version).toBe(STORED_SETTINGS_VERSION);
    expect(parsed.theme).toBe("light");
  });

  test("toggles allow analytics preference and persists", async ({
    page,
    settingsPage,
  }) => {
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(
      page.getByTestId("settings-allow-analytics-toggle"),
    ).toHaveAttribute("aria-checked", "true");

    await page.getByTestId("settings-allow-analytics-toggle").click();
    await expect(
      page.getByTestId("settings-allow-analytics-toggle"),
    ).toHaveAttribute("aria-checked", "false");

    await page.reload();
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(
      page.getByTestId("settings-allow-analytics-toggle"),
    ).toHaveAttribute("aria-checked", "false");
  });

  test("toggles theme and persists after reload", async ({ page, settingsPage }) => {
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(page.getByTestId("document-root")).toHaveAttribute("data-theme", "dark");

    await page.getByTestId("settings-theme-toggle").click();
    await expect(page.getByTestId("document-root")).toHaveAttribute("data-theme", "light");

    await page.reload();
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(page.getByTestId("document-root")).toHaveAttribute("data-theme", "light");
  });
});