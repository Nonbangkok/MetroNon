"use client";

import { Minus, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { useMetronomeStore } from "@/store/metronomeStore";
import { useVerticalSwipe } from "@/hooks/useGesture";

const MIN = 1;
const MAX = 300;

export function BpmControl({ liveBpm }: { liveBpm?: number }) {
  const bpm = useMetronomeStore((s) => s.bpm);
  const setBpm = useMetronomeStore((s) => s.setBpm);
  const nudgeBpm = useMetronomeStore((s) => s.nudgeBpm);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(liveBpm ?? bpm));
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync external bpm changes into draft when not editing
  if (!editing && draft !== String(liveBpm ?? bpm)) {
    setDraft(String(liveBpm ?? bpm));
  }

  // Swipe target for the BPM number — vertical swipe up = increment.
  const swipeRef = useVerticalSwipe<HTMLDivElement>({
    onDelta: (d) => nudgeBpm(d),
    sensitivity: 4,
    axis: "y",
    invert: true,
  });

  // Long-press auto-increment
  const startHold = (delta: number) => {
    let intervalMs = 220;
    nudgeBpm(delta);
    const tick = () => {
      nudgeBpm(delta);
      intervalMs = Math.max(40, intervalMs - 20);
      timer.current = window.setTimeout(tick, intervalMs);
    };
    timer.current = window.setTimeout(tick, intervalMs);
  };
  const timer = useRef<number | null>(null);
  const stopHold = () => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };

  const commitDraft = () => {
    const n = Number(draft);
    if (!Number.isNaN(n) && n >= MIN && n <= MAX) {
      setBpm(n);
    } else {
      setDraft(String(bpm));
    }
    setEditing(false);
  };

  return (
    <div className="flex flex-col items-center gap-3 select-none">
      <div className="flex items-center gap-4 sm:gap-6">
        <button
          aria-label="Decrease BPM"
          onPointerDown={() => startHold(-1)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          className="h-12 w-12 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)] active:scale-95 transition"
        >
          <Minus size={20} />
        </button>

        <div
          ref={swipeRef}
          className="relative cursor-ns-resize touch-none"
          onDoubleClick={() => {
            setEditing(true);
            setTimeout(() => inputRef.current?.select(), 0);
          }}
        >
          {editing ? (
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              value={draft}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "" || /^\d+$/.test(val)) {
                  setDraft(val);
                }
              }}
              onBlur={commitDraft}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitDraft();
                if (e.key === "Escape") {
                  setDraft(String(bpm));
                  setEditing(false);
                }
              }}
              className="tabular text-center font-bold tracking-tight bg-transparent outline-none border-b border-[var(--color-accent)]"
              style={{ fontSize: "clamp(3.5rem, 12vmin, 8rem)", width: "6ch" }}
            />
          ) : (
            <button
              onClick={() => {
                setEditing(true);
                setTimeout(() => inputRef.current?.select(), 0);
              }}
              className="tabular font-bold tracking-tight leading-none hover:text-[var(--color-accent)] transition"
              style={{ fontSize: "clamp(3.5rem, 12vmin, 8rem)" }}
              aria-label="Edit BPM"
            >
              {liveBpm ?? bpm}
            </button>
          )}
        </div>

        <button
          aria-label="Increase BPM"
          onPointerDown={() => startHold(1)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          className="h-12 w-12 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)] active:scale-95 transition"
        >
          <Plus size={20} />
        </button>
      </div>
    </div>
  );
}
