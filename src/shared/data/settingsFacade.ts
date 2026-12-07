import type {
  AppSettings,
  BlinkPreference,
  IntensityEditTimeout,
  ThemePreference,
} from "./appSettings.js";

export type SettingsFacade = {
  settings: AppSettings;
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
  toggleTheme: () => void;
  blinkDim: BlinkPreference;
  toggleBlinkDim: () => void;
  blinkAccent: BlinkPreference;
  toggleBlinkAccent: () => void;
  keepScreenAwake: BlinkPreference;
  toggleKeepScreenAwake: () => void;
  allowAnalytics: BlinkPreference;
  toggleAllowAnalytics: () => void;
  intensityEditTimeout: IntensityEditTimeout;
  setIntensityEditTimeout: (timeout: IntensityEditTimeout) => void;
};