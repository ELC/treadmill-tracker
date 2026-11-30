import { test as base, expect } from "@playwright/test";

import type { Page } from "@playwright/test";

type SettingsFixtures = {
  settingsPage: Page;
};

export const test = base.extend<SettingsFixtures>({
  settingsPage: async ({ page }, use) => {
    await page.goto("/settings");
    await use(page);
  },
});

export { expect };