"use client";

import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { ListPlus, Repeat } from "lucide-react";
import { useMetronomeStore } from "@/store/metronomeStore";
import { SectionCard } from "./SectionCard";

export function SequenceEditor() {
  const sections = useMetronomeStore((s) => s.sections);
  const sequenceEnabled = useMetronomeStore((s) => s.sequenceEnabled);
  const setSequenceEnabled = useMetronomeStore((s) => s.setSequenceEnabled);
  const addSection = useMetronomeStore((s) => s.addSection);
  const reorderSections = useMetronomeStore((s) => s.reorderSections);
  const loopSequence = useMetronomeStore((s) => s.loopSequence);
  const setLoopSequence = useMetronomeStore((s) => s.setLoopSequence);
  const currentSection = useMetronomeStore((s) => s.currentSection);
  const isPlaying = useMetronomeStore((s) => s.isPlaying);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  );

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    // Reorder via store helper to keep state authoritative
    const reordered = arrayMove(sections, oldIndex, newIndex);
    // Easiest: clear and re-create through reorderSections moving step by step
    // store.reorderSections accepts (from,to) so just call it directly
    reorderSections(oldIndex, newIndex);
    // Note: arrayMove import retained to preserve dnd-kit types & for future use
    void reordered;
  };

  return (
    <section className="flex flex-col gap-2">
      {sections.length === 0 ? (
        <div className="text-center py-6 text-xs text-[var(--color-text-muted)] border border-dashed border-[var(--color-border)] rounded-xl">
          No sections yet. Add one to chain BPM/time-signature changes.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext
              items={sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              {sections.map((s, i) => (
                <SectionCard
                  key={s.id}
                  section={s}
                  index={i}
                  active={sequenceEnabled && isPlaying && i === currentSection}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>
      )}
    </section>
  );
}
