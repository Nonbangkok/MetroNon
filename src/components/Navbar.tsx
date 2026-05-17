"use client";

import { Gauge, ListMusic, Music, Settings as SettingsIcon, Trophy } from "lucide-react";
import { useMetronomeStore } from "@/store/metronomeStore";

interface Props {
  onSettingsOpen: () => void;
}

export function Navbar({ onSettingsOpen }: Props) {
  const activeView = useMetronomeStore((s) => s.activeView);
  const setActiveView = useMetronomeStore((s) => s.setActiveView);

  return (
    <nav className="h-14 flex items-center px-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] shrink-0 relative">
      {/* Left: page tabs */}
      <div className="flex items-center gap-1">
        <NavButton
          icon={<Gauge size={18} />}
          active={activeView === "metronome"}
          onClick={() => setActiveView("metronome")}
          label="Metronome"
        />
        <NavButton
          icon={<ListMusic size={18} />}
          active={activeView === "sequence"}
          onClick={() => setActiveView("sequence")}
          label="Sequence"
        />
        <NavButton
          icon={<Trophy size={18} />}
          active={activeView === "game"}
          onClick={() => setActiveView("game")}
          label="Groove Game"
        />
      </div>

      {/* Right: action buttons */}
      <div className="ml-auto flex items-center gap-1">
        <NavButton
          icon={<Music size={18} />}
          active={activeView === "profiles"}
          onClick={() => setActiveView("profiles")}
          label="Profiles"
        />
        <NavButton
          icon={<SettingsIcon size={18} />}
          onClick={onSettingsOpen}
          label="Settings"
        />
      </div>

      {/* Center: Title (absolute position for true centering) */}
      <h1 className="absolute left-1/2 -translate-x-1/2 text-sm font-semibold tracking-[0.32em] pointer-events-none select-none">
        METRONON
      </h1>
    </nav>
  );
}

function NavButton({
  icon,
  active,
  onClick,
  label,
}: {
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`h-10 w-10 rounded-lg flex items-center justify-center transition ${
        active
          ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)] border border-[var(--color-accent)]"
          : "text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-2)] border border-transparent"
      }`}
    >
      {icon}
    </button>
  );
}
