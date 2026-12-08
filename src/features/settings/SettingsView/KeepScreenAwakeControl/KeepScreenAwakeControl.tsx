import type { ReactElement } from "react";

import styles from "./KeepScreenAwakeControl.module.scss";

import { BlinkPreference, useSettings } from "@shared/data";

import { SettingsSwitch } from "../SettingsSwitch/SettingsSwitch.js";

export function KeepScreenAwakeControl(): ReactElement {
  const { settings, toggle } = useSettings();

  return (
    <div className={styles.keepScreenAwakeControl}>
      <SettingsSwitch
        label="Keep screen on while timer runs"
        testId="settings-keep-screen-awake-toggle"
        checked={settings.keepScreenAwake === BlinkPreference.On}
        onToggle={() => {
          toggle("keepScreenAwake");
        }}
      />
    </div>
  );
}