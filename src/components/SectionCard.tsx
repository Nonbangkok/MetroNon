"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import type { Section } from "@/engine/types";
import { useMetronomeStore } from "@/store/metronomeStore";

interface Props {
  section: Section;
  index: number;
  active: boolean;
}

export function SectionCard({ section, index, active }: Props) {
  const updateSection = useMetronomeStore((s) => s.updateSection);
  const removeSection = useMetronomeStore((s) => s.removeSection);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: section.id,
  });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 p-2 rounded-xl border ${
        active
          ? "bg-[var(--color-accent-soft)] border-[var(--color-accent)]"
          : "bg-[var(--color-surface-2)] border-[var(--color-border)]"
      }`}
    >
      <button
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
        className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-grab active:cursor-grabbing"
      >
        <GripVertical size={16} />
      </button>
      <div className="text-xs uppercase tracking-wider text-[var(--color-text-muted)] w-6 tabular text-center">
        {index + 1}
      </div>
      <NumberField
        label="BPM"
        value={section.bpm}
        min={1}
        max={300}
        onChange={(v) => updateSection(section.id, { bpm: v })}
      />
      <NumberField
        label="Bars"
        value={section.bars}
        min={1}
        max={999}
        onChange={(v) => updateSection(section.id, { bars: v })}
      />
      <NumberField
        label="Beats"
        value={section.beatsPerBar}
        min={1}
        max={24}
        onChange={(v) => updateSection(section.id, { beatsPerBar: v })}
      />
      <select
        value={section.transitionType}
        onChange={(e) =>
          updateSection(section.id, {
            transitionType: e.target.value as Section["transitionType"],
          })
        }
        className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md px-2 py-1 text-xs text-[var(--color-text)] focus:outline-none focus:border-[var(--color-accent)]"
        aria-label="Transition into this section"
      >
        <option value="instant">Instant</option>
        <option value="gradual">Gradual</option>
      </select>
      <button
        onClick={() => removeSection(section.id)}
        aria-label="Remove section"
        className="ml-auto p-1.5 rounded-md text-[var(--color-text-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-surface)]"
      >
        <Trash2 size={14} />
      </button>
    </div>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex flex-col">
      <span className="text-[9px] uppercase tracking-wider text-[var(--color-text-muted)]">
        {label}
      </span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (!Number.isNaN(n)) onChange(n);
        }}
        className="tabular w-14 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md px-2 py-1 text-sm focus:outline-none focus:border-[var(--color-accent)]"
      />
    </label>
  );
}
