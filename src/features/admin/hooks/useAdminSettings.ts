
"use client";

import { useSyncExternalStore } from "react";

import {
  defaultAdminSettings,
  type AdminSettingsData,
} from "../types/settings";

const STORAGE_KEY =
  "optik-abc-admin-settings-v1";

const SETTINGS_EVENT =
  "optik-admin-settings-changed";

let cachedRaw: string | null | undefined;

let cachedSettings: AdminSettingsData =
  defaultAdminSettings;

function getServerSnapshot() {
  return defaultAdminSettings;
}

function getSnapshot(): AdminSettingsData {
  if (typeof window === "undefined") {
    return defaultAdminSettings;
  }

  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY);

    if (raw === cachedRaw) {
      return cachedSettings;
    }

    if (!raw) {
      cachedRaw = raw;
      cachedSettings = defaultAdminSettings;

      return cachedSettings;
    }

    const parsed = JSON.parse(raw);

    cachedSettings = {
      store: {
        ...defaultAdminSettings.store,
        ...parsed.store,
      },

      profile: {
        ...defaultAdminSettings.profile,
        ...parsed.profile,
      },

      operatingHours: {
        ...defaultAdminSettings.operatingHours,
        ...parsed.operatingHours,
      },

      notifications: {
        ...defaultAdminSettings.notifications,
        ...parsed.notifications,
      },

      system: {
        ...defaultAdminSettings.system,
        ...parsed.system,
      },
    };

    cachedRaw = raw;

    return cachedSettings;
  } catch {
    return defaultAdminSettings;
  }
}

function subscribe(
  callback: () => void
) {
  window.addEventListener(
    "storage",
    callback
  );

  window.addEventListener(
    SETTINGS_EVENT,
    callback
  );

  return () => {
    window.removeEventListener(
      "storage",
      callback
    );

    window.removeEventListener(
      SETTINGS_EVENT,
      callback
    );
  };
}

export function useAdminSettings() {
  const settings = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const saveSettings = (
    data: AdminSettingsData
  ): boolean => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(data)
      );

      window.dispatchEvent(
        new Event(SETTINGS_EVENT)
      );

      return true;
    } catch {
      return false;
    }
  };

  const resetSettings = (): boolean => {
    try {
      window.localStorage.removeItem(
        STORAGE_KEY
      );

      window.dispatchEvent(
        new Event(SETTINGS_EVENT)
      );

      return true;
    } catch {
      return false;
    }
  };

  return {
    settings,
    saveSettings,
    resetSettings,
  };
}
