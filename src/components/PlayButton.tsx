"use client";

import { Play, Square } from "lucide-react";

interface Props {
  isPlaying: boolean;
  loading?: boolean;
  onClick: () => void;
}

export function PlayButton({ isPlaying, loading, onClick }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      aria-label={isPlaying ? "Stop metronome" : "Start metronome"}
      className={`
        relative w-full max-w-sm rounded-2xl
        flex items-center justify-center gap-3
        text-base font-semibold tracking-[0.2em] uppercase
        border transition-all duration-150
        active:scale-[0.98]
        ${
          isPlaying
            ? "bg-[var(--color-accent)] text-white border-[var(--color-accent)] shadow-[0_0_40px_-8px_var(--color-accent)]"
            : "bg-[var(--color-surface)] text-[var(--color-text)] border-[var(--color-border)] hover:border-[var(--color-accent)] hover:bg-[var(--color-surface-2)]"
        }
      `}
      style={{ height: "clamp(3.5rem, 10vmin, 6rem)" }}
    >
      {isPlaying ? <Square size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
      <span>{loading ? "Loading…" : isPlaying ? "Stop" : "Play"}</span>
    </button>
  );
}
