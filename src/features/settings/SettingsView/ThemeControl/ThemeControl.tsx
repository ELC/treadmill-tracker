import type { ReactElement } from "react";

import styles from "./ThemeControl.module.scss";

import { ThemePreference, useSettings } from "@shared/data";

export function ThemeControl(): ReactElement {
  const { settings, toggle } = useSettings();

  const isDark = settings.theme === ThemePreference.Dark;

  const themeToggleAriaLabel = isDark ? "Switch to light theme" : "Switch to dark theme";
  const themeControlIcon = isDark ? "☀" : "☾";
  const themeControlLabel = isDark ? "Light theme" : "Dark theme";

  return (
    <button
      type="button"
      className={styles.themeControl}
      data-testid="settings-theme-toggle"
      onClick={() => {
        toggle("theme");
      }}
      aria-label={themeToggleAriaLabel}
    >
      <span className={styles.themeControlIcon} aria-hidden="true">
        {themeControlIcon}
      </span>
      <span className={styles.themeControlLabel}>{themeControlLabel}</span>
    </button>
  );
}