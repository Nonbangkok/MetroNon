import type { SongProfile } from "@/engine/types";
import { isValidSongProfile } from "./validators";

interface ExportPayload {
  app: "metronon";
  version: 1;
  exportedAt: number;
  profiles: SongProfile[];
}

export function exportProfiles(profiles: SongProfile[]): void {
  const payload: ExportPayload = {
    app: "metronon",
    version: 1,
    exportedAt: Date.now(),
    profiles,
  };
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `metronon-profiles-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function importProfilesFromFile(
  file: File,
): Promise<SongProfile[]> {
  const text = await file.text();
  const parsed: unknown = JSON.parse(text);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Invalid file: not a JSON object");
  }
  const obj = parsed as Partial<ExportPayload>;
  if (obj.app !== "metronon") {
    throw new Error("Invalid file: not a MetroNon export");
  }
  if (!Array.isArray(obj.profiles)) {
    throw new Error("Invalid file: missing profiles array");
  }
  const valid = obj.profiles.filter(isValidSongProfile);
  if (valid.length === 0) {
    throw new Error("No valid profiles found in file");
  }
  return valid;
}
