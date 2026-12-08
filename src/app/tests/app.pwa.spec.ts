import { expect, test } from "../../tests/fixtures.js";

type WebAppManifestSnippet = {
  name?: string;
  display?: string;
};

test.describe("App shell (production build)", () => {
  test("exposes a web app manifest for install", async ({ app, device }) => {
    await app.open();
    await app.waitUntilReady();

    const manifestResponse = await device.fetchJson("/manifest.webmanifest");
    expect(manifestResponse.ok).toBeTruthy();
    const manifest = manifestResponse.body as WebAppManifestSnippet;
    expect(manifest.name).toBe("Treadmill Tracker");
    expect(manifest.display).toBe("standalone");
  });
});
