import { expect, type Locator, type Page } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

export class WorkoutStartView implements ComponentHandle {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId("workout-start");
  }

  card(workoutKey: string): Locator {
    return this.root.getByTestId(`workout-start-item-${workoutKey}`);
  }

  intensityUp(workoutKey: string): Locator {
    return this.root.getByTestId(`workout-start-item-${workoutKey}-intensity-up`);
  }

  intensityDown(workoutKey: string): Locator {
    return this.root.getByTestId(
      `workout-start-item-${workoutKey}-intensity-down`,
    );
  }

  speedIntensityLabel(workoutKey: string): Locator {
    return this.root.getByTestId(
      `workout-start-item-${workoutKey}-speed-intensity`,
    );
  }

  inclineIntensityLabel(workoutKey: string): Locator {
    return this.root.getByTestId(
      `workout-start-item-${workoutKey}-incline-intensity`,
    );
  }

  async expectReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }

  async openRun(workoutKey: string): Promise<void> {
    await this.card(workoutKey).click();
    await expect(this.root.page()).toHaveURL(
      new RegExp(`/run[?&]workout=${workoutKey}(?:&|$)`),
    );
  }
}