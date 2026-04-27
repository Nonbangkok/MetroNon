export interface TempoMarking {
  min: number;
  max: number;
  label: string;
}

/** Italian tempo markings ordered slow → fast. */
export const TEMPO_MARKINGS: TempoMarking[] = [
  { min: 1, max: 19, label: "Larghissimo" },
  { min: 20, max: 39, label: "Grave" },
  { min: 40, max: 59, label: "Largo" },
  { min: 60, max: 65, label: "Larghetto" },
  { min: 66, max: 75, label: "Adagio" },
  { min: 76, max: 107, label: "Andante" },
  { min: 108, max: 119, label: "Moderato" },
  { min: 120, max: 156, label: "Allegro" },
  { min: 157, max: 176, label: "Vivace" },
  { min: 177, max: 199, label: "Presto" },
  { min: 200, max: 300, label: "Prestissimo" },
];

export function getTempoMarking(bpm: number): string {
  const m = TEMPO_MARKINGS.find((t) => bpm >= t.min && bpm <= t.max);
  return m?.label ?? "—";
}
