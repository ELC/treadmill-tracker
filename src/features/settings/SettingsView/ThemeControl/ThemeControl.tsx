import type { ReactElement } from "react";

import styles from "./ThemeControl.module.scss";

import { ThemePreference, useThemePreference } from "@shared/data";

export function ThemeControl(): ReactElement {
  const { theme, toggleTheme } = useThemePreference();

  const isDark = theme === ThemePreference.Dark;

  const themeToggleAriaLabel = isDark ? "Switch to light theme" : "Switch to dark theme";
  const themeControlIcon = isDark ? "☀" : "☾";
  const themeControlLabel = isDark ? "Light theme" : "Dark theme";

  return (
    <button
      type="button"
      className={styles.themeControl}
      data-testid="settings-theme-toggle"
      onClick={toggleTheme}
      aria-label={themeToggleAriaLabel}
    >
      <span className={styles.themeControlIcon} aria-hidden="true">
        {themeControlIcon}
      </span>
      <span className={styles.themeControlLabel}>{themeControlLabel}</span>
    </button>
  );
}