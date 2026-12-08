import type { Locator, Page, Route } from "@playwright/test";

import type { ComponentHandle } from "@tests/support";

import { FEEDBACK_FORM_RESPONSE_URL } from "../feedbackForm.js";

/** View object for the feedback screen; intercepts every Google Form post. */
export class FeedbackView implements ComponentHandle {
  readonly root: Locator;
  readonly back: Locator;
  readonly text: Locator;
  readonly email: Locator;
  readonly send: Locator;
  readonly offlineNotice: Locator;
  readonly errorNotice: Locator;
  readonly sentPanel: Locator;
  readonly sentEmoji: Locator;
  readonly sendMore: Locator;
  readonly home: Locator;
  readonly submissions: URLSearchParams[] = [];

  constructor(private readonly page: Page) {
    this.root = page.getByTestId("feedback-view");
    this.back = page.getByTestId("feedback-back");
    this.text = page.getByTestId("feedback-text");
    this.email = page.getByTestId("feedback-email");
    this.send = page.getByTestId("feedback-send");
    this.offlineNotice = page.getByTestId("feedback-offline");
    this.errorNotice = page.getByTestId("feedback-error");
    this.sentPanel = page.getByTestId("feedback-sent");
    this.sentEmoji = page.getByTestId("feedback-sent-emoji");
    this.sendMore = page.getByTestId("feedback-send-more");
    this.home = page.getByTestId("feedback-home");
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

  async expectReady(): Promise<void> {
    await this.root.waitFor({ state: "visible" });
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
