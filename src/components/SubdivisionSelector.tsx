"use client";

import { useMetronomeStore } from "@/store/metronomeStore";
import { SUBDIVISIONS, type SubdivisionType } from "@/engine/types";
import { CompactSelect } from "./ui/CompactSelect";

const ORDER: SubdivisionType[] = [
  "quarter",
  "eighth",
  "sixteenth",
  "thirty-second",
  "triplet",
  "sextuplet",
  "demisextuplet",
];
// const ORDER: SubdivisionType[] = ["quarter", "triplet", "eighth", "sextuplet", "sixteenth", "demisextuplet", "thirty-second"];

export function SubdivisionSelector() {
  const subdivision = useMetronomeStore((s) => s.subdivision);
  const setSubdivision = useMetronomeStore((s) => s.setSubdivision);
  return (
    <CompactSelect
      label="Subdiv"
      value={subdivision}
      onChange={(v) => setSubdivision(v as SubdivisionType)}
      options={ORDER.map((s) => ({
        value: s,
        label: SUBDIVISIONS[s].label,
      }))}
    />
  );
}
