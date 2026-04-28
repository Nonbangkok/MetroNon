"use client";

import { useState } from "react";
import { Modal } from "./ui/Modal";
import { ThemeToggle } from "./ThemeToggle";
import { SoundSelector } from "./SoundSelector";
import { VolumeMixer } from "./VolumeMixer";
import { useMetronomeStore } from "@/store/metronomeStore";
import type { AudioEngine } from "@/engine/AudioEngine";

interface Props {
  open: boolean;
  onClose: () => void;
  engine: AudioEngine | null;
}

type NavigatorWithVibrate = Navigator & {
  vibrate?: (pattern: number | number[]) => boolean;
};

export function SettingsPanel({ open, onClose, engine }: Props) {
  const hapticEnabled = useMetronomeStore((s) => s.hapticEnabled);
  const setHaptic = useMetronomeStore((s) => s.setHaptic);
  const wakeLockEnabled = useMetronomeStore((s) => s.wakeLockEnabled);
  const setWakeLock = useMetronomeStore((s) => s.setWakeLock);
  const nonEmphasisEnabled = useMetronomeStore((s) => s.nonEmphasisEnabled);
  const setNonEmphasis = useMetronomeStore((s) => s.setNonEmphasis);

  // Feature detection — derive on render; no side effect needed.
  const [hapticSupported] = useState(() => {
    if (typeof navigator === "undefined") return true;
    return typeof (navigator as NavigatorWithVibrate).vibrate === "function";
  });
  const [wakeSupported] = useState(() => {
    if (typeof navigator === "undefined") return true;
    return "wakeLock" in navigator;
  });

  return (
    <Modal open={open} onClose={onClose} title="Settings" maxWidth="32rem">
      <div className="flex flex-col gap-6">
        <ThemeToggle />
        <SoundSelector engine={engine} />
        <VolumeMixer />

        <div className="flex flex-col gap-3 pt-2 border-t border-[var(--color-border)]">
          <h3 className="text-xs uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
            Behaviour
          </h3>
          <ToggleRow
            label="Vibration mode"
            description={
              hapticSupported
                ? "Vibrate on each beat"
                : "Vibration mode is not supported on this device"
            }
            checked={hapticEnabled}
            disabled={!hapticSupported}
            onChange={setHaptic}
            isWarning={!hapticSupported}
          />
          <ToggleRow
            label="Keep screen awake"
            description={
              wakeSupported
                ? "Prevents screen sleep while playing"
                : "Screen Wake Lock not supported on this browser"
            }
            checked={wakeLockEnabled}
            disabled={!wakeSupported}
            onChange={setWakeLock}
          />
          <ToggleRow
            label="No accent emphasis"
            description="Make the first beat sound exactly like other beats"
            checked={nonEmphasisEnabled}
            onChange={setNonEmphasis}
          />
        </div>
      </div>
    </Modal>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  disabled,
  onChange,
  isWarning,
}: {
  label: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (b: boolean) => void;
  isWarning?: boolean;
}) {
  return (
    <label
      className={`flex items-center justify-between gap-4 p-3 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] ${
        disabled ? "opacity-60" : "cursor-pointer hover:border-[var(--color-text-muted)]"
      }`}
    >
      <div>
        <div className="text-sm font-medium">{label}</div>
        {description && (
          <div
            className={`text-[11px] mt-0.5 ${
              isWarning ? "text-orange-500 font-medium" : "text-[var(--color-text-muted)]"
            }`}
          >
            {description}
          </div>
        )}
      </div>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 accent-[var(--color-accent)]"
      />
    </label>
  );
}
