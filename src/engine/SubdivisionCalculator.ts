import { SUBDIVISIONS, type SubdivisionType } from "./types";

export function subdivisionsPerBeat(sub: SubdivisionType): number {
  return SUBDIVISIONS[sub]?.multiplier ?? 1;
}

/** Seconds per main beat at given BPM. */
export function beatDuration(bpm: number): number {
  return 60 / bpm;
}

/** Seconds per subdivision tick at given BPM and subdivision type. */
export function subdivisionDuration(bpm: number, sub: SubdivisionType): number {
  const mult = subdivisionsPerBeat(sub);
  return beatDuration(bpm) / mult;
}
