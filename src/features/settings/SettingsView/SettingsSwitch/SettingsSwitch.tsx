import type { ReactElement } from "react";

import styles from "./SettingsSwitch.module.scss";

type SettingsSwitchProps = {
  label: string;
  testId: string;
  checked: boolean;
  onToggle: () => void;
};

export function SettingsSwitch({
  label,
  testId,
  checked,
  onToggle,
}: SettingsSwitchProps): ReactElement {
  return (
    <button
      type="button"
      role="switch"
      className={styles.settingsSwitch}
      data-testid={testId}
      aria-checked={checked}
      onClick={onToggle}
    >
      <span className={styles.settingsSwitchLabel}>{label}</span>
      <span
        className={[
          styles.settingsSwitchTrack,
          checked ? styles.settingsSwitchTrackOn : styles.settingsSwitchTrackOff,
        ].join(" ")}
        aria-hidden="true"
      >
        <span
          className={[
            styles.settingsSwitchThumb,
            checked ? styles.settingsSwitchThumbOn : styles.settingsSwitchThumbOff,
          ].join(" ")}
        />
      </span>
    </button>
  );
}