import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Section,
  SoundId,
  SubdivisionType,
  TransitionType,
  VolumeMix,
} from "@/engine/types";
import type { ThemeId } from "@/constants/themes";

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export type ActiveView = "metronome" | "sequence" | "game" | "profiles";

export interface MetronomeStore {
  // single-section settings
  bpm: number;
  beatsPerBar: number;
  subdivision: SubdivisionType;
  soundId: SoundId;
  volume: VolumeMix;
  hapticEnabled: boolean;
  wakeLockEnabled: boolean;
  nonEmphasisEnabled: boolean;
  theme: ThemeId;

  // navigation
  activeView: ActiveView;

  // sequence
  sections: Section[];
  sequenceEnabled: boolean;
  loopSequence: boolean;
  defaultTransition: TransitionType;
  activeProfileId: string | null;

  // transient (not persisted)
  isPlaying: boolean;
  currentBeat: number;
  currentSection: number;
  currentBar: number;

  // actions
  setBpm: (bpm: number) => void;
  nudgeBpm: (delta: number) => void;
  setBeatsPerBar: (n: number) => void;
  setSubdivision: (s: SubdivisionType) => void;
  setSoundId: (s: SoundId) => void;
  setVolume: (v: Partial<VolumeMix>) => void;
  setHaptic: (b: boolean) => void;
  setWakeLock: (b: boolean) => void;
  setNonEmphasis: (b: boolean) => void;
  setTheme: (t: ThemeId) => void;
  setActiveView: (v: ActiveView) => void;

  setPlaying: (b: boolean) => void;
  setCurrent: (s: { section?: number; bar?: number; beat?: number }) => void;

  // sequence ops
  setSequenceEnabled: (b: boolean) => void;
  setLoopSequence: (b: boolean) => void;
  addSection: (partial?: Partial<Section>) => void;
  removeSection: (id: string) => void;
  updateSection: (id: string, patch: Partial<Section>) => void;
  reorderSections: (from: number, to: number) => void;
  loadSettings: (s: {
    bpm: number;
    beatsPerBar: number;
    subdivision: SubdivisionType;
    soundId: SoundId;
    volume: VolumeMix;
    hapticEnabled?: boolean;
    sections: Section[];
    sequenceEnabled?: boolean;
    profileId?: string | null;
  }) => void;
}

export const useMetronomeStore = create<MetronomeStore>()(
  persist(
    (set, get) => ({
      bpm: 120,
      beatsPerBar: 4,
      subdivision: "quarter",
      soundId: "woodblock",
      volume: { master: 0.85, accent: 1.0, subdivision: 0.55 },
      hapticEnabled: false,
      wakeLockEnabled: true,
      nonEmphasisEnabled: false,
      theme: "midnight",

      activeView: "metronome",

      sections: [],
      sequenceEnabled: false,
      loopSequence: true,
      defaultTransition: "instant",
      activeProfileId: null,

      isPlaying: false,
      currentBeat: 0,
      currentSection: 0,
      currentBar: 0,

      setBpm: (bpm) => set({ bpm: clamp(Math.round(bpm), 1, 300) }),
      nudgeBpm: (delta) => set({ bpm: clamp(Math.round(get().bpm + delta), 1, 300) }),
      setBeatsPerBar: (n) => set({ beatsPerBar: clamp(Math.round(n), 1, 24) }),
      setSubdivision: (s) => set({ subdivision: s }),
      setSoundId: (s) => set({ soundId: s }),
      setVolume: (v) => set({ volume: { ...get().volume, ...v } }),
      setHaptic: (b) => set({ hapticEnabled: b }),
      setWakeLock: (b) => set({ wakeLockEnabled: b }),
      setNonEmphasis: (b) => set({ nonEmphasisEnabled: b }),
      setTheme: (t) => set({ theme: t }),
      setActiveView: (v) => set({ activeView: v }),

      setPlaying: (b) => set({ isPlaying: b }),
      setCurrent: ({ section, bar, beat }) =>
        set((st) => ({
          currentSection: section ?? st.currentSection,
          currentBar: bar ?? st.currentBar,
          currentBeat: beat ?? st.currentBeat,
        })),

      setSequenceEnabled: (b) => set({ sequenceEnabled: b }),
      setLoopSequence: (b) => set({ loopSequence: b }),

      addSection: (partial) => {
        const s = get();
        const base: Section = {
          id: newId(),
          bpm: partial?.bpm ?? s.bpm,
          bars: partial?.bars ?? 4,
          beatsPerBar: partial?.beatsPerBar ?? s.beatsPerBar,
          subdivision: partial?.subdivision ?? s.subdivision,
          transitionType: partial?.transitionType ?? s.defaultTransition,
        };
        set({ sections: [...s.sections, base] });
      },
      removeSection: (id) => set({ sections: get().sections.filter((x) => x.id !== id) }),
      updateSection: (id, patch) =>
        set({
          sections: get().sections.map((x) =>
            x.id === id
              ? {
                  ...x,
                  ...patch,
                  bpm: patch.bpm !== undefined ? clamp(Math.round(patch.bpm), 1, 300) : x.bpm,
                  bars:
                    patch.bars !== undefined ? clamp(Math.round(patch.bars), 1, 999) : x.bars,
                  beatsPerBar:
                    patch.beatsPerBar !== undefined
                      ? clamp(Math.round(patch.beatsPerBar), 1, 24)
                      : x.beatsPerBar,
                }
              : x,
          ),
        }),
      reorderSections: (from, to) => {
        const list = [...get().sections];
        if (from < 0 || from >= list.length || to < 0 || to >= list.length) return;
        const [item] = list.splice(from, 1);
        list.splice(to, 0, item);
        set({ sections: list });
      },

      loadSettings: (s) =>
        set({
          bpm: s.bpm,
          beatsPerBar: s.beatsPerBar,
          subdivision: s.subdivision,
          soundId: s.soundId,
          volume: s.volume,
          hapticEnabled: s.hapticEnabled ?? false,
          sections: s.sections,
          sequenceEnabled: s.sequenceEnabled ?? s.sections.length > 0,
          activeProfileId: s.profileId ?? null,
        }),
    }),
    {
      name: "metronon-state",
      partialize: (s) => ({
        bpm: s.bpm,
        beatsPerBar: s.beatsPerBar,
        subdivision: s.subdivision,
        soundId: s.soundId,
        volume: s.volume,
        hapticEnabled: s.hapticEnabled,
        wakeLockEnabled: s.wakeLockEnabled,
        nonEmphasisEnabled: s.nonEmphasisEnabled,
        theme: s.theme,
        activeView: s.activeView,
        sections: s.sections,
        sequenceEnabled: s.sequenceEnabled,
        loopSequence: s.loopSequence,
        defaultTransition: s.defaultTransition,
        activeProfileId: s.activeProfileId,
      }),
      version: 2,
      migrate: (persistedState: any, version: number) => {
        if (version === 1) {
          const map: Record<string, string> = {
            "1/4": "quarter",
            "1/8": "eighth",
            "1/16": "sixteenth",
            "1/32": "thirty-second",
            "1/6": "triplet",
            "1/12": "triplet",
            "1/24": "sextuplet",
            "1/48": "demisextuplet",
          };
          const convert = (val: string) => map[val] ?? "quarter";

          return {
            ...persistedState,
            subdivision: convert(persistedState.subdivision),
            sections: (persistedState.sections || []).map((s: any) => ({
              ...s,
              subdivision: convert(s.subdivision),
            })),
          };
        }
        return persistedState;
      },
    },
  ),
);
