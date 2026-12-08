import { findGtagEventParams, readDataLayer } from "@tests/support";

import { FEEDBACK_CONTACT_ENTRY, FEEDBACK_TEXT_ENTRY } from "../feedbackForm.js";

import { expect, test } from "./feedback.fixture.js";

test.describe("Feedback", () => {
  test("home row opens feedback and back returns home", async ({ page, feedback }) => {
    await page.goto("/");
    await page.getByTestId("home-feedback").click();
    await feedback.expectReady();
    await feedback.back.click();
    await expect(page.getByTestId("home-menu")).toBeVisible();
  });

  test("sends feedback and email to the Google Form", async ({ page, feedback }) => {
    await feedback.open();
    await feedback.expectReady();
    await feedback.text.fill("  Love the intensity steppers  ");
    await feedback.email.fill("runner@example.com");
    await feedback.send.click();

    await expect(feedback.sentPanel).toBeVisible();
    await expect(page).toHaveURL(/\/feedback\/thanks\?contact=provided$/u);
    await expect(feedback.sentEmoji).toHaveText("💌");
    expect(feedback.submissions).toHaveLength(1);
    const [submission] = feedback.submissions;
    expect(submission?.get(FEEDBACK_TEXT_ENTRY)).toBe("Love the intensity steppers");
    expect(submission?.get(FEEDBACK_CONTACT_ENTRY)).toBe("runner@example.com");

    await expect
      .poll(async () => findGtagEventParams(await readDataLayer(page), "feedback_submit"))
      .toEqual([expect.objectContaining({ has_contact: true })]);
  });

  test("omits the contact entry when email is empty", async ({ page, feedback }) => {
    await feedback.open();
    await feedback.text.fill("Needs a dark mode toggle on the runner");
    await feedback.send.click();

    await expect(feedback.sentPanel).toBeVisible();
    await expect(page).toHaveURL(/\/feedback\/thanks\?contact=omitted$/u);
    await expect(feedback.sentEmoji).toHaveText("🙏");
    expect(feedback.submissions[0]?.has(FEEDBACK_CONTACT_ENTRY)).toBe(false);
    await expect
      .poll(async () => findGtagEventParams(await readDataLayer(page), "feedback_submit"))
      .toEqual([expect.objectContaining({ has_contact: false })]);
  });

  test("long feedback scrolls inside the textarea, not the page", async ({
    page,
    feedback,
  }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await feedback.open();
    await feedback.text.fill(Array.from({ length: 80 }, (_, line) => `line ${String(line)}`).join("\n"));

    const textScrolls = await feedback.text.evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    );
    expect(textScrolls).toBe(true);
    const sendBox = await feedback.send.boundingBox();
    expect((sendBox?.y ?? Infinity) + (sendBox?.height ?? 0)).toBeLessThanOrEqual(700);
    const pageScrolls = await feedback.root.evaluate((element) => {
      const scroller = element.parentElement;
      return scroller !== null && scroller.scrollHeight > scroller.clientHeight;
    });
    expect(pageScrolls).toBe(false);
  });

  test("send stays disabled until feedback has text", async ({ feedback }) => {
    await feedback.open();
    await expect(feedback.send).toBeDisabled();
    await feedback.text.fill("   ");
    await expect(feedback.send).toBeDisabled();
    await feedback.text.fill("Great app");
    await expect(feedback.send).toBeEnabled();
  });

  test("does not send an invalid email", async ({ feedback }) => {
    await feedback.open();
    await feedback.text.fill("Great app");
    await feedback.email.fill("not an email");
    await feedback.send.click();

    await expect(feedback.sentPanel).toBeHidden();
    expect(feedback.submissions).toHaveLength(0);
  });

  test("disables send while offline", async ({ page, feedback }) => {
    await feedback.open();
    await feedback.text.fill("Great app");
    await page.context().setOffline(true);

    await expect(feedback.offlineNotice).toBeVisible();
    await expect(feedback.send).toBeDisabled();

    await page.context().setOffline(false);
    await expect(feedback.offlineNotice).toBeHidden();
    await expect(feedback.send).toBeEnabled();
  });

  test("keeps the text and shows an error when sending fails", async ({
    page,
    feedback,
  }) => {
    await feedback.failSubmissions();
    await feedback.open();
    await feedback.text.fill("Timer skipped a set");
    await feedback.send.click();

    await expect(feedback.errorNotice).toBeVisible();
    await expect(feedback.text).toHaveValue("Timer skipped a set");
    await expect(feedback.send).toBeEnabled();
    await expect
      .poll(async () =>
        findGtagEventParams(await readDataLayer(page), "feedback_submit_error"),
      )
      .toEqual([expect.objectContaining({ has_contact: false })]);
  });

  test("browser back from the thank-you page skips the sent form", async ({
    page,
    feedback,
  }) => {
    await page.goto("/");
    await page.getByTestId("home-feedback").click();
    await feedback.text.fill("Great app");
    await feedback.send.click();
    await expect(feedback.sentPanel).toBeVisible();

    await page.goBack();
    await expect(page.getByTestId("home-menu")).toBeVisible();
  });

  test("thank-you URL opens directly with the matching emoji", async ({
    page,
    feedback,
  }) => {
    await page.goto("/feedback/thanks?contact=provided");
    await expect(feedback.sentEmoji).toHaveText("💌");
    await page.goto("/feedback/thanks");
    await expect(feedback.sentEmoji).toHaveText("🙏");
    expect(feedback.submissions).toHaveLength(0);
  });

  test("send more feedback starts an empty form", async ({ page, feedback }) => {
    await feedback.open();
    await feedback.text.fill("First note");
    await feedback.send.click();
    await expect(feedback.sentPanel).toBeVisible();

    await feedback.sendMore.click();
    await expect(page).toHaveURL(/\/feedback$/u);
    await expect(feedback.text).toHaveValue("");

    await feedback.text.fill("Second note");
    await feedback.send.click();
    await feedback.home.click();
    await expect(page.getByTestId("home-menu")).toBeVisible();
  });
});
