"use client";

import { Download, Pencil, Trash2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { Modal } from "./ui/Modal";
import { useProfileStore } from "@/store/profileStore";
import { useMetronomeStore } from "@/store/metronomeStore";
import { exportProfiles, importProfilesFromFile } from "@/utils/exportImport";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function ProfileModal({ open, onClose }: Props) {
  const profiles = useProfileStore((s) => s.profiles);
  const saveAs = useProfileStore((s) => s.saveAs);
  const remove = useProfileStore((s) => s.remove);
  const rename = useProfileStore((s) => s.rename);
  const importMany = useProfileStore((s) => s.importMany);

  const loadSettings = useMetronomeStore((s) => s.loadSettings);
  const snapshot = useMetronomeStore.getState;

  const [name, setName] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter a name");
      return;
    }
    const s = snapshot();
    saveAs(trimmed, {
      settings: {
        bpm: s.bpm,
        beatsPerBar: s.beatsPerBar,
        subdivision: s.subdivision,
        soundId: s.soundId,
        volume: s.volume,
        hapticEnabled: s.hapticEnabled,
      },
      sections: s.sections,
      sequenceEnabled: s.sequenceEnabled,
    });
    setName("");
    setError(null);
    setInfo(`Saved "${trimmed}"`);
  };

  const onLoad = (id: string) => {
    const p = profiles.find((x) => x.id === id);
    if (!p) return;
    loadSettings({
      bpm: p.settings.bpm,
      beatsPerBar: p.settings.beatsPerBar,
      subdivision: p.settings.subdivision,
      soundId: p.settings.soundId,
      volume: p.settings.volume,
      hapticEnabled: p.settings.hapticEnabled,
      sections: p.sections,
      sequenceEnabled: p.sequenceEnabled,
    });
    setInfo(`Loaded "${p.name}"`);
    onClose();
  };

  const onImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const incoming = await importProfilesFromFile(file);
      const added = importMany(incoming);
      setInfo(`Imported ${added} profile${added === 1 ? "" : "s"}`);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Song Profiles" maxWidth="36rem">
      <div className="flex flex-col gap-4">
        {/* Save current */}
        <div className="flex flex-col gap-2 p-3 bg-[var(--color-surface-2)] rounded-xl border border-[var(--color-border)]">
          <h3 className="text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
            Save current settings
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Name (e.g. Smells Like Teen Spirit)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSave()}
              className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--color-accent)]"
            />
            <button
              onClick={onSave}
              className="px-4 rounded-lg bg-[var(--color-accent)] text-white text-sm font-medium hover:opacity-90"
            >
              Save
            </button>
          </div>
        </div>

        {/* Profile list */}
        <div className="flex flex-col gap-2">
          <h3 className="text-xs uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
            Saved ({profiles.length})
          </h3>
          {profiles.length === 0 ? (
            <p className="text-xs text-[var(--color-text-muted)] py-4 text-center">
              No profiles yet.
            </p>
          ) : (
            <ul className="flex flex-col gap-1.5 max-h-72 overflow-y-auto">
              {profiles.map((p) => (
                <li
                  key={p.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--color-surface-2)] border border-[var(--color-border)]"
                >
                  {renaming === p.id ? (
                    <>
                      <input
                        autoFocus
                        type="text"
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            const t = renameDraft.trim();
                            if (t) rename(p.id, t);
                            setRenaming(null);
                          } else if (e.key === "Escape") {
                            setRenaming(null);
                          }
                        }}
                        className="flex-1 bg-[var(--color-surface)] border border-[var(--color-border)] rounded px-2 py-1 text-sm focus:outline-none focus:border-[var(--color-accent)]"
                      />
                      <button
                        onClick={() => setRenaming(null)}
                        className="p-1 text-[var(--color-text-muted)]"
                        aria-label="Cancel rename"
                      >
                        <X size={14} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => onLoad(p.id)}
                        className="flex-1 text-left"
                        aria-label={`Load profile ${p.name}`}
                      >
                        <div className="text-sm font-medium">{p.name}</div>
                        <div className="text-[10px] text-[var(--color-text-muted)] tabular">
                          {p.settings.bpm} BPM · {p.settings.beatsPerBar}/4 ·{" "}
                          {p.sections.length} section{p.sections.length === 1 ? "" : "s"}
                        </div>
                      </button>
                      <button
                        onClick={() => {
                          setRenaming(p.id);
                          setRenameDraft(p.name);
                        }}
                        aria-label={`Rename ${p.name}`}
                        className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${p.name}"?`)) remove(p.id);
                        }}
                        aria-label={`Delete ${p.name}`}
                        className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-danger)]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Export / Import */}
        <div className="flex gap-2 pt-2 border-t border-[var(--color-border)]">
          <button
            onClick={() => exportProfiles(profiles)}
            disabled={profiles.length === 0}
            className="flex-1 inline-flex items-center justify-center gap-2 h-9 rounded-lg border border-[var(--color-border)] text-sm hover:border-[var(--color-accent)] disabled:opacity-50"
          >
            <Download size={14} /> Export JSON
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex-1 inline-flex items-center justify-center gap-2 h-9 rounded-lg border border-[var(--color-border)] text-sm hover:border-[var(--color-accent)]"
          >
            <Upload size={14} /> Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={onImport}
          />
        </div>

        {error && (
          <p className="text-xs text-[var(--color-danger)]">{error}</p>
        )}
        {info && !error && (
          <p className="text-xs text-[var(--color-success)]">{info}</p>
        )}
      </div>
    </Modal>
  );
}
