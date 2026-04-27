"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

interface SwipeOptions {
  onDelta: (delta: number) => void;
  /** px per 1 unit (default 2 → 2px = 1 BPM) */
  sensitivity?: number;
  /** Direction: vertical (deltaY) or horizontal (deltaX). */
  axis?: "y" | "x";
  /** Invert direction (e.g. swipe up = +). Default true for vertical. */
  invert?: boolean;
}

export function useVerticalSwipe<T extends HTMLElement>(opts: SwipeOptions) {
  const ref = useRef<T | null>(null);
  const optsRef = useRef(opts);
  useLayoutEffect(() => {
    optsRef.current = opts;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let active = false;
    let lastPos = 0;
    let accumulator = 0;
    let pointerId: number | null = null;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      active = true;
      pointerId = e.pointerId;
      lastPos = optsRef.current.axis === "x" ? e.clientX : e.clientY;
      accumulator = 0;
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!active || e.pointerId !== pointerId) return;
      const cur = optsRef.current.axis === "x" ? e.clientX : e.clientY;
      const raw = cur - lastPos;
      lastPos = cur;
      const sens = optsRef.current.sensitivity ?? 2;
      const invert = optsRef.current.invert ?? optsRef.current.axis !== "x";
      accumulator += (invert ? -raw : raw) / sens;
      const step = Math.trunc(accumulator);
      if (step !== 0) {
        accumulator -= step;
        optsRef.current.onDelta(step);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      active = false;
      pointerId = null;
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* noop */
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return ref;
}
