import type {
  ScreenWakeLock,
  WakeLockSentinel,
} from "../wakeLock/screenWakeLock.js";
import type { FakeWakeLockState } from "./e2eHandle.js";

export class FakeScreenWakeLock implements ScreenWakeLock {
  readonly supported = true;

  private heldCount = 0;

  constructor(private readonly state: FakeWakeLockState) {}

  request(): Promise<WakeLockSentinel> {
    this.state.requestCount += 1;
    this.heldCount += 1;
    this.state.active = true;
    const listeners = new Set<() => void>();
    const sentinel: WakeLockSentinel = {
      released: false,
      release: () => {
        if (!sentinel.released) {
          sentinel.released = true;
          this.heldCount -= 1;
          this.state.active = this.heldCount > 0;
          this.state.releaseCount += 1;
          listeners.forEach((listener) => {
            listener();
          });
        }
        return Promise.resolve();
      },
      addEventListener: (_type, listener) => {
        listeners.add(listener);
      },
      removeEventListener: (_type, listener) => {
        listeners.delete(listener);
      },
    };
    return Promise.resolve(sentinel);
  }
}
