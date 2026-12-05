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
  toggleBlinkPreference,
  toggleThemePreference,
  writeStoredAppSettings,
  type AppSettings,
  type IntensityEditTimeout,
  type ThemePreference,
} from "./appSettings.js";
import type { SettingsFacade } from "./settingsFacade.js";

export {
  BlinkPreference,
  IntensityEditTimeout,
  ThemePreference,
  intensityEditTimeoutMs,
} from "./appSettings.js";
export type {
  AppSettings,
  BlinkPreference as BlinkPreferenceValue,
  IntensityEditTimeout as IntensityEditTimeoutValue,
  ThemePreference as ThemePreferenceValue,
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

  const setTheme = useCallback(
    (theme: ThemePreference) => {
      patchSettings((current) => ({ ...current, theme }));
    },
    [patchSettings],
  );

  const toggleTheme = useCallback(() => {
    patchSettings((current) => ({
      ...current,
      theme: toggleThemePreference(current.theme),
    }));
  }, [patchSettings]);

  const toggleBlinkDim = useCallback(() => {
    patchSettings((current) => ({
      ...current,
      blinkDim: toggleBlinkPreference(current.blinkDim),
    }));
  }, [patchSettings]);

  const toggleBlinkAccent = useCallback(() => {
    patchSettings((current) => ({
      ...current,
      blinkAccent: toggleBlinkPreference(current.blinkAccent),
    }));
  }, [patchSettings]);

  const setIntensityEditTimeout = useCallback(
    (intensityEditTimeout: IntensityEditTimeout) => {
      patchSettings((current) => ({ ...current, intensityEditTimeout }));
    },
    [patchSettings],
  );

  const { theme, blinkDim, blinkAccent, intensityEditTimeout } = settings;

  const value = useMemo(
    (): SettingsFacade => ({
      settings,
      theme,
      blinkDim,
      blinkAccent,
      intensityEditTimeout,
      setTheme,
      toggleTheme,
      toggleBlinkDim,
      toggleBlinkAccent,
      setIntensityEditTimeout,
    }),
    [
      blinkAccent,
      blinkDim,
      intensityEditTimeout,
      setIntensityEditTimeout,
      setTheme,
      settings,
      theme,
      toggleBlinkAccent,
      toggleBlinkDim,
      toggleTheme,
    ],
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