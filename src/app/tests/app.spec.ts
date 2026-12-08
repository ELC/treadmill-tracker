import { expect, test } from "./app.fixture.js";

test.describe("App shell", () => {
  test("start page back control returns to home", async ({ page, app }) => {
    await app.open();
    await app.expectReady();
    await page.getByTestId("home-start").click();
    await expect(page.getByTestId("workout-start")).toBeVisible();
    await expect(page.getByTestId("workout-start-title")).toHaveText("Start workout");
    await page.getByTestId("workout-start-back").click();
    await app.expectReady();
    await expect(page.getByTestId("home-menu")).toBeVisible();
  });

  test("start accent tile uses accent text on light theme", async ({ page, app }) => {
    await app.open();
    await app.expectReady();
    await page.goto("/settings");
    await page.getByTestId("settings-theme-toggle").click();
    await expect(page.getByTestId("document-root")).toHaveAttribute(
      "data-theme",
      "light",
    );
    await page.goto("/");
    await expect(page.getByTestId("home-menu")).toBeVisible();

    const startColor = await page
      .getByTestId("home-start")
      .evaluate((element) => getComputedStyle(element).color);
    const planColor = await page
      .getByTestId("home-plan")
      .evaluate((element) => getComputedStyle(element).color);
    expect(startColor).not.toEqual(planColor);
  });

  test("shows home rows for every feature", async ({ page, app }) => {
    await app.open();
    await app.expectReady();
    await expect(page.getByTestId("home-menu")).toBeVisible();
    await expect(page.getByTestId("home-start")).toHaveAttribute("href", "/start");
    await expect(page.getByTestId("home-plan")).toHaveAttribute("href", "/plan");
    await expect(page.getByTestId("home-settings")).toHaveAttribute(
      "href",
      "/settings",
    );
    await expect(page.getByTestId("home-feedback")).toHaveAttribute(
      "href",
      "/feedback",
    );
  });
});