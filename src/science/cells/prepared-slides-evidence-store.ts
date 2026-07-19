import { APP_VERSION } from "@/src/app/version";
import { progressSessionAuthorityActive } from "@/src/progress/storage-authority";
import {
  PREPARED_SLIDES_CONFIG_SHA256,
  isPreparedSlidesRecord,
  preparedSlidesFingerprint,
  type PreparedSlidesRecord,
} from "./prepared-slides-engine";

export const PREPARED_SLIDES_EVIDENCE_KEY =
  "lifelens:v1:prepared-slides-evidence";
export const PREPARED_SLIDES_EVIDENCE_SESSION_KEY =
  "lifelens:v1:prepared-slides-evidence:session";
export const PREPARED_SLIDES_SESSION_AUTHORITY_KEY =
  "lifelens:v1:prepared-slides-evidence:session-authority";
export const MAX_PREPARED_SLIDES_EVIDENCE_BYTES = 512 * 1024;
export type PreparedSlidesEnvelope = Readonly<{
  schema: "lifelens.prepared-slides-evidence";
  version: 1;
  applicationVersion: string;
  configSha256: string;
  updatedAt: string;
  records: readonly PreparedSlidesRecord[];
}>;
type Store = Pick<Storage, "getItem" | "setItem">;

export function createPreparedSlidesEnvelope(
  records: readonly PreparedSlidesRecord[],
  now = new Date(),
): PreparedSlidesEnvelope {
  if (!validRecords(records, now))
    throw new Error("Prepared-slide records are invalid.");
  return {
    schema: "lifelens.prepared-slides-evidence",
    version: 1,
    applicationVersion: APP_VERSION,
    configSha256: PREPARED_SLIDES_CONFIG_SHA256,
    updatedAt: now.toISOString(),
    records,
  };
}
export function readPreparedSlidesEvidence(
  persistent: Store,
  session: Store,
  sessionAuthority = false,
  now = new Date(),
): Readonly<{
  records: readonly PreparedSlidesRecord[];
  tier: "persistent" | "session" | "memory";
  warning: string | null;
}> {
  const sessionIsAuthoritative =
    sessionAuthority || anySessionAuthorityActive(session);
  const local = sessionIsAuthoritative
    ? { ok: false, bad: false, records: [] as readonly PreparedSlidesRecord[] }
    : read(persistent, PREPARED_SLIDES_EVIDENCE_KEY, now);
  if (local.ok)
    return { records: local.records, tier: "persistent", warning: null };
  const temporary = read(session, PREPARED_SLIDES_EVIDENCE_SESSION_KEY, now);
  if (temporary.ok)
    return {
      records: temporary.records,
      tier: "session",
      warning:
        "Persistent storage is unavailable. Prepared-slide records are available for this browser session only; export or print before closing LifeLens.",
    };
  return {
    records: [],
    tier: local.bad || temporary.bad ? "memory" : "persistent",
    warning:
      local.bad || temporary.bad
        ? "Invalid, tampered or stale prepared-slide records were ignored."
        : null,
  };
}
export function appendPreparedSlidesEvidence(
  current: readonly PreparedSlidesRecord[],
  item: PreparedSlidesRecord,
  persistent: Store,
  session: Store,
  now = new Date(),
): Readonly<{
  records: readonly PreparedSlidesRecord[];
  tier: "persistent" | "session" | "memory" | "duplicate" | "invalid";
  warning: string | null;
}> {
  if (!validRecords(current, now) || !isPreparedSlidesRecord(item, now))
    return {
      records: current,
      tier: "invalid",
      warning:
        "The practical record was not saved because it is invalid, stale or tampered.",
    };
  if (
    current.some(
      (record) =>
        preparedSlidesFingerprint(record) === preparedSlidesFingerprint(item),
    )
  )
    return {
      records: current,
      tier: "duplicate",
      warning: "That prepared-slide record is already retained on this device.",
    };
  const records = [...current, item];
  const serialised = JSON.stringify(createPreparedSlidesEnvelope(records, now));
  if (
    new TextEncoder().encode(serialised).byteLength >
    MAX_PREPARED_SLIDES_EVIDENCE_BYTES
  )
    return {
      records: current,
      tier: "memory",
      warning:
        "The practical record exceeds the 512 KB limit and was not saved.",
    };
  if (anySessionAuthorityActive(session)) {
    try {
      session.setItem(PREPARED_SLIDES_EVIDENCE_SESSION_KEY, serialised);
      return {
        records,
        tier: "session",
        warning:
          "Persistent storage is unavailable. Prepared-slide records are available for this browser session only; export or print before closing LifeLens.",
      };
    } catch {
      return {
        records,
        tier: "memory",
        warning:
          "Browser storage is unavailable. The practical record remains only while this tab stays open.",
      };
    }
  }
  try {
    persistent.setItem(PREPARED_SLIDES_EVIDENCE_KEY, serialised);
    try {
      session.setItem(PREPARED_SLIDES_EVIDENCE_SESSION_KEY, serialised);
      session.setItem(PREPARED_SLIDES_SESSION_AUTHORITY_KEY, "false");
    } catch {
      /* persistent copy remains authoritative */
    }
    return { records, tier: "persistent", warning: null };
  } catch {
    try {
      session.setItem(PREPARED_SLIDES_EVIDENCE_SESSION_KEY, serialised);
      session.setItem(PREPARED_SLIDES_SESSION_AUTHORITY_KEY, "true");
      return {
        records,
        tier: "session",
        warning:
          "Persistent storage is unavailable. Prepared-slide records are available for this browser session only; export or print before closing LifeLens.",
      };
    } catch {
      return {
        records,
        tier: "memory",
        warning:
          "Browser storage is unavailable. The practical record remains only while this tab stays open.",
      };
    }
  }
}
export function resetPreparedSlidesEvidence(
  persistent: Store,
  session: Store,
  now = new Date(),
): Readonly<{
  ok: boolean;
  tier: "persistent" | "session" | "memory";
  warning: string | null;
}> {
  const serialised = JSON.stringify(createPreparedSlidesEnvelope([], now));
  if (anySessionAuthorityActive(session)) {
    try {
      session.setItem(PREPARED_SLIDES_EVIDENCE_SESSION_KEY, serialised);
      return {
        ok: true,
        tier: "session",
        warning:
          "Persistent storage is unavailable. Saved prepared-slide records were reset only for this browser session.",
      };
    } catch {
      return {
        ok: false,
        tier: "memory",
        warning:
          "Saved prepared-slide records could not be reset because browser storage is unavailable.",
      };
    }
  }
  try {
    persistent.setItem(PREPARED_SLIDES_EVIDENCE_KEY, serialised);
    try {
      session.setItem(PREPARED_SLIDES_EVIDENCE_SESSION_KEY, serialised);
      session.setItem(PREPARED_SLIDES_SESSION_AUTHORITY_KEY, "false");
    } catch {
      /* persistent copy remains authoritative */
    }
    return { ok: true, tier: "persistent", warning: null };
  } catch {
    try {
      session.setItem(PREPARED_SLIDES_EVIDENCE_SESSION_KEY, serialised);
      session.setItem(PREPARED_SLIDES_SESSION_AUTHORITY_KEY, "true");
      return {
        ok: true,
        tier: "session",
        warning:
          "Persistent storage is unavailable. Saved prepared-slide records were reset only for this browser session.",
      };
    } catch {
      return {
        ok: false,
        tier: "memory",
        warning:
          "Saved prepared-slide records could not be reset because browser storage is unavailable.",
      };
    }
  }
}
export function exportPreparedSlidesEvidence(
  records: readonly PreparedSlidesRecord[],
  now = new Date(),
): string {
  return JSON.stringify(createPreparedSlidesEnvelope(records, now), null, 2);
}
export function parsePreparedSlidesEvidenceImport(
  text: string,
  now = new Date(),
): readonly PreparedSlidesRecord[] {
  if (
    new TextEncoder().encode(text).byteLength >
    MAX_PREPARED_SLIDES_EVIDENCE_BYTES
  )
    throw new Error(
      "The prepared-slide import exceeds the 512 KB safety limit.",
    );
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("The prepared-slide import is not valid JSON.");
  }
  if (
    !record(value) ||
    !exact(value, [
      "schema",
      "version",
      "applicationVersion",
      "configSha256",
      "updatedAt",
      "records",
    ]) ||
    value.schema !== "lifelens.prepared-slides-evidence" ||
    value.version !== 1 ||
    typeof value.applicationVersion !== "string" ||
    value.applicationVersion.length < 1 ||
    value.applicationVersion.length > 80 ||
    !exactIso(value.updatedAt) ||
    value.configSha256 !== PREPARED_SLIDES_CONFIG_SHA256 ||
    !Array.isArray(value.records) ||
    !validRecords(value.records, now)
  )
    throw new Error(
      "The prepared-slide import is malformed, stale, or does not match the released configuration.",
    );
  return value.records;
}
export function isValidPreparedSlidesRecord(
  value: unknown,
): value is PreparedSlidesRecord {
  return isPreparedSlidesRecord(value);
}
function read(storage: Store, key: string, now: Date) {
  try {
    const raw = storage.getItem(key);
    if (!raw)
      return {
        ok: false,
        bad: false,
        records: [] as readonly PreparedSlidesRecord[],
      };
    const value: unknown = JSON.parse(raw);
    if (
      !record(value) ||
      !exact(value, [
        "schema",
        "version",
        "applicationVersion",
        "configSha256",
        "updatedAt",
        "records",
      ]) ||
      value.schema !== "lifelens.prepared-slides-evidence" ||
      value.version !== 1 ||
      typeof value.applicationVersion !== "string" ||
      value.applicationVersion.length < 1 ||
      value.applicationVersion.length > 80 ||
      !exactIso(value.updatedAt) ||
      value.configSha256 !== PREPARED_SLIDES_CONFIG_SHA256 ||
      !Array.isArray(value.records) ||
      !validRecords(value.records, now)
    )
      return {
        ok: false,
        bad: true,
        records: [] as readonly PreparedSlidesRecord[],
      };
    return {
      ok: true,
      bad: false,
      records: value.records as readonly PreparedSlidesRecord[],
    };
  } catch {
    return {
      ok: false,
      bad: true,
      records: [] as readonly PreparedSlidesRecord[],
    };
  }
}
function preparedSlidesSessionAuthorityActive(session: Store): boolean {
  try {
    return session.getItem(PREPARED_SLIDES_SESSION_AUTHORITY_KEY) === "true";
  } catch {
    return false;
  }
}
function anySessionAuthorityActive(session: Store): boolean {
  return (
    preparedSlidesSessionAuthorityActive(session) ||
    progressSessionAuthorityActive(session)
  );
}
function exactIso(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    new Date(value).toISOString() === value
  );
}
function validRecords(
  value: unknown,
  now: Date,
): value is readonly PreparedSlidesRecord[] {
  return (
    Array.isArray(value) &&
    value.every((item) => isPreparedSlidesRecord(item, now)) &&
    new Set(value.map((item) => item.id)).size === value.length
  );
}
function record(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}
function exact(
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return (
    actual.length === expected.length &&
    actual.every((key, index) => key === expected[index])
  );
}
