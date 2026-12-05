import { expect, type Locator, type Page } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

export class WorkoutRunnerView implements ComponentHandle {
  readonly root: Locator;
  readonly gestureSurface: Locator;
  readonly title: Locator;
  readonly setIndicators: Locator;
  readonly status: Locator;
  readonly currentPanel: Locator;
  readonly currentTime: Locator;
  readonly currentSpeed: Locator;
  readonly currentIncline: Locator;
  readonly upcomingPanel: Locator;
  readonly upcomingSpeed: Locator;
  readonly upcomingDuration: Locator;
  readonly upcomingIncline: Locator;
  readonly upcomingEmpty: Locator;
  readonly sessionElapsed: Locator;
  readonly pauseButton: Locator;
  readonly nextButton: Locator;
  readonly previousButton: Locator;
  readonly completePanel: Locator;
  readonly completeTotalTime: Locator;
  readonly completeTotalDistance: Locator;
  readonly completeAverageSpeed: Locator;
  readonly completeAverageIncline: Locator;
  readonly completeBackButton: Locator;
  readonly completeRestartButton: Locator;
  readonly intensityEditButton: Locator;
  readonly currentSpeedIntensityUp: Locator;
  readonly currentSpeedIntensityDown: Locator;
  readonly currentSpeedIntensityLabel: Locator;
  readonly currentInclineIntensityUp: Locator;
  readonly currentInclineIntensityDown: Locator;
  readonly currentInclineIntensityLabel: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId("workout-runner");
    this.gestureSurface = this.root;
    this.title = page.getByTestId("workout-runner-title");
    this.setIndicators = page.getByTestId("workout-set-indicators");
    this.status = page.getByTestId("workout-runner-status");
    this.currentPanel = page.getByTestId("set-panel-current");
    this.currentTime = page.getByTestId("set-panel-current-time");
    this.currentSpeed = page.getByTestId("set-panel-current-speed");
    this.currentIncline = page.getByTestId("set-panel-current-incline");
    this.upcomingPanel = page.getByTestId("set-panel-upcoming");
    this.upcomingSpeed = page.getByTestId("set-panel-upcoming-speed");
    this.upcomingDuration = page.getByTestId("set-panel-upcoming-duration");
    this.upcomingIncline = page.getByTestId("set-panel-upcoming-incline");
    this.upcomingEmpty = page.getByTestId("set-panel-upcoming-empty");
    this.sessionElapsed = page.getByTestId("workout-runner-session-elapsed-value");
    this.pauseButton = page.getByTestId("workout-controls-pause");
    this.nextButton = page.getByTestId("workout-controls-next");
    this.previousButton = page.getByTestId("workout-controls-previous");
    this.completePanel = page.getByTestId("workout-complete");
    this.completeTotalTime = page.getByTestId("workout-complete-total-time");
    this.completeTotalDistance = page.getByTestId("workout-complete-total-distance");
    this.completeAverageSpeed = page.getByTestId("workout-complete-average-speed");
    this.completeAverageIncline = page.getByTestId(
      "workout-complete-average-incline",
    );
    this.completeBackButton = page.getByTestId("workout-complete-back");
    this.completeRestartButton = page.getByTestId("workout-complete-restart");
    this.intensityEditButton = page.getByTestId("workout-runner-intensity-edit");
    this.currentSpeedIntensityUp = page.getByTestId("set-panel-current-speed-up");
    this.currentSpeedIntensityDown = page.getByTestId(
      "set-panel-current-speed-down",
    );
    this.currentSpeedIntensityLabel = page.getByTestId(
      "set-panel-current-speed-intensity",
    );
    this.currentInclineIntensityUp = page.getByTestId(
      "set-panel-current-incline-up",
    );
    this.currentInclineIntensityDown = page.getByTestId(
      "set-panel-current-incline-down",
    );
    this.currentInclineIntensityLabel = page.getByTestId(
      "set-panel-current-incline-intensity",
    );
  }

  async expectReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }

  async expectCurrentSet(name: string): Promise<void> {
    await expect(this.currentPanel).toHaveAttribute(
      "aria-label",
      `Current set: ${name}`,
    );
  }

  async expectUpcomingSet(name: string): Promise<void> {
    await expect(this.upcomingPanel).toHaveAttribute(
      "aria-label",
      `Next set: ${name}`,
    );
  }

  async expectHighlighted(locator: Locator): Promise<void> {
    await expect(locator).toHaveAttribute("data-highlighted", "true");
  }

  async expectNotHighlighted(locator: Locator): Promise<void> {
    await expect(locator).not.toHaveAttribute("data-highlighted", "true");
  }
}