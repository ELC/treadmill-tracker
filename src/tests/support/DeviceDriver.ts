import type { Page } from "@playwright/test";

export type FetchedJson = {
  ok: boolean;
  body: unknown;
};

/** Browser-level actions: navigation, network, keyboard, viewport, fake clock. */
export class DeviceDriver {
  constructor(private readonly page: Page) {}

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  /** Current `pathname + search`. */
  path(): string {
    const url = new URL(this.page.url());
    return `${url.pathname}${url.search}`;
  }

  async goOffline(): Promise<void> {
    await this.page.context().setOffline(true);
  }

  async goOnline(): Promise<void> {
    await this.page.context().setOffline(false);
  }

  async press(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  async resizeViewport(width: number, height: number): Promise<void> {
    await this.page.setViewportSize({ width, height });
  }

  /** Call before the first navigation so timers run on the fake clock. */
  async installClock(startTime?: Date): Promise<void> {
    if (startTime === undefined) {
      await this.page.clock.install();
      return;
    }
    await this.page.clock.install({ time: startTime });
  }

  /** Fires each due timer at most once, like a suspended tab or locked screen. */
  async fastForwardClock(duration: string): Promise<void> {
    await this.page.clock.fastForward(duration);
  }

  async fetchJson(path: string): Promise<FetchedJson> {
    const response = await this.page.request.get(path);
    const body: unknown = await response.json();
    return { ok: response.ok(), body };
  }
}
