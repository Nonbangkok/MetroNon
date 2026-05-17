"use client";

import { useEffect, useState, useRef } from "react";
import { Activity, Play, Square, Trophy, RefreshCw, Zap } from "lucide-react";
import { useMetronomeStore } from "@/store/metronomeStore";
import type { AudioEngine } from "@/engine/AudioEngine";
import type { BeatEvent } from "@/engine/types";
import { BpmControl } from "./BpmControl";
import { TempoMarking } from "./TempoMarking";

interface Props {
  toggle: () => void;
  isPlaying: boolean;
  loading: boolean;
  lastBeat: BeatEvent | null;
  engine: AudioEngine | null;
}

type RatingType = "perfect" | "good" | "okay" | "early" | "late" | "miss";

interface TapRecord {
  id: string;
  rating: RatingType;
  offsetMs: number;
  time: number;
}

export function GrooveGame({ toggle, isPlaying, loading, lastBeat, engine }: Props) {
  const bpm = useMetronomeStore((s) => s.bpm);
  // Game states
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [tapHistory, setTapHistory] = useState<TapRecord[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; rating: RatingType } | null>(null);

  // Clean up states when metronome stops
  useEffect(() => {
    if (!isPlaying) {
      setFeedback(null);
      setStreak(0);
    }
  }, [isPlaying]);

  const handleTap = () => {
    if (!isPlaying || !engine || !engine.scheduledBeats || engine.scheduledBeats.length === 0) return;
    
    // Web Audio high-precision time
    const tapTime = engine.now();
    
    // Find the closest scheduled beat in history
    let closestBeat = engine.scheduledBeats[0];
    let minDiff = Math.abs(tapTime - closestBeat.time);
    
    for (let i = 1; i < engine.scheduledBeats.length; i++) {
      const beat = engine.scheduledBeats[i];
      const diff = Math.abs(tapTime - beat.time);
      if (diff < minDiff) {
        minDiff = diff;
        closestBeat = beat;
      }
    }
    
    // Offset in milliseconds (positive = late, negative = early)
    const offset = tapTime - closestBeat.time;
    const offsetMs = offset * 1000;
    const absOffsetMs = Math.abs(offsetMs);
    
    let rating: RatingType = "miss";
    let text = "MISS";
    let scoreGain = 0;
    
    // Rhythm game timing windows
    if (absOffsetMs <= 25) {
      rating = "perfect";
      text = "PERFECT!";
      scoreGain = 100;
    } else if (absOffsetMs <= 55) {
      rating = "good";
      text = "GOOD!";
      scoreGain = 60;
    } else if (absOffsetMs <= 110) {
      rating = "okay";
      text = "OKAY";
      scoreGain = 30;
    } else {
      rating = offsetMs > 0 ? "late" : "early";
      text = offsetMs > 0 ? "LATE" : "EARLY";
    }
    
    // Update score and streaks
    if (scoreGain > 0) {
      setScore((s) => s + scoreGain + Math.floor(streak / 5) * 10); // Streak bonus
      setStreak((s) => {
        const next = s + 1;
        if (next > maxStreak) setMaxStreak(next);
        return next;
      });
    } else {
      setStreak(0);
    }
    
    setFeedback({ text, rating });
    
    // Log history
    const record: TapRecord = {
      id: Math.random().toString(36).substring(2, 9),
      rating,
      offsetMs,
      time: Date.now(),
    };
    
    setTapHistory((h) => [record, ...h].slice(0, 24));
  };

  const handleReset = () => {
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setTapHistory([]);
    setFeedback(null);
  };

  // Color mapping
  const getRatingColor = (r: RatingType) => {
    switch (r) {
      case "perfect":
        return "text-[#10b981] border-[#10b981] shadow-[#10b981]/20";
      case "good":
        return "text-[#f59e0b] border-[#f59e0b] shadow-[#f59e0b]/20";
      case "okay":
        return "text-[#f97316] border-[#f97316] shadow-[#f97316]/20";
      case "early":
      case "late":
      case "miss":
      default:
        return "text-[#ef4444] border-[#ef4444] shadow-[#ef4444]/20";
    }
  };

  // Calculate statistics
  const totalTaps = tapHistory.length;
  const perfects = tapHistory.filter((h) => h.rating === "perfect").length;
  const goods = tapHistory.filter((h) => h.rating === "good").length;
  const okays = tapHistory.filter((h) => h.rating === "okay").length;
  const hits = perfects + goods + okays;
  const accuracy = totalTaps > 0 ? Math.round((hits / totalTaps) * 100) : 0;
  
  const offsets = tapHistory.filter((h) => h.rating !== "miss" && Math.abs(h.offsetMs) < 300).map((h) => h.offsetMs);
  const avgOffset = offsets.length > 0 ? Math.round(offsets.reduce((a, b) => a + b, 0) / offsets.length) : 0;

  // Stable ref to avoid stale closures in event listeners
  const handleTapRef = useRef(handleTap);
  useEffect(() => {
    handleTapRef.current = handleTap;
  });

  // Spacebar listener for tapping
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " ") {
        e.preventDefault();
        handleTapRef.current();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPlaying, engine]);

  return (
    <div className="w-full max-w-4xl flex flex-col md:flex-row gap-6 p-2 md:p-6 overflow-hidden max-h-[85vh] select-none">
      
      {/* LEFT COLUMN: The Hit Ring Pad & Visualizer */}
      <div className="flex-1 flex flex-col items-center justify-between bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-2xl p-6 relative overflow-hidden min-h-[360px] md:min-h-[460px]">
        {/* Subtle dynamic grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />

        {/* Local Tempo display */}
        <div className="flex flex-col items-center z-10 -space-y-2">
          <BpmControl />
          <TempoMarking bpm={bpm} />
        </div>

        {/* The Concentric Hit Ring Pad */}
        <div className="relative flex items-center justify-center my-6 z-10">
          


          {/* Interactive Core Pad */}
          <button
            onPointerDown={handleTap}
            className={`w-36 h-36 rounded-full flex flex-col items-center justify-center border bg-[var(--color-surface)] shadow-lg active:scale-95 active:bg-[var(--color-surface-3)] transition-all duration-75 z-20 ${
              feedback ? getRatingColor(feedback.rating) : "border-[var(--color-border)] hover:border-[var(--color-accent)]"
            }`}
          >
            {feedback ? (
              <div className="animate-in zoom-in duration-100 text-center">
                <span className="text-2xl font-black tracking-widest block">{feedback.text}</span>
                {feedback.rating !== "miss" && feedback.rating !== "early" && feedback.rating !== "late" && (
                  <span className="block text-xs opacity-90 tabular font-semibold mt-1">
                    {tapHistory[0]?.offsetMs > 0 ? "+" : ""}
                    {Math.round(tapHistory[0]?.offsetMs)}ms
                  </span>
                )}
              </div>
            ) : (
              <div className="text-center">
                <Zap size={32} className="mx-auto mb-1.5 animate-pulse text-[var(--color-accent)]" />
                <span className="text-sm uppercase tracking-[0.16em] font-extrabold text-[var(--color-text)]">TAP</span>
              </div>
            )}
          </button>
        </div>

        {/* Lower Play & Reset controls */}
        <div className="flex gap-4 w-full justify-center z-10">
          <button
            onClick={toggle}
            disabled={loading}
            className={`flex items-center gap-2 px-6 h-11 rounded-full text-sm font-semibold text-white shadow-md transition active:scale-95 ${
              isPlaying
                ? "bg-[var(--color-danger)] hover:opacity-90"
                : "bg-[var(--color-accent)] hover:opacity-90"
            }`}
          >
            {isPlaying ? (
              <>
                <Square size={16} /> Stop Metronome
              </>
            ) : (
              <>
                <Play size={16} /> Start metronome
              </>
            )}
          </button>
          <button
            onClick={handleReset}
            className="flex items-center justify-center w-11 h-11 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)] transition active:scale-95"
            aria-label="Reset stats"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: Scoring, Streaks & Stats */}
      <div className="w-full md:w-80 flex flex-col gap-4 overflow-y-auto max-h-[460px] md:max-h-none">
        
        {/* Streak & Score Panel */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-xl p-4 flex flex-col items-center">
            <span className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
              Score
            </span>
            <span className="text-2xl font-bold tracking-tight text-[var(--color-accent)] tabular">
              {score}
            </span>
          </div>
          <div className="bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-xl p-4 flex flex-col items-center relative overflow-hidden">
            <span className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] mb-1">
              Streak
            </span>
            <span className="text-2xl font-bold tracking-tight text-[#f59e0b] tabular">
              {streak}
            </span>
            {streak > 0 && streak % 5 === 0 && (
              <span className="absolute bottom-1 right-1 text-[8px] bg-[#f59e0b] text-black px-1 rounded font-bold uppercase tracking-wider animate-bounce">
                x{Math.floor(streak / 5) + 1}
              </span>
            )}
          </div>
        </div>

        {/* Stats Dashboard */}
        <div className="bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center gap-1.5 border-b border-[var(--color-border)] pb-2 mb-1">
            <Activity size={14} className="text-[var(--color-accent)]" />
            <h3 className="text-xs uppercase tracking-wider font-semibold text-[var(--color-text)]">
              Groove Statistics
            </h3>
          </div>
          
          <div className="flex justify-between items-center text-xs">
            <span className="text-[var(--color-text-muted)]">Accuracy Rate</span>
            <span className="font-semibold tabular text-[var(--color-text)]">{accuracy}%</span>
          </div>
          
          <div className="flex justify-between items-center text-xs">
            <span className="text(--color-text-muted)">Average Offset</span>
            <span className={`font-semibold tabular ${avgOffset > 0 ? "text-orange-400" : avgOffset < 0 ? "text-blue-400" : "text-[var(--color-text)]"}`}>
              {avgOffset > 0 ? `+${avgOffset}ms (Late)` : avgOffset < 0 ? `${avgOffset}ms (Early)` : "0ms"}
            </span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-[var(--color-text-muted)]">Max Streak</span>
            <span className="font-semibold text-[#f59e0b] tabular">{maxStreak}</span>
          </div>
          
          <div className="flex justify-between items-center text-xs">
            <span className="text-[var(--color-text-muted)]">Total Hits</span>
            <span className="font-semibold text-[var(--color-text)] tabular">
              {hits} / {totalTaps}
            </span>
          </div>
        </div>

        {/* Recent Taps Log */}
        <div className="flex-1 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-xl p-4 flex flex-col gap-2 overflow-hidden min-h-[140px]">
          <div className="flex items-center gap-1.5 border-b border-[var(--color-border)] pb-2">
            <Trophy size={14} className="text-[#f59e0b]" />
            <h3 className="text-xs uppercase tracking-wider font-semibold text-[var(--color-text)]">
              Tap History
            </h3>
          </div>
          
          {tapHistory.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-[10px] text-[var(--color-text-muted)] italic text-center p-4">
              Play metronome and start tapping to see timing logs...
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 pr-1 max-h-32">
              {tapHistory.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between text-[11px] py-1 px-2 rounded bg-[var(--color-surface)] border border-[var(--color-border)]"
                >
                  <span className={`font-semibold capitalize ${
                    h.rating === "perfect" ? "text-[#10b981]" : h.rating === "good" ? "text-[#f59e0b]" : h.rating === "okay" ? "text-[#f97316]" : "text-[#ef4444]"
                  }`}>
                    {h.rating}
                  </span>
                  <span className="tabular text-[var(--color-text-muted)]">
                    {h.rating === "miss" ? "—" : `${h.offsetMs > 0 ? "+" : ""}${Math.round(h.offsetMs)}ms`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>


    </div>
  );
}
