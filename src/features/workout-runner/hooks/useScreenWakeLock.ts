import { useEffect, useRef } from "react";

import { getScreenWakeLock, type WakeLockSentinel } from "@shared/shell";

import { WorkoutSessionStatus } from "../models/index.js";
import type { WorkoutSessionStatus as WorkoutSessionStatusValue } from "../models/index.js";

export function useScreenWakeLock(
  enabled: boolean,
  sessionStatus: WorkoutSessionStatusValue,
): void {
  const sentinelRef = useRef<WakeLockSentinel | null>(null);
  const shouldHold =
    enabled && sessionStatus === WorkoutSessionStatus.Running;

  useEffect(() => {
    const wakeLock = getScreenWakeLock();
    if (!wakeLock.supported) {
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
        const sentinel = await wakeLock.request();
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
