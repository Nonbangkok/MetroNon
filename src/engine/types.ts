export type SubdivisionType = "1/4" | "1/8" | "1/16" | "1/32" | "1/6" | "1/12" | "1/24";

export const SUBDIVISIONS: Record<SubdivisionType, { multiplier: number; label: string }> = {
  "1/4": { multiplier: 1, label: "Quarter" },
  "1/8": { multiplier: 2, label: "Eighth" },
  "1/16": { multiplier: 4, label: "Sixteenth" },
  "1/32": { multiplier: 8, label: "Thirty-second" },
  "1/6": { multiplier: 3, label: "Triplet (1/6)" },
  "1/12": { multiplier: 6, label: "Sextuplet (1/12)" },
  "1/24": { multiplier: 12, label: "(1/24)" },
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
