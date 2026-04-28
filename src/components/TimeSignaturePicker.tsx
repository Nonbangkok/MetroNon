"use client";

import { useMetronomeStore } from "@/store/metronomeStore";
import { CompactSelect } from "./ui/CompactSelect";

export function TimeSignaturePicker() {
  const beatsPerBar = useMetronomeStore((s) => s.beatsPerBar);
  const setBeatsPerBar = useMetronomeStore((s) => s.setBeatsPerBar);
  return (
    <CompactSelect
      label="Time Sig"
      value={beatsPerBar}
      onChange={(v) => setBeatsPerBar(Number(v))}
      options={Array.from({ length: 24 }, (_, i) => ({
        value: i + 1,
        label: `${i + 1} / 4`,
      }))}
    />
  );
}
