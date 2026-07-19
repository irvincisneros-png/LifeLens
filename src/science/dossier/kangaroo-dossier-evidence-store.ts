import { APP_VERSION } from "@/src/app/version";
import { progressSessionAuthorityActive } from "@/src/progress/storage-authority";
import {
  DOSSIER_OUTCOME,
  dossierFingerprint,
  isDossierResponse,
  type DossierResponse,
} from "./kangaroo-dossier-engine";

export const DOSSIER_EVIDENCE_KEY = "lifelens:v1:kangaroo-dossier-evidence";
export const DOSSIER_EVIDENCE_SESSION_KEY =
  "lifelens:v1:kangaroo-dossier-evidence:session";
export const MAX_DOSSIER_EVIDENCE_BYTES = 512 * 1024;
export type DossierEvidenceRecord = Readonly<{
  id: string;
  outcome: typeof DOSSIER_OUTCOME;
  kind: "organism-dossier";
  createdAt: string;
  response: DossierResponse;
}>;
export type DossierEvidenceEnvelope = Readonly<{
  schema: "lifelens.kangaroo-dossier-evidence";
  version: 1;
  applicationVersion: string;
  updatedAt: string;
  records: readonly DossierEvidenceRecord[];
}>;
export type DossierLoad = Readonly<{
  records: readonly DossierEvidenceRecord[];
  tier: "persistent" | "session" | "memory";
  warning: string | null;
}>;
export type DossierSave = Readonly<{
  records: readonly DossierEvidenceRecord[];
  tier: "persistent" | "session" | "memory" | "duplicate" | "invalid";
  warning: string | null;
}>;
type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function createDossierEvidenceRecord(
  response: DossierResponse,
  now = new Date(),
): DossierEvidenceRecord {
  return {
    id: `dossier-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    outcome: DOSSIER_OUTCOME,
    kind: "organism-dossier",
    createdAt: now.toISOString(),
    response,
  };
}
export function createDossierEvidenceEnvelope(
  records: readonly DossierEvidenceRecord[],
  now = new Date(),
): DossierEvidenceEnvelope {
  if (!validRecords(records))
    throw new Error(
      "Dossier evidence contains an invalid or duplicate record.",
    );
  return {
    schema: "lifelens.kangaroo-dossier-evidence",
    version: 1,
    applicationVersion: APP_VERSION,
    updatedAt: now.toISOString(),
    records,
  };
}
export function readDossierEvidence(
  persistent: Store,
  session: Store,
): DossierLoad {
  const local = progressSessionAuthorityActive(session)
    ? blank()
    : read(persistent, DOSSIER_EVIDENCE_KEY);
  if (local.ok)
    return { records: local.records, tier: "persistent", warning: null };
  const temporary = read(session, DOSSIER_EVIDENCE_SESSION_KEY);
  if (temporary.ok)
    return {
      records: temporary.records,
      tier: "session",
      warning:
        "Persistent storage is unavailable. Dossier evidence is available for this browser session only; export it before closing LifeLens.",
    };
  if (local.unavailable && temporary.unavailable)
    return {
      records: [],
      tier: "memory",
      warning:
        "Browser storage is unavailable. Dossier evidence remains only while this tab stays open; export it before closing LifeLens.",
    };
  return {
    records: [],
    tier: local.bad || temporary.bad ? "memory" : "persistent",
    warning:
      local.bad || temporary.bad
        ? "Saved dossier evidence could not be read. Invalid saved content was ignored."
        : null,
  };
}
export function appendDossierEvidence(
  current: readonly DossierEvidenceRecord[],
  record: DossierEvidenceRecord,
  persistent: Store,
  session: Store,
  now = new Date(),
): DossierSave {
  try {
    if (
      !validRecords(current) ||
      !validRecord(record) ||
      current.some((item) => item.id === record.id)
    )
      return {
        records: current,
        tier: "invalid",
        warning:
          "Dossier evidence was not saved because its structure is invalid.",
      };
    if (
      current.some(
        (item) =>
          dossierFingerprint(item.response) ===
          dossierFingerprint(record.response),
      )
    )
      return { records: current, tier: "duplicate", warning: null };
    const records = [...current, record];
    return { records, ...write(records, persistent, session, now) };
  } catch {
    return {
      records: current,
      tier: "invalid",
      warning: "Dossier evidence could not be validated safely.",
    };
  }
}
export function replaceDossierEvidence(
  records: readonly DossierEvidenceRecord[],
  persistent: Store,
  session: Store,
  now = new Date(),
): DossierSave {
  return validRecords(records)
    ? { records, ...write(records, persistent, session, now) }
    : {
        records,
        tier: "invalid",
        warning:
          "Dossier evidence was not changed because the requested records are invalid.",
      };
}
export function exportDossierEvidence(
  records: readonly DossierEvidenceRecord[],
  now = new Date(),
) {
  return JSON.stringify(createDossierEvidenceEnvelope(records, now), null, 2);
}
export function parseDossierEvidenceImport(
  text: string,
): readonly DossierEvidenceRecord[] {
  if (new TextEncoder().encode(text).byteLength > MAX_DOSSIER_EVIDENCE_BYTES)
    throw new Error("The dossier import exceeds the 512 KB safety limit.");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("The dossier import is not valid JSON.");
  }
  if (
    !plain(value) ||
    !exact(value, [
      "schema",
      "version",
      "applicationVersion",
      "updatedAt",
      "records",
    ]) ||
    value.schema !== "lifelens.kangaroo-dossier-evidence" ||
    value.version !== 1 ||
    !validApplicationVersion(value.applicationVersion) ||
    !exactIso(value.updatedAt) ||
    !Array.isArray(value.records) ||
    !validRecords(value.records)
  )
    throw new Error(
      "The dossier import does not match the released schema and version.",
    );
  return value.records;
}
export function isValidDossierEvidenceRecord(
  value: unknown,
): value is DossierEvidenceRecord {
  return validRecord(value);
}
export function dossierEvidenceRecordFingerprint(
  record: DossierEvidenceRecord,
) {
  return `${record.kind}|${dossierFingerprint(record.response)}`;
}
function write(
  records: readonly DossierEvidenceRecord[],
  persistent: Store,
  session: Store,
  now: Date,
): Pick<DossierSave, "tier" | "warning"> {
  const encoded = JSON.stringify(createDossierEvidenceEnvelope(records, now));
  if (new TextEncoder().encode(encoded).byteLength > MAX_DOSSIER_EVIDENCE_BYTES)
    return {
      tier: "memory",
      warning:
        "Dossier evidence exceeds the 512 KB limit and remains only in this tab.",
    };
  if (progressSessionAuthorityActive(session)) {
    try {
      session.setItem(DOSSIER_EVIDENCE_SESSION_KEY, encoded);
      return {
        tier: "session",
        warning:
          "A session-authoritative progress set is active. Dossier evidence is saved for this browser session only.",
      };
    } catch {
      return {
        tier: "memory",
        warning:
          "Browser storage is unavailable. Dossier evidence remains only while this tab stays open.",
      };
    }
  }
  try {
    persistent.setItem(DOSSIER_EVIDENCE_KEY, encoded);
    try {
      session.setItem(DOSSIER_EVIDENCE_SESSION_KEY, encoded);
    } catch {
      /* persistent storage is authoritative */
    }
    return { tier: "persistent", warning: null };
  } catch {
    try {
      session.setItem(DOSSIER_EVIDENCE_SESSION_KEY, encoded);
      return {
        tier: "session",
        warning:
          "Persistent storage is unavailable. Dossier evidence is session-only; export it before closing LifeLens.",
      };
    } catch {
      return {
        tier: "memory",
        warning:
          "Browser storage is unavailable. Dossier evidence remains only while this tab stays open.",
      };
    }
  }
}
function read(storage: Store, key: string) {
  try {
    const raw = storage.getItem(key);
    if (!raw) return blank();
    const value: unknown = JSON.parse(raw);
    if (
      !plain(value) ||
      !exact(value, [
        "schema",
        "version",
        "applicationVersion",
        "updatedAt",
        "records",
      ]) ||
      value.schema !== "lifelens.kangaroo-dossier-evidence" ||
      value.version !== 1 ||
      !validApplicationVersion(value.applicationVersion) ||
      !exactIso(value.updatedAt) ||
      !Array.isArray(value.records) ||
      !validRecords(value.records)
    )
      return {
        ok: false,
        bad: true,
        unavailable: false,
        records: [] as readonly DossierEvidenceRecord[],
      };
    return {
      ok: true,
      bad: false,
      unavailable: false,
      records: value.records as readonly DossierEvidenceRecord[],
    };
  } catch {
    return {
      ok: false,
      bad: false,
      unavailable: true,
      records: [] as readonly DossierEvidenceRecord[],
    };
  }
}
function blank() {
  return {
    ok: false,
    bad: false,
    unavailable: false,
    records: [] as readonly DossierEvidenceRecord[],
  };
}
function validRecords(
  value: unknown,
): value is readonly DossierEvidenceRecord[] {
  return (
    Array.isArray(value) &&
    value.every(validRecord) &&
    new Set(value.map((item) => item.id)).size === value.length
  );
}
function validRecord(value: unknown): value is DossierEvidenceRecord {
  return (
    plain(value) &&
    exact(value, ["id", "outcome", "kind", "createdAt", "response"]) &&
    typeof value.id === "string" &&
    value.outcome === DOSSIER_OUTCOME &&
    value.kind === "organism-dossier" &&
    exactIso(value.createdAt) &&
    isDossierResponse(value.response)
  );
}
function validApplicationVersion(value: unknown): value is string {
  return typeof value === "string" && value.length >= 1 && value.length <= 80;
}
function exactIso(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    new Date(value).toISOString() === value
  );
}
function plain(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}
function exact(value: Record<string, unknown>, keys: readonly string[]) {
  const actual = Object.keys(value).sort(),
    expected = [...keys].sort();
  return (
    actual.length === expected.length &&
    actual.every((key, index) => key === expected[index])
  );
}
