import type { Locator, Page } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

export type SettingsToggle =
  | "blink-dim"
  | "blink-accent"
  | "keep-screen-awake"
  | "allow-analytics";

/** View object for the settings screen. */
export class SettingsView implements ComponentHandle {
  private readonly root: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId("settings-view");
  }

  private toggleControl(setting: SettingsToggle): Locator {
    return this.page.getByTestId(`settings-${setting}-toggle`);
  }

  async open(): Promise<void> {
    await this.page.goto("/settings");
  }

  async waitUntilReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }

  async isVisible(): Promise<boolean> {
    return this.root.isVisible();
  }

  async back(): Promise<void> {
    await this.page.getByTestId("settings-back").click();
  }

  async toggle(setting: SettingsToggle): Promise<void> {
    await this.toggleControl(setting).click();
  }

  async isOn(setting: SettingsToggle): Promise<boolean> {
    const checked = await this.toggleControl(setting).getAttribute("aria-checked");
    return checked === "true";
  }

  async toggleTheme(): Promise<void> {
    await this.page.getByTestId("settings-theme-toggle").click();
  }

  async isIntensityEditTimeoutListed(): Promise<boolean> {
    return this.page.getByTestId("settings-intensity-edit-timeout").isVisible();
  }

  async isIntensityEditTimeoutSelected(seconds: number): Promise<boolean> {
    const preset = this.page.getByTestId(
      `settings-intensity-edit-timeout-${String(seconds)}`,
    );
    const pressed = await preset.getAttribute("aria-pressed");
    return pressed === "true";
  }
}
