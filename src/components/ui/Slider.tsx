"use client";

import { useId } from "react";

interface Props {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (v: number) => void;
  /** Display formatter for the value badge */
  format?: (v: number) => string;
}

export function Slider({
  label,
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
  format,
}: Props) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-xs uppercase tracking-wider text-[var(--color-text-muted)]">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <span className="tabular text-[var(--color-text)]">
          {format ? format(value) : value.toFixed(2)}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="metronon-slider"
        style={
          {
            ["--pct" as string]: `${pct}%`,
          } as React.CSSProperties
        }
      />
      <style jsx>{`
        .metronon-slider {
          appearance: none;
          width: 100%;
          height: 4px;
          background: linear-gradient(
            to right,
            var(--color-accent) 0%,
            var(--color-accent) var(--pct),
            var(--color-border) var(--pct),
            var(--color-border) 100%
          );
          border-radius: 999px;
          outline: none;
          cursor: pointer;
        }
        .metronon-slider::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--color-text);
          border: 2px solid var(--color-bg);
          cursor: grab;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
          transition: transform 0.12s ease;
        }
        .metronon-slider::-webkit-slider-thumb:hover {
          transform: scale(1.1);
        }
        .metronon-slider::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--color-text);
          border: 2px solid var(--color-bg);
          cursor: grab;
        }
      `}</style>
    </div>
  );
}
