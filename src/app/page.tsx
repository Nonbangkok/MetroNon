"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { BpmControl } from "@/components/BpmControl";
import { TempoMarking } from "@/components/TempoMarking";
import { BeatIndicator } from "@/components/BeatIndicator";
import { PlayButton } from "@/components/PlayButton";
import { TapTempoButton } from "@/components/TapTempoButton";
import { TimeSignaturePicker } from "@/components/TimeSignaturePicker";
import { SubdivisionSelector } from "@/components/SubdivisionSelector";
import { Visualizer } from "@/components/Visualizer";
import { SequenceEditor } from "@/components/SequenceEditor";
import { SettingsPanel } from "@/components/SettingsPanel";
import { GrooveGame } from "@/components/GrooveGame";
import { ProfilesView } from "@/components/ProfilesView";
import { ListPlus, Repeat } from "lucide-react";
import { useMetronomeEngine } from "@/hooks/useMetronomeEngine";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useMetronomeStore } from "@/store/metronomeStore";

export default function Home() {
  const { toggle, stop, loading, error, lastBeat, engine } = useMetronomeEngine();
  const isPlaying = useMetronomeStore((s) => s.isPlaying);
  const beatsPerBar = useMetronomeStore((s) => s.beatsPerBar);
  const currentBeat = useMetronomeStore((s) => s.currentBeat);
  const sequenceEnabled = useMetronomeStore((s) => s.sequenceEnabled);
  const sections = useMetronomeStore((s) => s.sections);
  const currentSection = useMetronomeStore((s) => s.currentSection);
  const wakeLockEnabled = useMetronomeStore((s) => s.wakeLockEnabled);
  const bpm = useMetronomeStore((s) => s.bpm);
  const activeView = useMetronomeStore((s) => s.activeView);
  const setSequenceEnabled = useMetronomeStore((s) => s.setSequenceEnabled);
  const addSection = useMetronomeStore((s) => s.addSection);
  const loopSequence = useMetronomeStore((s) => s.loopSequence);
  const setLoopSequence = useMetronomeStore((s) => s.setLoopSequence);

  useWakeLock(isPlaying && wakeLockEnabled);

  const [settingsOpen, setSettingsOpen] = useState(false);

  // Sync sequenceEnabled with activeView
  useEffect(() => {
    if (activeView === "metronome") {
      setSequenceEnabled(false);
    } else if (activeView === "sequence") {
      setSequenceEnabled(sections.length > 0);
    }
  }, [activeView, sections.length, setSequenceEnabled]);

  // Stop metronome when switching views
  useEffect(() => {
    if (isPlaying) {
      stop();
    }
  }, [activeView]); // Only trigger on view change

  const displayBeats =
    sequenceEnabled && sections.length > 0
      ? (sections[currentSection]?.beatsPerBar ?? beatsPerBar)
      : beatsPerBar;

  const displayBpm =
    isPlaying && lastBeat && sequenceEnabled ? Math.round(lastBeat.effectiveBpm) : bpm;

  return (
    <div className="h-dvh flex flex-col overflow-hidden">
      <Navbar
        onSettingsOpen={() => setSettingsOpen(true)}
      />

      <main className="flex-1 flex items-center justify-center overflow-hidden p-4">
        {activeView === "game" ? (
          <GrooveGame
            toggle={toggle}
            isPlaying={isPlaying}
            loading={loading}
            lastBeat={lastBeat}
            engine={engine}
          />
        ) : activeView === "profiles" ? (
          <ProfilesView />
        ) : (
          <div
            className={`
            w-full flex flex-col items-center gap-6 
            ${
              activeView === "sequence"
                ? "lg:flex-row lg:items-center lg:justify-center lg:max-w-6xl lg:gap-12"
                : "max-w-2xl"
            }
          `}
          >
            {/* Left/Main Column: Visuals & Controls */}
            <div
              className={`flex flex-col items-center gap-[clamp(0.5rem,3vmin,2rem)] w-full ${
                activeView === "sequence" ? "lg:w-[45%]" : ""
              }`}
            >
              <BeatIndicator
                beatsPerBar={displayBeats}
                currentBeat={currentBeat}
                isPlaying={isPlaying}
              />

              <Visualizer lastBeat={lastBeat} isPlaying={isPlaying} />
              <div className="flex flex-col items-center -space-y-2">
                <BpmControl liveBpm={displayBpm} />
                <TempoMarking bpm={displayBpm} />
              </div>

              <div className="flex justify-center w-full">
                <PlayButton isPlaying={isPlaying} loading={loading} onClick={toggle} />
              </div>

              {activeView === "metronome" && (
                <div className="flex items-start justify-center gap-4 px-1 w-full pt-1">
                  <TapTempoButton />
                  <TimeSignaturePicker />
                  <SubdivisionSelector />
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="text-xs text-center text-[var(--color-danger)] bg-[var(--color-accent-soft)] rounded-md p-2 w-full max-w-sm"
                >
                  {error}
                </div>
              )}
            </div>

            {/* Right Column: Sequence Editor (Only shown in sequence view) */}
            {activeView === "sequence" && (
              <div className="w-full lg:w-[55%] flex flex-col overflow-hidden gap-3">
                {/* Header: Separated from scroll for perfect layout */}
                <div className="flex items-center justify-between py-1 shrink-0">
                  <h2 className="text-xs uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                    Sequence
                  </h2>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setLoopSequence(!loopSequence)}
                      aria-pressed={loopSequence}
                      className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs border transition ${
                        loopSequence
                          ? "bg-[var(--color-accent-soft)] border-[var(--color-accent)] text-[var(--color-text)]"
                          : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                      }`}
                    >
                      <Repeat size={12} /> Loop
                    </button>
                    <button
                      onClick={() => addSection()}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-medium bg-[var(--color-accent)] text-white hover:opacity-90"
                    >
                      <ListPlus size={14} /> Add section
                    </button>
                  </div>
                </div>

                {/* Scrollable list with fading mask */}
                <div
                  className="w-full overflow-y-auto px-1 py-3"
                  style={{
                    maxHeight: "clamp(12rem, 60vh, 40rem)",
                    maskImage:
                      "linear-gradient(to bottom, transparent, black 32px, black calc(100% - 32px), transparent)",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, transparent, black 32px, black calc(100% - 32px), transparent)",
                  }}
                >
                  <SequenceEditor />
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        engine={engine}
      />
    </div>
  );
}
