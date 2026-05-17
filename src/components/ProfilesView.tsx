"use client";

import React, { useRef, useState } from "react";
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
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Download,
  GripVertical,
  Music,
  Pencil,
  Play,
  Plus,
  Trash2,
  Upload,
  ChevronDown,
  ChevronUp,
  FolderOpen,
} from "lucide-react";
import { useProfileStore } from "@/store/profileStore";
import { useMetronomeStore } from "@/store/metronomeStore";
import { exportProfiles, importProfilesFromFile } from "@/utils/exportImport";
import type { SongProfile } from "@/engine/types";

export function ProfilesView() {
  const profiles = useProfileStore((s) => s.profiles);
  const activeId = useProfileStore((s) => s.activeId);
  const saveAs = useProfileStore((s) => s.saveAs);
  const remove = useProfileStore((s) => s.remove);
  const rename = useProfileStore((s) => s.rename);
  const setActive = useProfileStore((s) => s.setActive);
  const importMany = useProfileStore((s) => s.importMany);
  const reorder = useProfileStore((s) => s.reorder);

  const loadSettings = useMetronomeStore((s) => s.loadSettings);
  const activeView = useMetronomeStore((s) => s.activeView);
  const setActiveView = useMetronomeStore((s) => s.setActiveView);

  // Reactive Metronome state selectors
  const currentBpm = useMetronomeStore((s) => s.bpm);
  const currentBeatsPerBar = useMetronomeStore((s) => s.beatsPerBar);
  const currentSubdivision = useMetronomeStore((s) => s.subdivision);
  const currentSoundId = useMetronomeStore((s) => s.soundId);
  const currentVolume = useMetronomeStore((s) => s.volume);
  const currentHapticEnabled = useMetronomeStore((s) => s.hapticEnabled);
  const currentSections = useMetronomeStore((s) => s.sections);
  const currentSequenceEnabled = useMetronomeStore((s) => s.sequenceEnabled);

  // UI state
  const [newSongName, setNewSongName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Set up pointer sensor for drag activation
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = profiles.findIndex((p) => p.id === active.id);
    const newIndex = profiles.findIndex((p) => p.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    reorder(oldIndex, newIndex);
  };

  const handleSaveCurrent = () => {
    const trimmed = newSongName.trim();
    if (!trimmed) {
      setError("Please enter a song name");
      return;
    }
    const exists = profiles.some((p) => p.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      setError(`A song named "${trimmed}" already exists`);
      return;
    }
    const created = saveAs(trimmed, {
      settings: {
        bpm: currentBpm,
        beatsPerBar: currentBeatsPerBar,
        subdivision: currentSubdivision,
        soundId: currentSoundId,
        volume: currentVolume,
        hapticEnabled: currentHapticEnabled,
      },
      sections: currentSections,
      sequenceEnabled: currentSequenceEnabled,
    });
    setNewSongName("");
    setError(null);
    setInfo(`Saved "${trimmed}" successfully`);
    setActive(created.id);
    setTimeout(() => setInfo(null), 3000);
  };

  const handleLoadProfile = (profile: SongProfile) => {
    if (
      !confirm(
        `Load song profile "${profile.name}"? This will overwrite your current metronome settings.`
      )
    ) {
      return;
    }
    loadSettings({
      bpm: profile.settings.bpm,
      beatsPerBar: profile.settings.beatsPerBar,
      subdivision: profile.settings.subdivision,
      soundId: profile.settings.soundId,
      volume: profile.settings.volume,
      hapticEnabled: profile.settings.hapticEnabled,
      sections: profile.sections,
      sequenceEnabled: profile.sequenceEnabled,
      profileId: profile.id,
    });
    setActive(profile.id);
    setToast(`Loaded "${profile.name}" successfully!`);
    setTimeout(() => setToast(null), 3000);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const incoming = await importProfilesFromFile(file);
      const added = importMany(incoming);
      setInfo(`Imported ${added} profile${added === 1 ? "" : "s"}`);
      setError(null);
      setTimeout(() => setInfo(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      e.target.value = "";
    }
  };

  // Filter profiles based on search
  const filteredProfiles = profiles.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full max-w-5xl flex flex-col gap-6 p-4 md:p-6 overflow-hidden max-h-[85vh] select-none animate-in fade-in duration-200">
      
      {/* HEADER SECTION: Search bar & backup operations */}
      <div className="flex flex-col lg:flex-row gap-6 items-center bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-2xl p-5 shadow-sm">
        
        {/* Search */}
        <div className="flex-1 w-full relative">
          <input
            type="text"
            placeholder="Search profiles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-[var(--color-accent)] focus:ring-1 focus:ring-[var(--color-accent)]/20"
          />
        </div>

        {/* Backups */}
        <div className="flex gap-2 w-full lg:w-80 shrink-0">
          <button
            onClick={() => exportProfiles(profiles)}
            disabled={profiles.length === 0}
            className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)] disabled:opacity-50 transition active:scale-95"
          >
            <Download size={14} /> Export Backup
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-accent)] transition active:scale-95"
          >
            <Upload size={14} /> Import Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
      </div>

      {/* TWO COLUMNS DASHBOARD LAYOUT */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 overflow-hidden min-h-0">
        
        {/* LEFT COLUMN: Saved Profiles List (Sortable) */}
        <div className="flex-1 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-2xl p-5 flex flex-col overflow-hidden">
          
          <div className="flex items-center gap-2 pb-3 border-b border-[var(--color-border)] mb-4">
            <FolderOpen size={16} className="text-[var(--color-accent)]" />
            <h2 className="text-xs uppercase tracking-[0.2em] font-bold text-[var(--color-text-muted)]">
              Song Library ({profiles.length})
            </h2>
            {searchQuery && (
              <span className="text-[10px] bg-[var(--color-accent-soft)] text-[var(--color-accent)] px-2 py-0.5 rounded font-bold uppercase">
                Filtered: {filteredProfiles.length}
              </span>
            )}
          </div>

          {/* Core library container */}
          {profiles.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-12 h-12 rounded-full border border-dashed border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-muted)] mb-3 animate-pulse">
                <Music size={20} />
              </div>
              <h3 className="text-sm font-semibold mb-1">Your library is empty</h3>
              <p className="text-xs text-[var(--color-text-muted)] max-w-xs">
                Dial in a tempo on the metronome, then use the form on the right to save it to your library!
              </p>
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-[var(--color-text-muted)] italic">
              No profiles matches &quot;{searchQuery}&quot;
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2">
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                <SortableContext items={filteredProfiles.map((p) => p.id)} strategy={verticalListSortingStrategy}>
                  {filteredProfiles.map((profile) => (
                    <SortableProfileCard
                      key={profile.id}
                      profile={profile}
                      isActive={activeId === profile.id}
                      isExpanded={expandedId === profile.id}
                      onExpandToggle={() => setExpandedId(expandedId === profile.id ? null : profile.id)}
                      onLoad={() => handleLoadProfile(profile)}
                      onDelete={() => {
                        if (confirm(`Delete song profile "${profile.name}"?`)) remove(profile.id);
                      }}
                      renamingId={renamingId}
                      setRenamingId={setRenamingId}
                      renameDraft={renameDraft}
                      setRenameDraft={setRenameDraft}
                      onRenameSubmit={(id, newName) => {
                        const trimmed = newName.trim();
                        if (!trimmed) return;
                        const exists = profiles.some(
                          (p) => p.id !== id && p.name.toLowerCase() === trimmed.toLowerCase()
                        );
                        if (exists) {
                          alert(`A song named "${trimmed}" already exists`);
                          return;
                        }
                        rename(id, trimmed);
                        setRenamingId(null);
                      }}
                    />
                  ))}
                </SortableContext>
              </DndContext>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Save Current Settings Panel */}
        <div className="w-full lg:w-80 flex flex-col shrink-0 min-h-0">
          
          <div className="h-full bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-2xl p-5 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-[var(--color-text-muted)] border-b border-[var(--color-border)] pb-3 mb-4 flex items-center gap-2">
                <Plus size={14} className="text-[#10b981]" /> Add Current Song
              </h3>
              
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] font-semibold">
                    Song Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Stairway to Heaven"
                    value={newSongName}
                    onChange={(e) => {
                      setNewSongName(e.target.value);
                      setError(null);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && handleSaveCurrent()}
                    className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[var(--color-accent)]"
                  />
                </div>

                <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-3.5 flex flex-col gap-2.5 text-xs">
                  <span className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] font-bold mb-0.5">
                    Snapshot Specs
                  </span>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[var(--color-text-muted)]">Base BPM</span>
                    <span className="font-semibold tabular text-[var(--color-text)]">{currentBpm} BPM</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[var(--color-text-muted)]">Time Signature</span>
                    <span className="font-semibold tabular text-[var(--color-text)]">{currentBeatsPerBar}/4</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[var(--color-text-muted)]">Sequence Mode</span>
                    <span className="font-semibold uppercase tracking-wider text-[var(--color-text)] text-[10px]">
                      {currentSequenceEnabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                  {currentSequenceEnabled && (
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[var(--color-text-muted)]">Sequence Sections</span>
                      <span className="font-semibold tabular text-[var(--color-text)]">{currentSections.length}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 mt-4">
              <button
                onClick={handleSaveCurrent}
                className="w-full h-11 rounded-xl bg-[#10b981] hover:opacity-90 active:scale-95 transition text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md shadow-[#10b981]/10"
              >
                <Plus size={16} /> Save to Library
              </button>

              {error && (
                <div className="text-xs text-[var(--color-danger)] font-medium bg-[var(--color-danger-soft)] p-2.5 rounded-lg border border-[var(--color-danger)]/20 animate-in fade-in slide-in-from-top-1">
                  {error}
                </div>
              )}
              {info && (
                <div className="text-xs text-[#10b981] font-medium bg-[var(--color-accent-soft)] p-2.5 rounded-lg border border-[#10b981]/20 animate-in fade-in slide-in-from-top-1">
                  {info}
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[var(--color-surface)] border border-[#10b981]/30 text-[var(--color-text)] shadow-xl px-5 py-3 rounded-full flex items-center gap-2.5 z-50 text-xs font-semibold animate-in fade-in slide-in-from-bottom-5 duration-200">
          <span className="w-2 h-2 rounded-full bg-[#10b981] animate-ping" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

interface SortableProfileCardProps {
  profile: SongProfile;
  isActive: boolean;
  isExpanded: boolean;
  onExpandToggle: () => void;
  onLoad: () => void;
  onDelete: () => void;
  renamingId: string | null;
  setRenamingId: (id: string | null) => void;
  renameDraft: string;
  setRenameDraft: (s: string) => void;
  onRenameSubmit: (id: string, name: string) => void;
}

function SortableProfileCard({
  profile,
  isActive,
  isExpanded,
  onExpandToggle,
  onLoad,
  onDelete,
  renamingId,
  setRenamingId,
  renameDraft,
  setRenameDraft,
  onRenameSubmit,
}: SortableProfileCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: profile.id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const isRenaming = renamingId === profile.id;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-col rounded-xl border p-3.5 transition-all duration-200 ${
        isActive
          ? "bg-[var(--color-accent-soft)] border-[var(--color-accent)] shadow-md shadow-[var(--color-accent)]/5"
          : "bg-[var(--color-surface)] border-[var(--color-border)] hover:border-[var(--color-border-hover)] shadow-sm"
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Grab Handle */}
        <div
          {...attributes}
          {...listeners}
          className="p-1 -ml-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)] cursor-grab active:cursor-grabbing"
          aria-label="Drag to reorder setlist"
        >
          <GripVertical size={16} />
        </div>

        {/* Info or Renaming Input */}
        {isRenaming ? (
          <div className="flex-1 flex gap-2">
            <input
              autoFocus
              type="text"
              value={renameDraft}
              onChange={(e) => setRenameDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") onRenameSubmit(profile.id, renameDraft);
                if (e.key === "Escape") setRenamingId(null);
              }}
              className="flex-1 bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-[var(--color-accent)]"
            />
            <button
              onClick={() => onRenameSubmit(profile.id, renameDraft)}
              className="px-3 h-8 rounded-lg bg-[var(--color-accent)] text-white text-xs font-semibold"
            >
              OK
            </button>
          </div>
        ) : (
          <div onClick={onLoad} className="flex-1 cursor-pointer min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm truncate text-[var(--color-text)]">{profile.name}</span>
              {isActive && (
                <span className="text-[8px] bg-[var(--color-accent)] text-white font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shadow-sm">
                  Loaded
                </span>
              )}
            </div>
            <div className="text-[10px] text-[var(--color-text-muted)] mt-0.5 font-medium tabular">
              {profile.settings.bpm} BPM · {profile.settings.beatsPerBar}/4 ·{" "}
              {profile.sections.length} section{profile.sections.length === 1 ? "" : "s"}
            </div>
          </div>
        )}

        {/* Action Controls */}
        {!isRenaming && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setRenamingId(profile.id);
                setRenameDraft(profile.name);
              }}
              className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)] transition"
              aria-label="Rename song"
            >
              <Pencil size={13} />
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] transition"
              aria-label="Delete song"
            >
              <Trash2 size={13} />
            </button>
            <button
              onClick={onLoad}
              className="p-1.5 rounded-lg text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] transition"
              aria-label="Load song into metronome"
            >
              <Play size={13} fill="currentColor" />
            </button>
            
            {profile.sections.length > 0 && (
              <button
                onClick={onExpandToggle}
                className="p-1.5 rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition"
                aria-label="Toggle section inspector"
              >
                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Expanding visual timeline inspector */}
      {isExpanded && profile.sections.length > 0 && (
        <div className="mt-3.5 pt-3 border-t border-[var(--color-border)]/50 flex flex-col gap-2 animate-in slide-in-from-top-2 duration-200">
          <span className="text-[9px] uppercase tracking-wider text-[var(--color-text-muted)] font-bold mb-1 block">
            Sequence Blueprint:
          </span>
          <div className="flex flex-col gap-2.5">
            {profile.sections.map((sect, i) => (
              <div
                key={sect.id}
                className="flex items-center justify-between text-xs py-2 px-3 rounded-lg bg-[var(--color-surface-2)] border border-[var(--color-border)]/50"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-bold text-[var(--color-text-muted)] bg-[var(--color-surface-3)] px-1.5 py-0.5 rounded tabular">
                    #{i + 1}
                  </span>
                  <span className="font-semibold text-[var(--color-text)]">{sect.bpm} BPM</span>
                </div>
                <div className="flex gap-3 text-[10px] text-[var(--color-text-muted)] font-medium tabular">
                  <span>{sect.beatsPerBar} Beats</span>
                  <span>·</span>
                  <span>{sect.bars} Bars</span>
                  {sect.transitionType === "gradual" && (
                    <>
                      <span>·</span>
                      <span className="text-orange-400 font-bold uppercase tracking-wider text-[8px] bg-orange-400/10 px-1 rounded">
                        Gradual
                      </span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
