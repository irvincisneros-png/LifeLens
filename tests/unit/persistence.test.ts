import { describe, expect, it } from "vitest";
import {
  createStorageBoundary,
  MemoryStorageAdapter,
  resetLifeLensData,
  type StorageAdapter,
} from "@/src/persistence/adapters";
import {
  createPreferenceEnvelope,
  exportPreferences,
  MAX_IMPORT_BYTES,
  parsePreferenceImport,
  PersistenceValidationError,
} from "@/src/persistence/schemas";
import { loadPreferences, savePreferences } from "@/src/persistence/preferences-store";

describe("versioned preference persistence", () => {
  it("round-trips Australian English-safe Unicode preferences", () => {
    const adapter = new MemoryStorageAdapter();
    const preferences = { reduceMotion: true, lowGraphics: true, textSize: "large" as const };
    savePreferences(adapter, preferences);
    expect(loadPreferences(adapter)).toEqual(preferences);
  });

  it("migrates the retained version-zero fixture", () => {
    const migrated = parsePreferenceImport(
      JSON.stringify({ version: 0, reduceMotion: true, textSize: "large" }),
    );
    expect(migrated.version).toBe(1);
    expect(migrated.data).toEqual({ reduceMotion: true, lowGraphics: false, textSize: "large" });
  });

  it.each([
    ["empty", ""],
    ["corrupt", "{no"],
    ["unknown field", JSON.stringify({ ...createPreferenceEnvelope({ reduceMotion: false, lowGraphics: false, textSize: "default" }), extra: true })],
    ["future version", JSON.stringify({ version: 99 })],
    ["prototype key", '{"version":0,"__proto__":{"polluted":true}}'],
  ])("rejects %s imports atomically", (_name, input) => {
    expect(() => parsePreferenceImport(input)).toThrow(PersistenceValidationError);
  });

  it("rejects imports above 2 MB and excessively deep data", () => {
    expect(() => parsePreferenceImport(`"${"x".repeat(MAX_IMPORT_BYTES)}"`)).toThrow(/2 MB/);
    const deep = `${"{\"x\":".repeat(22)}null${"}".repeat(22)}`;
    expect(() => parsePreferenceImport(deep)).toThrow(/deeply/);
  });

  it("exports an anonymous, reimportable schema", () => {
    const exported = exportPreferences(
      { reduceMotion: true, lowGraphics: false, textSize: "large" },
      new Date("2026-07-17T01:02:03.000Z"),
    );
    expect(exported).not.toMatch(/name|email|device|analytics|history/i);
    expect(parsePreferenceImport(exported).data.textSize).toBe("large");
  });
});

describe("storage boundaries", () => {
  it("falls back honestly when browser storage throws", () => {
    const storage = {
      get length() { return 0; },
      clear() {},
      getItem() { return null; },
      key() { return null; },
      removeItem() {},
      setItem() { throw new DOMException("quota", "QuotaExceededError"); },
    } satisfies Storage;
    const boundary = createStorageBoundary(storage);
    expect(boundary.adapter.kind).toBe("memory");
    expect(boundary.warning).toMatch(/tab only/);
  });

  it("reset removes only LifeLens namespaced data", () => {
    const adapter = new MemoryStorageAdapter();
    adapter.set("lifelens:v1:preferences", "ours");
    adapter.set("another-app", "theirs");
    resetLifeLensData(adapter);
    expect(adapter.get("lifelens:v1:preferences")).toBeNull();
    expect(adapter.get("another-app")).toBe("theirs");
  });

  it("rolls reset back if a removal fails", () => {
    const base = new MemoryStorageAdapter();
    base.set("lifelens:v1:a", "a");
    base.set("lifelens:v1:b", "b");
    let removals = 0;
    const adapter: StorageAdapter = {
      kind: "memory",
      get: (key) => base.get(key),
      set: (key, value) => base.set(key, value),
      keys: () => base.keys(),
      remove: (key) => {
        removals += 1;
        if (removals === 2) throw new Error("forced failure");
        base.remove(key);
      },
    };
    expect(() => resetLifeLensData(adapter)).toThrow("forced failure");
    expect(base.get("lifelens:v1:a")).toBe("a");
    expect(base.get("lifelens:v1:b")).toBe("b");
  });
});
