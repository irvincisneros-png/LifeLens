import { z } from "zod";
import { APP_VERSION } from "@/src/app/version";
import {
  defaultPreferences,
  LIFE_LENS_NAMESPACE,
  PREFERENCE_STORAGE_KEY,
  type Preferences,
} from "./preferences-model";

export { defaultPreferences, LIFE_LENS_NAMESPACE, PREFERENCE_STORAGE_KEY };
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;
export const MAX_IMPORT_DEPTH = 20;

export const preferencesSchema = z
  .object({
    reduceMotion: z.boolean(),
    lowGraphics: z.boolean(),
    textSize: z.enum(["default", "large"]),
  })
  .strict();

export const preferenceEnvelopeSchema = z
  .object({
    schema: z.literal("lifelens.preferences"),
    version: z.literal(1),
    applicationVersion: z.string().min(1).max(80),
    updatedAt: z.string().datetime({ offset: true }),
    data: preferencesSchema,
  })
  .strict();

export type PreferenceEnvelope = z.infer<typeof preferenceEnvelopeSchema>;

const legacyPreferenceEnvelopeSchema = z
  .object({
    version: z.literal(0),
    reduceMotion: z.boolean().optional(),
    lowGraphics: z.boolean().optional(),
    textSize: z.enum(["default", "large"]).optional(),
  })
  .strict();

export class PersistenceValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PersistenceValidationError";
  }
}

export function createPreferenceEnvelope(
  data: Preferences,
  now = new Date(),
): PreferenceEnvelope {
  return preferenceEnvelopeSchema.parse({
    schema: "lifelens.preferences",
    version: 1,
    applicationVersion: APP_VERSION,
    updatedAt: now.toISOString(),
    data,
  });
}

export function migratePreferenceEnvelope(value: unknown): PreferenceEnvelope {
  const current = preferenceEnvelopeSchema.safeParse(value);
  if (current.success) return current.data;

  const legacy = legacyPreferenceEnvelopeSchema.safeParse(value);
  if (legacy.success) {
    return createPreferenceEnvelope({
      reduceMotion: legacy.data.reduceMotion ?? false,
      lowGraphics: legacy.data.lowGraphics ?? false,
      textSize: legacy.data.textSize ?? "default",
    });
  }

  if (isRecord(value) && typeof value.version === "number" && value.version > 1) {
    throw new PersistenceValidationError(
      "This file was created by a newer version of LifeLens and cannot be imported safely.",
    );
  }

  throw new PersistenceValidationError(
    "The LifeLens preferences data is damaged or does not match the supported schema.",
  );
}

export function parsePreferenceImport(text: string): PreferenceEnvelope {
  const bytes = new TextEncoder().encode(text).byteLength;
  if (bytes > MAX_IMPORT_BYTES) {
    throw new PersistenceValidationError("The import is larger than the 2 MB safety limit.");
  }
  if (text.trim() === "") {
    throw new PersistenceValidationError("The import is empty.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    throw new PersistenceValidationError("The import is not valid JSON.");
  }

  assertSafeStructure(parsed);
  return migratePreferenceEnvelope(parsed);
}

export function exportPreferences(data: Preferences, now = new Date()): string {
  return JSON.stringify(createPreferenceEnvelope(data, now), null, 2);
}

function assertSafeStructure(value: unknown): void {
  const seen = new Set<object>();

  function visit(current: unknown, depth: number): void {
    if (depth > MAX_IMPORT_DEPTH) {
      throw new PersistenceValidationError("The import is nested too deeply to process safely.");
    }
    if (current === null || typeof current !== "object") return;
    if (seen.has(current)) {
      throw new PersistenceValidationError("The import contains a repeated object reference.");
    }
    seen.add(current);

    for (const key of Object.keys(current)) {
      if (key === "__proto__" || key === "prototype" || key === "constructor") {
        throw new PersistenceValidationError("The import contains a prohibited object key.");
      }
      visit((current as Record<string, unknown>)[key], depth + 1);
    }
  }

  visit(value, 0);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
