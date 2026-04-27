"use client";

import { Hand } from "lucide-react";
import { useTapTempo } from "@/hooks/useTapTempo";
import { useMetronomeStore } from "@/store/metronomeStore";

export function TapTempoButton() {
  const setBpm = useMetronomeStore((s) => s.setBpm);
  const { tap, estimate, count, pulse } = useTapTempo(setBpm);

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={tap}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            tap();
          }
        }}
        aria-label="Tap tempo"
        className="px-5 h-11 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-sm uppercase tracking-[0.18em] font-medium text-[var(--color-text)] hover:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)] transition"
        style={{
          animation: pulse > 0 ? "tap-bounce 180ms ease-out" : undefined,
        }}
        key={pulse}
      >
        <span className="inline-flex items-center gap-2">
          <Hand size={14} /> Tap
        </span>
      </button>
      <span className="text-[10px] text-[var(--color-text-muted)] tabular">
        {count >= 2 && estimate !== null ? `${estimate} BPM (${count} taps)` : "Tap 2+ times"}
      </span>
    </div>
  );
}
