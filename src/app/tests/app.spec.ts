import { expect, test } from "./app.fixture.js";

test.describe("App shell", () => {
  test("start page back control returns to home", async ({ page, app }) => {
    await app.open();
    await app.expectReady();
    await page.getByTestId("home-start").click();
    await expect(page.getByTestId("workout-start")).toBeVisible();
    await page.getByTestId("workout-start-back").click();
    await app.expectReady();
    await expect(page.getByTestId("home-menu")).toBeVisible();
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
  });
});