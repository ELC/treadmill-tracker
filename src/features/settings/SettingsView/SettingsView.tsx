import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import styles from "./SettingsView.module.scss";

import { AnalyticsControl } from "./AnalyticsControl/AnalyticsControl.js";
import { IntensityEditTimeoutControl } from "./IntensityEditTimeoutControl/IntensityEditTimeoutControl.js";
import { KeepScreenAwakeControl } from "./KeepScreenAwakeControl/KeepScreenAwakeControl.js";
import { RunnerAlertsControl } from "./RunnerAlertsControl/RunnerAlertsControl.js";
import { ThemeControl } from "./ThemeControl/ThemeControl.js";
import { SHELL_NAV_CHEVRON_ICON } from "../shellNavIcon.js";

export function SettingsView(): ReactElement {
  return (
    <div className={styles.settingsView} data-testid="settings-view">
      <header className={styles.settingsViewHeader}>
        <Link
          className={styles.settingsViewBack}
          data-testid="settings-back"
          to="/"
          aria-label="Back to home"
        >
          {SHELL_NAV_CHEVRON_ICON}
        </Link>
        <h1 className={styles.settingsViewTitle}>Settings</h1>
      </header>
      <section className={styles.settingsViewSection} aria-labelledby="settings-appearance">
        <h2 id="settings-appearance" className={styles.settingsViewSectionTitle}>
          Appearance
        </h2>
        <ThemeControl />
      </section>
      <section
        className={styles.settingsViewSection}
        aria-labelledby="settings-runner-alerts"
      >
        <h2
          id="settings-runner-alerts"
          className={styles.settingsViewSectionTitle}
        >
          Runner alerts
        </h2>
        <RunnerAlertsControl />
      </section>
      <section
        className={styles.settingsViewSection}
        aria-labelledby="settings-runner-session"
      >
        <h2
          id="settings-runner-session"
          className={styles.settingsViewSectionTitle}
        >
          Runner session
        </h2>
        <KeepScreenAwakeControl />
      </section>
      <section
        className={styles.settingsViewSection}
        aria-labelledby="settings-runner-intensity"
      >
        <h2
          id="settings-runner-intensity"
          className={styles.settingsViewSectionTitle}
        >
          Runner intensity
        </h2>
        <IntensityEditTimeoutControl />
      </section>
      <section
        className={styles.settingsViewSection}
        aria-labelledby="settings-privacy"
      >
        <h2 id="settings-privacy" className={styles.settingsViewSectionTitle}>
          Privacy
        </h2>
        <AnalyticsControl />
      </section>
    </div>
  );
}