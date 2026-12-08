import type { Page } from "@playwright/test";

/** Seeds and reads `localStorage` (the app's real persistence). */
export class StorageDriver {
  constructor(private readonly page: Page) {}

  /** Writes before every page load in this test (survives reloads). */
  async seedJsonBeforeLoad(key: string, value: unknown): Promise<void> {
    await this.seedRawBeforeLoad(key, JSON.stringify(value));
  }

  async seedRawBeforeLoad(key: string, raw: string): Promise<void> {
    await this.page.addInitScript(
      ([storageKey, storageValue]) => {
        window.localStorage.setItem(storageKey, storageValue);
      },
      [key, raw] as const,
    );
  }

  async removeBeforeLoad(key: string): Promise<void> {
    await this.page.addInitScript((storageKey) => {
      window.localStorage.removeItem(storageKey);
    }, key);
  }

  /** Loads the app once, then writes the value into the running page's storage. */
  async seedJson(key: string, value: unknown): Promise<void> {
    await this.page.goto("/");
    await this.page.evaluate(
      ([storageKey, storageValue]) => {
        window.localStorage.setItem(storageKey, storageValue);
      },
      [key, JSON.stringify(value)] as const,
    );
  }

  async readRaw(key: string): Promise<string | null> {
    return this.page.evaluate(
      (storageKey) => window.localStorage.getItem(storageKey),
      key,
    );
  }

  async readJson(key: string): Promise<unknown> {
    const raw = await this.readRaw(key);
    if (raw === null) {
      return null;
    }
    return JSON.parse(raw) as unknown;
  }
}
