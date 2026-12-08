/**
 * Shared shape for View / Component objects. Locators stay private; specs only
 * call behaviour methods and assert (with `expect` / `expect.poll`) on what they return.
 */
export type ComponentHandle = {
  waitUntilReady(): Promise<void>;
};
