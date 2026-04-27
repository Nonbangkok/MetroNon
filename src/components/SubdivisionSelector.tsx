"use client";

import { useMetronomeStore } from "@/store/metronomeStore";
import { SUBDIVISIONS, type SubdivisionType } from "@/engine/types";

const ORDER: SubdivisionType[] = ["1/4", "1/8", "1/16", "1/32", "1/6", "1/12", "1/24"];

export function SubdivisionSelector() {
  const subdivision = useMetronomeStore((s) => s.subdivision);
  const setSubdivision = useMetronomeStore((s) => s.setSubdivision);
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
        Subdivision
      </span>
      <div className="flex gap-1 bg-[var(--color-surface-2)] rounded-xl p-1 border border-[var(--color-border)]">
        {ORDER.map((s) => {
          const active = subdivision === s;
          return (
            <button
              key={s}
              onClick={() => setSubdivision(s)}
              aria-pressed={active}
              title={SUBDIVISIONS[s].label}
              className={`px-2.5 h-8 text-xs rounded-lg tabular font-medium transition ${
                active
                  ? "bg-[var(--color-accent)] text-white"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );
}
