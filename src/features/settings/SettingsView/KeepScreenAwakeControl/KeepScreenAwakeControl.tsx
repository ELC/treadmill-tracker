import type { ReactElement } from "react";

import styles from "./KeepScreenAwakeControl.module.scss";

import { BlinkPreference, useSettings } from "@shared/data";

import { SettingsSwitch } from "../SettingsSwitch/SettingsSwitch.js";

export function KeepScreenAwakeControl(): ReactElement {
  const { keepScreenAwake, toggleKeepScreenAwake } = useSettings();

  return (
    <div className={styles.keepScreenAwakeControl}>
      <SettingsSwitch
        label="Keep screen on while timer runs"
        testId="settings-keep-screen-awake-toggle"
        checked={keepScreenAwake === BlinkPreference.On}
        onToggle={toggleKeepScreenAwake}
      />
    </div>
  );
}