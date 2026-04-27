export type ThemeId = "midnight" | "studio" | "daylight";

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  description: string;
  scheme: "dark" | "light";
}

export const THEMES: ThemeMeta[] = [
  { id: "midnight", label: "Midnight", description: "Cool dark — default", scheme: "dark" },
  { id: "studio", label: "Studio", description: "Warm dark — late practice", scheme: "dark" },
  { id: "daylight", label: "Daylight", description: "Bright — stage / day use", scheme: "light" },
];
