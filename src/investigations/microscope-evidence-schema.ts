import { microscopeAssetRecords, microscopeSlideById, microscopeSlides } from "@/src/data/microscope-assets";
import { validateCer, validateCheckAnswer, type HelpLevel, microscopeQuestions } from "@/src/assessment/microscope-assessment";
import {
  validateDrawing,
  validateInvestigation,
  validateObservation,
  type EvidenceKind,
  type MicroscopeEvidenceRecord,
} from "./microscope-evidence";

/** The maximum size accepted for a complete anonymous evidence import/export. */
export const MAX_MICROSCOPE_EVIDENCE_BYTES = 2 * 1024 * 1024;
export const MAX_MICROSCOPE_EVIDENCE_DEPTH = 20;
export const MAX_EVIDENCE_RESPONSE_BYTES = 64 * 1024;
export const MAX_EVIDENCE_RECORDS = 200;

export const evidenceKinds = ["observation", "check", "explanation", "drawing", "investigation"] as const;
export const evidenceOutcomes = ["3.2.5", "3.2.7"] as const;
export const evidenceHelpLevels = ["prompt", "hint", "worked"] as const satisfies readonly HelpLevel[];

type EvidenceOutcome = MicroscopeEvidenceRecord["outcome"];
export type EvidenceValidationIssue = Readonly<{ path: string; message: string }>;
export type EvidenceValidationResult =
  | Readonly<{ ok: true; record: MicroscopeEvidenceRecord }>
  | Readonly<{ ok: false; issues: readonly EvidenceValidationIssue[] }>;

export type EvidenceRecordsParseResult = Readonly<{
  records: readonly MicroscopeEvidenceRecord[];
  rejected: readonly EvidenceValidationIssue[];
  truncated: boolean;
}>;

export class MicroscopeEvidenceValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MicroscopeEvidenceValidationError";
  }
}

/**
 * Validates a record at the browser-storage boundary.  It deliberately repeats
 * the activity validator rather than trusting a persisted `validator` flag.
 */
export function validateMicroscopeEvidenceRecord(value: unknown): EvidenceValidationResult {
  const issues: EvidenceValidationIssue[] = [];
  if (!isPlainRecord(value)) return fail([{ path: "record", message: "Evidence must be an object." }]);

  assertExactKeys(value, [
    "id", "schema", "version", "activityVersion", "outcome", "kind", "createdAt", "slideId",
    "response", "validator", "helpUsed", "sourceAssetIds",
  ], issues, "record");

  const id = stringValue(value.id, "id", issues, 160, 3);
  if (id && !/^mic-[A-Za-z0-9-]+$/.test(id)) issue(issues, "id", "Evidence IDs must use the issued mic- prefix.");
  if (value.schema !== "lifelens.microscope-evidence") issue(issues, "schema", "Unsupported evidence schema.");
  if (value.version !== 1) issue(issues, "version", "Unsupported evidence version.");
  if (value.activityVersion !== "stage-2.1") issue(issues, "activityVersion", "Unsupported microscope activity version.");

  const outcome = enumValue(value.outcome, evidenceOutcomes, "outcome", issues);
  const kind = enumValue(value.kind, evidenceKinds, "kind", issues);
  const createdAt = stringValue(value.createdAt, "createdAt", issues, 40, 20);
  if (createdAt && !isExactIsoDate(createdAt)) issue(issues, "createdAt", "createdAt must be an exact ISO-8601 timestamp.");

  const slideId = optionalStringValue(value.slideId, "slideId", issues, 120);
  if (slideId && !knownSlideIds.has(slideId)) issue(issues, "slideId", "The evidence refers to an unknown reviewed slide.");

  const response = cloneSafeJson(value.response, "response", issues);
  if (!isPlainRecord(response)) issue(issues, "response", "Evidence response must be a structured object.");
  if (response !== undefined && jsonByteLength(response) > MAX_EVIDENCE_RESPONSE_BYTES) {
    issue(issues, "response", "Evidence response exceeds the 64 KB per-record safety limit.");
  }

  const helpUsed = enumArray(value.helpUsed, evidenceHelpLevels, "helpUsed", issues, 3);
  if (helpUsed && !isAscendingHelp(helpUsed)) issue(issues, "helpUsed", "Help levels must be unique and recorded in the order offered.");

  const sourceAssetIds = stringArray(value.sourceAssetIds, "sourceAssetIds", issues, 8, 120);
  if (sourceAssetIds) {
    if (new Set(sourceAssetIds).size !== sourceAssetIds.length) issue(issues, "sourceAssetIds", "Source asset IDs must not be repeated.");
    sourceAssetIds.forEach((assetId, index) => {
      if (!knownAssetIds.has(assetId)) issue(issues, `sourceAssetIds[${index}]`, "The evidence refers to an unknown reviewed source asset.");
    });
  }

  const validator = parseValidator(value.validator, issues);
  if (!outcome || !kind || !isPlainRecord(response) || !validator || !helpUsed || !sourceAssetIds || issues.length > 0) {
    return fail(issues);
  }

  if (!isAllowedOutcomeKind(outcome, kind)) {
    issue(issues, "kind", `${kind} evidence cannot be recorded against outcome ${outcome}.`);
  }
  if ((kind === "observation" || kind === "drawing") && (!slideId || !sourceAssetIds.includes(slideId))) {
    issue(issues, "sourceAssetIds", "Slide-based evidence must cite its selected reviewed slide as a source asset.");
  }
  if ((kind === "observation" || kind === "drawing") && !slideId) {
    issue(issues, "slideId", "Slide-based evidence requires a reviewed slide identifier.");
  }

  const canonicalFeedback = canonicalFeedbackFor({ kind, response, ...(slideId ? { slideId } : {}) });
  const canonicalValid = canonicalFeedback.length === 0;
  if (validator.valid !== canonicalValid || !sameStrings(validator.feedback, canonicalFeedback)) {
    issue(issues, "validator", "Stored validation does not match the current released evidence rules.");
  }

  if (issues.length > 0 || !id || !createdAt) return fail(issues);
  return {
    ok: true,
    record: {
      id,
      schema: "lifelens.microscope-evidence",
      version: 1,
      activityVersion: "stage-2.1",
      outcome,
      kind,
      createdAt,
      ...(slideId ? { slideId } : {}),
      response,
      validator: { valid: canonicalValid, feedback: canonicalFeedback },
      helpUsed,
      sourceAssetIds,
    },
  };
}

/**
 * Loads storage defensively: one damaged record never makes valid evidence
 * disappear, while excess records are ignored and explicitly reported.
 */
export function parseStoredMicroscopeEvidence(value: unknown): EvidenceRecordsParseResult {
  if (!Array.isArray(value)) {
    return { records: [], rejected: [{ path: "records", message: "Stored microscope evidence must be an array." }], truncated: false };
  }
  const records: MicroscopeEvidenceRecord[] = [];
  const rejected: EvidenceValidationIssue[] = [];
  let truncated = false;
  value.forEach((candidate, index) => {
    if (index >= MAX_EVIDENCE_RECORDS) {
      truncated = true;
      return;
    }
    const result = validateMicroscopeEvidenceRecord(candidate);
    if (result.ok) records.push(result.record);
    else result.issues.forEach((entry) => rejected.push({ path: `[${index}].${entry.path}`, message: entry.message }));
  });
  return { records, rejected, truncated };
}

/** Parses a portable anonymous export. Invalid data is never partly imported. */
export function parseMicroscopeEvidenceImport(text: string): readonly MicroscopeEvidenceRecord[] {
  if (byteLength(text) > MAX_MICROSCOPE_EVIDENCE_BYTES) {
    throw new MicroscopeEvidenceValidationError("The evidence import is larger than the 2 MB safety limit.");
  }
  if (text.trim() === "") throw new MicroscopeEvidenceValidationError("The evidence import is empty.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    throw new MicroscopeEvidenceValidationError("The evidence import is not valid JSON.");
  }
  assertSafeStructure(parsed);
  if (!isPlainRecord(parsed)) throw new MicroscopeEvidenceValidationError("The evidence import must be an object.");
  const envelopeIssues: EvidenceValidationIssue[] = [];
  assertExactKeys(parsed, ["schema", "version", "exportedAt", "anonymous", "records"], envelopeIssues, "export");
  if (parsed.schema !== "lifelens.microscope-evidence-export") issue(envelopeIssues, "schema", "Unsupported evidence export schema.");
  if (parsed.version !== 1) issue(envelopeIssues, "version", "Unsupported evidence export version.");
  if (typeof parsed.exportedAt !== "string" || !isExactIsoDate(parsed.exportedAt)) {
    issue(envelopeIssues, "exportedAt", "exportedAt must be an exact ISO-8601 timestamp.");
  }
  if (parsed.anonymous !== true) issue(envelopeIssues, "anonymous", "Only anonymous evidence exports can be imported.");
  if (!Array.isArray(parsed.records)) issue(envelopeIssues, "records", "Evidence export records must be an array.");
  if (envelopeIssues.length > 0) throw new MicroscopeEvidenceValidationError(formatIssues(envelopeIssues));

  const importRecords = parsed.records;
  if (!Array.isArray(importRecords)) {
    throw new MicroscopeEvidenceValidationError("Evidence export records must be an array.");
  }
  const parsedRecords = parseStoredMicroscopeEvidence(importRecords);
  if (parsedRecords.truncated || importRecords.length > MAX_EVIDENCE_RECORDS) {
    throw new MicroscopeEvidenceValidationError("Evidence imports are limited to 200 records.");
  }
  if (parsedRecords.rejected.length > 0) {
    throw new MicroscopeEvidenceValidationError(`The evidence import contains invalid records: ${formatIssues(parsedRecords.rejected)}.`);
  }
  return parsedRecords.records;
}

export function evidenceResetPolicy(scope: "view" | "activity" | "evidence") {
  if (scope === "evidence") {
    return {
      scope,
      requiresConfirmation: true,
      deletesEvidence: true,
      message: "Delete all submitted microscope evidence? This cannot be undone on this device.",
    } as const;
  }
  return {
    scope,
    requiresConfirmation: false,
    deletesEvidence: false,
    message: scope === "view"
      ? "Resetting the view preserves submitted evidence."
      : "Resetting an activity preserves submitted evidence; only unsaved activity work should be cleared.",
  } as const;
}

function canonicalFeedbackFor(input: Readonly<{ kind: EvidenceKind; response: Record<string, unknown>; slideId?: string }>): readonly string[] {
  if (input.kind === "observation") {
    const feedback = [...validateObservation(input.response.text)];
    if (!input.slideId) feedback.push("Observation evidence requires a reviewed slide identifier.");
    return feedback;
  }
  if (input.kind === "check") {
    const questionId = input.response.questionId;
    if (typeof questionId !== "string" || !knownQuestionIds.has(questionId)) {
      return ["Check evidence requires a released question identifier."];
    }
    const result = validateCheckAnswer(questionId, input.response.answer);
    return result.valid && result.correct ? [] : [result.feedback];
  }
  if (input.kind === "explanation") return validateCer(input.response).feedback;
  if (input.kind === "investigation") return validateInvestigation(input.response);
  if (!input.slideId || !knownSlideIds.has(input.slideId)) return ["Drawing evidence requires a reviewed slide identifier."];
  return validateDrawing(input.response, microscopeSlideById(input.slideId));
}

function parseValidator(value: unknown, issues: EvidenceValidationIssue[]): Readonly<{ valid: boolean; feedback: readonly string[] }> | undefined {
  if (!isPlainRecord(value)) {
    issue(issues, "validator", "Evidence validator must be an object.");
    return undefined;
  }
  assertExactKeys(value, ["valid", "feedback"], issues, "validator");
  if (typeof value.valid !== "boolean") issue(issues, "validator.valid", "Evidence validator valid must be true or false.");
  const feedback = stringArray(value.feedback, "validator.feedback", issues, 20, 2000);
  return typeof value.valid === "boolean" && feedback ? { valid: value.valid, feedback } : undefined;
}

function cloneSafeJson(value: unknown, path: string, issues: EvidenceValidationIssue[], depth = 0): unknown {
  if (depth > MAX_MICROSCOPE_EVIDENCE_DEPTH) {
    issue(issues, path, "Evidence response is nested too deeply to process safely.");
    return undefined;
  }
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    if (typeof value === "string" && Array.from(value).length > 2000) issue(issues, path, "Text values are limited to 2,000 characters.");
    return value;
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) issue(issues, path, "Numbers must be finite.");
    return value;
  }
  if (Array.isArray(value)) {
    if (value.length > 1000) issue(issues, path, "Arrays are limited to 1,000 items.");
    return value.slice(0, 1001).map((entry, index) => cloneSafeJson(entry, `${path}[${index}]`, issues, depth + 1));
  }
  if (!isPlainRecord(value)) {
    issue(issues, path, "Evidence response contains an unsupported value.");
    return undefined;
  }
  const keys = Object.keys(value);
  if (keys.length > 100) issue(issues, path, "Evidence response objects are limited to 100 fields.");
  const cloned: Record<string, unknown> = {};
  keys.slice(0, 101).forEach((key) => {
    if (prohibitedKey(key)) issue(issues, `${path}.${key}`, "Evidence response contains a prohibited key.");
    if (key.length > 80) issue(issues, `${path}.${key}`, "Evidence response keys are limited to 80 characters.");
    cloned[key] = cloneSafeJson(value[key], `${path}.${key}`, issues, depth + 1);
  });
  return cloned;
}

function assertSafeStructure(value: unknown): void {
  const seen = new Set<object>();
  const visit = (current: unknown, depth: number): void => {
    if (depth > MAX_MICROSCOPE_EVIDENCE_DEPTH) {
      throw new MicroscopeEvidenceValidationError("The evidence import is nested too deeply to process safely.");
    }
    if (current === null || typeof current !== "object") return;
    if (seen.has(current)) throw new MicroscopeEvidenceValidationError("The evidence import contains a repeated object reference.");
    seen.add(current);
    Object.keys(current).forEach((key) => {
      if (prohibitedKey(key)) throw new MicroscopeEvidenceValidationError("The evidence import contains a prohibited object key.");
      visit((current as Record<string, unknown>)[key], depth + 1);
    });
  };
  visit(value, 0);
}

function assertExactKeys(value: Record<string, unknown>, allowed: readonly string[], issues: EvidenceValidationIssue[], path: string): void {
  Object.keys(value).forEach((key) => {
    if (!allowed.includes(key)) issue(issues, `${path}.${key}`, "Unexpected field.");
  });
}

function enumValue<T extends string>(value: unknown, values: readonly T[], path: string, issues: EvidenceValidationIssue[]): T | undefined {
  if (typeof value !== "string" || !values.includes(value as T)) {
    issue(issues, path, `Expected one of: ${values.join(", ")}.`);
    return undefined;
  }
  return value as T;
}

function stringValue(value: unknown, path: string, issues: EvidenceValidationIssue[], max: number, min = 1): string | undefined {
  if (typeof value !== "string" || Array.from(value).length < min || Array.from(value).length > max) {
    issue(issues, path, `Expected text from ${min} to ${max} characters.`);
    return undefined;
  }
  return value;
}

function optionalStringValue(value: unknown, path: string, issues: EvidenceValidationIssue[], max: number): string | undefined {
  if (value === undefined) return undefined;
  return stringValue(value, path, issues, max);
}

function stringArray(value: unknown, path: string, issues: EvidenceValidationIssue[], maxItems: number, maxLength: number): readonly string[] | undefined {
  if (!Array.isArray(value) || value.length > maxItems || !value.every((entry) => typeof entry === "string" && Array.from(entry).length > 0 && Array.from(entry).length <= maxLength)) {
    issue(issues, path, `Expected an array of up to ${maxItems} non-empty text values.`);
    return undefined;
  }
  return [...value] as readonly string[];
}

function enumArray<T extends string>(value: unknown, values: readonly T[], path: string, issues: EvidenceValidationIssue[], maxItems: number): readonly T[] | undefined {
  if (!Array.isArray(value) || value.length > maxItems || !value.every((entry) => typeof entry === "string" && values.includes(entry as T))) {
    issue(issues, path, `Expected an array using only: ${values.join(", ")}.`);
    return undefined;
  }
  return [...value] as readonly T[];
}

function isAllowedOutcomeKind(outcome: EvidenceOutcome, kind: EvidenceKind): boolean {
  return outcome === "3.2.7" ? kind === "drawing" : kind !== "drawing";
}

function isAscendingHelp(levels: readonly HelpLevel[]): boolean {
  return new Set(levels).size === levels.length && levels.every((level, index) => {
    if (index === 0) return true;
    const previous = levels[index - 1];
    return previous !== undefined && evidenceHelpLevels.indexOf(level) > evidenceHelpLevels.indexOf(previous);
  });
}

function isExactIsoDate(value: string): boolean {
  const date = new Date(value);
  return !Number.isNaN(date.valueOf()) && date.toISOString() === value;
}

function sameStrings(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function issue(issues: EvidenceValidationIssue[], path: string, message: string): void {
  issues.push({ path, message });
}

function fail(issues: readonly EvidenceValidationIssue[]): EvidenceValidationResult {
  return { ok: false, issues: issues.length > 0 ? issues : [{ path: "record", message: "Evidence is invalid." }] };
}

function formatIssues(issues: readonly EvidenceValidationIssue[]): string {
  return issues.slice(0, 3).map((entry) => `${entry.path}: ${entry.message}`).join(" ");
}

function prohibitedKey(key: string): boolean {
  return key === "__proto__" || key === "prototype" || key === "constructor";
}

function byteLength(value: string): number {
  return new TextEncoder().encode(value).byteLength;
}

function jsonByteLength(value: unknown): number {
  try {
    return byteLength(JSON.stringify(value));
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

const knownSlideIds: ReadonlySet<string> = new Set(microscopeSlides.map((slide) => slide.id));
const knownAssetIds: ReadonlySet<string> = new Set(microscopeAssetRecords.map((asset) => asset.assetId));
const knownQuestionIds: ReadonlySet<string> = new Set(microscopeQuestions.map((question) => question.id));
