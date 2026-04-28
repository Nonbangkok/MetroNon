"use client";

import type { BeatEvent } from "@/engine/types";

interface Props {
  lastBeat: BeatEvent | null;
  isPlaying: boolean;
}

/**
 * Central pulsing shape synced to beats.
 * Re-renders use lastBeat.time as a React key so the CSS animation restarts
 * on every main beat — no local state needed.
 */
export function Visualizer({ lastBeat, isPlaying }: Props) {
  const onMainBeat = lastBeat && lastBeat.subdivisionIndex === 0;
  const accent = !!(onMainBeat && lastBeat.isAccent);
  const pulseKey = onMainBeat ? lastBeat.time : 0;

  return (
    <div className="relative flex items-center justify-center" style={{ height: "clamp(8rem, 20vmin, 14rem)" }}>
      <div
        className="absolute rounded-full border"
        style={{
          width: "clamp(8rem, 20vmin, 14rem)",
          height: "clamp(8rem, 20vmin, 14rem)",
          borderColor: "var(--color-border)",
        }}
      />
      <div
        key={pulseKey}
        className="rounded-full"
        style={{
          width: "clamp(4rem, 10vmin, 7rem)",
          height: "clamp(4rem, 10vmin, 7rem)",
          background: accent ? "var(--color-accent)" : "var(--color-text)",
          transform: isPlaying ? "scale(1.18)" : "scale(1)",
          opacity: isPlaying ? 1 : 0.35,
          transition: "transform 110ms ease-out, opacity 200ms ease, background-color 60ms linear",
          boxShadow: accent && isPlaying ? "0 0 28px var(--color-accent)" : "none",
          animation: onMainBeat && isPlaying ? "pulseShrink 220ms ease-out" : undefined,
        }}
      />
      <style jsx>{`
        @keyframes pulseShrink {
          0% {
            transform: scale(1.32);
          }
          100% {
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}
