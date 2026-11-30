import { expect, test } from "./settings.fixture.js";

test.describe("Settings", () => {
  test("back control returns to home", async ({ page, settingsPage }) => {
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await page.getByTestId("settings-back").click();
    await expect(page.getByTestId("home-menu")).toBeVisible();
  });

  test("toggles theme and persists after reload", async ({ page, settingsPage }) => {
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(page.getByTestId("document-root")).toHaveAttribute("data-theme", "dark");

    await page.getByTestId("settings-theme-toggle").click();
    await expect(page.getByTestId("document-root")).toHaveAttribute("data-theme", "light");

    await page.reload();
    await expect(settingsPage.getByTestId("settings-view")).toBeVisible();
    await expect(page.getByTestId("document-root")).toHaveAttribute("data-theme", "light");
  });
});