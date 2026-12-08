import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";

import {
  applyAppSettingsToDocument,
  readStoredAppSettings,
  withAppSetting,
  withToggledAppSetting,
  writeStoredAppSettings,
  type AppSettingKey,
  type AppSettings,
  type ToggleableAppSettingKey,
} from "./appSettings.js";
import type { SettingsFacade } from "./settingsFacade.js";

export {
  BlinkPreference,
  IntensityEditTimeout,
  ThemePreference,
  intensityEditTimeoutMs,
} from "./appSettings.js";
export type {
  AppSettingKey,
  AppSettings,
  BlinkPreference as BlinkPreferenceValue,
  IntensityEditTimeout as IntensityEditTimeoutValue,
  ThemePreference as ThemePreferenceValue,
  ToggleableAppSettingKey,
} from "./appSettings.js";
export type { SettingsFacade } from "./settingsFacade.js";

type SettingsPatch = (current: AppSettings) => AppSettings;

const SettingsContext = createContext<SettingsFacade | null>(null);

export function SettingsProvider({
  children,
}: {
  children: ReactNode;
}): ReactElement {
  const [settings, setSettingsState] = useState<AppSettings>(() =>
    readStoredAppSettings(),
  );

  useLayoutEffect(() => {
    applyAppSettingsToDocument(settings);
  }, [settings]);

  const patchSettings = useCallback((patch: SettingsPatch) => {
    setSettingsState((current) => {
      const next = patch(current);
      writeStoredAppSettings(next);
      return next;
    });
  }, []);

  const set = useCallback(
    <Key extends AppSettingKey>(key: Key, value: AppSettings[Key]) => {
      patchSettings((current) => withAppSetting(current, key, value));
    },
    [patchSettings],
  );

  const toggle = useCallback(
    (key: ToggleableAppSettingKey) => {
      patchSettings((current) => withToggledAppSetting(current, key));
    },
    [patchSettings],
  );

  const value = useMemo(
    (): SettingsFacade => ({ settings, set, toggle }),
    [set, settings, toggle],
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings(): SettingsFacade {
  const value = useContext(SettingsContext);
  if (!value) {
    throw new Error("useSettings requires SettingsProvider");
  }
  return value;
}
