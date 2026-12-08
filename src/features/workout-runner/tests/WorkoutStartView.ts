import type { Locator, Page } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

/** View object for the start-workout picker. */
export class WorkoutStartView implements ComponentHandle {
  private readonly root: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId("workout-start");
  }

  private item(workoutKey: string, part: string): Locator {
    return this.root.getByTestId(`workout-start-item-${workoutKey}-${part}`);
  }

  async open(): Promise<void> {
    await this.page.goto("/start");
  }

  async waitUntilReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }

  async isVisible(): Promise<boolean> {
    return this.root.isVisible();
  }

  async title(): Promise<string | null> {
    return this.page.getByTestId("workout-start-title").textContent();
  }

  async back(): Promise<void> {
    await this.page.getByTestId("workout-start-back").click();
  }

  async increaseIntensity(workoutKey: string): Promise<void> {
    await this.item(workoutKey, "intensity-up").click();
  }

  async speedIntensityLabel(workoutKey: string): Promise<string | null> {
    return this.item(workoutKey, "speed-intensity").textContent();
  }

  async inclineIntensityLabel(workoutKey: string): Promise<string | null> {
    return this.item(workoutKey, "incline-intensity").textContent();
  }

  async hasIntensityLabels(workoutKey: string): Promise<boolean> {
    return this.item(workoutKey, "speed-intensity").isVisible();
  }

  async startWorkout(workoutKey: string): Promise<void> {
    await this.root.getByTestId(`workout-start-item-${workoutKey}`).click();
    await this.page.waitForURL(
      new RegExp(`/run[?&]workout=${workoutKey}(?:&|$)`),
    );
  }
}
