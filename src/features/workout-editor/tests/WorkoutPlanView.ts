import type { Locator, Page } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

/** View object for the workout planning list. */
export class WorkoutPlanView implements ComponentHandle {
  private readonly root: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId("workout-plan");
  }

  private card(workoutKey: string): Locator {
    return this.page.getByTestId(`workout-plan-edit-${workoutKey}`);
  }

  async open(): Promise<void> {
    await this.page.goto("/plan");
  }

  async waitUntilReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }

  async isVisible(): Promise<boolean> {
    return this.root.isVisible();
  }

  async back(): Promise<void> {
    await this.page.getByTestId("workout-plan-back").click();
  }

  async addWorkout(): Promise<void> {
    await this.page.getByTestId("workout-plan-add").click();
  }

  async editWorkout(workoutKey: string): Promise<void> {
    await this.card(workoutKey).click();
  }

  async isWorkoutListed(workoutKey: string): Promise<boolean> {
    return this.card(workoutKey).isVisible();
  }

  async workoutCardText(workoutKey: string): Promise<string> {
    return this.card(workoutKey).innerText();
  }

  async listedText(): Promise<string> {
    return this.root.innerText();
  }

  /** How many times `text` appears in the list (e.g. workouts sharing a name). */
  async countListed(text: string): Promise<number> {
    const listed = await this.listedText();
    return listed.split(text).length - 1;
  }

  async workoutCardBorderColor(workoutKey: string): Promise<string> {
    return this.card(workoutKey).evaluate(
      (element) => getComputedStyle(element).borderTopColor,
    );
  }

  async backControlColor(): Promise<string> {
    return this.page
      .getByTestId("workout-plan-back")
      .evaluate((element) => getComputedStyle(element).color);
  }
}
