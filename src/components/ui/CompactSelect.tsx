"use client";

interface Props<T extends string | number> {
  label: string;
  value: T;
  onChange: (v: string) => void;
  options: { value: T; label: string }[];
}

export function CompactSelect<T extends string | number>({
  label,
  value,
  onChange,
  options,
}: Props<T>) {
  return (
    <label className="flex flex-col items-center gap-0.5">
      <span className="text-[9px] uppercase tracking-wider text-[var(--color-text-muted)]">
        {label}
      </span>
      <select
        value={String(value)}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg px-3 text-xs text-[var(--color-text)] focus:outline-none focus:border-[var(--color-accent)] appearance-none cursor-pointer"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238a8f97' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 8px center",
          paddingRight: "1.75rem",
        }}
      >
        {options.map((o) => (
          <option key={String(o.value)} value={String(o.value)}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
