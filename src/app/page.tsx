"use client";

import { Music, Settings as SettingsIcon } from "lucide-react";
import { useState } from "react";
import { BpmControl } from "@/components/BpmControl";
import { TempoMarking } from "@/components/TempoMarking";
import { BeatIndicator } from "@/components/BeatIndicator";
import { PlayButton } from "@/components/PlayButton";
import { TapTempoButton } from "@/components/TapTempoButton";
import { TimeSignaturePicker } from "@/components/TimeSignaturePicker";
import { SubdivisionSelector } from "@/components/SubdivisionSelector";
import { Visualizer } from "@/components/Visualizer";
import { SequenceEditor } from "@/components/SequenceEditor";
import { ProfileModal } from "@/components/ProfileModal";
import { SettingsPanel } from "@/components/SettingsPanel";
import { useMetronomeEngine } from "@/hooks/useMetronomeEngine";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useMetronomeStore } from "@/store/metronomeStore";

export default function Home() {
  const { toggle, loading, error, lastBeat, engine } = useMetronomeEngine();
  const isPlaying = useMetronomeStore((s) => s.isPlaying);
  const beatsPerBar = useMetronomeStore((s) => s.beatsPerBar);
  const currentBeat = useMetronomeStore((s) => s.currentBeat);
  const sequenceEnabled = useMetronomeStore((s) => s.sequenceEnabled);
  const sections = useMetronomeStore((s) => s.sections);
  const currentSection = useMetronomeStore((s) => s.currentSection);
  const wakeLockEnabled = useMetronomeStore((s) => s.wakeLockEnabled);
  const bpm = useMetronomeStore((s) => s.bpm);

  useWakeLock(isPlaying && wakeLockEnabled);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);

  const displayBeats =
    sequenceEnabled && sections.length > 0
      ? (sections[currentSection]?.beatsPerBar ?? beatsPerBar)
      : beatsPerBar;

  return (
    <main className="flex-1 flex flex-col w-full max-w-2xl mx-auto px-5 sm:px-8 py-5 sm:py-8 gap-6">
      <header className="flex items-center justify-between">
        <button
          onClick={() => setSettingsOpen(true)}
          aria-label="Open settings"
          className="h-10 w-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)] transition"
        >
          <SettingsIcon size={18} />
        </button>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[0.32em]">METRONON</h1>
        <button
          onClick={() => setProfilesOpen(true)}
          aria-label="Open song profiles"
          className="h-10 w-10 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)] transition"
        >
          <Music size={18} />
        </button>
      </header>

      <BeatIndicator
        beatsPerBar={displayBeats}
        currentBeat={currentBeat}
        isPlaying={isPlaying}
      />

      <div className="flex flex-col items-center gap-4 py-2">
        <Visualizer lastBeat={lastBeat} isPlaying={isPlaying} />
        <BpmControl />
        <TempoMarking bpm={bpm} />
      </div>

      <div className="flex justify-center">
        <PlayButton isPlaying={isPlaying} loading={loading} onClick={toggle} />
      </div>

      {error && (
        <div
          role="alert"
          className="text-xs text-center text-[var(--color-danger)] bg-[var(--color-accent-soft)] rounded-md p-2"
        >
          {error}
        </div>
      )}

      <div className="flex items-end justify-around gap-3 px-1">
        <TapTempoButton />
        <TimeSignaturePicker />
        <SubdivisionSelector />
      </div>

      <div className="pt-2 border-t border-[var(--color-border)]">
        <SequenceEditor />
      </div>

      <footer className="pt-4 text-center text-[10px] tracking-[0.2em] uppercase text-[var(--color-text-muted)]">
        Built with ♪ · v0.1.0
      </footer>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        engine={engine}
      />
      <ProfileModal open={profilesOpen} onClose={() => setProfilesOpen(false)} />
    </main>
  );
}
