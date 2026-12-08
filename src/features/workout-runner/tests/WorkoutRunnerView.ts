import type { Locator, Page } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

export type RunnerMetric = "time" | "speed" | "incline";

export type RunnerIntensityQuery = {
  speedIntensity: number;
  inclineIntensity: number;
};

/** View object for the workout runner (running, paused, and completed states). */
export class WorkoutRunnerView implements ComponentHandle {
  private readonly page: Page;
  private readonly root: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.getByTestId("workout-runner");
  }

  private byId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }

  private metric(metric: RunnerMetric): Locator {
    return this.byId(`set-panel-current-${metric}`);
  }

  private async textOrNull(locator: Locator): Promise<string | null> {
    const visible = await locator.isVisible();
    if (!visible) {
      return null;
    }
    return locator.textContent();
  }

  // --- opening -------------------------------------------------------------

  async openWorkout(
    workoutKey: string,
    intensity?: RunnerIntensityQuery,
  ): Promise<void> {
    const query = new URLSearchParams({ workout: workoutKey });
    if (intensity !== undefined) {
      query.set("speedIntensity", String(intensity.speedIntensity));
      query.set("inclineIntensity", String(intensity.inclineIntensity));
    }
    await this.page.goto(`/run?${query.toString()}`);
  }

  async openWithSearch(search: string): Promise<void> {
    await this.page.goto(`/run?${search}`);
  }

  async waitUntilReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }

  // --- session controls ----------------------------------------------------

  async pause(): Promise<void> {
    await this.byId("workout-controls-pause").click();
  }

  async resume(): Promise<void> {
    await this.pause();
  }

  async next(): Promise<void> {
    await this.byId("workout-controls-next").click();
  }

  async previous(): Promise<void> {
    await this.byId("workout-controls-previous").click();
  }

  /** Presses pause then next, `count` times in a row (pause toggles, so it alternates). */
  async skipSets(count: number): Promise<void> {
    for (let step = 0; step < count; step += 1) {
      await this.pause();
      await this.next();
    }
  }

  async doubleTapSurface(): Promise<void> {
    await this.root.evaluate((element) => {
      const tap = (): void => {
        const touch = new Touch({
          identifier: 1,
          target: element,
          clientX: 200,
          clientY: 400,
        });
        element.dispatchEvent(
          new TouchEvent("touchstart", {
            bubbles: true,
            cancelable: true,
            touches: [touch],
          }),
        );
        element.dispatchEvent(
          new TouchEvent("touchend", {
            bubbles: true,
            cancelable: true,
            changedTouches: [touch],
          }),
        );
      };
      tap();
      tap();
    });
  }

  async isControlsVisible(): Promise<boolean> {
    return this.byId("workout-controls").isVisible();
  }

  async isPreviousEnabled(): Promise<boolean> {
    return this.byId("workout-controls-previous").isEnabled();
  }

  async pauseControlLabel(): Promise<string | null> {
    return this.byId("workout-controls-pause").getAttribute("aria-label");
  }

  async isPauseControlPressed(): Promise<boolean> {
    const pressed = await this.byId("workout-controls-pause").getAttribute(
      "aria-pressed",
    );
    return pressed === "true";
  }

  // --- header / status -----------------------------------------------------

  async title(): Promise<string | null> {
    return this.byId("workout-runner-title").textContent();
  }

  /** Visible status banner text (for example `PAUSED`), or `null` while running. */
  async statusText(): Promise<string | null> {
    return this.textOrNull(this.byId("workout-runner-status"));
  }

  async sessionElapsed(): Promise<string | null> {
    return this.byId("workout-runner-session-elapsed-value").textContent();
  }

  // --- set progress ----------------------------------------------------------

  async areSetIndicatorsVisible(): Promise<boolean> {
    return this.byId("workout-set-indicators").isVisible();
  }

  async setIndicatorState(setIndex: number): Promise<string | null> {
    return this.byId(`workout-set-indicator-${String(setIndex)}`).getAttribute(
      "data-indicator-state",
    );
  }

  // --- current / upcoming panels ------------------------------------------

  async currentSetName(): Promise<string | null> {
    const label = await this.byId("set-panel-current").getAttribute("aria-label");
    return label?.replace(/^Current set: /u, "") ?? null;
  }

  async upcomingSetName(): Promise<string | null> {
    const label = await this.byId("set-panel-upcoming").getAttribute("aria-label");
    return label?.replace(/^Next set: /u, "") ?? null;
  }

  async currentSpeed(): Promise<string | null> {
    return this.metric("speed").textContent();
  }

  async currentIncline(): Promise<string | null> {
    return this.metric("incline").textContent();
  }

  async currentTime(): Promise<string | null> {
    return this.metric("time").textContent();
  }

  async currentPanelText(): Promise<string> {
    return this.byId("set-panel-current").innerText();
  }

  async upcomingSpeed(): Promise<string | null> {
    return this.byId("set-panel-upcoming-speed").textContent();
  }

  async upcomingIncline(): Promise<string | null> {
    return this.byId("set-panel-upcoming-incline").textContent();
  }

  async upcomingDuration(): Promise<string | null> {
    return this.textOrNull(this.byId("set-panel-upcoming-duration"));
  }

  async upcomingPanelText(): Promise<string> {
    return this.byId("set-panel-upcoming").innerText();
  }

  async upcomingEmptyMessage(): Promise<string | null> {
    return this.textOrNull(this.byId("set-panel-upcoming-empty"));
  }

  async doesUpcomingSpeedChange(): Promise<boolean> {
    const change = await this.byId("set-panel-upcoming-speed").getAttribute(
      "data-upcoming-change",
    );
    return change === "true";
  }

  async doesUpcomingInclineChange(): Promise<boolean> {
    const change = await this.byId("set-panel-upcoming-incline").getAttribute(
      "data-upcoming-change",
    );
    return change === "true";
  }

  async showsSetNames(): Promise<boolean> {
    const currentNameCount = await this.byId("set-panel-current-name").count();
    const upcomingNameCount = await this.byId("set-panel-upcoming-name").count();
    return currentNameCount + upcomingNameCount > 0;
  }

  // --- transition highlight ---------------------------------------------------

  async isHighlighted(metric: RunnerMetric): Promise<boolean> {
    const highlighted = await this.metric(metric).getAttribute("data-highlighted");
    return highlighted === "true";
  }

  async highlightAnimationName(): Promise<string> {
    return this.metric("time").evaluate(
      (element) => getComputedStyle(element).animationName,
    );
  }

  async highlightAnimationPlayState(): Promise<string> {
    return this.metric("time").evaluate(
      (element) => getComputedStyle(element).animationPlayState,
    );
  }

  // --- completion --------------------------------------------------------------

  async isComplete(): Promise<boolean> {
    return this.byId("workout-complete").isVisible();
  }

  async completeTotalTime(): Promise<string | null> {
    return this.byId("workout-complete-total-time").textContent();
  }

  async completeTotalDistance(): Promise<string | null> {
    return this.byId("workout-complete-total-distance").textContent();
  }

  async completeAverageSpeed(): Promise<string | null> {
    return this.byId("workout-complete-average-speed").textContent();
  }

  async completeAverageIncline(): Promise<string | null> {
    return this.byId("workout-complete-average-incline").textContent();
  }

  async restart(): Promise<void> {
    await this.byId("workout-complete-restart").click();
  }

  async backFromCompletion(): Promise<void> {
    await this.byId("workout-complete-back").click();
  }

  // --- intensity ------------------------------------------------------------------

  async toggleIntensityEdit(): Promise<void> {
    await this.byId("workout-runner-intensity-edit").click();
  }

  async increaseSpeedIntensity(): Promise<void> {
    await this.byId("set-panel-current-speed-up").click();
  }

  async decreaseSpeedIntensity(): Promise<void> {
    await this.byId("set-panel-current-speed-down").click();
  }

  async increaseInclineIntensity(): Promise<void> {
    await this.byId("set-panel-current-incline-up").click();
  }

  async isIntensityEditOpen(): Promise<boolean> {
    return this.byId("set-panel-current-speed-up").isVisible();
  }

  async speedIntensityLabel(): Promise<string | null> {
    return this.textOrNull(this.byId("set-panel-current-speed-intensity"));
  }

  async inclineIntensityLabel(): Promise<string | null> {
    return this.textOrNull(this.byId("set-panel-current-incline-intensity"));
  }
}
