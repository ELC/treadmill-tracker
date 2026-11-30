import type { ReactElement } from "react";

import styles from "./SettingsView.module.scss";

import { ThemeControl } from "./ThemeControl/ThemeControl.js";

export function SettingsView(): ReactElement {
  return (
    <div className={styles.settingsView} data-testid="settings-view">
      <header className={styles.settingsViewHeader}>
        <h1 className={styles.settingsViewTitle}>Settings</h1>
      </header>
      <section className={styles.settingsViewSection} aria-labelledby="settings-appearance">
        <h2 id="settings-appearance" className={styles.settingsViewSectionTitle}>
          Appearance
        </h2>
        <ThemeControl />
      </section>
    </div>
  );
}