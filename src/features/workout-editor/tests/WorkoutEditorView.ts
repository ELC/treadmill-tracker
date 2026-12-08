import type { Locator, Page } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

/** View object for the workout editor. */
export class WorkoutEditorView implements ComponentHandle {
  private readonly root: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId("workout-editor");
  }

  async openNew(): Promise<void> {
    await this.page.goto("/plan/new");
  }

  async openWorkout(workoutId: string): Promise<void> {
    await this.page.goto(`/plan/${workoutId}`);
  }

  async waitUntilReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }

  async isVisible(): Promise<boolean> {
    return this.root.isVisible();
  }

  async isBackVisible(): Promise<boolean> {
    return this.page.getByTestId("workout-editor-back").isVisible();
  }

  async back(): Promise<void> {
    await this.page.getByTestId("workout-editor-back").click();
  }

  async areSetIndicatorsVisible(): Promise<boolean> {
    return this.page.getByTestId("workout-editor-set-indicators").isVisible();
  }

  async rename(name: string): Promise<void> {
    await this.page.getByTestId("workout-editor-name").fill(name);
  }

  async setSetDuration(setIndex: number, seconds: number): Promise<void> {
    await this.page
      .getByTestId(`workout-editor-set-duration-${String(setIndex)}`)
      .fill(String(seconds));
  }

  async save(): Promise<void> {
    await this.page.getByTestId("workout-editor-save").click();
  }
}
