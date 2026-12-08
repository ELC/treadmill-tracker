import { FEEDBACK_CONTACT_ENTRY, FEEDBACK_TEXT_ENTRY } from "../feedbackForm.js";

import { expect, test } from "../../../tests/fixtures.js";

test.describe("Feedback", () => {
  test("home row opens feedback and back returns home", async ({
    app,
    home,
    feedback,
  }) => {
    await app.open();
    await home.open("feedback");
    await feedback.waitUntilReady();
    await feedback.back();
    await home.waitUntilReady();
    const homeVisible = await home.isVisible();
    expect(homeVisible).toBe(true);
  });

  test("sends feedback and email to the Google Form", async ({
    device,
    feedback,
    analytics,
  }) => {
    await feedback.open();
    await feedback.waitUntilReady();
    await feedback.write("  Love the intensity steppers  ");
    await feedback.provideEmail("runner@example.com");
    await feedback.send();

    await expect.poll(() => feedback.isSent()).toBe(true);
    await expect
      .poll(() => device.path())
      .toMatch(/\/feedback\/thanks\?contact=provided$/u);
    await expect.poll(() => feedback.sentEmoji()).toBe("💌");
    expect(feedback.submissions).toHaveLength(1);
    const [submission] = feedback.submissions;
    expect(submission?.get(FEEDBACK_TEXT_ENTRY)).toBe("Love the intensity steppers");
    expect(submission?.get(FEEDBACK_CONTACT_ENTRY)).toBe("runner@example.com");

    await expect
      .poll(() => analytics.events("feedback_submit"))
      .toEqual([expect.objectContaining({ has_contact: true })]);
  });

  test("omits the contact entry when email is empty", async ({
    device,
    feedback,
    analytics,
  }) => {
    await feedback.open();
    await feedback.write("Needs a dark mode toggle on the runner");
    await feedback.send();

    await expect.poll(() => feedback.isSent()).toBe(true);
    await expect
      .poll(() => device.path())
      .toMatch(/\/feedback\/thanks\?contact=omitted$/u);
    await expect.poll(() => feedback.sentEmoji()).toBe("🙏");
    expect(feedback.submissions[0]?.has(FEEDBACK_CONTACT_ENTRY)).toBe(false);
    await expect
      .poll(() => analytics.events("feedback_submit"))
      .toEqual([expect.objectContaining({ has_contact: false })]);
  });

  test("long feedback scrolls inside the textarea, not the page", async ({
    device,
    feedback,
  }) => {
    await device.resizeViewport(390, 700);
    await feedback.open();
    await feedback.write(
      Array.from({ length: 80 }, (_, line) => `line ${String(line)}`).join("\n"),
    );

    const textScrolls = await feedback.doesTextScrollInternally();
    const sendBottomEdge = await feedback.sendBottomEdge();
    const pageScrolls = await feedback.doesPageScroll();
    expect(textScrolls).toBe(true);
    expect(sendBottomEdge).toBeLessThanOrEqual(700);
    expect(pageScrolls).toBe(false);
  });

  test("send stays disabled until feedback has text", async ({ feedback }) => {
    await feedback.open();
    await expect.poll(() => feedback.canSend()).toBe(false);
    await feedback.write("   ");
    await expect.poll(() => feedback.canSend()).toBe(false);
    await feedback.write("Great app");
    await expect.poll(() => feedback.canSend()).toBe(true);
  });

  test("does not send an invalid email", async ({ feedback }) => {
    await feedback.open();
    await feedback.write("Great app");
    await feedback.provideEmail("not an email");
    await feedback.send();

    const sent = await feedback.isSent();
    expect(sent).toBe(false);
    expect(feedback.submissions).toHaveLength(0);
  });

  test("disables send while offline", async ({ device, feedback }) => {
    await feedback.open();
    await feedback.write("Great app");
    await device.goOffline();

    await expect.poll(() => feedback.isOfflineNoticeVisible()).toBe(true);
    await expect.poll(() => feedback.canSend()).toBe(false);

    await device.goOnline();
    await expect.poll(() => feedback.isOfflineNoticeVisible()).toBe(false);
    await expect.poll(() => feedback.canSend()).toBe(true);
  });

  test("keeps the text and shows an error when sending fails", async ({
    feedback,
    analytics,
  }) => {
    await feedback.failSubmissions();
    await feedback.open();
    await feedback.write("Timer skipped a set");
    await feedback.send();

    await expect.poll(() => feedback.isErrorVisible()).toBe(true);
    const keptText = await feedback.writtenText();
    const canSendAgain = await feedback.canSend();
    expect(keptText).toBe("Timer skipped a set");
    expect(canSendAgain).toBe(true);
    await expect
      .poll(() => analytics.events("feedback_submit_error"))
      .toEqual([expect.objectContaining({ has_contact: false })]);
  });

  test("browser back from the thank-you page skips the sent form", async ({
    app,
    device,
    home,
    feedback,
  }) => {
    await app.open();
    await home.open("feedback");
    await feedback.write("Great app");
    await feedback.send();
    await expect.poll(() => feedback.isSent()).toBe(true);

    await device.goBack();
    await home.waitUntilReady();
    const homeVisible = await home.isVisible();
    expect(homeVisible).toBe(true);
  });

  test("thank-you URL opens directly with the matching emoji", async ({
    feedback,
  }) => {
    await feedback.openThanks("?contact=provided");
    await expect.poll(() => feedback.sentEmoji()).toBe("💌");
    await feedback.openThanks();
    await expect.poll(() => feedback.sentEmoji()).toBe("🙏");
    expect(feedback.submissions).toHaveLength(0);
  });

  test("send more feedback starts an empty form", async ({
    device,
    home,
    feedback,
  }) => {
    await feedback.open();
    await feedback.write("First note");
    await feedback.send();
    await expect.poll(() => feedback.isSent()).toBe(true);

    await feedback.sendMore();
    await expect.poll(() => device.path()).toMatch(/\/feedback$/u);
    await expect.poll(() => feedback.writtenText()).toBe("");

    await feedback.write("Second note");
    await feedback.send();
    await feedback.goHome();
    await home.waitUntilReady();
    const homeVisible = await home.isVisible();
    expect(homeVisible).toBe(true);
  });
});
