"use client";

import { Minus, Plus } from "lucide-react";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  display?: (n: number) => string;
}

export function Stepper({ label, value, min, max, onChange, display }: Props) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
        {label}
      </span>
      <div className="flex items-center gap-2 bg-[var(--color-surface-2)] rounded-xl px-2 py-1 border border-[var(--color-border)]">
        <button
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          className="p-1 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)] disabled:opacity-30"
        >
          <Minus size={14} />
        </button>
        <span className="tabular text-sm font-semibold min-w-[2.5rem] text-center">
          {display ? display(value) : value}
        </span>
        <button
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          className="p-1 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-text)] disabled:opacity-30"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
