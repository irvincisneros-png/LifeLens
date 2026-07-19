import type { StorageAdapter } from "./adapters";
import { APP_VERSION } from "@/src/app/version";
import {
  defaultPreferences,
  PREFERENCE_STORAGE_KEY,
  type Preferences,
} from "./preferences-model";

export function loadPreferences(adapter: StorageAdapter): Preferences {
  const raw = adapter.get(PREFERENCE_STORAGE_KEY);
  if (raw === null) return defaultPreferences;

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed) || parsed.schema !== "lifelens.preferences" || parsed.version !== 1) {
      return defaultPreferences;
    }
    const data = parsed.data;
    if (!isRecord(data)) return defaultPreferences;
    if (
      typeof data.reduceMotion !== "boolean" ||
      typeof data.lowGraphics !== "boolean" ||
      (data.textSize !== "default" && data.textSize !== "large")
    ) {
      return defaultPreferences;
    }
    return {
      reduceMotion: data.reduceMotion,
      lowGraphics: data.lowGraphics,
      textSize: data.textSize,
    };
  } catch {
    return defaultPreferences;
  }
}

export function savePreferences(adapter: StorageAdapter, value: Preferences): void {
  const envelope = {
    schema: "lifelens.preferences",
    version: 1,
    applicationVersion: APP_VERSION,
    updatedAt: new Date().toISOString(),
    data: value,
  } as const;
  adapter.set(PREFERENCE_STORAGE_KEY, JSON.stringify(envelope));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
