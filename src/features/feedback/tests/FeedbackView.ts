import type { Locator, Page, Route } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

import { FEEDBACK_FORM_RESPONSE_URL } from "../feedbackForm.js";

/** View object for the feedback screen; intercepts every Google Form post. */
export class FeedbackView implements ComponentHandle {
  readonly submissions: URLSearchParams[] = [];
  private readonly root: Locator;

  constructor(private readonly page: Page) {
    this.root = page.getByTestId("feedback-view");
  }

  private byId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }

  async acceptSubmissions(): Promise<void> {
    await this.page.route(FEEDBACK_FORM_RESPONSE_URL, (route) =>
      this.recordAndFulfill(route),
    );
  }

  async failSubmissions(): Promise<void> {
    await this.page.route(FEEDBACK_FORM_RESPONSE_URL, (route) =>
      this.recordAndAbort(route),
    );
  }

  async open(): Promise<void> {
    await this.page.goto("/feedback");
  }

  async openThanks(query = ""): Promise<void> {
    await this.page.goto(`/feedback/thanks${query}`);
  }

  async waitUntilReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
  }

  async back(): Promise<void> {
    await this.byId("feedback-back").click();
  }

  async write(text: string): Promise<void> {
    await this.byId("feedback-text").fill(text);
  }

  async provideEmail(email: string): Promise<void> {
    await this.byId("feedback-email").fill(email);
  }

  async send(): Promise<void> {
    await this.byId("feedback-send").click();
  }

  async sendMore(): Promise<void> {
    await this.byId("feedback-send-more").click();
  }

  async goHome(): Promise<void> {
    await this.byId("feedback-home").click();
  }

  async writtenText(): Promise<string> {
    return this.byId("feedback-text").inputValue();
  }

  async canSend(): Promise<boolean> {
    return this.byId("feedback-send").isEnabled();
  }

  async isSent(): Promise<boolean> {
    return this.byId("feedback-sent").isVisible();
  }

  async sentEmoji(): Promise<string | null> {
    return this.byId("feedback-sent-emoji").textContent();
  }

  async isOfflineNoticeVisible(): Promise<boolean> {
    return this.byId("feedback-offline").isVisible();
  }

  async isErrorVisible(): Promise<boolean> {
    return this.byId("feedback-error").isVisible();
  }

  async doesTextScrollInternally(): Promise<boolean> {
    return this.byId("feedback-text").evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    );
  }

  /** Bottom edge of the send button in viewport pixels. */
  async sendBottomEdge(): Promise<number> {
    const box = await this.byId("feedback-send").boundingBox();
    return (box?.y ?? Infinity) + (box?.height ?? 0);
  }

  async doesPageScroll(): Promise<boolean> {
    return this.root.evaluate((element) => {
      const scroller = element.parentElement;
      return scroller !== null && scroller.scrollHeight > scroller.clientHeight;
    });
  }

  private record(route: Route): void {
    this.submissions.push(new URLSearchParams(route.request().postData() ?? ""));
  }

  private async recordAndFulfill(route: Route): Promise<void> {
    this.record(route);
    await route.fulfill({ status: 200, body: "" });
  }

  private async recordAndAbort(route: Route): Promise<void> {
    this.record(route);
    await route.abort("internetdisconnected");
  }
}
