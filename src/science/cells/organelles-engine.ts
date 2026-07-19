import provenance from "@/src/data/cell-organelles-provenance.json" with { type: "json" };
import { hasCompleteTextAttempt } from "@/src/assessment/attempt-validity";
export const ORGANELLES_OUTCOME = "3.2.3" as const;
export const ORGANELLES_ACTIVITY_VERSION = "organelles-functions-v1" as const;
export const ORGANELLES_PROVENANCE_SHA256 =
  "88ecd72dc9ccb9720c04429c3c3edce784a1d3d5815d7eaf8b278406f6adc930" as const;
export const ORGANELLE_SOURCES = provenance.sources;
export const ORGANELLE_REVIEW = {
  checkedAt: provenance.checkedAt,
  reviewStatus: provenance.reviewStatus as "pending",
  reviewedAt: provenance.reviewedAt as null,
  scopeNote: provenance.scopeNote,
} as const;
export const ORGANELLES = provenance.structures as readonly Readonly<{
  id: "membrane" | "cytoplasm" | "nucleus" | "mitochondria" | "chloroplasts";
  label: string;
  function: string;
  sourceId: string;
  locator: string;
}>[];
export type OrganelleId = (typeof ORGANELLES)[number]["id"];
type Base = Readonly<{
  activityVersion: typeof ORGANELLES_ACTIVITY_VERSION;
  provenanceSha256: typeof ORGANELLES_PROVENANCE_SHA256;
}>;
export type FunctionMapResponse = Base &
  Readonly<{ matches: Readonly<Record<OrganelleId, OrganelleId>> }>;
export type ModelCorrectionResponse = Base &
  Readonly<{
    correction: string;
    limitation: string;
    supportUsed: "none" | "prompt" | "hint";
    workedExampleSeen: boolean;
  }>;
export type OrganelleAssessment = Readonly<{
  ok: boolean;
  valid: boolean;
  issues: readonly string[];
  messages: readonly string[];
}>;
export function assessFunctionMap(value: unknown): OrganelleAssessment {
  if (
    !plain(value) ||
    (!exact(value, ["matches"]) &&
      !exact(value, ["activityVersion", "provenanceSha256", "matches"])) ||
    !plain(value.matches) ||
    !exact(
      value.matches,
      ORGANELLES.map((x) => x.id),
    )
  )
    return fail("Match every required structure once.");
  const wrong = ORGANELLES.filter(
    (x) => (value.matches as Record<string, unknown>)[x.id] !== x.id,
  );
  return wrong.length
    ? {
        ok: false,
        valid: true,
        issues: wrong.map((x) => `match:${x.id}`),
        messages: wrong.map(
          (x) => `${x.label}: reconsider its introductory function.`,
        ),
      }
    : pass();
}
export function assessModelCorrection(value: unknown): OrganelleAssessment {
  if (
    !plain(value) ||
    (!exact(value, [
      "correction",
      "limitation",
      "supportUsed",
      "workedExampleSeen",
    ]) &&
      !exact(value, [
        "activityVersion",
        "provenanceSha256",
        "correction",
        "limitation",
        "supportUsed",
        "workedExampleSeen",
      ])) ||
    typeof value.correction !== "string" ||
    typeof value.limitation !== "string" ||
    !["none", "prompt", "hint"].includes(String(value.supportUsed)) ||
    typeof value.workedExampleSeen !== "boolean"
  )
    return fail(
      "Use the correction, limitation and declared support fields only.",
    );
  const text = value.correction.toLowerCase(),
    limit = value.limitation.toLowerCase(),
    issues: string[] = [];
  const valid = hasCompleteTextAttempt([value.correction, value.limitation]);
  if (
    text.length < 100 ||
    !/(selective|regulat)/.test(text) ||
    !/(dna|gene)/.test(text) ||
    !/(respiration|food molecule)/.test(text) ||
    !/(photosynth|light)/.test(text) ||
    !/(cytoplasm|reaction)/.test(text)
  )
    issues.push("correction");
  if (
    /mitochondria (make|create|produce) energy|nucleus is (the )?brain|membrane is (an )?impermeable/.test(
      text,
    )
  )
    issues.push("misconception");
  if (
    /membrane[^.!?]{0,45}(?:not selective|does not regulate|doesn't regulate|never regulates?|cannot regulate)|cytoplasm[^.!?]{0,55}(?:no reactions|zero reactions|without reactions|lacks? reactions|devoid of reactions|not (?:a )?region[^.!?]{0,20}reactions|reactions? (?:never|do not|don't|cannot) occur)|no reactions occur[^.!?]{0,25}cytoplasm|nucleus[^.!?]{0,55}(?:has no dna|contains no dna|without dna|never contains?[^.!?]{0,15}dna|does not contain[^.!?]{0,15}dna|lacks dna|dna is absent|neither[^.!?]{0,20}dna[^.!?]{0,20}nor[^.!?]{0,10}genes?)|mitochondria[^.!?]{0,60}(?:not (?:a |the )?sites? of respiration|no respiration|without respiration|respiration never occurs|do not transfer[^.!?]{0,20}energy|doesn't transfer[^.!?]{0,20}energy)|respiration never occurs[^.!?]{0,25}mitochondria|chloroplasts?[^.!?]{0,60}(?:do not use light|doesn't use light|not (?:a |the )?sites? of photosynthesis|no photosynthesis|without photosynthesis|photosynthesis never occurs)|photosynthesis[^.!?]{0,40}(?:does not|doesn't|never|cannot) (?:happen|occur)[^.!?]{0,25}(?:chloroplast|there)/.test(
      text,
    )
  )
    issues.push("contradiction");
  if (
    limit.length < 45 ||
    !/(introductory|model|summary|diagram)/.test(limit) ||
    !/(many|multiple|complex|visibility|visible)/.test(limit)
  )
    issues.push("limitation");
  if (value.workedExampleSeen) issues.push("worked-example");
  const msg: Record<string, string> = {
    correction:
      "Correct the flawed model using the functions of all five required structures.",
    misconception:
      "Avoid ‘makes energy’, ‘brain of the cell’ and impermeable-wall shortcuts.",
    contradiction:
      "The correction cannot negate the required functions of the membrane, cytoplasm, nucleus, mitochondria or chloroplasts.",
    limitation:
      "State that these introductory summaries omit complexity or do not prove microscope visibility.",
    "worked-example":
      "Reset after viewing the practice-only example before saving independent evidence.",
  };
  return issues.length
    ? {
        ok: false,
        valid,
        issues: [...new Set(issues)],
        messages: [...new Set(issues)].map((x) => msg[x]!),
      }
    : pass();
}
export function createFunctionMapResponse(
  matches: FunctionMapResponse["matches"],
): FunctionMapResponse {
  const r = {
    activityVersion: ORGANELLES_ACTIVITY_VERSION,
    provenanceSha256: ORGANELLES_PROVENANCE_SHA256,
    matches,
  };
  if (!assessFunctionMap(r).ok)
    throw new Error("A complete correct function map is required.");
  return r;
}
export function createModelCorrectionResponse(
  draft: Omit<ModelCorrectionResponse, keyof Base>,
): ModelCorrectionResponse {
  const r = {
    activityVersion: ORGANELLES_ACTIVITY_VERSION,
    provenanceSha256: ORGANELLES_PROVENANCE_SHA256,
    ...draft,
  };
  if (!assessModelCorrection(r).ok)
    throw new Error("A valid independent correction is required.");
  return r;
}
export function isFunctionMapResponse(v: unknown): v is FunctionMapResponse {
  return (
    plain(v) &&
    exact(v, ["activityVersion", "provenanceSha256", "matches"]) &&
    v.activityVersion === ORGANELLES_ACTIVITY_VERSION &&
    v.provenanceSha256 === ORGANELLES_PROVENANCE_SHA256 &&
    assessFunctionMap(v).ok
  );
}
export function isModelCorrectionResponse(
  v: unknown,
): v is ModelCorrectionResponse {
  return (
    plain(v) &&
    exact(v, [
      "activityVersion",
      "provenanceSha256",
      "correction",
      "limitation",
      "supportUsed",
      "workedExampleSeen",
    ]) &&
    v.activityVersion === ORGANELLES_ACTIVITY_VERSION &&
    v.provenanceSha256 === ORGANELLES_PROVENANCE_SHA256 &&
    assessModelCorrection(v).ok
  );
}
export function organellesFingerprint(
  v: FunctionMapResponse | ModelCorrectionResponse,
) {
  return JSON.stringify(v);
}
function plain(v: unknown): v is Record<string, unknown> {
  return (
    typeof v === "object" &&
    v !== null &&
    !Array.isArray(v) &&
    Object.getPrototypeOf(v) === Object.prototype
  );
}
function exact(v: Record<string, unknown>, keys: readonly string[]) {
  const a = Object.keys(v).sort(),
    b = [...keys].sort();
  return a.length === b.length && a.every((x, i) => x === b[i]);
}
function pass() {
  return { ok: true, valid: true, issues: [], messages: [] };
}
function fail(message: string) {
  return { ok: false, valid: false, issues: ["structure"], messages: [message] };
}
