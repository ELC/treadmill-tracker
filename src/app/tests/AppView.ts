import type { Locator, Page } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

/** View object for the root app shell. */
export class AppView implements ComponentHandle {
  private readonly root: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId("app");
  }

  async open(): Promise<void> {
    await this.page.goto("/");
  }

  async waitUntilReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }
}
