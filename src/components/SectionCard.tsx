"use client";
import React from "react";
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
      className={`flex flex-col gap-3 p-3 rounded-2xl border transition-all duration-200 ${
        active
          ? "bg-[var(--color-accent-soft)] border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]/20"
          : "bg-[var(--color-surface-2)] border-[var(--color-border)] hover:border-[var(--color-border-hover)] shadow-sm"
      }`}
    >
      <div className="flex items-center gap-3">
        <div 
          {...attributes} 
          {...listeners}
          className="p-1 -ml-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-grab active:cursor-grabbing"
        >
          <GripVertical size={16} />
        </div>
        
        <span className="text-[10px] font-bold text-[var(--color-text-muted)] opacity-50 tabular w-4">
          {String(index + 1).padStart(2, '0')}
        </span>

        <div className="flex-1 flex items-center justify-center gap-4 px-2">
          <NumberField
            label="BPM"
            value={section.bpm}
            min={1}
            max={300}
            onChange={(v) => updateSection(section.id, { bpm: v })}
          />
          <div className="w-px h-6 bg-[var(--color-border)] opacity-50" />
          <NumberField
            label="Bars"
            value={section.bars}
            min={1}
            max={999}
            onChange={(v) => updateSection(section.id, { bars: v })}
          />
          <div className="w-px h-6 bg-[var(--color-border)] opacity-50" />
          <NumberField
            label="Beats"
            value={section.beatsPerBar}
            min={1}
            max={24}
            onChange={(v) => updateSection(section.id, { beatsPerBar: v })}
          />
        </div>

        <button
          onClick={() => removeSection(section.id)}
          aria-label="Remove section"
          className="p-2 rounded-xl text-[var(--color-text-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] transition-colors"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]/50">
        <span className="text-[10px] uppercase tracking-[0.1em] text-[var(--color-text-muted)]">
          Entrance Transition
        </span>
        <div className="flex bg-[var(--color-surface)] p-0.5 rounded-lg border border-[var(--color-border)]">
          {(['instant', 'gradual'] as const).map((type) => (
            <button
              key={type}
              onClick={() => updateSection(section.id, { transitionType: type })}
              className={`px-3 py-1 text-[10px] font-semibold uppercase tracking-wider rounded-md transition-all ${
                section.transitionType === type
                  ? "bg-[var(--color-accent)] text-white shadow-sm"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>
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
  const [draft, setDraft] = React.useState(String(value));

  // Sync with external value changes
  React.useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const handleBlur = () => {
    const n = Number(draft);
    if (!Number.isNaN(n) && n >= min && n <= max && draft !== "") {
      onChange(n);
    } else {
      setDraft(String(value));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleBlur();
    if (e.key === "Escape") setDraft(String(value));
  };

  return (
    <label className="flex flex-col items-center gap-1">
      <span className="text-[9px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)] opacity-70">
        {label}
      </span>
      <input
        type="text"
        inputMode="numeric"
        value={draft}
        onChange={(e) => {
          // Only allow digits or empty string
          const val = e.target.value;
          if (val === "" || /^\d+$/.test(val)) {
            setDraft(val);
          }
        }}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="tabular w-12 bg-transparent text-center text-sm font-semibold text-[var(--color-text)] outline-none focus:text-[var(--color-accent)] transition-colors"
      />
    </label>
  );
}
