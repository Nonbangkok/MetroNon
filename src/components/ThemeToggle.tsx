"use client";

import { Moon, Sun, Coffee } from "lucide-react";
import { THEMES, type ThemeId } from "@/constants/themes";
import { useMetronomeStore } from "@/store/metronomeStore";

const ICONS: Record<ThemeId, React.ComponentType<{ size?: number }>> = {
  midnight: Moon,
  studio: Coffee,
  daylight: Sun,
};

export function ThemeToggle() {
  const theme = useMetronomeStore((s) => s.theme);
  const setTheme = useMetronomeStore((s) => s.setTheme);
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-xs uppercase tracking-[0.2em] text-[var(--color-text-muted)]">Theme</h3>
      <div className="flex gap-1 p-1 bg-[var(--color-surface-2)] rounded-xl border border-[var(--color-border)]">
        {THEMES.map((t) => {
          const Icon = ICONS[t.id];
          const active = theme === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              aria-pressed={active}
              className={`flex-1 inline-flex items-center justify-center gap-2 h-9 px-3 rounded-lg text-xs font-medium transition ${
                active
                  ? "bg-[var(--color-accent)] text-white"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              }`}
            >
              <Icon size={14} />
              {t.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
