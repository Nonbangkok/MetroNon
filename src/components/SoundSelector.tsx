"use client";

import { Volume2 } from "lucide-react";
import { SOUNDS } from "@/constants/sounds";
import { useMetronomeStore } from "@/store/metronomeStore";
import type { AudioEngine } from "@/engine/AudioEngine";

interface Props {
  engine: AudioEngine | null;
}

export function SoundSelector({ engine }: Props) {
  const soundId = useMetronomeStore((s) => s.soundId);
  const setSoundId = useMetronomeStore((s) => s.setSoundId);

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
        Sound
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {SOUNDS.map((s) => {
          const active = soundId === s.id;
          return (
            <button
              key={s.id}
              onClick={() => {
                setSoundId(s.id);
                engine?.preview(s.id, true);
              }}
              aria-pressed={active}
              className={`relative h-12 rounded-xl border text-left px-3 transition ${
                active
                  ? "bg-[var(--color-accent-soft)] border-[var(--color-accent)] text-[var(--color-text)]"
                  : "bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-text-muted)]"
              }`}
            >
              <div className="text-sm font-medium leading-tight">{s.label}</div>
              <Volume2
                size={14}
                className="absolute right-2 top-1/2 -translate-y-1/2 opacity-50"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
