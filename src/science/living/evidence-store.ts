import { APP_VERSION } from "@/src/app/version";
import { progressSessionAuthorityActive } from "@/src/progress/storage-authority";
import {
  LIVING_OUTCOME,
  isCaseSortEvidenceResponse,
  isCerEvidenceResponse,
  livingEvidenceFingerprint,
  type CaseSortEvidenceResponse,
  type CerEvidenceResponse,
} from "./evidence-engine";

export const LIVING_EVIDENCE_KEY = "lifelens:v1:living-evidence";
export const LIVING_EVIDENCE_SESSION_KEY = "lifelens:v1:living-evidence:session";
export const MAX_LIVING_EVIDENCE_BYTES = 2 * 1024 * 1024;
export type LivingEvidenceKind = "case-sort" | "cer";
export type LivingEvidenceRecord = Readonly<{
  id: string;
  outcome: typeof LIVING_OUTCOME;
  kind: LivingEvidenceKind;
  createdAt: string;
  response: CaseSortEvidenceResponse | CerEvidenceResponse;
}>;
export type LivingEvidenceEnvelope = Readonly<{
  schema: "lifelens.living-evidence";
  version: 1;
  applicationVersion: string;
  updatedAt: string;
  records: readonly LivingEvidenceRecord[];
}>;
export type LivingEvidenceLoad = Readonly<{ records: readonly LivingEvidenceRecord[]; tier: "persistent" | "session" | "memory"; warning: string | null }>;
export type LivingEvidenceSave = Readonly<{ records: readonly LivingEvidenceRecord[]; tier: "persistent" | "session" | "memory" | "duplicate" | "invalid"; warning: string | null }>;
type BrowserStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function createLivingEvidenceRecord(kind: LivingEvidenceKind, response: CaseSortEvidenceResponse | CerEvidenceResponse, now = new Date()): LivingEvidenceRecord {
  const prefix = kind === "case-sort" ? "living-sort" : "living-cer";
  return { id: `${prefix}-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`, outcome: LIVING_OUTCOME, kind, createdAt: now.toISOString(), response };
}

export function createLivingEvidenceEnvelope(records: readonly LivingEvidenceRecord[], now = new Date()): LivingEvidenceEnvelope {
  if (!plainArray(records) || !records.every(isValidLivingEvidenceRecord) || !uniqueIds(records)) throw new Error("Living evidence contains an invalid or repeated record ID.");
  return { schema: "lifelens.living-evidence", version: 1, applicationVersion: APP_VERSION, updatedAt: now.toISOString(), records };
}

export function readLivingEvidence(persistent: BrowserStorage, session: BrowserStorage): LivingEvidenceLoad {
  const local = progressSessionAuthorityActive(session) ? { ok: false, bad: false, records: [] } : readOne(persistent, LIVING_EVIDENCE_KEY);
  if (local.ok) return { records: local.records, tier: "persistent", warning: null };
  const temporary = readOne(session, LIVING_EVIDENCE_SESSION_KEY);
  if (temporary.ok) return { records: temporary.records, tier: "session", warning: "Persistent storage is unavailable. Living-things evidence is available for this browser session only; export it before closing LifeLens." };
  if (local.bad || temporary.bad) return { records: [], tier: "memory", warning: "Saved living-things evidence could not be read. Invalid saved content was ignored." };
  return { records: [], tier: "persistent", warning: null };
}

export function appendLivingEvidence(current: readonly LivingEvidenceRecord[], record: LivingEvidenceRecord, persistent: BrowserStorage, session: BrowserStorage, now = new Date()): LivingEvidenceSave {
  try {
    if (!plainArray(current) || !current.every(isValidLivingEvidenceRecord) || !uniqueIds(current) || !isValidLivingEvidenceRecord(record) || current.some((item) => item.id === record.id)) return { records: plainArray(current) ? current : [], tier: "invalid", warning: "Living evidence was not saved because its structure is invalid." };
    if (current.some((item) => item.kind === record.kind && livingEvidenceRecordFingerprint(item) === livingEvidenceRecordFingerprint(record))) return { records: current, tier: "duplicate", warning: null };
    const records = record.kind === "case-sort" ? [...current.filter((item) => item.kind !== "case-sort"), record] : [...current, record];
    const result = writeWithFallback(records, persistent, session, now);
    return { records, ...result };
  } catch { return { records: plainArray(current) ? current : [], tier: "invalid", warning: "Living evidence was not saved because it could not be validated safely." }; }
}

/** Rewrites every reachable living-evidence store, rolling back all of them if one write fails. */
export function replaceLivingEvidence(records: readonly LivingEvidenceRecord[], persistent: BrowserStorage, session: BrowserStorage, now = new Date()): LivingEvidenceSave {
  try {
    if (!plainArray(records) || !records.every(isValidLivingEvidenceRecord) || !uniqueIds(records)) return { records: plainArray(records) ? records : [], tier: "invalid", warning: "Living evidence was not changed because the requested records are invalid." };
    const encoded = JSON.stringify(createLivingEvidenceEnvelope(records, now));
    if (new TextEncoder().encode(encoded).byteLength > MAX_LIVING_EVIDENCE_BYTES) return { records, tier: "invalid", warning: "Living evidence exceeds the 2 MB safety limit." };
    if (progressSessionAuthorityActive(session)) {
      const temporary = snapshot(session, LIVING_EVIDENCE_SESSION_KEY, "session");
      if (!temporary) return { records, tier: "memory", warning: "The session-authoritative store is unavailable. Living evidence remains only while this tab stays open." };
      try {
        session.setItem(LIVING_EVIDENCE_SESSION_KEY, encoded);
        return { records, tier: "session", warning: "A complete session-authoritative progress set is active. Living-things evidence is saved for this browser session; export before closing LifeLens." };
      } catch {
        return { records, tier: "memory", warning: "The session-authoritative store is unavailable. Living evidence remains only while this tab stays open." };
      }
    }
    const targets = [snapshot(persistent, LIVING_EVIDENCE_KEY, "persistent"), snapshot(session, LIVING_EVIDENCE_SESSION_KEY, "session")].filter((item): item is Snapshot => Boolean(item));
    if (!targets.length) return { records, tier: "memory", warning: "Browser storage is unavailable. Living evidence changed only in this tab's memory." };
    try { for (const target of targets) target.storage.setItem(target.key, encoded); }
    catch {
      let restored = true;
      for (const target of targets) try { if (target.previous === null) target.storage.removeItem(target.key); else target.storage.setItem(target.key, target.previous); } catch { restored = false; }
      return { records, tier: "invalid", warning: restored ? "Living evidence was not changed because every reachable store could not be rewritten safely." : "Living evidence could not be reconciled across stores. Reload and export before trying again." };
    }
    return { records, tier: targets.some((item) => item.tier === "persistent") ? "persistent" : "session", warning: null };
  } catch { return { records: plainArray(records) ? records : [], tier: "invalid", warning: "Living evidence was not changed because it could not be validated safely." }; }
}

export function exportLivingEvidence(records: readonly LivingEvidenceRecord[], now = new Date()): string {
  return JSON.stringify(createLivingEvidenceEnvelope(records, now), null, 2);
}

export function parseLivingEvidenceImport(text: string): readonly LivingEvidenceRecord[] {
  if (new TextEncoder().encode(text).byteLength > MAX_LIVING_EVIDENCE_BYTES) throw new Error("The living-evidence import is larger than the 2 MB safety limit.");
  if (!text.trim()) throw new Error("The living-evidence import is empty.");
  let value: unknown;
  try { value = JSON.parse(text); } catch { throw new Error("The living-evidence import is not valid JSON."); }
  try { assertSafe(value); } catch { throw new Error("The living-evidence import has an unsafe or overly deep structure."); }
  if (!isEnvelope(value)) throw new Error("The living-evidence import does not match the released schema and version.");
  return value.records;
}

export function isValidLivingEvidenceRecord(value: unknown): value is LivingEvidenceRecord {
  try {
    if (!object(value) || !exactKeys(value, ["id", "outcome", "kind", "createdAt", "response"]) || !boundedId(value.id) || value.outcome !== LIVING_OUTCOME || !iso(value.createdAt) || !object(value.response)) return false;
    return value.kind === "case-sort" ? isCaseSortEvidenceResponse(value.response) : value.kind === "cer" && isCerEvidenceResponse(value.response);
  } catch { return false; }
}

export function livingEvidenceRecordFingerprint(record: LivingEvidenceRecord): string { return `${record.kind}|${livingEvidenceFingerprint(record.response)}`; }

function writeWithFallback(records: readonly LivingEvidenceRecord[], persistent: BrowserStorage, session: BrowserStorage, now: Date): Pick<LivingEvidenceSave, "tier" | "warning"> {
  const encoded = JSON.stringify(createLivingEvidenceEnvelope(records, now));
  if (new TextEncoder().encode(encoded).byteLength > MAX_LIVING_EVIDENCE_BYTES) return { tier: "memory", warning: "Living evidence exceeds the 2 MB limit and remains only in this tab's memory." };
  if (progressSessionAuthorityActive(session)) {
    try {
      session.setItem(LIVING_EVIDENCE_SESSION_KEY, encoded);
      return { tier: "session", warning: "A complete session-authoritative progress set is active. Living-things evidence is saved for this browser session; export before closing LifeLens." };
    } catch {
      return { tier: "memory", warning: "The session-authoritative store is unavailable. Living evidence remains only while this tab stays open." };
    }
  }
  const local = snapshot(persistent, LIVING_EVIDENCE_KEY, "persistent");
  const temporary = snapshot(session, LIVING_EVIDENCE_SESSION_KEY, "session");
  const restore = (targets: readonly Snapshot[]): boolean => {
    let restored = true;
    for (const target of targets) try { if (target.previous === null) target.storage.removeItem(target.key); else target.storage.setItem(target.key, target.previous); } catch { restored = false; }
    return restored;
  };
  if (local) {
    const targets = temporary ? [local, temporary] : [local];
    try {
      for (const target of targets) target.storage.setItem(target.key, encoded);
      return { tier: "persistent", warning: null };
    } catch {
      const restored = restore(targets);
      if (!restored) return { tier: "memory", warning: "Living evidence could not be reconciled across reachable stores. Reload and export before trying again." };
      // A genuinely unavailable persistent store may still permit an isolated,
      // snapshotted session fallback. It receives the current envelope, never a stale one.
      if (temporary) {
        try { temporary.storage.setItem(temporary.key, encoded); return { tier: "session", warning: "Persistent storage is unavailable. Living evidence is saved for this browser session only; export it before closing LifeLens." }; }
        catch { try { restore([temporary]); } catch { /* best effort; state remains memory-only */ } }
      }
    }
  } else if (temporary) {
    try { temporary.storage.setItem(temporary.key, encoded); return { tier: "session", warning: "Persistent storage is unavailable. Living evidence is saved for this browser session only; export it before closing LifeLens." }; }
    catch { try { restore([temporary]); } catch { /* best effort; state remains memory-only */ } }
  }
  return { tier: "memory", warning: "Browser storage is unavailable. Living evidence remains only while this tab stays open." };
}
function readOne(storage: BrowserStorage, key: string): { ok: boolean; bad: boolean; records: readonly LivingEvidenceRecord[] } {
  try {
    const raw = storage.getItem(key); if (!raw) return { ok: false, bad: false, records: [] };
    if (new TextEncoder().encode(raw).byteLength > MAX_LIVING_EVIDENCE_BYTES) return { ok: false, bad: true, records: [] };
    const value: unknown = JSON.parse(raw); assertSafe(value);
    return isEnvelope(value) ? { ok: true, bad: false, records: value.records } : { ok: false, bad: true, records: [] };
  } catch { return { ok: false, bad: true, records: [] }; }
}
function isEnvelope(value: unknown): value is LivingEvidenceEnvelope {
  try { return object(value) && exactKeys(value, ["schema", "version", "applicationVersion", "updatedAt", "records"]) && value.schema === "lifelens.living-evidence" && value.version === 1 && typeof value.applicationVersion === "string" && value.applicationVersion.length > 0 && value.applicationVersion.length <= 80 && iso(value.updatedAt) && plainArray(value.records) && value.records.every(isValidLivingEvidenceRecord) && uniqueIds(value.records); }
  catch { return false; }
}
function assertSafe(value: unknown): void { const seen = new Set<object>(); const visit = (item: unknown, depth: number) => { if (depth > 20) throw new Error("deep"); if (item === null || typeof item !== "object") return; if (seen.has(item)) throw new Error("repeat"); seen.add(item); for (const key of Object.keys(item)) { if (["__proto__", "prototype", "constructor"].includes(key)) throw new Error("key"); visit((item as Record<string, unknown>)[key], depth + 1); } }; visit(value, 0); }
type Snapshot = Readonly<{ storage: BrowserStorage; key: string; tier: "persistent" | "session"; previous: string | null }>;
function snapshot(storage: BrowserStorage, key: string, tier: Snapshot["tier"]): Snapshot | null { try { return { storage, key, tier, previous: storage.getItem(key) }; } catch { return null; } }
function object(value: unknown): value is Record<string, unknown> { try { return typeof value === "object" && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype; } catch { return false; } }
function plainArray(value: unknown): value is unknown[] { try { if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false; const keys = Reflect.ownKeys(value); if (keys.some((key) => typeof key === "symbol")) return false; const expected = Array.from({ length: value.length }, (_item, index) => String(index)).concat("length").sort(); const actual = (keys as string[]).sort(); return actual.length === expected.length && actual.every((key, index) => key === expected[index]); } catch { return false; } }
function exactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean { const actual = Object.keys(value).sort(); const expected = [...keys].sort(); return actual.length === expected.length && actual.every((key, index) => key === expected[index]); }
function uniqueIds(records: readonly Readonly<{ id: string }>[]): boolean { return new Set(records.map((item) => item.id)).size === records.length; }
function boundedId(value: unknown): value is string { return typeof value === "string" && /^[a-z][a-z0-9-]{7,119}$/.test(value); }
function iso(value: unknown): value is string { return typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) && new Date(value).toISOString() === value; }
