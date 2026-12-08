import { test as base } from "@playwright/test";

import { SettingsView } from "./SettingsView.js";

type SettingsFixtures = {
  settings: SettingsView;
};

export const test = base.extend<SettingsFixtures>({
  settings: async ({ page }, use) => {
    await use(new SettingsView(page));
  },
});
