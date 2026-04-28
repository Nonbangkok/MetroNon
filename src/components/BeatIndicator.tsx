"use client";

interface Props {
  beatsPerBar: number;
  currentBeat: number;
  isPlaying: boolean;
}

export function BeatIndicator({ beatsPerBar, currentBeat, isPlaying }: Props) {
  // Cap visual indicators at 12 to keep the row legible; otherwise wrap.
  const wrap = beatsPerBar > 12;
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-[clamp(0.25rem,0.6vmin,0.75rem)] max-w-md mx-auto"
      role="group"
      aria-label="Beat indicators"
    >
      {Array.from({ length: beatsPerBar }).map((_, i) => {
        const active = isPlaying && i === currentBeat;
        const isAccent = i === 0;
        return (
          <span
            key={i}
            aria-label={`Beat ${i + 1}`}
            data-active={active}
            className={`
              inline-block rounded-full transition-colors duration-75
              ${
                active
                  ? isAccent
                    ? "bg-[var(--color-accent)] shadow-[0_0_12px_var(--color-accent)] scale-125"
                    : "bg-[var(--color-text)] scale-110"
                  : isAccent
                    ? "bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/40"
                    : "bg-[var(--color-beat-dim)]"
              }
            `}
            style={{
              transitionProperty: "background-color, transform, box-shadow",
              width: wrap ? "clamp(0.4rem, 1vmin, 0.8rem)" : "clamp(0.75rem, 2vmin, 1.5rem)",
              height: wrap ? "clamp(0.4rem, 1vmin, 0.8rem)" : "clamp(0.75rem, 2vmin, 1.5rem)",
            }}
          />
        );
      })}
    </div>
  );
}
