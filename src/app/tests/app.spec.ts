import { expect, test } from "../../tests/fixtures.js";

test.describe("App shell", () => {
  test("start page back control returns to home", async ({
    app,
    home,
    workoutStart,
  }) => {
    await app.open();
    await app.waitUntilReady();
    await home.open("start");
    await workoutStart.waitUntilReady();
    await expect.poll(() => workoutStart.title()).toBe("Start workout");

    await workoutStart.back();
    await app.waitUntilReady();
    await home.waitUntilReady();
    const homeVisible = await home.isVisible();
    expect(homeVisible).toBe(true);
  });

  test("start accent tile uses accent text on light theme", async ({
    app,
    home,
    settings,
    documentRoot,
  }) => {
    await app.open();
    await app.waitUntilReady();
    await settings.open();
    await settings.toggleTheme();
    await expect.poll(() => documentRoot.theme()).toBe("light");

    await app.open();
    await home.waitUntilReady();

    const startColor = await home.rowTextColor("start");
    const planColor = await home.rowTextColor("plan");
    expect(startColor).not.toEqual(planColor);
  });

  test("shows home rows for every feature", async ({ app, home }) => {
    await app.open();
    await app.waitUntilReady();
    await home.waitUntilReady();

    const startLink = await home.rowLink("start");
    const planLink = await home.rowLink("plan");
    const settingsLink = await home.rowLink("settings");
    const feedbackLink = await home.rowLink("feedback");

    expect(startLink).toBe("/start");
    expect(planLink).toBe("/plan");
    expect(settingsLink).toBe("/settings");
    expect(feedbackLink).toBe("/feedback");
  });
});
