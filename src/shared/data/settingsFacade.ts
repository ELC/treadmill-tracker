import type { AppSettings, BlinkPreference, ThemePreference } from "./appSettings.js";

export type SettingsFacade = {
  settings: AppSettings;
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;
  blinkDim: BlinkPreference;
  toggleBlinkDim: () => void;
  blinkAccent: BlinkPreference;
  toggleBlinkAccent: () => void;
};