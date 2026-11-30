import { expect, test } from "./app.fixture.js";

test.describe("App shell", () => {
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