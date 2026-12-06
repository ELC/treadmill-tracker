import { useEffect, useRef } from "react";

import { WorkoutSessionStatus } from "../models/index.js";
import type { WorkoutSessionStatus as WorkoutSessionStatusValue } from "../models/index.js";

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

type NavigatorWakeLock = Navigator & {
  wakeLock: {
    request: (type: "screen") => Promise<WakeLockSentinel>;
  };
};

function navigatorWakeLockApi(): NavigatorWakeLock["wakeLock"] | null {
  if (typeof navigator === "undefined" || !("wakeLock" in navigator)) {
    return null;
  }
  return (navigator as NavigatorWakeLock).wakeLock;
}

export function useScreenWakeLock(
  enabled: boolean,
  sessionStatus: WorkoutSessionStatusValue,
): void {
  const sentinelRef = useRef<WakeLockSentinel | null>(null);
  const shouldHold =
    enabled && sessionStatus === WorkoutSessionStatus.Running;

  useEffect(() => {
    const wakeLock = navigatorWakeLockApi();
    if (wakeLock === null) {
      return;
    }

    let cancelled = false;

    async function releaseHeldLock(): Promise<void> {
      const sentinel = sentinelRef.current;
      sentinelRef.current = null;
      if (sentinel === null || sentinel.released) {
        return;
      }
      try {
        await sentinel.release();
      } catch {
        // ignore
      }
    }

    async function requestLock(): Promise<void> {
      if (!shouldHold || cancelled) {
        return;
      }
      const current = sentinelRef.current;
      if (current !== null && !current.released) {
        return;
      }
      try {
        const sentinel = await wakeLock.request("screen");
        if (cancelled) {
          await sentinel.release();
          return;
        }
        sentinelRef.current = sentinel;
        sentinel.addEventListener("release", () => {
          if (sentinelRef.current === sentinel) {
            sentinelRef.current = null;
          }
        });
      } catch {
        // permission denied, low battery, unsupported context, etc.
      }
    }

    async function syncLock(): Promise<void> {
      if (shouldHold) {
        await requestLock();
      } else {
        await releaseHeldLock();
      }
    }

    void syncLock();

    function onVisibilityChange(): void {
      if (document.visibilityState === "visible" && shouldHold) {
        void requestLock();
      }
    }

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      void releaseHeldLock();
    };
  }, [shouldHold]);
}