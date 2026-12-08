import type { Locator, Page } from "@playwright/test";

/** Reads app-wide presentation state stamped on the document root. */
export class DocumentView {
  private readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId("document-root");
  }

  async theme(): Promise<string | null> {
    return this.root.getAttribute("data-theme");
  }

  async blinkDim(): Promise<string | null> {
    return this.root.getAttribute("data-blink-dim");
  }

  async blinkAccent(): Promise<string | null> {
    return this.root.getAttribute("data-blink-accent");
  }
}
