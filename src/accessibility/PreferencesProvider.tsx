"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createStorageBoundary,
  MemoryStorageAdapter,
  type StorageAdapter,
} from "@/src/persistence/adapters";
import {
  defaultPreferences,
  type Preferences,
} from "@/src/persistence/preferences-model";
import {
  loadPreferences,
  savePreferences,
} from "@/src/persistence/preferences-store";

type PreferenceContextValue = Readonly<{
  preferences: Preferences;
  warning: string | null;
  update: (patch: Partial<Preferences>) => void;
}>;

const PreferenceContext = createContext<PreferenceContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [warning, setWarning] = useState<string | null>(null);
  const [adapter, setAdapter] = useState<StorageAdapter>(
    () => new MemoryStorageAdapter(),
  );

  useEffect(() => {
    let browserStorage: Storage | undefined;
    try {
      browserStorage = window.localStorage;
    } catch {
      browserStorage = undefined;
    }
    const boundary = createStorageBoundary(browserStorage);
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setAdapter(boundary.adapter);
      setWarning(boundary.warning);
      setPreferences(loadPreferences(boundary.adapter));
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = preferences.reduceMotion
      ? "reduced"
      : "standard";
    document.documentElement.dataset.graphics = preferences.lowGraphics
      ? "low"
      : "standard";
    document.documentElement.dataset.textSize = preferences.textSize;
  }, [preferences]);

  const update = useCallback(
    (patch: Partial<Preferences>) => {
      setPreferences((current) => {
        const next = { ...current, ...patch };
        try {
          savePreferences(adapter, next);
        } catch {
          const memory = new MemoryStorageAdapter();
          savePreferences(memory, next);
          setAdapter(memory);
          setWarning(
            "Persistent storage stopped working. Your current choices remain available in this tab only.",
          );
        }
        return next;
      });
    },
    [adapter],
  );

  const value = useMemo(
    () => ({ preferences, warning, update }),
    [preferences, update, warning],
  );

  return (
    <PreferenceContext.Provider value={value}>
      {children}
    </PreferenceContext.Provider>
  );
}

export function usePreferences(): PreferenceContextValue {
  const value = useContext(PreferenceContext);
  if (!value) throw new Error("usePreferences must be used inside PreferencesProvider");
  return value;
}
