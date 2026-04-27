"use client";

import { useCallback, useEffect, useRef } from "react";

interface WakeLockSentinel {
  release: () => Promise<void>;
  released: boolean;
  addEventListener: (type: string, listener: () => void) => void;
}

type NavigatorWithWakeLock = Navigator & {
  wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinel> };
};

export function useWakeLock(enabled: boolean) {
  const sentinelRef = useRef<WakeLockSentinel | null>(null);

  const acquire = useCallback(async () => {
    if (typeof navigator === "undefined") return;
    const nav = navigator as NavigatorWithWakeLock;
    if (!nav.wakeLock) return;
    try {
      const sentinel = await nav.wakeLock.request("screen");
      sentinelRef.current = sentinel;
      sentinel.addEventListener("release", () => {
        if (sentinelRef.current === sentinel) sentinelRef.current = null;
      });
    } catch {
      /* user gesture required, etc. */
    }
  }, []);

  const release = useCallback(async () => {
    if (sentinelRef.current) {
      try {
        await sentinelRef.current.release();
      } catch {
        /* noop */
      }
      sentinelRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (enabled) acquire();
    else release();
    return () => {
      release();
    };
  }, [enabled, acquire, release]);

  // Re-acquire if user returns to tab while still enabled
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible" && enabled && !sentinelRef.current) {
        acquire();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [enabled, acquire]);

  const supported =
    typeof navigator !== "undefined" &&
    "wakeLock" in (navigator as NavigatorWithWakeLock);

  return { supported };
}
