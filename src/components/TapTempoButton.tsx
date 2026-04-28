"use client";

import { Hand } from "lucide-react";
import { useTapTempo } from "@/hooks/useTapTempo";
import { useMetronomeStore } from "@/store/metronomeStore";

export function TapTempoButton() {
  const setBpm = useMetronomeStore((s) => s.setBpm);
  const { tap, estimate, count, pulse } = useTapTempo(setBpm);

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[9px] uppercase tracking-wider text-[var(--color-text-muted)]">
        Tap
      </span>
      <button
        onClick={tap}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            tap();
          }
        }}
        aria-label="Tap tempo"
        className="px-5 h-9 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[10px] uppercase tracking-[0.12em] font-medium text-[var(--color-text)] hover:border-[var(--color-accent)] active:bg-[var(--color-accent-soft)] transition"
        style={{
          animation: pulse > 0 ? "tap-bounce 180ms ease-out" : undefined,
        }}
        key={pulse}
      >
        <span className="inline-flex items-center gap-1.5">
          <Hand size={12} /> Tap
        </span>
      </button>
      <div className="h-2.5">
        {count >= 2 && estimate !== null && (
          <span className="text-[9px] text-[var(--color-text-muted)] tabular animate-in fade-in slide-in-from-top-1">
            {estimate} BPM
          </span>
        )}
      </div>
    </div>
  );
}
