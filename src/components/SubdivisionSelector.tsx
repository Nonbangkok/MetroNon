"use client";

import { useMetronomeStore } from "@/store/metronomeStore";
import { SUBDIVISIONS, type SubdivisionType } from "@/engine/types";
import { CompactSelect } from "./ui/CompactSelect";

const ORDER: SubdivisionType[] = ["1/4", "1/8", "1/16", "1/32", "1/6", "1/12", "1/24"];
// const ORDER: SubdivisionType[] = ["1/4", "1/6", "1/8", "1/12", "1/16", "1/24", "1/32"];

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
        label: `${s} — ${SUBDIVISIONS[s].label}`,
      }))}
    />
  );
}
