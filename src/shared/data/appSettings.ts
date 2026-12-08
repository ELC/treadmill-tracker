import { z } from "zod";

export const ThemePreference = {
  Dark: "dark",
  Light: "light",
} as const;

export type ThemePreference =
  (typeof ThemePreference)[keyof typeof ThemePreference];

export const BlinkPreference = {
  On: "on",
  Off: "off",
} as const;

export type BlinkPreference =
  (typeof BlinkPreference)[keyof typeof BlinkPreference];

export const IntensityEditTimeout = {
  Seconds5: "5",
  Seconds10: "10",
  Seconds30: "30",
  Seconds60: "60",
  Never: "never",
} as const;

export type IntensityEditTimeout =
  (typeof IntensityEditTimeout)[keyof typeof IntensityEditTimeout];

export type AppSettings = {
  theme: ThemePreference;
  blinkDim: BlinkPreference;
  blinkAccent: BlinkPreference;
  keepScreenAwake: BlinkPreference;
  allowAnalytics: BlinkPreference;
  intensityEditTimeout: IntensityEditTimeout;
};

export const STORED_SETTINGS_VERSION = 3;

export const SETTINGS_STORAGE_KEY = "treadmill-tracker-settings";

export const LEGACY_THEME_STORAGE_KEY = "treadmill-tracker-theme";

const themeSchema = z.enum([ThemePreference.Dark, ThemePreference.Light]);

const blinkSchema = z.enum([BlinkPreference.On, BlinkPreference.Off]);

const intensityEditTimeoutSchema = z.enum([
  IntensityEditTimeout.Seconds5,
  IntensityEditTimeout.Seconds10,
  IntensityEditTimeout.Seconds30,
  IntensityEditTimeout.Seconds60,
  IntensityEditTimeout.Never,
]);

const storedSettingsSchema = z.object({
  version: z.literal(STORED_SETTINGS_VERSION),
  theme: themeSchema,
  blinkDim: blinkSchema,
  blinkAccent: blinkSchema,
  keepScreenAwake: blinkSchema,
  allowAnalytics: blinkSchema,
  intensityEditTimeout: intensityEditTimeoutSchema,
});

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: ThemePreference.Dark,
  blinkDim: BlinkPreference.On,
  blinkAccent: BlinkPreference.On,
  keepScreenAwake: BlinkPreference.On,
  allowAnalytics: BlinkPreference.On,
  intensityEditTimeout: IntensityEditTimeout.Seconds30,
};

function parseTheme(value: unknown): ThemePreference {
  const parsed = themeSchema.safeParse(value);
  if (parsed.success) {
    return parsed.data;
  }
  return DEFAULT_APP_SETTINGS.theme;
}

function parseBlink(value: unknown, fallback: BlinkPreference): BlinkPreference {
  const parsed = blinkSchema.safeParse(value);
  if (parsed.success) {
    return parsed.data;
  }
  return fallback;
}

function parseIntensityEditTimeout(value: unknown): IntensityEditTimeout {
  const parsed = intensityEditTimeoutSchema.safeParse(value);
  if (parsed.success) {
    return parsed.data;
  }
  return DEFAULT_APP_SETTINGS.intensityEditTimeout;
}

function normalizePartialRecord(value: unknown): AppSettings {
  if (typeof value !== "object" || value === null) {
    return { ...DEFAULT_APP_SETTINGS };
  }
  const record = value as Record<string, unknown>;
  return {
    theme: parseTheme(record.theme),
    blinkDim: parseBlink(record.blinkDim, DEFAULT_APP_SETTINGS.blinkDim),
    blinkAccent: parseBlink(record.blinkAccent, DEFAULT_APP_SETTINGS.blinkAccent),
    keepScreenAwake: parseBlink(
      record.keepScreenAwake,
      DEFAULT_APP_SETTINGS.keepScreenAwake,
    ),
    allowAnalytics: parseBlink(
      record.allowAnalytics,
      DEFAULT_APP_SETTINGS.allowAnalytics,
    ),
    intensityEditTimeout: parseIntensityEditTimeout(record.intensityEditTimeout),
  };
}

/** Wall-clock milliseconds for runner intensity edit idle timeout. */
export function intensityEditTimeoutMs(
  timeout: IntensityEditTimeout,
): number | null {
  if (timeout === IntensityEditTimeout.Never) {
    return null;
  }
  return Number(timeout) * 1000;
}

function readLegacyTheme(): ThemePreference {
  try {
    const stored = localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (stored === ThemePreference.Dark || stored === ThemePreference.Light) {
      return stored;
    }
  } catch {
    // localStorage unavailable
  }
  return DEFAULT_APP_SETTINGS.theme;
}

function persistSettings(settings: AppSettings): void {
  const payload = storedSettingsSchema.parse({
    version: STORED_SETTINGS_VERSION,
    ...settings,
  });
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }
}

function removeLegacyThemeKey(): void {
  try {
    localStorage.removeItem(LEGACY_THEME_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function readStoredAppSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw !== null && raw !== "") {
      const parsed: unknown = JSON.parse(raw);
      return normalizePartialRecord(parsed);
    }
  } catch {
    // invalid JSON or storage unavailable
  }

  const migrated: AppSettings = {
    ...DEFAULT_APP_SETTINGS,
    theme: readLegacyTheme(),
  };
  persistSettings(migrated);
  removeLegacyThemeKey();
  return migrated;
}

export function writeStoredAppSettings(settings: AppSettings): void {
  persistSettings(settings);
}

export function applyAppSettingsToDocument(settings: AppSettings): void {
  const root = document.documentElement;
  root.dataset.theme = settings.theme;
  root.dataset.blinkDim = settings.blinkDim;
  root.dataset.blinkAccent = settings.blinkAccent;
}

export type AppSettingKey = keyof AppSettings;

const THEME_SETTING_KEY = "theme";

type OnOffSettingKeys = {
  [Key in AppSettingKey]: AppSettings[Key] extends BlinkPreference ? Key : never;
};

/** Settings with exactly two values: the theme and every on/off preference. */
export type ToggleableAppSettingKey =
  | OnOffSettingKeys[AppSettingKey]
  | typeof THEME_SETTING_KEY;

function toggleBlinkPreference(current: BlinkPreference): BlinkPreference {
  if (current === BlinkPreference.On) {
    return BlinkPreference.Off;
  }
  return BlinkPreference.On;
}

function toggleThemePreference(theme: ThemePreference): ThemePreference {
  if (theme === ThemePreference.Dark) {
    return ThemePreference.Light;
  }
  return ThemePreference.Dark;
}

export function withAppSetting<Key extends AppSettingKey>(
  settings: AppSettings,
  key: Key,
  value: AppSettings[Key],
): AppSettings {
  return { ...settings, [key]: value };
}

export function withToggledAppSetting(
  settings: AppSettings,
  key: ToggleableAppSettingKey,
): AppSettings {
  if (key === THEME_SETTING_KEY) {
    return { ...settings, theme: toggleThemePreference(settings.theme) };
  }
  return { ...settings, [key]: toggleBlinkPreference(settings[key]) };
}