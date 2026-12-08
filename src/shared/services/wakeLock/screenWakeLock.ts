export type WakeLockSentinel = {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (
    type: "release",
    listener: () => void,
    options?: boolean | AddEventListenerOptions,
  ) => void;
  removeEventListener: (type: "release", listener: () => void) => void;
};

/** Port for holding the screen awake (browser Wake Lock API in production, a fake in e2e). */
export type ScreenWakeLock = {
  readonly supported: boolean;
  request(): Promise<WakeLockSentinel>;
};

type NavigatorWakeLock = Navigator & {
  wakeLock: {
    request: (type: "screen") => Promise<WakeLockSentinel>;
  };
};

export class BrowserScreenWakeLock implements ScreenWakeLock {
  get supported(): boolean {
    return typeof navigator !== "undefined" && "wakeLock" in navigator;
  }

  request(): Promise<WakeLockSentinel> {
    return (navigator as NavigatorWakeLock).wakeLock.request("screen");
  }
}
