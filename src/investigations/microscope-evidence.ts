import type { MicroscopeSlide } from "@/src/science/microscope/types";
import { microscopeSlideById } from "@/src/data/microscope-assets";
import { validateCer, validateCheckAnswer } from "@/src/assessment/microscope-assessment";
import { isDrawingLabelLine, isDrawingPoint, labelLinesCross } from "@/src/science/drawing/engine";
import type { DrawingLabelLine } from "@/src/science/drawing/types";

export const MICROSCOPE_EVIDENCE_KEY = "lifelens:v1:microscope-evidence";
export const MAX_EVIDENCE_RECORDS = 200;

export type EvidenceKind = "observation" | "check" | "explanation" | "drawing" | "investigation";

export type MicroscopeEvidenceRecord = Readonly<{
  id: string;
  schema: "lifelens.microscope-evidence";
  version: 1;
  activityVersion: "stage-2.1";
  outcome: "3.2.5" | "3.2.7";
  kind: EvidenceKind;
  createdAt: string;
  slideId?: string;
  response: Readonly<Record<string, unknown>>;
  validator: Readonly<{ valid: boolean; feedback: readonly string[] }>;
  helpUsed: readonly ("prompt" | "hint" | "worked")[];
  sourceAssetIds: readonly string[];
}>;

export type InvestigationDraft = Readonly<{
  question: string;
  aim: string;
  hypothesis: string;
  independentVariable: string;
  dependentVariable: string;
  controlledVariables: string;
  method: string;
  safety: string;
  conclusion: string;
  limitation: string;
}>;

export type DrawingDraft = Readonly<{
  title: string;
  slideId: string;
  magnification: string;
  scaleMicrometres: string;
  labels: readonly string[];
  labelLines: readonly DrawingLabelLine[];
  annotation: string;
  uncertainty: string;
  outlinePoints: readonly Readonly<{ x: number; y: number }>[];
  structuredFeatures: readonly string[];
}>;

export function validateObservation(text: unknown): readonly string[] {
  if (typeof text !== "string") return ["Record an observation as text before adding it to the results table."];
  const trimmed = text.trim();
  if (Array.from(trimmed).length === 0) return ["Record an observation before adding it to the results table."];
  if (Array.from(trimmed).length > 2000) return ["Keep the observation to 2,000 characters or fewer."];
  return [];
}

export function validateInvestigation(draft: unknown): readonly string[] {
  const errors: string[] = [];
  if (!isRecord(draft)) return ["The investigation must be a structured record."];
  const fields = ["question", "aim", "hypothesis", "independentVariable", "dependentVariable", "controlledVariables", "method", "safety", "conclusion", "limitation"] as const;
  for (const label of fields) {
    const value = draft[label];
    if (typeof value !== "string" || Array.from(value.trim()).length < 8 || Array.from(value).length > 2000) {
      errors.push(`${sentenceLabel(label)} needs a specific text response of 8 to 2,000 characters.`);
    }
  }
  const safety = typeof draft.safety === "string" ? draft.safety : "";
  const limitation = typeof draft.limitation === "string" ? draft.limitation : "";
  if (!/(teacher|two hands|low power|coarse focus|slide)/i.test(safety)) {
    errors.push("Safety must refer to teacher instructions or a named microscope/slide precaution.");
  }
  if (!/(image|model|resolution|calibrat|screen|virtual|source)/i.test(limitation)) {
    errors.push("State a limitation of the source image or instructional microscope model.");
  }
  return errors;
}

export function validateDrawing(draft: unknown, slide: MicroscopeSlide): readonly string[] {
  const errors: string[] = [];
  if (!isRecord(draft)) return ["The scientific drawing must be a structured record."];
  const allowedKeys = new Set(["title", "slideId", "magnification", "scaleMicrometres", "labels", "labelLines", "annotation", "uncertainty", "outlinePoints", "structuredFeatures"]);
  const unknownKeys = Object.keys(draft).filter((key) => !allowedKeys.has(key));
  if (unknownKeys.length > 0) errors.push(`Remove unsupported drawing fields: ${unknownKeys.join(", ")}.`);
  const title = typeof draft.title === "string" ? draft.title : "";
  const slideId = typeof draft.slideId === "string" ? draft.slideId : "";
  const magnification = typeof draft.magnification === "string" ? draft.magnification : "";
  const scaleMicrometres = typeof draft.scaleMicrometres === "string" ? draft.scaleMicrometres : "";
  const labels = Array.isArray(draft.labels) && draft.labels.every((label) => typeof label === "string") ? draft.labels : [];
  const labelLines = Array.isArray(draft.labelLines) ? draft.labelLines : [];
  const structuredFeatures = Array.isArray(draft.structuredFeatures) && draft.structuredFeatures.every((feature) => typeof feature === "string") ? draft.structuredFeatures : [];
  const outlinePoints = Array.isArray(draft.outlinePoints) ? draft.outlinePoints : [];
  const annotation = typeof draft.annotation === "string" ? draft.annotation : "";
  const uncertainty = typeof draft.uncertainty === "string" ? draft.uncertainty : "";
  if (slide.specimenGroup !== "single-celled eukaryote") errors.push("Outcome 3.2.7 drawing evidence requires a reviewed single-celled organism source.");
  if (title.trim().length < 4 || Array.from(title).length > 200) errors.push("Add a specific scientific drawing title of 4 to 200 characters.");
  if (title.trim().length >= 4 && !titleIdentifiesSlide(title, slide)) {
    errors.push(`The drawing title must identify the selected specimen, ${slide.title}.`);
  }
  if (slideId !== slide.id) errors.push("The drawing specimen does not match the selected reviewed slide.");
  const validMagnification = /^(40|100|400)×$/.test(magnification);
  const validScale = /^(?:0\.[1-9]\d*|[1-9]\d*(?:\.\d+)?)\s*µm$/.test(scaleMicrometres)
    && slide.calibration.status === "calibrated";
  if (!validMagnification && !validScale) errors.push("Record total magnification as 40×, 100× or 400×, or use a source-supported µm scale on a calibrated slide.");
  if (scaleMicrometres.trim() !== "" && !validScale) errors.push("A µm scale can only be recorded from a calibrated reviewed source.");
  if (outlinePoints.length < 4 && structuredFeatures.length === 0) {
    errors.push("Add a clear outline or at least one structured observable feature.");
  }
  if (labels.length === 0 || labels.length > 12 || new Set(labels).size !== labels.length) errors.push("Add 1 to 12 unique observable labels.");
  if (structuredFeatures.length > 12 || new Set(structuredFeatures).size !== structuredFeatures.length) errors.push("Use no more than 12 unique structured observable features.");
  const allowed = new Set(slide.visibleFeatures.filter((feature) => feature.evidence === "observed").map((feature) => feature.label));
  const unsupported = [...labels, ...structuredFeatures].filter((label) => !allowed.has(label));
  if (unsupported.length > 0) errors.push(`Remove labels not supported by this source: ${unsupported.join(", ")}.`);
  if (outlinePoints.length > 200 || outlinePoints.some((point) => !isDrawingPoint(point))) {
    errors.push("Every outline point must use finite x/y coordinates from 0 to 1.");
  }
  if (outlinePoints.length >= 4) {
    if (labelLines.length !== labels.length || labelLines.some((line) => !isDrawingLabelLine(line))) {
      errors.push("Every visual label needs one valid leader line.");
    } else {
      const visualLines = labelLines as readonly DrawingLabelLine[];
      if (visualLines.some((line) => !allowed.has(line.feature)) || new Set(visualLines.map((line) => line.feature)).size !== visualLines.length) {
        errors.push("Every visual leader line must identify one unique observable label.");
      }
      for (let left = 0; left < visualLines.length; left += 1) {
        for (let right = left + 1; right < visualLines.length; right += 1) {
          const first = visualLines[left];
          const second = visualLines[right];
          if (first && second && labelLinesCross(first, second)) errors.push("Visual label leader lines must not cross.");
        }
      }
    }
  }
  if (annotation.trim().length < 8 || Array.from(annotation).length > 2000) errors.push("Add an observation annotation of 8 to 2,000 characters.");
  if (uncertainty.trim().length < 8 || Array.from(uncertainty).length > 2000) errors.push("State an uncertainty or limitation of 8 to 2,000 characters.");
  return errors;
}

export function outcomeStatus(records: readonly MicroscopeEvidenceRecord[], outcome: "3.2.5" | "3.2.7"):
  "not attempted" | "developing" | "secure" {
  const attempted = records.filter((record) => record.outcome === outcome);
  if (attempted.length === 0) return "not attempted";
  const relevant = attempted.filter((record) => record.validator.valid === true);
  if (relevant.length === 0) return "developing";
  if (outcome === "3.2.7") {
    const drawingSlides = new Set(relevant.filter((record) => record.kind === "drawing").map((record) => record.slideId));
    return drawingSlides.size >= 2 ? "secure" : "developing";
  }
  const kinds = new Set(relevant.map((record) => record.kind));
  const observedSlides = new Set(relevant.filter((record) => record.kind === "observation").map((record) => record.slideId));
  return observedSlides.size >= 2 && kinds.has("check") && kinds.has("explanation") && kinds.has("investigation")
    ? "secure"
    : "developing";
}

export function createEvidenceRecord(input: Readonly<{
  outcome: "3.2.5" | "3.2.7";
  kind: EvidenceKind;
  response: Readonly<Record<string, unknown>>;
  slideId?: string;
  helpUsed?: readonly ("prompt" | "hint" | "worked")[];
  sourceAssetIds?: readonly string[];
}>): MicroscopeEvidenceRecord {
  const feedback = validateEvidenceInput(input);
  const suffix = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return {
    id: `mic-${suffix}`,
    schema: "lifelens.microscope-evidence",
    version: 1,
    activityVersion: "stage-2.1",
    outcome: input.outcome,
    kind: input.kind,
    createdAt: new Date().toISOString(),
    ...(input.slideId ? { slideId: input.slideId } : {}),
    response: input.response,
    validator: { valid: feedback.length === 0, feedback },
    helpUsed: input.helpUsed ?? [],
    sourceAssetIds: input.sourceAssetIds ?? [],
  };
}

export function exportMicroscopeEvidence(records: readonly MicroscopeEvidenceRecord[]): string {
  return JSON.stringify({
    schema: "lifelens.microscope-evidence-export",
    version: 1,
    exportedAt: new Date().toISOString(),
    anonymous: true,
    records,
  }, null, 2);
}

function sentenceLabel(value: string): string {
  return value.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}

function titleIdentifiesSlide(title: string, slide: MicroscopeSlide): boolean {
  const ignored = new Set(["cell", "cells", "drawing", "image", "practice", "prepared", "scale", "scientific", "specimen"]);
  const identities = [slide.title, slide.scientificName ?? ""]
    .join(" ")
    .toLocaleLowerCase()
    .match(/[a-z]{4,}/g)
    ?.filter((word) => !ignored.has(word)) ?? [];
  const titleWords = new Set(title.toLocaleLowerCase().match(/[a-z]{4,}/g) ?? []);
  return identities.some((identity) => titleWords.has(identity));
}

function validateEvidenceInput(input: Readonly<{
  outcome: "3.2.5" | "3.2.7";
  kind: EvidenceKind;
  response: Readonly<Record<string, unknown>>;
  slideId?: string;
}>): readonly string[] {
  if (!isRecord(input.response)) return ["Evidence response must be a structured record."];
  if (input.kind === "observation") {
    const errors = [...validateObservation(input.response.text)];
    if (!input.slideId) errors.push("Observation evidence requires a reviewed slide identifier.");
    return errors;
  }
  if (input.kind === "check") {
    const questionId = input.response.questionId;
    if (typeof questionId !== "string") return ["Check evidence requires a released question identifier."];
    const result = validateCheckAnswer(questionId, input.response.answer);
    return result.valid && result.correct ? [] : [result.feedback];
  }
  if (input.kind === "explanation") return validateCer(input.response).feedback;
  if (input.kind === "investigation") return validateInvestigation(input.response);
  if (input.kind === "drawing") {
    if (!input.slideId) return ["Drawing evidence requires a reviewed slide identifier."];
    return validateDrawing(input.response, microscopeSlideById(input.slideId));
  }
  return ["This evidence kind is not supported."];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
