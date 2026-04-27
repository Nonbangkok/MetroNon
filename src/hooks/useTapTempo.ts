"use client";

import { useCallback, useRef, useState } from "react";

const MAX_TAPS = 8;
const RESET_GAP_MS = 3000;

export function useTapTempo(onBpm: (bpm: number) => void) {
  const taps = useRef<number[]>([]);
  const [pulse, setPulse] = useState(0);
  const [count, setCount] = useState(0);
  const [estimate, setEstimate] = useState<number | null>(null);

  const tap = useCallback(() => {
    const now = performance.now();
    const last = taps.current[taps.current.length - 1];
    if (last && now - last > RESET_GAP_MS) {
      taps.current = [];
    }
    taps.current.push(now);
    if (taps.current.length > MAX_TAPS) taps.current.shift();
    setPulse((p) => p + 1);
    setCount(taps.current.length);

    if (taps.current.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < taps.current.length; i++) {
        intervals.push(taps.current[i] - taps.current[i - 1]);
      }
      const sorted = [...intervals].sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      const filtered = intervals.filter((x) => x <= median * 2 && x >= median / 2);
      const avg = filtered.reduce((a, b) => a + b, 0) / filtered.length;
      const bpm = Math.round(60000 / avg);
      if (bpm >= 1 && bpm <= 300) {
        setEstimate(bpm);
        onBpm(bpm);
      }
    }
  }, [onBpm]);

  const reset = useCallback(() => {
    taps.current = [];
    setCount(0);
    setEstimate(null);
  }, []);

  return { tap, reset, pulse, estimate, count };
}
