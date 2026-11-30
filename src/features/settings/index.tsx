import { AppFeature } from "@shared/shell";

import { SettingsView } from "./SettingsView/SettingsView.js";

export const settingsFeature = new AppFeature({
  id: "settings",
  routes: [{ path: "settings", element: <SettingsView /> }],
  homeEntries: [
    {
      path: "/settings",
      label: "Settings",
      icon: "⚙",
      testId: "home-settings",
    },
  ],
});