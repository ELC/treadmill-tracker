import type { ReactElement } from "react";

import styles from "./RunnerAlertsControl.module.scss";

import { BlinkPreference, useSettings } from "@shared/data";

import { SettingsSwitch } from "../SettingsSwitch/SettingsSwitch.js";

export function RunnerAlertsControl(): ReactElement {
  const { blinkDim, toggleBlinkDim, blinkAccent, toggleBlinkAccent } =
    useSettings();

  return (
    <div className={styles.runnerAlertsControl}>
      <SettingsSwitch
        label="Dim on set change"
        testId="settings-blink-dim-toggle"
        checked={blinkDim === BlinkPreference.On}
        onToggle={toggleBlinkDim}
      />
      <SettingsSwitch
        label="Accent color on set change"
        testId="settings-blink-accent-toggle"
        checked={blinkAccent === BlinkPreference.On}
        onToggle={toggleBlinkAccent}
      />
    </div>
  );
}