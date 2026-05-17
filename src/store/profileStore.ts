import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SongProfile } from "@/engine/types";

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

interface ProfileStore {
  profiles: SongProfile[];
  activeId: string | null;

  saveAs: (name: string, snapshot: Omit<SongProfile, "id" | "name" | "createdAt" | "updatedAt">) => SongProfile;
  overwrite: (id: string, snapshot: Omit<SongProfile, "id" | "name" | "createdAt" | "updatedAt">) => void;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
  setActive: (id: string | null) => void;
  importMany: (incoming: SongProfile[]) => number;
  reorder: (from: number, to: number) => void;
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set, get) => ({
      profiles: [],
      activeId: null,

      reorder: (from, to) => {
        const list = [...get().profiles];
        if (from < 0 || from >= list.length || to < 0 || to >= list.length) return;
        const [item] = list.splice(from, 1);
        list.splice(to, 0, item);
        set({ profiles: list });
      },

      saveAs: (name, snapshot) => {
        const profile: SongProfile = {
          ...snapshot,
          id: newId(),
          name,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set({ profiles: [...get().profiles, profile], activeId: profile.id });
        return profile;
      },

      overwrite: (id, snapshot) =>
        set({
          profiles: get().profiles.map((p) =>
            p.id === id ? { ...p, ...snapshot, updatedAt: Date.now() } : p,
          ),
        }),

      rename: (id, name) =>
        set({
          profiles: get().profiles.map((p) =>
            p.id === id ? { ...p, name, updatedAt: Date.now() } : p,
          ),
        }),

      remove: (id) => {
        const next = get().profiles.filter((p) => p.id !== id);
        set({
          profiles: next,
          activeId: get().activeId === id ? null : get().activeId,
        });
      },

      setActive: (id) => set({ activeId: id }),

      importMany: (incoming) => {
        const existing = get().profiles;
        const known = new Set(existing.map((p) => p.id));
        const toAdd = incoming.filter((p) => !known.has(p.id));
        set({ profiles: [...existing, ...toAdd] });
        return toAdd.length;
      },
    }),
    { name: "metronon-profiles", version: 1 },
  ),
);
