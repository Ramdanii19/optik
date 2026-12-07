"use client";

import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import type { Settings, StoreProfile } from "../types/settings";

export function useAdminSettings() {
  const { settings, update, notify } = useAdmin();
  const [draft, setDraft] = useState<Settings>(settings);

  return {
    draft,
    dirty: JSON.stringify(draft) !== JSON.stringify(settings),
    setProfile: (key: keyof StoreProfile, value: string) =>
      setDraft((d) => ({ ...d, profile: { ...d.profile, [key]: value } })),
    toggle: (key: Exclude<keyof Settings, "profile">) => setDraft((d) => ({ ...d, [key]: !d[key] })),
    save: () => {
      update(() => ({ settings: draft }));
      notify("Perubahan pengaturan disimpan.");
    },
    reset: () => {
      setDraft(settings);
      notify("Perubahan yang belum disimpan dibatalkan.");
    },
  };
}