"use client";

import { useEffect } from "react";
import { useMetronomeStore } from "@/store/metronomeStore";

/**
 * Applies the selected theme to <html> as `data-theme=...`.
 * Reads from the persisted store after hydration to avoid SSR mismatch.
 */
export function ThemeBootstrap() {
  const theme = useMetronomeStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return null;
}
