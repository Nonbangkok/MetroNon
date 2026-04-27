import { SUBDIVISIONS } from "@/engine/types";
import type { Section, SongProfile, SubdivisionType } from "@/engine/types";
import { SOUND_BY_ID } from "@/constants/sounds";

const isSubdivision = (x: unknown): x is SubdivisionType =>
  typeof x === "string" && x in SUBDIVISIONS;

const isSection = (x: unknown): x is Section => {
  if (typeof x !== "object" || x === null) return false;
  const s = x as Record<string, unknown>;
  return (
    typeof s.id === "string" &&
    typeof s.bpm === "number" &&
    typeof s.bars === "number" &&
    typeof s.beatsPerBar === "number" &&
    isSubdivision(s.subdivision) &&
    (s.transitionType === "instant" || s.transitionType === "gradual")
  );
};

export function isValidSongProfile(x: unknown): x is SongProfile {
  if (typeof x !== "object" || x === null) return false;
  const p = x as Record<string, unknown>;
  if (typeof p.id !== "string" || typeof p.name !== "string") return false;
  if (typeof p.createdAt !== "number") return false;
  if (typeof p.settings !== "object" || p.settings === null) return false;
  const s = p.settings as Record<string, unknown>;
  if (typeof s.bpm !== "number" || typeof s.beatsPerBar !== "number") return false;
  if (!isSubdivision(s.subdivision)) return false;
  if (typeof s.soundId !== "string" || !(s.soundId in SOUND_BY_ID)) return false;
  if (typeof s.volume !== "object" || s.volume === null) return false;
  if (!Array.isArray(p.sections)) return false;
  if (!p.sections.every(isSection)) return false;
  return true;
}
