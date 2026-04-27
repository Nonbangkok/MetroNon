import type { SoundId } from "@/engine/types";

export interface SoundDefinition {
  id: SoundId;
  label: string;
  /** Synthesis recipe used by SoundBank to render the sample */
  synthesis: SynthSpec;
}

/** A tiny declarative synth grammar so we can ship without binary samples. */
export interface SynthSpec {
  /** Base frequency for accent (beat 1) variant */
  accentFreq: number;
  /** Base frequency for normal beat variant */
  normalFreq: number;
  /** Wave shape */
  type: "sine" | "square" | "triangle" | "noise" | "fm";
  /** Modulator frequency for fm */
  modFreq?: number;
  /** Modulator depth for fm */
  modDepth?: number;
  /** Attack in seconds */
  attack: number;
  /** Decay in seconds (exponential to ~0) */
  decay: number;
  /** Optional pitch envelope (Hz drop over decay) */
  pitchEnv?: number;
  /** Output gain 0..1 */
  gain: number;
}

export const SOUNDS: SoundDefinition[] = [
  {
    id: "woodblock",
    label: "Woodblock",
    synthesis: {
      accentFreq: 1200,
      normalFreq: 800,
      type: "sine",
      attack: 0.001,
      decay: 0.06,
      pitchEnv: 600,
      gain: 0.9,
    },
  },
  {
    id: "digital-beep",
    label: "Digital Beep",
    synthesis: {
      accentFreq: 2000,
      normalFreq: 1400,
      type: "square",
      attack: 0.002,
      decay: 0.04,
      gain: 0.45,
    },
  },
  {
    id: "cowbell",
    label: "Cowbell",
    synthesis: {
      accentFreq: 800,
      normalFreq: 540,
      type: "fm",
      modFreq: 1.4,
      modDepth: 220,
      attack: 0.001,
      decay: 0.18,
      gain: 0.6,
    },
  },
  {
    id: "rimshot",
    label: "Rimshot",
    synthesis: {
      accentFreq: 320,
      normalFreq: 280,
      type: "triangle",
      attack: 0.001,
      decay: 0.05,
      pitchEnv: 180,
      gain: 0.8,
    },
  },
  {
    id: "hi-hat",
    label: "Hi-Hat",
    synthesis: {
      accentFreq: 8000,
      normalFreq: 6000,
      type: "noise",
      attack: 0.001,
      decay: 0.045,
      gain: 0.5,
    },
  },
];

export const SOUND_BY_ID: Record<SoundId, SoundDefinition> = SOUNDS.reduce(
  (acc, s) => ({ ...acc, [s.id]: s }),
  {} as Record<SoundId, SoundDefinition>,
);
