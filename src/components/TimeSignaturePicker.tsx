"use client";

import { useMetronomeStore } from "@/store/metronomeStore";
import { Stepper } from "./ui/Stepper";

export function TimeSignaturePicker() {
  const beatsPerBar = useMetronomeStore((s) => s.beatsPerBar);
  const setBeatsPerBar = useMetronomeStore((s) => s.setBeatsPerBar);
  return (
    <Stepper
      label="Time Sig"
      value={beatsPerBar}
      min={1}
      max={24}
      onChange={setBeatsPerBar}
      display={(n) => `${n} / 4`}
    />
  );
}
