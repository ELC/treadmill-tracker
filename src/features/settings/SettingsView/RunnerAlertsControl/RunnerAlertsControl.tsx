import type { ReactElement } from "react";

import styles from "./RunnerAlertsControl.module.scss";

import { BlinkPreference, useSettings } from "@shared/data";

import { SettingsSwitch } from "../SettingsSwitch/SettingsSwitch.js";

export function RunnerAlertsControl(): ReactElement {
  const { settings, toggle } = useSettings();

  return (
    <div className={styles.runnerAlertsControl}>
      <SettingsSwitch
        label="Dim on set change"
        testId="settings-blink-dim-toggle"
        checked={settings.blinkDim === BlinkPreference.On}
        onToggle={() => {
          toggle("blinkDim");
        }}
      />
      <SettingsSwitch
        label="Accent color on set change"
        testId="settings-blink-accent-toggle"
        checked={settings.blinkAccent === BlinkPreference.On}
        onToggle={() => {
          toggle("blinkAccent");
        }}
      />
    </div>
  );
}