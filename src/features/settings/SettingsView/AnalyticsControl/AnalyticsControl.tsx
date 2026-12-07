import type { ReactElement } from "react";

import styles from "./AnalyticsControl.module.scss";

import { BlinkPreference, useSettings } from "@shared/data";
import { useAnalytics } from "@shared/shell";

import { SettingsSwitch } from "../SettingsSwitch/SettingsSwitch.js";

export function AnalyticsControl(): ReactElement | null {
  const { allowAnalytics, toggleAllowAnalytics } = useSettings();
  const { available } = useAnalytics();

  if (!available) {
    return null;
  }

  return (
    <div className={styles.analyticsControl}>
      <SettingsSwitch
        label="Allow usage analytics"
        testId="settings-allow-analytics-toggle"
        checked={allowAnalytics === BlinkPreference.On}
        onToggle={toggleAllowAnalytics}
      />
    </div>
  );
}