import type { Locator, Page } from "@playwright/test";

import type { ComponentHandle } from "./ComponentHandle.js";

export type HomeRow = "start" | "plan" | "settings" | "feedback";

/** View object for the home menu shared by every feature. */
export class HomeView implements ComponentHandle {
  private readonly root: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId("home-menu");
  }

  private row(row: HomeRow): Locator {
    return this.page.getByTestId(`home-${row}`);
  }

  async waitUntilReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }

  async isVisible(): Promise<boolean> {
    return this.root.isVisible();
  }

  async open(row: HomeRow): Promise<void> {
    await this.row(row).click();
  }

  async rowLink(row: HomeRow): Promise<string | null> {
    return this.row(row).getAttribute("href");
  }

  async rowTextColor(row: HomeRow): Promise<string> {
    return this.row(row).evaluate((element) => getComputedStyle(element).color);
  }
}
