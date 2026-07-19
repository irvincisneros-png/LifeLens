import {
  outcomeStatus,
  type MicroscopeEvidenceRecord,
} from "@/src/investigations/microscope-evidence";
import {
  MAX_MICROSCOPE_EVIDENCE_BYTES,
  parseMicroscopeEvidenceImport,
  validateMicroscopeEvidenceRecord,
} from "@/src/investigations/microscope-evidence-schema";
import {
  classificationEvidenceFingerprint,
  createEnvelope as createClassificationEnvelope,
  isValidClassificationEvidenceRecord,
  parseClassificationEvidenceImport,
  type ClassificationEvidenceRecord,
} from "@/src/science/classification/evidence-store";
import {
  createLivingEvidenceEnvelope,
  isValidLivingEvidenceRecord,
  livingEvidenceRecordFingerprint,
  parseLivingEvidenceImport,
  type LivingEvidenceRecord,
} from "@/src/science/living/evidence-store";
import {
  createCellsEvidenceEnvelope,
  isValidCellsEvidenceRecord,
  cellsEvidenceRecordFingerprint,
  parseCellsEvidenceImport,
  type CellsEvidenceRecord,
} from "@/src/science/cells/evidence-store";
import {
  createPreparedSlidesEnvelope,
  isValidPreparedSlidesRecord,
  parsePreparedSlidesEvidenceImport as parsePreparedSlidesEnvelope,
} from "@/src/science/cells/prepared-slides-evidence-store";
import {
  PREPARED_SLIDES_OUTCOME,
  preparedSlidesFingerprint,
  type PreparedSlidesRecord,
} from "@/src/science/cells/prepared-slides-engine";
import {
  createDossierEvidenceEnvelope,
  dossierEvidenceRecordFingerprint,
  isValidDossierEvidenceRecord,
  parseDossierEvidenceImport,
  type DossierEvidenceRecord,
} from "@/src/science/dossier/kangaroo-dossier-evidence-store";
import { DOSSIER_OUTCOME } from "@/src/science/dossier/kangaroo-dossier-engine";

export const PROGRESS_EXPORT_SCHEMA =
  "lifelens.progress-evidence-export" as const;
export const PROGRESS_EXPORT_VERSION = 5 as const;
export const MAX_PROGRESS_IMPORT_BYTES = 2 * 1024 * 1024;

export type ProgressOutcome =
  | "3.1.1"
  | "3.2.1"
  | "3.2.2"
  | "3.2.3"
  | "3.2.4"
  | "3.2.5"
  | "3.2.6"
  | "3.2.7"
  | "3.2.8"
  | "3.2.9"
  | "3.2.10"
  | "3.2.11"
  | "3.1.2"
  | "3.1.3"
  | "3.1.4"
  | "3.1.5"
  | "3.1.6"
  | "3.3.1";
export type ProgressStatus =
  "not attempted" | "developing" | "secure" | "teacher review required";
export type ProgressBundle = Readonly<{
  microscope: readonly MicroscopeEvidenceRecord[];
  classification: readonly ClassificationEvidenceRecord[];
  living: readonly LivingEvidenceRecord[];
  cells?: readonly CellsEvidenceRecord[];
  preparedSlides?: readonly PreparedSlidesRecord[];
  dossier?: readonly DossierEvidenceRecord[];
}>;
export type ProgressImport = Readonly<{
  bundle: ProgressBundle;
  source:
    | "progress"
    | "progress-v4"
    | "progress-v3"
    | "progress-v2"
    | "progress-v1"
    | "microscope"
    | "classification"
    | "living"
    | "cells"
    | "prepared-slides"
    | "dossier";
}>;
export type ProgressImportPreview = Readonly<{
  microscope: number;
  classification: number;
  living: number;
  cells: number;
  preparedSlides: number;
  dossier: number;
  issues: readonly string[];
}>;

const outcomes: readonly ProgressOutcome[] = [
  "3.1.1",
  "3.2.1",
  "3.2.2",
  "3.2.3",
  "3.2.4",
  "3.2.5",
  "3.2.6",
  "3.2.7",
  "3.2.8",
  "3.2.9",
  "3.2.10",
  "3.2.11",
  "3.1.2",
  "3.1.3",
  "3.1.4",
  "3.1.5",
  "3.1.6",
  "3.3.1",
];

export function emptyProgressBundle(): ProgressBundle {
  return {
    microscope: [],
    classification: [],
    living: [],
    cells: [],
    preparedSlides: [],
    dossier: [],
  };
}

export function sanitizeProgressBundle(
  bundle: ProgressBundle,
  now = new Date(),
): ProgressBundle {
  const microscope = uniqueMicroscope(bundle.microscope, now);
  const classification = uniqueClassification(bundle.classification, now);
  const living = uniqueLiving(bundle.living, now);
  const cells = uniqueCells(bundle.cells ?? [], now);
  const preparedSlides = uniquePreparedSlides(bundle.preparedSlides ?? [], now);
  const dossier = uniqueDossier(bundle.dossier ?? [], now);
  return { microscope, classification, living, cells, preparedSlides, dossier };
}

export function progressStatus(
  bundle: ProgressBundle,
  outcome: ProgressOutcome,
  now = new Date(),
): ProgressStatus {
  const clean = sanitizeProgressBundle(bundle, now);
  if (outcome === "3.1.1") {
    if (!clean.living.length) return "not attempted";
    const currentSort = clean.living.some(
      (record) => record.kind === "case-sort",
    );
    const validNonVirusCer = clean.living.some(
      (record) =>
        record.kind === "cer" &&
        "caseId" in record.response &&
        record.response.caseId !== "virus",
    );
    return currentSort && validNonVirusCer ? "secure" : "developing";
  }
  if (outcome === "3.2.1") {
    const cells = (clean.cells ?? []).filter(
      (record) => record.outcome === outcome,
    );
    return cells.some((record) => record.kind === "scale-order") &&
      cells.some((record) => record.kind === "theory-explanation")
      ? "secure"
      : cells.length
        ? "developing"
        : "not attempted";
  }
  if (outcome === "3.2.2") {
    const records = (clean.cells ?? []).filter(
      (record) => record.outcome === outcome,
    );
    return records.some((record) => record.kind === "structure-identification")
      ? "secure"
      : records.length
        ? "developing"
        : "not attempted";
  }
  if (outcome === "3.2.3") {
    const records = (clean.cells ?? []).filter(
      (record) => record.outcome === outcome,
    );
    return records.some((record) => record.kind === "function-map") &&
      records.some((record) => record.kind === "model-correction")
      ? "secure"
      : records.length
        ? "developing"
        : "not attempted";
  }
  if (outcome === "3.2.4") {
    const records = (clean.cells ?? []).filter(
      (record) => record.outcome === outcome,
    );
    return records.some((record) => record.kind === "comparison-explanation")
      ? "secure"
      : records.length
        ? "developing"
        : "not attempted";
  }
  if (outcome === "3.2.6") {
    const records = (clean.cells ?? []).filter(
      (record) => record.outcome === outcome,
    );
    return records.some((record) => record.kind === "process-map") &&
      records.some((record) => record.kind === "process-correction")
      ? "secure"
      : records.length
        ? "developing"
        : "not attempted";
  }
  if (outcome === "3.2.8") {
    const records = (clean.cells ?? []).filter(
      (record) => record.outcome === outcome,
    );
    return records.some((record) => record.kind === "specialisation-map") &&
      records.some((record) => record.kind === "specialisation-explanation")
      ? "secure"
      : records.length
        ? "developing"
        : "not attempted";
  }
  if (outcome === "3.2.9") {
    const records = (clean.cells ?? []).filter(
      (record) => record.outcome === outcome,
    );
    return records.some((record) => record.kind === "organisation-hierarchy")
      ? "secure"
      : records.length
        ? "developing"
        : "not attempted";
  }
  if (outcome === "3.2.10") {
    const records = (clean.cells ?? []).filter(
      (record) =>
        record.outcome === outcome && record.kind === "specialisation-range",
    );
    const animals = new Set(["mature-rbc", "neuron", "skeletal-muscle-fibre"]);
    const hasAnimal = records.some((record) =>
      animals.has(String((record.response as { caseId?: string }).caseId)),
    );
    const hasPlant = records.some(
      (record) =>
        !animals.has(String((record.response as { caseId?: string }).caseId)),
    );
    return hasAnimal && hasPlant
      ? "secure"
      : records.length
        ? "developing"
        : "not attempted";
  }
  if (outcome === PREPARED_SLIDES_OUTCOME)
    return (clean.preparedSlides ?? []).length
      ? "teacher review required"
      : "not attempted";
  if (outcome === DOSSIER_OUTCOME)
    return (clean.dossier ?? []).length
      ? "teacher review required"
      : "not attempted";
  if (outcome === "3.2.5" || outcome === "3.2.7")
    return outcomeStatus(clean.microscope, outcome);
  const records = clean.classification.filter(
    (record) => record.outcome === outcome,
  );
  if (records.length === 0) return "not attempted";
  if (outcome === "3.1.2") {
    return records.some((record) => record.kind === "comparison") &&
      records.some((record) => record.kind === "explanation")
      ? "secure"
      : "developing";
  }
  if (outcome === "3.1.4") {
    // Each released comparison is a written explanation with an uncertainty;
    // two distinct records are required so one saved answer cannot claim secure.
    return records.filter((record) => record.kind === "structural-comparison")
      .length >= 2
      ? "secure"
      : "developing";
  }
  if (outcome === "3.1.3") {
    const taxonomy = records.filter(
      (record) => record.kind === "taxonomy-classification",
    );
    const distinctTaxa = new Set(
      taxonomy.map((record) => String(record.response.taxonId)),
    );
    const correctedApplication = taxonomy.some(
      (record) =>
        Array.isArray(record.response.correctionHistory) &&
        record.response.correctionHistory.length > 0,
    );
    return distinctTaxa.size >= 2 && correctedApplication
      ? "secure"
      : "developing";
  }
  if (outcome === "3.1.5") {
    // v3 is the full investigation contract including an organism survey. Keep the released v1 survey +
    // report pairing secure so existing anonymous learner exports remain useful.
    return records.some((record) => record.kind === "habitat-investigation") ||
      (records.some((record) => record.kind === "habitat-survey") &&
        records.some((record) => record.kind === "habitat-report"))
      ? "secure"
      : "developing";
  }
  const repairedPath = records.some(
    (record) =>
      record.kind === "key-interpretation" &&
      Number(record.response.repairs) >= 1,
  );
  const appliedKey = records.some((record) => record.kind === "key-builder");
  return repairedPath && appliedKey ? "secure" : "developing";
}

export function progressRows(bundle: ProgressBundle): readonly Readonly<{
  outcome: ProgressOutcome;
  task: string;
  status: ProgressStatus;
  records: number;
}>[] {
  const clean = sanitizeProgressBundle(bundle);
  return outcomes.map((outcome) => ({
    outcome,
    task: taskFor(outcome),
    status: progressStatus(clean, outcome),
    records:
      outcome === "3.1.1"
        ? clean.living.length
        : outcome === "3.2.1"
          ? (clean.cells ?? []).filter((record) => record.outcome === outcome)
              .length
          : outcome === "3.2.2" ||
              outcome === "3.2.3" ||
              outcome === "3.2.4" ||
              outcome === "3.2.6" ||
              outcome === "3.2.8" ||
              outcome === "3.2.9" ||
              outcome === "3.2.10"
            ? (clean.cells ?? []).filter((record) => record.outcome === outcome)
                .length
            : outcome === PREPARED_SLIDES_OUTCOME
              ? (clean.preparedSlides ?? []).length
              : outcome === DOSSIER_OUTCOME
                ? (clean.dossier ?? []).length
                : outcome.startsWith("3.2")
                  ? clean.microscope.filter(
                      (record) => record.outcome === outcome,
                    ).length
                  : clean.classification.filter(
                      (record) => record.outcome === outcome,
                    ).length,
  }));
}

export function exportProgressBundle(
  bundle: ProgressBundle,
  now = new Date(),
): string {
  const clean = sanitizeProgressBundle(bundle, now);
  return JSON.stringify(
    {
      schema: PROGRESS_EXPORT_SCHEMA,
      version: PROGRESS_EXPORT_VERSION,
      exportedAt: now.toISOString(),
      anonymous: true,
      bundles: {
        microscope: {
          schema: "lifelens.microscope-evidence-export",
          version: 1,
          exportedAt: now.toISOString(),
          anonymous: true,
          records: clean.microscope,
        },
        classification: createClassificationEnvelope(clean.classification, now),
        living: createLivingEvidenceEnvelope(clean.living, now),
        cells: createCellsEvidenceEnvelope(clean.cells ?? [], now),
        preparedSlides: createPreparedSlidesEnvelope(
          clean.preparedSlides ?? [],
          now,
        ),
        dossier: createDossierEvidenceEnvelope(clean.dossier ?? [], now),
      },
    },
    null,
    2,
  );
}

/** Validates an entire payload before returning any records: no partial imports. */
export function parseProgressImport(text: string): ProgressImport {
  if (new TextEncoder().encode(text).byteLength > MAX_PROGRESS_IMPORT_BYTES)
    throw new Error("The import is larger than the 2 MB safety limit.");
  if (text.trim() === "") throw new Error("The import is empty.");
  let value: unknown;
  try {
    value = JSON.parse(text) as unknown;
  } catch {
    throw new Error("The import is not valid JSON.");
  }
  assertSafe(value);
  if (!record(value)) throw new Error("The import must be an object.");
  if (
    hasKeys(value, [
      "schema",
      "version",
      "exportedAt",
      "anonymous",
      "records",
    ]) &&
    value.schema === "lifelens.microscope-evidence-export"
  ) {
    const bundle = {
      microscope: parseMicroscopeEvidenceImport(text),
      classification: [],
      living: [],
      cells: [],
    };
    assertUniqueIds(bundle);
    return { bundle, source: "microscope" };
  }
  if (
    hasKeys(value, [
      "schema",
      "version",
      "applicationVersion",
      "updatedAt",
      "records",
    ]) &&
    value.schema === "lifelens.classification-evidence"
  ) {
    const bundle = {
      microscope: [],
      classification: parseClassificationEvidenceImport(text),
      living: [],
      cells: [],
    };
    assertUniqueIds(bundle);
    return { bundle, source: "classification" };
  }
  if (
    hasKeys(value, [
      "schema",
      "version",
      "applicationVersion",
      "updatedAt",
      "records",
    ]) &&
    value.schema === "lifelens.living-evidence"
  ) {
    const bundle = {
      microscope: [],
      classification: [],
      living: parseLivingEvidenceImport(text),
      cells: [],
    };
    assertUniqueIds(bundle);
    return { bundle, source: "living" };
  }
  if (
    hasKeys(value, [
      "schema",
      "version",
      "applicationVersion",
      "updatedAt",
      "records",
    ]) &&
    value.schema === "lifelens.cells-evidence"
  ) {
    const bundle = {
      microscope: [],
      classification: [],
      living: [],
      cells: parseCellsEvidenceImport(text),
    };
    assertUniqueIds(bundle);
    return { bundle, source: "cells" };
  }
  if (
    hasKeys(value, [
      "schema",
      "version",
      "applicationVersion",
      "configSha256",
      "updatedAt",
      "records",
    ]) &&
    value.schema === "lifelens.prepared-slides-evidence"
  ) {
    const bundle = {
      microscope: [],
      classification: [],
      living: [],
      cells: [],
      preparedSlides: parsePreparedSlidesEnvelope(text),
      dossier: [],
    };
    assertUniqueIds(bundle);
    return { bundle, source: "prepared-slides" };
  }
  if (
    hasKeys(value, [
      "schema",
      "version",
      "applicationVersion",
      "updatedAt",
      "records",
    ]) &&
    value.schema === "lifelens.kangaroo-dossier-evidence"
  ) {
    const bundle = {
      microscope: [],
      classification: [],
      living: [],
      cells: [],
      preparedSlides: [],
      dossier: parseDossierEvidenceImport(text),
    };
    assertUniqueIds(bundle);
    return { bundle, source: "dossier" };
  }
  if (
    !hasKeys(value, [
      "schema",
      "version",
      "exportedAt",
      "anonymous",
      "bundles",
    ]) ||
    value.schema !== PROGRESS_EXPORT_SCHEMA ||
    value.anonymous !== true ||
    !iso(value.exportedAt) ||
    !record(value.bundles)
  ) {
    throw new Error(
      "The import does not match a supported anonymous LifeLens evidence schema and version.",
    );
  }
  const legacy =
    value.version === 1 &&
    hasKeys(value.bundles, ["microscope", "classification"]);
  const v2 =
    value.version === 2 &&
    hasKeys(value.bundles, ["microscope", "classification", "living"]);
  const v3 =
    value.version === 3 &&
    hasKeys(value.bundles, ["microscope", "classification", "living", "cells"]);
  const v4 =
    value.version === 4 &&
    hasKeys(value.bundles, [
      "microscope",
      "classification",
      "living",
      "cells",
      "preparedSlides",
    ]);
  const current =
    value.version === PROGRESS_EXPORT_VERSION &&
    hasKeys(value.bundles, [
      "microscope",
      "classification",
      "living",
      "cells",
      "preparedSlides",
      "dossier",
    ]);
  if (!legacy && !v2 && !v3 && !v4 && !current)
    throw new Error(
      "The import does not match a supported anonymous LifeLens evidence schema and version.",
    );
  const microscopeText = JSON.stringify(value.bundles.microscope);
  const classificationText = JSON.stringify(value.bundles.classification);
  const livingText =
    v2 || v3 || v4 || current ? JSON.stringify(value.bundles.living) : null;
  const cellsText =
    v3 || v4 || current ? JSON.stringify(value.bundles.cells) : null;
  const preparedText =
    v4 || current ? JSON.stringify(value.bundles.preparedSlides) : null;
  const dossierText = current ? JSON.stringify(value.bundles.dossier) : null;
  const bundle = {
    microscope: parseMicroscopeEvidenceImport(microscopeText),
    classification: parseClassificationEvidenceImport(classificationText),
    living: livingText ? parseLivingEvidenceImport(livingText) : [],
    cells: cellsText ? parseCellsEvidenceImport(cellsText) : [],
    preparedSlides: preparedText
      ? parsePreparedSlidesEnvelope(preparedText)
      : [],
    dossier: dossierText ? parseDossierEvidenceImport(dossierText) : [],
  };
  assertUniqueIds(bundle);
  return {
    bundle,
    source: legacy
      ? "progress-v1"
      : v2
        ? "progress-v2"
        : v3
          ? "progress-v3"
          : v4
            ? "progress-v4"
            : "progress",
  };
}

export function previewProgressImport(
  imported: ProgressImport,
  current: ProgressBundle,
  mode: "merge" | "replace" = "merge",
): ProgressImportPreview {
  const applied =
    mode === "merge"
      ? mergeProgressBundles(current, imported.bundle)
      : sanitizeProgressBundle(imported.bundle);
  return {
    microscope: applied.microscope.length,
    classification: applied.classification.length,
    living: applied.living.length,
    cells: (applied.cells ?? []).length,
    preparedSlides: (applied.preparedSlides ?? []).length,
    dossier: (applied.dossier ?? []).length,
    issues: [
      `${imported.bundle.microscope.length} validated microscope record${plural(imported.bundle.microscope.length)} found.`,
      `${imported.bundle.classification.length} validated classification record${plural(imported.bundle.classification.length)} found.`,
      `${imported.bundle.living.length} validated living-things record${plural(imported.bundle.living.length)} found.`,
      `${(imported.bundle.cells ?? []).length} validated cells record${plural((imported.bundle.cells ?? []).length)} found.`,
      `${(imported.bundle.preparedSlides ?? []).length} validated prepared-slide record${plural((imported.bundle.preparedSlides ?? []).length)} found.`,
      `${(imported.bundle.dossier ?? []).length} validated dossier record${plural((imported.bundle.dossier ?? []).length)} found.`,
    ],
  };
}

export function mergeProgressBundles(
  current: ProgressBundle,
  imported: ProgressBundle,
): ProgressBundle {
  return sanitizeProgressBundle({
    microscope: [...current.microscope, ...imported.microscope],
    classification: [...current.classification, ...imported.classification],
    living: [...current.living, ...imported.living],
    cells: [...(current.cells ?? []), ...(imported.cells ?? [])],
    preparedSlides: [
      ...(current.preparedSlides ?? []),
      ...(imported.preparedSlides ?? []),
    ],
    dossier: [...(current.dossier ?? []), ...(imported.dossier ?? [])],
  });
}

export function copyableProgressSummary(bundle: ProgressBundle): string {
  const rows = progressRows(bundle);
  return [
    "LifeLens anonymous local progress summary",
    "No name, login, device ID or analytics data is included.",
    ...rows.map(
      (row) =>
        `${row.outcome} — ${row.task}: ${row.status} (${row.records} validated evidence record${plural(row.records)})`,
    ),
  ].join("\n");
}

export function taskFor(outcome: ProgressOutcome): string {
  return (
    {
      "3.1.1": "Evidence for living things",
      "3.2.1": "Cell theory and scale",
      "3.2.2": "Shared cell structures",
      "3.2.3": "Organelle functions",
      "3.2.4": "Plant and animal cell comparison",
      "3.2.6": "Photosynthesis and cellular respiration",
      "3.2.5": "Microscope investigation",
      "3.2.7": "Scientific drawing",
      "3.2.8": "Specialised cells",
      "3.2.9": "Cellular organisation",
      "3.2.10": "Specialised-cell structure and function",
      "3.2.11": "Teacher-supervised prepared slides",
      "3.1.2": "Why classification?",
      "3.1.3": "Taxonomy and scientific names",
      "3.1.4": "Feature comparison",
      "3.1.5": "Lake Illawarra habitat investigation",
      "3.1.6": "Dichotomous keys",
      "3.3.1": "Eastern grey kangaroo organism dossier",
    } as const
  )[outcome];
}

function uniqueMicroscope(
  records: readonly MicroscopeEvidenceRecord[],
  now: Date,
): readonly MicroscopeEvidenceRecord[] {
  const identities = new Set<string>();
  const ids = new Set<string>();
  return records.flatMap((candidate) => {
    const validated = validateMicroscopeEvidenceRecord(candidate);
    if (!validated.ok || stale(validated.record.createdAt, now)) return [];
    const key = `${validated.record.outcome}|${validated.record.kind}|${validated.record.slideId ?? ""}|${stable(validated.record.response)}`;
    if (identities.has(key) || ids.has(validated.record.id)) return [];
    identities.add(key);
    ids.add(validated.record.id);
    return [validated.record];
  });
}

function uniqueClassification(
  records: readonly ClassificationEvidenceRecord[],
  now: Date,
): readonly ClassificationEvidenceRecord[] {
  const identities = new Set<string>();
  const ids = new Set<string>();
  return records.flatMap((candidate) => {
    if (
      !isValidClassificationEvidenceRecord(candidate) ||
      stale(candidate.createdAt, now)
    )
      return [];
    const key = `${candidate.outcome}|${candidate.kind}|${classificationEvidenceFingerprint(candidate)}`;
    if (identities.has(key) || ids.has(candidate.id)) return [];
    identities.add(key);
    ids.add(candidate.id);
    return [candidate];
  });
}

function uniqueLiving(
  records: readonly LivingEvidenceRecord[],
  now: Date,
): readonly LivingEvidenceRecord[] {
  const identities = new Set<string>();
  const ids = new Set<string>();
  return records.flatMap((candidate) => {
    if (
      !isValidLivingEvidenceRecord(candidate) ||
      stale(candidate.createdAt, now)
    )
      return [];
    const key = livingEvidenceRecordFingerprint(candidate);
    if (identities.has(key) || ids.has(candidate.id)) return [];
    identities.add(key);
    ids.add(candidate.id);
    return [candidate];
  });
}
function uniqueCells(
  records: readonly CellsEvidenceRecord[],
  now: Date,
): readonly CellsEvidenceRecord[] {
  const identities = new Set<string>();
  const ids = new Set<string>();
  return records.flatMap((candidate) => {
    if (
      !isValidCellsEvidenceRecord(candidate) ||
      stale(candidate.createdAt, now)
    )
      return [];
    const key = cellsEvidenceRecordFingerprint(candidate);
    if (identities.has(key) || ids.has(candidate.id)) return [];
    identities.add(key);
    ids.add(candidate.id);
    return [candidate];
  });
}
function uniquePreparedSlides(
  records: readonly PreparedSlidesRecord[],
  now: Date,
): readonly PreparedSlidesRecord[] {
  const identities = new Set<string>();
  const ids = new Set<string>();
  return records.flatMap((candidate) => {
    if (
      !isValidPreparedSlidesRecord(candidate) ||
      stale(candidate.createdAt, now)
    )
      return [];
    const key = preparedSlidesFingerprint(candidate);
    if (identities.has(key) || ids.has(candidate.id)) return [];
    identities.add(key);
    ids.add(candidate.id);
    return [candidate];
  });
}
function uniqueDossier(
  records: readonly DossierEvidenceRecord[],
  now: Date,
): readonly DossierEvidenceRecord[] {
  const identities = new Set<string>();
  const ids = new Set<string>();
  return records.flatMap((candidate) => {
    if (
      !isValidDossierEvidenceRecord(candidate) ||
      stale(candidate.createdAt, now)
    )
      return [];
    const key = dossierEvidenceRecordFingerprint(candidate);
    if (identities.has(key) || ids.has(candidate.id)) return [];
    identities.add(key);
    ids.add(candidate.id);
    return [candidate];
  });
}

function stale(createdAt: string, now: Date): boolean {
  return Date.parse(createdAt) > now.getTime() + 5 * 60_000;
}
function plural(count: number): string {
  return count === 1 ? "" : "s";
}
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function hasKeys(
  value: Record<string, unknown>,
  keys: readonly string[],
): boolean {
  const actual = Object.keys(value).sort();
  return (
    actual.length === keys.length &&
    actual.every((key, index) => key === [...keys].sort()[index])
  );
}
function iso(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    new Date(value).toISOString() === value
  );
}
function stable(value: unknown): string {
  return JSON.stringify(value, (_key, candidate) =>
    candidate && typeof candidate === "object" && !Array.isArray(candidate)
      ? Object.fromEntries(
          Object.entries(candidate).sort(([a], [b]) => a.localeCompare(b)),
        )
      : candidate,
  );
}
function assertSafe(value: unknown): void {
  const seen = new Set<object>();
  const visit = (item: unknown, depth: number) => {
    if (depth > 20) throw new Error("The import is nested too deeply.");
    if (item === null || typeof item !== "object") return;
    if (seen.has(item))
      throw new Error("The import contains a repeated object.");
    seen.add(item);
    for (const key of Object.keys(item)) {
      if (key === "__proto__" || key === "prototype" || key === "constructor")
        throw new Error("The import contains a prohibited key.");
      visit((item as Record<string, unknown>)[key], depth + 1);
    }
  };
  visit(value, 0);
}

function assertUniqueIds(bundle: ProgressBundle): void {
  const ids = [
    ...bundle.microscope,
    ...bundle.classification,
    ...bundle.living,
    ...(bundle.cells ?? []),
    ...(bundle.preparedSlides ?? []),
    ...(bundle.dossier ?? []),
  ].map((record) => record.id);
  if (new Set(ids).size !== ids.length)
    throw new Error("The import repeats an evidence ID and was not applied.");
}

export const supportedProgressImportLimit = Math.min(
  MAX_PROGRESS_IMPORT_BYTES,
  MAX_MICROSCOPE_EVIDENCE_BYTES,
);
