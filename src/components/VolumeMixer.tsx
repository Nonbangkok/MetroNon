"use client";

import { useMetronomeStore } from "@/store/metronomeStore";
import { Slider } from "./ui/Slider";

const fmtPct = (v: number) => `${Math.round(v * 100)}%`;

export function VolumeMixer() {
  const volume = useMetronomeStore((s) => s.volume);
  const setVolume = useMetronomeStore((s) => s.setVolume);
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs uppercase tracking-[0.2em] text-[var(--color-text-muted)]">Mixer</h3>
      <Slider
        label="Master"
        value={volume.master}
        onChange={(v) => setVolume({ master: v })}
        format={fmtPct}
      />
      <Slider
        label="Accent"
        value={volume.accent}
        onChange={(v) => setVolume({ accent: v })}
        format={fmtPct}
      />
      <Slider
        label="Subdivision"
        value={volume.subdivision}
        onChange={(v) => setVolume({ subdivision: v })}
        format={fmtPct}
      />
    </div>
  );
}
