/**
 * Shared, local-first evidence envelope for the released classification routes.
 * The envelope deliberately carries responses, not marks: each route revalidates
 * its current response before it is admitted here.
 */
import {
  isCompareEvidenceResponse,
  compareEvidenceFingerprint,
  type CompareResponse,
} from "./compare-engine";
import {
  isPurposeEvidenceRecord,
  purposeEvidenceFingerprint,
  type PurposeEvidenceRecord,
} from "./purpose-engine";
import {
  isKeyBuilderResponse,
  isKeyInterpretationResponse,
  keyGraphFingerprint,
  keyInterpretationFingerprint,
} from "./key-engine";
import {
  isTaxonomyEvidenceResponse,
  taxonomyEvidenceFingerprint,
  type TaxonomyEvidenceResponse,
} from "./taxonomy-engine";
import {
  habitatEvidenceFingerprint,
  isHabitatInvestigationResponse,
  isHabitatReportResponse,
  isHabitatSurveyResponse,
} from "@/src/science/habitat/illawarra-engine";
import { APP_VERSION } from "@/src/app/version";
import { progressSessionAuthorityActive } from "@/src/progress/storage-authority";

export const CLASSIFICATION_EVIDENCE_KEY =
  "lifelens:v2:classification-evidence";
export const CLASSIFICATION_EVIDENCE_SESSION_KEY =
  "lifelens:v2:classification-evidence:session";
/** Exact legacy keys retained only to migrate or explicitly delete old local evidence. */
export const LEGACY_CLASSIFICATION_PURPOSE_KEY =
  "lifelens:v1:classification-purpose-evidence";
export const LEGACY_CLASSIFICATION_PURPOSE_SESSION_KEY =
  "lifelens:v1:classification-purpose-evidence:session";
export const MAX_CLASSIFICATION_EVIDENCE_BYTES = 2 * 1024 * 1024;
export const MAX_CLASSIFICATION_EVIDENCE_DEPTH = 20;

export type ClassificationEvidenceKind =
  | "comparison"
  | "explanation"
  | "structural-comparison"
  | "key-interpretation"
  | "key-builder"
  | "taxonomy-classification"
  | "habitat-survey"
  | "habitat-report"
  | "habitat-investigation";
export type ClassificationEvidenceRecord = Readonly<{
  id: string;
  activity: "purpose" | "compare" | "keys" | "taxonomy" | "habitat";
  outcome: "3.1.2" | "3.1.3" | "3.1.4" | "3.1.5" | "3.1.6";
  kind: ClassificationEvidenceKind;
  createdAt: string;
  response: Readonly<Record<string, unknown>>;
}>;

export type ClassificationEvidenceEnvelope = Readonly<{
  schema: "lifelens.classification-evidence";
  version: 2;
  applicationVersion: string;
  updatedAt: string;
  records: readonly ClassificationEvidenceRecord[];
}>;

export type EvidenceLoad = Readonly<{
  records: readonly ClassificationEvidenceRecord[];
  tier: "persistent" | "session" | "memory";
  warning: string | null;
}>;

export type EvidenceSave = Readonly<{
  records: readonly ClassificationEvidenceRecord[];
  tier: "persistent" | "session" | "memory" | "duplicate" | "invalid";
  warning: string | null;
}>;

type BrowserStorage = Pick<Storage, "getItem" | "setItem">;
type MutableBrowserStorage = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

export function readClassificationEvidence(
  persistent: BrowserStorage,
  session: BrowserStorage,
): EvidenceLoad {
  const sessionAuthoritative = progressSessionAuthorityActive(session);
  const current = sessionAuthoritative
    ? { ok: false, bad: false, migrated: false, records: [] }
    : readOne(persistent, CLASSIFICATION_EVIDENCE_KEY);
  const legacyPersistent = sessionAuthoritative
    ? null
    : readLegacy(persistent, LEGACY_CLASSIFICATION_PURPOSE_KEY);
  const legacySession = legacyPersistent
    ? null
    : readLegacy(session, LEGACY_CLASSIFICATION_PURPOSE_SESSION_KEY);
  const legacy = legacyPersistent ?? legacySession;
  if (current.ok)
    return {
      records: current.records,
      tier: "persistent",
      warning: legacy
        ? "Earlier purpose evidence was safely migrated to the shared classification store."
        : null,
    };
  const sessionCurrent = readOne(session, CLASSIFICATION_EVIDENCE_SESSION_KEY);
  if (sessionCurrent.ok)
    return {
      records: sessionCurrent.records,
      tier: "session",
      warning:
        "Persistent storage is unavailable. Classification evidence is available for this browser session only; export it before closing LifeLens.",
    };

  if (legacy) {
    const migration = writeEnvelope(legacy, persistent, session);
    if (migration.tier === "persistent")
      return {
        records: legacy,
        tier: "persistent",
        warning:
          "Earlier purpose evidence was safely migrated to the shared classification store.",
      };
    if (migration.tier === "session")
      return {
        records: legacy,
        tier: "session",
        warning:
          "Earlier purpose evidence was migrated for this browser session only because persistent storage is unavailable. Export it before closing LifeLens.",
      };
    return {
      records: legacy,
      tier: "memory",
      warning:
        "Earlier purpose evidence is available only while this tab stays open because storage is unavailable. Export it before closing LifeLens.",
    };
  }
  if (current.bad || sessionCurrent.bad)
    return {
      records: [],
      tier: "memory",
      warning:
        "Saved classification evidence could not be read. New evidence can still be recorded in this session.",
    };
  return { records: [], tier: "persistent", warning: null };
}

export function appendClassificationEvidence(
  current: readonly ClassificationEvidenceRecord[],
  record: ClassificationEvidenceRecord,
  persistent: BrowserStorage,
  session: BrowserStorage,
  now = new Date(),
): EvidenceSave {
  try {
    return appendClassificationEvidenceUnsafe(
      current,
      record,
      persistent,
      session,
      now,
    );
  } catch {
    return {
      records: isPlainArray(current) ? current : [],
      tier: "invalid",
      warning:
        "Evidence was not saved because its structure could not be validated safely.",
    };
  }
}

function appendClassificationEvidenceUnsafe(
  current: readonly ClassificationEvidenceRecord[],
  record: ClassificationEvidenceRecord,
  persistent: BrowserStorage,
  session: BrowserStorage,
  now: Date,
): EvidenceSave {
  if (
    !isPlainArray(current) ||
    !isClassificationRecord(record) ||
    current.some((saved) => !isClassificationRecord(saved)) ||
    !hasUniqueRecordIds(current) ||
    current.some((saved) => saved.id === record.id)
  ) {
    return {
      records: current,
      tier: "invalid",
      warning:
        "Evidence was not saved because its current content does not meet the released validation rules.",
    };
  }
  if (
    current.some(
      (saved) =>
        saved.activity === record.activity &&
        saved.kind === record.kind &&
        classificationEvidenceFingerprint(saved) ===
          classificationEvidenceFingerprint(record),
    )
  ) {
    return { records: current, tier: "duplicate", warning: null };
  }
  const records = [...current, record];
  const write = writeEnvelope(records, persistent, session, now);
  return { records, tier: write.tier, warning: write.warning };
}

/** Replaces already validated records, preserving the same persistent → session → memory fallback. */
export function replaceClassificationEvidence(
  records: readonly ClassificationEvidenceRecord[],
  persistent: MutableBrowserStorage,
  session: MutableBrowserStorage,
  now = new Date(),
): EvidenceSave {
  try {
    return replaceClassificationEvidenceUnsafe(
      records,
      persistent,
      session,
      now,
    );
  } catch {
    return {
      records: isPlainArray(records) ? records : [],
      tier: "invalid",
      warning:
        "Evidence was not changed because its structure could not be validated safely.",
    };
  }
}

function replaceClassificationEvidenceUnsafe(
  records: readonly ClassificationEvidenceRecord[],
  persistent: MutableBrowserStorage,
  session: MutableBrowserStorage,
  now: Date,
): EvidenceSave {
  if (
    !isPlainArray(records) ||
    !records.every(isClassificationRecord) ||
    !hasUniqueRecordIds(records)
  )
    return {
      records,
      tier: "invalid",
      warning:
        "Evidence was not changed because the requested records do not meet the released validation rules.",
    };
  const encoded = JSON.stringify(createEnvelope(records, now));
  if (
    new TextEncoder().encode(encoded).byteLength >
    MAX_CLASSIFICATION_EVIDENCE_BYTES
  )
    return {
      records,
      tier: "invalid",
      warning:
        "Evidence was not changed because the validated envelope exceeds the 2 MB safety limit.",
    };
  const targets = [
    snapshot(persistent, CLASSIFICATION_EVIDENCE_KEY, "persistent"),
    snapshot(session, CLASSIFICATION_EVIDENCE_SESSION_KEY, "session"),
  ].filter((target): target is StorageSnapshot => target !== null);
  if (targets.length === 0)
    return {
      records,
      tier: "memory",
      warning:
        "Browser storage is unavailable. The taxonomy records are removed only from this tab’s temporary memory.",
    };
  try {
    for (const target of targets) target.storage.setItem(target.key, encoded);
  } catch {
    let restored = true;
    for (const target of targets) {
      try {
        if (target.previous === null) target.storage.removeItem(target.key);
        else target.storage.setItem(target.key, target.previous);
      } catch {
        restored = false;
      }
    }
    return {
      records,
      tier: "invalid",
      warning: restored
        ? "Evidence was not changed because every reachable LifeLens classification store could not be rewritten safely."
        : "Evidence deletion could not be reconciled across reachable LifeLens stores. Reload and export before trying again.",
    };
  }
  const tier = targets.some((target) => target.tier === "persistent")
    ? "persistent"
    : "session";
  return {
    records,
    tier,
    warning:
      tier === "session"
        ? "Persistent storage is unavailable. The reachable session classification store was updated; export before closing LifeLens."
        : null,
  };
}

export function createClassificationEvidenceRecord(
  activity: ClassificationEvidenceRecord["activity"],
  kind: ClassificationEvidenceKind,
  outcome: ClassificationEvidenceRecord["outcome"],
  response: Readonly<Record<string, unknown>>,
  now = new Date(),
): ClassificationEvidenceRecord {
  return {
    id: `${activity}-${kind}-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    activity,
    kind,
    outcome,
    createdAt: now.toISOString(),
    response,
  };
}

export function exportClassificationEvidence(
  records: readonly ClassificationEvidenceRecord[],
): string {
  if (
    !isPlainArray(records) ||
    !records.every(isClassificationRecord) ||
    !hasUniqueRecordIds(records)
  )
    throw new Error(
      "Classification evidence contains an invalid or repeated record ID.",
    );
  return JSON.stringify(createEnvelope(records), null, 2);
}

/**
 * Strictly parses the released classification envelope for a portable import.
 * Keeping this at the store boundary means aggregate views cannot accidentally
 * accept a looser copy of the route validators.
 */
export function parseClassificationEvidenceImport(
  text: string,
): readonly ClassificationEvidenceRecord[] {
  if (
    new TextEncoder().encode(text).byteLength >
    MAX_CLASSIFICATION_EVIDENCE_BYTES
  ) {
    throw new Error(
      "The classification evidence import is larger than the 2 MB safety limit.",
    );
  }
  if (text.trim() === "")
    throw new Error("The classification evidence import is empty.");
  let value: unknown;
  try {
    value = JSON.parse(text) as unknown;
  } catch {
    throw new Error("The classification evidence import is not valid JSON.");
  }
  try {
    assertSafeStructure(value);
  } catch {
    throw new Error(
      "The classification evidence import has an unsafe or overly deep structure.",
    );
  }
  if (!isEnvelope(value))
    throw new Error(
      "The classification evidence import does not match the released schema and version.",
    );
  return value.records;
}

/** Revalidates one record rather than trusting a saved success flag. */
export function isValidClassificationEvidenceRecord(
  value: unknown,
): value is ClassificationEvidenceRecord {
  return isClassificationRecord(value);
}

export function classificationEvidenceFingerprint(
  record: ClassificationEvidenceRecord,
): string {
  if (
    record.activity === "purpose" &&
    (record.kind === "comparison" || record.kind === "explanation")
  ) {
    return purposeEvidenceFingerprint(
      record.kind,
      record.response as PurposeEvidenceRecord["response"],
    );
  }
  if (
    record.activity === "compare" &&
    record.kind === "structural-comparison"
  ) {
    return compareEvidenceFingerprint(record.response as CompareResponse);
  }
  if (
    record.activity === "keys" &&
    record.kind === "key-interpretation" &&
    isKeyInterpretationResponse(record.response)
  )
    return keyInterpretationFingerprint(record.response);
  if (
    record.activity === "keys" &&
    record.kind === "key-builder" &&
    isKeyBuilderResponse(record.response)
  )
    return keyGraphFingerprint(record.response.graph as never);
  if (
    record.activity === "taxonomy" &&
    record.kind === "taxonomy-classification" &&
    isTaxonomyEvidenceResponse(record.response)
  )
    return taxonomyEvidenceFingerprint(
      record.response as TaxonomyEvidenceResponse,
    );
  if (
    record.activity === "habitat" &&
    record.kind === "habitat-survey" &&
    isHabitatSurveyResponse(record.response)
  )
    return habitatEvidenceFingerprint(record.response);
  if (
    record.activity === "habitat" &&
    record.kind === "habitat-report" &&
    isHabitatReportResponse(record.response)
  )
    return habitatEvidenceFingerprint(record.response);
  if (
    record.activity === "habitat" &&
    record.kind === "habitat-investigation" &&
    isHabitatInvestigationResponse(record.response)
  )
    return habitatEvidenceFingerprint(record.response);
  return "invalid";
}

export function createEnvelope(
  records: readonly ClassificationEvidenceRecord[],
  now = new Date(),
): ClassificationEvidenceEnvelope {
  if (
    !isPlainArray(records) ||
    !records.every(isClassificationRecord) ||
    !hasUniqueRecordIds(records)
  )
    throw new Error(
      "Classification evidence contains an invalid or repeated record ID.",
    );
  return {
    schema: "lifelens.classification-evidence",
    version: 2,
    applicationVersion: APP_VERSION,
    updatedAt: now.toISOString(),
    records,
  };
}

function readOne(
  storage: BrowserStorage,
  key: string,
): {
  ok: boolean;
  bad: boolean;
  migrated: boolean;
  records: readonly ClassificationEvidenceRecord[];
} {
  try {
    const raw = storage.getItem(key);
    if (!raw) return { ok: false, bad: false, migrated: false, records: [] };
    if (
      new TextEncoder().encode(raw).byteLength >
      MAX_CLASSIFICATION_EVIDENCE_BYTES
    )
      return { ok: false, bad: true, migrated: false, records: [] };
    const value: unknown = JSON.parse(raw);
    assertSafeStructure(value);
    if (!isEnvelope(value))
      return { ok: false, bad: true, migrated: false, records: [] };
    return { ok: true, bad: false, migrated: false, records: value.records };
  } catch {
    return { ok: false, bad: true, migrated: false, records: [] };
  }
}

function readLegacy(
  storage: BrowserStorage,
  key: string,
): readonly ClassificationEvidenceRecord[] | null {
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    if (
      new TextEncoder().encode(raw).byteLength >
      MAX_CLASSIFICATION_EVIDENCE_BYTES
    )
      return null;
    const value: unknown = JSON.parse(raw);
    assertSafeStructure(value);
    if (!isPlainArray(value) || !value.every(isLegacyPurposeRecord))
      return null;
    return value.map((record) => ({
      id: record.id,
      activity: "purpose" as const,
      outcome: "3.1.2" as const,
      kind: record.kind,
      createdAt: record.createdAt,
      response: record.response,
    }));
  } catch {
    return null;
  }
}

function isEnvelope(value: unknown): value is ClassificationEvidenceEnvelope {
  try {
    return isEnvelopeUnsafe(value);
  } catch {
    return false;
  }
}

function isEnvelopeUnsafe(
  value: unknown,
): value is ClassificationEvidenceEnvelope {
  if (
    !isObject(value) ||
    !hasExactKeys(value, [
      "schema",
      "version",
      "applicationVersion",
      "updatedAt",
      "records",
    ]) ||
    value.schema !== "lifelens.classification-evidence" ||
    value.version !== 2 ||
    !isBoundedText(value.applicationVersion, 1, 80) ||
    !isIsoDate(value.updatedAt) ||
    !isPlainArray(value.records)
  )
    return false;
  return (
    value.records.every(isClassificationRecord) &&
    hasUniqueRecordIds(value.records)
  );
}

function isClassificationRecord(
  value: unknown,
): value is ClassificationEvidenceRecord {
  try {
    return isClassificationRecordUnsafe(value);
  } catch {
    return false;
  }
}

function isClassificationRecordUnsafe(
  value: unknown,
): value is ClassificationEvidenceRecord {
  if (
    !isObject(value) ||
    !hasExactKeys(value, [
      "id",
      "activity",
      "outcome",
      "kind",
      "createdAt",
      "response",
    ]) ||
    !isBoundedId(value.id) ||
    !isIsoDate(value.createdAt) ||
    !isObject(value.response)
  )
    return false;
  const activityValid =
    value.activity === "purpose" ||
    value.activity === "compare" ||
    value.activity === "keys" ||
    value.activity === "taxonomy" ||
    value.activity === "habitat";
  const kindValid =
    value.kind === "comparison" ||
    value.kind === "explanation" ||
    value.kind === "structural-comparison" ||
    value.kind === "key-interpretation" ||
    value.kind === "key-builder" ||
    value.kind === "taxonomy-classification" ||
    value.kind === "habitat-survey" ||
    value.kind === "habitat-report" ||
    value.kind === "habitat-investigation";
  const outcomeValid =
    value.outcome === "3.1.2" ||
    value.outcome === "3.1.3" ||
    value.outcome === "3.1.4" ||
    value.outcome === "3.1.5" ||
    value.outcome === "3.1.6";
  if (!activityValid || !kindValid || !outcomeValid) return false;
  if (
    value.activity === "purpose" &&
    value.outcome === "3.1.2" &&
    (value.kind === "comparison" || value.kind === "explanation")
  ) {
    return isPurposeEvidenceRecord({
      id: value.id,
      schema: "lifelens.classification-purpose-evidence",
      version: 1,
      outcome: "3.1.2",
      kind: value.kind,
      createdAt: value.createdAt,
      response: value.response,
    });
  }
  if (
    value.activity === "keys" &&
    value.outcome === "3.1.6" &&
    value.kind === "key-interpretation"
  )
    return isKeyInterpretationResponse(value.response);
  if (
    value.activity === "keys" &&
    value.outcome === "3.1.6" &&
    value.kind === "key-builder"
  )
    return isKeyBuilderResponse(value.response);
  if (
    value.activity === "taxonomy" &&
    value.outcome === "3.1.3" &&
    value.kind === "taxonomy-classification"
  )
    return isTaxonomyEvidenceResponse(value.response);
  if (
    value.activity === "habitat" &&
    value.outcome === "3.1.5" &&
    value.kind === "habitat-survey"
  )
    return isHabitatSurveyResponse(value.response);
  if (
    value.activity === "habitat" &&
    value.outcome === "3.1.5" &&
    value.kind === "habitat-report"
  )
    return isHabitatReportResponse(value.response);
  if (
    value.activity === "habitat" &&
    value.outcome === "3.1.5" &&
    value.kind === "habitat-investigation"
  )
    return isHabitatInvestigationResponse(value.response);
  return (
    value.activity === "compare" &&
    value.outcome === "3.1.4" &&
    value.kind === "structural-comparison" &&
    isCompareEvidenceResponse(value.response)
  );
}

function isLegacyPurposeRecord(value: unknown): value is Readonly<{
  id: string;
  kind: "comparison" | "explanation";
  createdAt: string;
  response: Readonly<Record<string, unknown>>;
}> {
  return isPurposeEvidenceRecord(value);
}

function isObject(value: unknown): value is Record<string, unknown> {
  try {
    return (
      typeof value === "object" &&
      value !== null &&
      !Array.isArray(value) &&
      Object.getPrototypeOf(value) === Object.prototype
    );
  } catch {
    return false;
  }
}

function isPlainArray(value: unknown): value is unknown[] {
  try {
    if (
      !Array.isArray(value) ||
      Object.getPrototypeOf(value) !== Array.prototype
    )
      return false;
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key === "symbol")) return false;
    const expected = Array.from({ length: value.length }, (_item, index) =>
      String(index),
    )
      .concat("length")
      .sort();
    const actual = (keys as string[]).sort();
    return (
      actual.length === expected.length &&
      actual.every((key, index) => key === expected[index])
    );
  } catch {
    return false;
  }
}

function hasUniqueRecordIds(
  records: readonly Readonly<{ id: string }>[],
): boolean {
  return new Set(records.map((record) => record.id)).size === records.length;
}

type StorageSnapshot = Readonly<{
  storage: MutableBrowserStorage;
  key: string;
  tier: "persistent" | "session";
  previous: string | null;
}>;
function snapshot(
  storage: MutableBrowserStorage,
  key: string,
  tier: StorageSnapshot["tier"],
): StorageSnapshot | null {
  try {
    return { storage, key, tier, previous: storage.getItem(key) };
  } catch {
    return null;
  }
}

function writeEnvelope(
  records: readonly ClassificationEvidenceRecord[],
  persistent: BrowserStorage,
  session: BrowserStorage,
  now = new Date(),
): Readonly<{
  tier: "persistent" | "session" | "memory";
  warning: string | null;
}> {
  const encoded = JSON.stringify(createEnvelope(records, now));
  if (
    new TextEncoder().encode(encoded).byteLength >
    MAX_CLASSIFICATION_EVIDENCE_BYTES
  )
    return {
      tier: "memory",
      warning:
        "Classification evidence exceeds the 2 MB safety limit and was not written to browser storage. Export a copy before closing LifeLens.",
    };
  if (progressSessionAuthorityActive(session)) {
    try {
      session.setItem(CLASSIFICATION_EVIDENCE_SESSION_KEY, encoded);
      return {
        tier: "session",
        warning:
          "A complete session-authoritative progress set is active. Classification evidence is saved for this browser session; export before closing LifeLens.",
      };
    } catch {
      return {
        tier: "memory",
        warning:
          "The session-authoritative store is unavailable. Classification evidence remains only while this tab stays open.",
      };
    }
  }
  try {
    persistent.setItem(CLASSIFICATION_EVIDENCE_KEY, encoded);
    return { tier: "persistent", warning: null };
  } catch {
    try {
      session.setItem(CLASSIFICATION_EVIDENCE_SESSION_KEY, encoded);
      return {
        tier: "session",
        warning:
          "Persistent storage is unavailable. Evidence is available for this browser session only; export it before closing LifeLens.",
      };
    } catch {
      return {
        tier: "memory",
        warning:
          "Browser storage is unavailable. Evidence is retained only while this tab stays open; export it before closing LifeLens.",
      };
    }
  }
}

function assertSafeStructure(value: unknown): void {
  const seen = new Set<object>();
  const visit = (current: unknown, depth: number) => {
    if (depth > MAX_CLASSIFICATION_EVIDENCE_DEPTH)
      throw new Error("evidence is nested too deeply");
    if (current === null || typeof current !== "object") return;
    if (seen.has(current))
      throw new Error("evidence contains a repeated object");
    seen.add(current);
    for (const key of Object.keys(current)) {
      if (key === "__proto__" || key === "prototype" || key === "constructor")
        throw new Error("evidence contains a prohibited key");
      visit((current as Record<string, unknown>)[key], depth + 1);
    }
  };
  visit(value, 0);
}

function hasExactKeys(
  value: Record<string, unknown>,
  expected: readonly string[],
): boolean {
  const actual = Object.keys(value).sort();
  const sortedExpected = [...expected].sort();
  return (
    actual.length === sortedExpected.length &&
    actual.every((key, index) => key === sortedExpected[index])
  );
}

function isBoundedText(
  value: unknown,
  min: number,
  max: number,
): value is string {
  return (
    typeof value === "string" &&
    value.trim().length >= min &&
    value.length <= max
  );
}

function isBoundedId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z][a-z0-9-]{7,119}$/.test(value);
}

function isIsoDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === value
  );
}
