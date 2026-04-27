"use client";

import { getTempoMarking } from "@/constants/tempoMarkings";

interface Props {
  bpm: number;
}

export function TempoMarking({ bpm }: Props) {
  const label = getTempoMarking(bpm);
  return (
    <div className="text-center">
      <div className="text-base sm:text-lg italic font-medium text-[var(--color-text)]">
        {label}
      </div>
    </div>
  );
}
