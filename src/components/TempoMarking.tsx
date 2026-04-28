"use client";

import { getTempoMarking } from "@/constants/tempoMarkings";

interface Props {
  bpm: number;
}

export function TempoMarking({ bpm }: Props) {
  const label = getTempoMarking(bpm);
  return (
    <div className="text-center">
      <div
        className="text-[clamp(1.5rem,5vmin,2.5rem)] text-[var(--color-text)]"
        style={{ fontFamily: "var(--font-great-vibes), cursive" }}
      >
        {label}
      </div>
    </div>
  );
}
