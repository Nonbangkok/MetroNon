export type SubdivisionType =
  | "quarter"
  | "eighth"
  | "sixteenth"
  | "thirty-second"
  | "triplet"
  | "sextuplet"
  | "demisextuplet";

export const SUBDIVISIONS: Record<SubdivisionType, { multiplier: number; label: string }> = {
  quarter: { multiplier: 1, label: "Quarter" },
  eighth: { multiplier: 2, label: "Eighth" },
  sixteenth: { multiplier: 4, label: "Sixteenth" },
  "thirty-second": { multiplier: 8, label: "Thirty-second" },
  triplet: { multiplier: 3, label: "Triplet (eighth-note)" },
  sextuplet: { multiplier: 6, label: "Sextuplet (eighth-note)" },
  demisextuplet: { multiplier: 12, label: "Demisextuplet (eighth-note)" },
};

export type SoundId =
  | "woodblock"
  | "digital-beep"
  | "cowbell"
  | "rimshot"
  | "hi-hat";

export type TransitionType = "instant" | "gradual";

export interface VolumeMix {
  master: number;
  accent: number;
  subdivision: number;
}

export interface Section {
  id: string;
  bpm: number;
  bars: number;
  beatsPerBar: number;
  subdivision: SubdivisionType;
  transitionType: TransitionType;
}

export interface MetronomeSettings {
  bpm: number;
  beatsPerBar: number;
  subdivision: SubdivisionType;
  soundId: SoundId;
  volume: VolumeMix;
  hapticEnabled: boolean;
}

export interface SongProfile {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  settings: MetronomeSettings;
  sections: Section[];
  sequenceEnabled: boolean;
}

/** Per-beat callback payload from the scheduler */
export interface BeatEvent {
  /** AudioContext.currentTime at which this beat fires */
  time: number;
  /** 0-indexed beat position within the bar */
  beatIndex: number;
  /** 0-indexed subdivision index inside the beat (0 = main beat) */
  subdivisionIndex: number;
  /** Total subdivisions per beat for current section */
  subdivisionsPerBeat: number;
  /** Section index in sequence mode, or 0 for single-section */
  sectionIndex: number;
  /** Bar within the current section (0-indexed) */
  barInSection: number;
  /** True if this beat is the accent (beat 0 of bar) and not a subdivision */
  isAccent: boolean;
  /** Effective BPM at this moment (may differ from section BPM under gradual transition) */
  effectiveBpm: number;
}
