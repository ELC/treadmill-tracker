import type {
  AppSettingKey,
  AppSettings,
  ToggleableAppSettingKey,
} from "./appSettings.js";

export type SettingsFacade = {
  settings: AppSettings;
  set: <Key extends AppSettingKey>(key: Key, value: AppSettings[Key]) => void;
  toggle: (key: ToggleableAppSettingKey) => void;
};
