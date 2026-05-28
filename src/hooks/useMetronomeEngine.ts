"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AudioEngine } from "@/engine/AudioEngine";
import { Scheduler, sectionsToScheduler } from "@/engine/Scheduler";
import type { BeatEvent, Section } from "@/engine/types";
import { useMetronomeStore } from "@/store/metronomeStore";

interface EngineHandle {
  ready: boolean;
  loading: boolean;
  error: string | null;
  start: () => Promise<void>;
  stop: () => void;
  toggle: () => Promise<void>;
  preview: () => void;
  /** Last beat event (live UI sync) */
  lastBeat: BeatEvent | null;
  engine: AudioEngine | null;
}

/**
 * Owns the AudioEngine + Scheduler instance. Subscribes to relevant store
 * slices and feeds changes to the scheduler in real time.
 */
export function useMetronomeEngine(): EngineHandle {
  const engineRef = useRef<AudioEngine | null>(null);
  const schedulerRef = useRef<Scheduler | null>(null);
  const [engine, setEngine] = useState<AudioEngine | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastBeat, setLastBeat] = useState<BeatEvent | null>(null);

  const bpm = useMetronomeStore((s) => s.bpm);
  const beatsPerBar = useMetronomeStore((s) => s.beatsPerBar);
  const subdivision = useMetronomeStore((s) => s.subdivision);
  const soundId = useMetronomeStore((s) => s.soundId);
  const volume = useMetronomeStore((s) => s.volume);
  const sections = useMetronomeStore((s) => s.sections);
  const sequenceEnabled = useMetronomeStore((s) => s.sequenceEnabled);
  const loopSequence = useMetronomeStore((s) => s.loopSequence);
  const isPlaying = useMetronomeStore((s) => s.isPlaying);
  const setPlaying = useMetronomeStore((s) => s.setPlaying);
  const setCurrent = useMetronomeStore((s) => s.setCurrent);
  const hapticEnabled = useMetronomeStore((s) => s.hapticEnabled);
  const nonEmphasisEnabled = useMetronomeStore((s) => s.nonEmphasisEnabled);

  // Build the section list for the scheduler.
  const schedulerSections = useMemo(() => {
    if (sequenceEnabled && sections.length > 0) {
      return sectionsToScheduler(sections);
    }
    const single: Section = {
      id: "single",
      bpm,
      bars: 1,
      beatsPerBar,
      subdivision,
      transitionType: "instant",
    };
    return sectionsToScheduler([single]);
  }, [bpm, beatsPerBar, subdivision, sections, sequenceEnabled]);

  const ensureInit = async () => {
    if (engineRef.current) {
      await engineRef.current.ensureReady();
      return engineRef.current;
    }
    setLoading(true);
    try {
      const engine = new AudioEngine();
      await engine.ensureReady();
      engine.applyMix(volume);
      const scheduler = new Scheduler(engine, {
        sections: schedulerSections,
        soundId,
        loop: sequenceEnabled ? loopSequence : true,
      });
      scheduler.onBeat((e) => {
        setLastBeat(e);
        setCurrent({
          section: e.sectionIndex,
          bar: e.barInSection,
          beat: e.beatIndex,
        });
        if (
          hapticEnabled &&
          e.subdivisionIndex === 0 &&
          typeof navigator !== "undefined" &&
          "vibrate" in navigator
        ) {
          navigator.vibrate(e.isAccent ? 35 : 18);
        }
      });

      scheduler.onStop(() => {
        setPlaying(false);
      });

      // Handle AudioContext state changes (e.g. bluetooth disconnect, background suspension)
      engine.ctx.onstatechange = () => {
        if (engine.ctx.state === "suspended" && useMetronomeStore.getState().isPlaying) {
          engine.ctx.resume().catch((err) => {
            console.warn("Failed to auto-resume AudioContext on statechange:", err);
            // If resume fails (e.g. requires user gesture), stop the scheduler to sync UI
            scheduler.stop();
            setPlaying(false);
          });
        }
      };

      engineRef.current = engine;
      schedulerRef.current = scheduler;
      setEngine(engine);
      setReady(true);
      return engine;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Audio init failed");
      throw e;
    } finally {
      setLoading(false);
    }
  };

  // Live config sync.
  useEffect(() => {
    if (schedulerRef.current) {
      schedulerRef.current.updateConfig({
        sections: schedulerSections,
        soundId,
        loop: sequenceEnabled ? loopSequence : true,
      });
    }
  }, [schedulerSections, soundId, sequenceEnabled, loopSequence]);

  useEffect(() => {
    engineRef.current?.applyMix(volume, nonEmphasisEnabled);
  }, [volume, nonEmphasisEnabled]);

  const start = async () => {
    const engine = await ensureInit();
    if (engine && schedulerRef.current) {
      schedulerRef.current.start();
      setPlaying(true);
    }
  };

  const stop = () => {
    schedulerRef.current?.stop();
    setPlaying(false);
    setLastBeat(null);
  };

  const toggle = async () => {
    if (isPlaying) stop();
    else await start();
  };

  const preview = () => {
    engineRef.current?.preview(soundId, true);
  };

  // Handle visibility change (e.g. switching tabs/apps on mobile)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "visible" && engineRef.current) {
        // iOS requires resume on user gesture OR sometimes just resuming context.
        // Re-ensuring ready will trigger a resume if suspended.
        engineRef.current.ensureReady().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      schedulerRef.current?.stop();
      engineRef.current?.dispose();
    };
  }, []);

  return {
    ready,
    loading,
    error,
    start,
    stop,
    toggle,
    preview,
    lastBeat,
    engine,
  };
}
