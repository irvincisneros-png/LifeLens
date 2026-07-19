import provenance from "@/src/data/cell-compare-provenance.json" with { type: "json" };
import { hasCompleteTextAttempt } from "@/src/assessment/attempt-validity";

export const CELL_STRUCTURE_OUTCOME = "3.2.2" as const;
export const CELL_COMPARISON_OUTCOME = "3.2.4" as const;
export const CELL_COMPARE_ACTIVITY_VERSION = "plant-animal-compare-v1" as const;
export const CELL_COMPARE_PROVENANCE_SHA256 =
  "f4a92d611f940ad585f0b68b52fb6508d06399c07d2718011c9ef47071dedfda" as const;
export const CELL_COMPARE_SOURCES = provenance.sources;
export const CELL_COMPARE_REVIEW = {
  checkedAt: provenance.checkedAt,
  reviewStatus: provenance.reviewStatus as "pending",
  reviewedAt: provenance.reviewedAt as null,
  scopeNote: provenance.scopeNote,
} as const;
export const CELL_STRUCTURES = provenance.structures as readonly Readonly<{
  id:
    | "membrane"
    | "cytoplasm"
    | "nucleus"
    | "mitochondria"
    | "cell-wall"
    | "chloroplast"
    | "vacuole";
  label: string;
  occurrence: "both" | "plant-model";
  sourceId: string;
  locator: string;
  limit?: string;
}>[];
export type StructureId = (typeof CELL_STRUCTURES)[number]["id"];
export type Placement = "" | "plant" | "both";
type Base = Readonly<{
  activityVersion: typeof CELL_COMPARE_ACTIVITY_VERSION;
  provenanceSha256: typeof CELL_COMPARE_PROVENANCE_SHA256;
}>;
export type StructureIdentificationResponse = Base &
  Readonly<{ placements: Readonly<Record<StructureId, Placement>> }>;
export type ComparisonExplanationResponse = Base &
  Readonly<{
    explanation: string;
    limitation: string;
    supportUsed: "none" | "prompt" | "hint";
    workedExampleSeen: boolean;
  }>;
export type CompareAssessment = Readonly<{
  ok: boolean;
  valid: boolean;
  issues: readonly string[];
  messages: readonly string[];
}>;

export function assessStructureIdentification(
  value: unknown,
): CompareAssessment {
  if (
    !plain(value) ||
    (!exact(value, ["placements"]) &&
      !exact(value, ["activityVersion", "provenanceSha256", "placements"])) ||
    !plain(value.placements) ||
    !exact(
      value.placements,
      CELL_STRUCTURES.map((item) => item.id),
    )
  )
    return fail("Use every declared structure placement once.");
  const placements = value.placements as Record<string, unknown>;
  const wrong = CELL_STRUCTURES.filter(
    (item) =>
      placements[item.id] !== (item.occurrence === "both" ? "both" : "plant"),
  );
  return wrong.length
    ? {
        ok: false,
        valid: true,
        issues: wrong.map((item) => `placement:${item.id}`),
        messages: wrong.map(
          (item) =>
            `${item.label}: use ${item.occurrence === "both" ? "both selected models" : "the selected plant model"}.`,
        ),
      }
    : pass();
}

export function assessComparisonExplanation(value: unknown): CompareAssessment {
  if (
    !plain(value) ||
    (!exact(value, [
      "explanation",
      "limitation",
      "supportUsed",
      "workedExampleSeen",
    ]) &&
      !exact(value, [
        "activityVersion",
        "provenanceSha256",
        "explanation",
        "limitation",
        "supportUsed",
        "workedExampleSeen",
      ])) ||
    typeof value.explanation !== "string" ||
    typeof value.limitation !== "string" ||
    !["none", "prompt", "hint"].includes(String(value.supportUsed)) ||
    typeof value.workedExampleSeen !== "boolean"
  )
    return fail(
      "Use the comparison, limitation and declared support fields only.",
    );
  const issues: string[] = [];
  const explanation = value.explanation.trim().toLowerCase();
  const limitation = value.limitation.trim().toLowerCase();
  const valid = hasCompleteTextAttempt([value.explanation, value.limitation]);
  if (
    !meaningful(explanation, 90) ||
    !/(both|shared)/.test(explanation) ||
    !/(membrane|cytoplasm|nucleus|mitochond)/.test(explanation) ||
    !/plant/.test(explanation) ||
    !/(wall|chloroplast|vacuole)/.test(explanation)
  )
    issues.push("explanation");
  if (positiveAnimalStructureClaim(explanation))
    issues.push("animal-structure");
  const universalPlant =
    /(all|every)[^.!?]{0,35}plant cell[^.!?]{0,35}(chloroplast|large (?:central|permanent) vacuole)|(chloroplast|large (?:central|permanent) vacuole)[^.!?]{0,35}(all|every)[^.!?]{0,20}plant cell/.test(
      explanation,
    );
  if (
    universalPlant &&
    !/(not|without)[^.!?]{0,28}(all|every)[^.!?]{0,35}plant cell/.test(
      explanation,
    )
  )
    issues.push("plant-universal");
  if (
    /(all|every)[^.!?]{0,35}(animal|plant) cell[^.!?]{0,35}(round|rectangle|rectangular|same shape|fixed shape)/.test(
      explanation,
    )
  )
    issues.push("shape-stereotype");
  if (
    !meaningful(limitation, 45) ||
    !/(model|diagram|selected|typical)/.test(limitation) ||
    !/(not every|vary|variation|visibility|visible|micrograph|not prove)/.test(
      limitation,
    ) ||
    /(exact|perfect|proves? every|all cells are the same)/.test(limitation)
  )
    issues.push("limitation");
  if (value.workedExampleSeen) issues.push("worked-example");
  const messages: Record<string, string> = {
    explanation:
      "Name at least one shared structure and one selected plant-model structure in a meaningful comparison.",
    "animal-structure":
      "Do not place chloroplasts, a cell wall or a large central vacuole in the selected animal model.",
    "plant-universal":
      "Do not claim every plant cell has chloroplasts or one large central vacuole.",
    "shape-stereotype":
      "Do not claim all plant or animal cells have one fixed shape.",
    limitation:
      "Explain that selected typical diagrams cannot represent every cell or prove micrograph visibility.",
    "worked-example":
      "Reset after viewing the practice-only example before saving independent evidence.",
  };
  return issues.length
    ? {
        ok: false,
        valid,
        issues: [...new Set(issues)],
        messages: [...new Set(issues)].map((issue) => messages[issue]!),
      }
    : pass();
}

export function createStructureIdentificationResponse(
  placements: Readonly<Record<StructureId, Placement>>,
): StructureIdentificationResponse {
  const response = {
    activityVersion: CELL_COMPARE_ACTIVITY_VERSION,
    provenanceSha256: CELL_COMPARE_PROVENANCE_SHA256,
    placements,
  } as const;
  if (!assessStructureIdentification(response).ok)
    throw new Error("A complete correct structure identification is required.");
  return response;
}
export function createComparisonExplanationResponse(
  draft: Omit<ComparisonExplanationResponse, keyof Base>,
): ComparisonExplanationResponse {
  const response = {
    activityVersion: CELL_COMPARE_ACTIVITY_VERSION,
    provenanceSha256: CELL_COMPARE_PROVENANCE_SHA256,
    ...draft,
  } as const;
  if (!assessComparisonExplanation(response).ok)
    throw new Error(
      "A valid independent plant–animal comparison and limitation are required.",
    );
  return response;
}
export function isStructureIdentificationResponse(
  value: unknown,
): value is StructureIdentificationResponse {
  return (
    plain(value) &&
    exact(value, ["activityVersion", "provenanceSha256", "placements"]) &&
    value.activityVersion === CELL_COMPARE_ACTIVITY_VERSION &&
    value.provenanceSha256 === CELL_COMPARE_PROVENANCE_SHA256 &&
    assessStructureIdentification(value).ok
  );
}
export function isComparisonExplanationResponse(
  value: unknown,
): value is ComparisonExplanationResponse {
  return (
    plain(value) &&
    exact(value, [
      "activityVersion",
      "provenanceSha256",
      "explanation",
      "limitation",
      "supportUsed",
      "workedExampleSeen",
    ]) &&
    value.activityVersion === CELL_COMPARE_ACTIVITY_VERSION &&
    value.provenanceSha256 === CELL_COMPARE_PROVENANCE_SHA256 &&
    assessComparisonExplanation(value).ok
  );
}
export function cellCompareFingerprint(
  value: StructureIdentificationResponse | ComparisonExplanationResponse,
): string {
  return JSON.stringify(value);
}
function pass(): CompareAssessment {
  return { ok: true, valid: true, issues: [], messages: [] };
}
function fail(message: string): CompareAssessment {
  return { ok: false, valid: false, issues: ["structure"], messages: [message] };
}
function meaningful(value: string, minimum: number): boolean {
  return (
    value.length >= minimum &&
    new Set(value.match(/[a-z]{3,}/g) ?? []).size >= 9 &&
    !/<[^>]*>|\*\*|\[.*\]\(/.test(value)
  );
}
function positiveAnimalStructureClaim(value: string): boolean {
  return value.split(/[.!?]+/).some((sentence) => {
    if (
      !/animal/.test(sentence) ||
      !/(chloroplast|cell wall|large (?:central|permanent) vacuole)/.test(
        sentence,
      )
    )
      return false;
    if (
      /(?:unlike|compared (?:with|to))[^,;]{0,30}animal|animal[^,;]{0,30}(?:do not|does not|don't|without|lack|lacks)/.test(
        sentence,
      )
    )
      return false;
    return /animal[^,;]{0,35}(?:contain|contains|include|includes|has|have|with)[^,;]{0,35}(?:chloroplast|cell wall|large (?:central|permanent) vacuole)|(?:chloroplast|cell wall|large (?:central|permanent) vacuole)[^,;]{0,35}(?:in|inside)[^,;]{0,20}animal/.test(
      sentence,
    );
  });
}
function plain(value: unknown): value is Record<string, unknown> {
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
