import provenance from "@/src/data/living-evidence-provenance.json" with { type: "json" };

export const LIVING_OUTCOME = "3.1.1" as const;
export const LIVING_ACTIVITY_VERSION = "living-evidence-sort-and-cer-v2" as const;
export const LIVING_PROVENANCE_SHA256 = "4ac04c0af4c19884125b594da0c7b19ed5cf986a1bbafac29da5d4fba782ada8" as const;
export const LIFE_CLASSIFICATIONS = ["living", "once-living", "never-living", "boundary"] as const;
export const EVIDENCE_STATES = ["present", "absent", "unknown"] as const;
export const LIFE_EVIDENCE_CATEGORIES = [
  "cellular-organisation", "energy-use", "response", "growth-development",
  "reproduction-life-cycle", "waste-removal", "regulation", "movement",
] as const;

export type LifeClassification = (typeof LIFE_CLASSIFICATIONS)[number];
export type EvidenceState = (typeof EVIDENCE_STATES)[number];
export type LifeEvidenceCategory = (typeof LIFE_EVIDENCE_CATEGORIES)[number];
export type LifeClaim = Readonly<{
  id: string;
  category: LifeEvidenceCategory;
  state: EvidenceState;
  text: string;
  sourceIds: readonly string[];
}>;
export type LivingCase = Readonly<{
  id: string;
  title: string;
  shortLabel: string;
  classification: LifeClassification;
  qualifier: string;
  boundary: boolean;
  claims: readonly LifeClaim[];
}>;
export type SourceRecord = Readonly<{
  id: string;
  title: string;
  publisher: string;
  url: string;
  publishedOrUpdated: string;
  checkedAt: string;
}>;

export const LIVING_CASES = provenance.cases as readonly LivingCase[];
export const LIVING_SOURCES = [...provenance.sharedSources, ...provenance.sources] as readonly SourceRecord[];
export const LIVING_REVIEW = {
  checkedAt: provenance.checkedAt,
  reviewStatus: provenance.reviewStatus as "pending",
  reviewedAt: provenance.reviewedAt as null,
  scopeNote: provenance.scopeNote,
  rightsNote: provenance.rightsNote,
} as const;

export type CaseSortChoice = Readonly<{ caseId: string; classification: LifeClassification }>;
export type CaseSortIssueCode = "wrong-count" | "unknown-case" | "duplicate-case" | "incorrect-classification" | "virus-not-boundary";
export type CaseSortAssessment = Readonly<{
  ok: boolean;
  correct: number;
  issues: readonly CaseSortIssueCode[];
  incorrectCaseIds: readonly string[];
  messages: readonly string[];
}>;
export type CaseSortEvidenceResponse = Readonly<{
  activityVersion: typeof LIVING_ACTIVITY_VERSION;
  provenanceSha256: typeof LIVING_PROVENANCE_SHA256;
  classifications: readonly CaseSortChoice[];
}>;

export type CerDraft = Readonly<{
  caseId: string;
  classification: LifeClassification;
  claim: string;
  evidenceIds: readonly string[];
  reasoning: string;
  limitation: string;
  supportUsed: "none" | "prompt" | "hint";
  workedExampleSeen: boolean;
}>;
export type CerIssueCode =
  | "unknown-case" | "virus-boundary-only" | "classification-mismatch" | "claim-empty"
  | "claim-does-not-state-classification" | "evidence-count" | "evidence-not-from-case"
  | "duplicate-evidence" | "evidence-order" | "evidence-category-count" | "evidence-state-does-not-support"
  | "once-living-proof" | "non-biological-mechanism" | "movement-only" | "reasoning-too-short"
  | "reasoning-connection" | "qualification-missing" | "unknown-as-absence" | "unsafe-text" | "source-copy"
  | "evidence-not-explained" | "reasoning-contradiction"
  | "limitation-empty" | "limitation-boundary" | "limitation-contradiction"
  | "worked-example-practice-only"
  | "visible-reproduction-required" | "dormancy-means-dead" | "plants-do-not-respond-or-respire";
export type CerAssessment = Readonly<{ ok: boolean; issues: readonly CerIssueCode[]; messages: readonly string[] }>;
export type CerEvidenceResponse = Readonly<{
  activityVersion: typeof LIVING_ACTIVITY_VERSION;
  provenanceSha256: typeof LIVING_PROVENANCE_SHA256;
  caseId: string;
  classification: Exclude<LifeClassification, "boundary">;
  claim: string;
  evidenceIds: readonly string[];
  supportUsed: "none" | "prompt" | "hint";
  reasoning: string;
  limitation: string;
}>;

const EVIDENCE_TERMS: Readonly<Record<string, readonly string[]>> = {
  "seed-cells": ["embryo", "cell"], "seed-metabolism": ["oxygen", "metabol"], "seed-reproduction": ["life cycle", "seed stage"],
  "cyst-development": ["hatch", "development"], "cyst-metabolism": ["reduced activity", "metabol"], "cyst-response": ["condition", "hydration", "temperature", "oxygen", "light"],
  "crystal-lattice": ["lattice", "mineral"], "crystal-cells": ["cell", "cellular"], "crystal-metabolism": ["metabol", "unknown"],
  "flame-reaction": ["oxidation", "combustion", "reaction"], "flame-cells": ["cell", "cellular"], "flame-spread": ["spread", "life cycle", "development"],
  "robot-control": ["sensor", "software", "program", "motor"], "robot-motion": ["move", "motion"], "robot-cells": ["cell", "cellular"],
  "mushroom-cells": ["hypha", "cell", "fungal"], "mushroom-spores": ["spore", "life cycle"], "mushroom-gas": ["gas", "energy", "respir"],
  "coral-polyps": ["polyp", "animal cell", "colony"], "coral-energy": ["feed", "energy", "algae"], "coral-reproduction": ["reproduc", "life cycle"], "coral-waste": ["waste", "excret"], "coral-regulation": ["signal", "sphincter", "canal", "control"],
  "bacterium-cell": ["single cell", "bacterial cell"], "bacterium-growth": ["grow", "growth"], "bacterium-division": ["division", "population"], "bacterium-metabolism": ["metabol", "resource", "energy"],
  "mint-cells": ["plant tissue", "cell"], "mint-growth": ["root", "shoot", "growth"], "mint-reproduction": ["asexual", "new plant"], "mint-response": ["respond", "environment"], "mint-respiration": ["respir", "light and dark", "energy"],
  "leaf-provenance": ["provenance", "plant organ", "developed"], "leaf-senescence": ["senescence", "development ended"], "leaf-membrane-damage": ["membrane", "cell death", "died"], "leaf-appearance": ["appearance", "detachment", "unknown"],
  "vehicle-motion": ["move", "motion"], "vehicle-combustion": ["combustion", "fuel", "mechan"], "vehicle-cells": ["cell", "cellular"],
};
const NON_LIVING_REQUIRED: Readonly<Record<string, readonly string[]>> = {
  "mineral-crystal": ["crystal-lattice", "crystal-cells"],
  flame: ["flame-reaction", "flame-cells"],
  robot: ["robot-control", "robot-cells"],
  "moving-vehicle": ["vehicle-combustion", "vehicle-cells"],
};
const LIVING_SUPPORT: Readonly<Record<string, Readonly<{ all: readonly string[]; any?: readonly string[] }>>> = {
  "viable-dormant-seed": { all: ["seed-cells", "seed-metabolism"] },
  "viable-brine-shrimp-cyst": { all: ["cyst-development", "cyst-response"] },
  "fresh-mushroom": { all: ["mushroom-cells", "mushroom-spores"] },
  "live-coral-colony": { all: ["coral-polyps"], any: ["coral-energy", "coral-reproduction", "coral-waste", "coral-regulation"] },
  bacterium: { all: ["bacterium-cell"], any: ["bacterium-growth", "bacterium-division", "bacterium-metabolism"] },
  "viable-mint-cutting": { all: ["mint-growth"], any: ["mint-cells", "mint-reproduction", "mint-response", "mint-respiration"] },
};
const CELL_ABSENCE_IDS = new Set(["crystal-cells", "flame-cells", "robot-cells", "vehicle-cells"]);

export function livingCaseById(id: string): LivingCase | undefined {
  return LIVING_CASES.find((candidate) => candidate.id === id);
}

export function livingSourceById(id: string): SourceRecord | undefined {
  return LIVING_SOURCES.find((candidate) => candidate.id === id);
}

export function emptyCaseSort(): readonly CaseSortChoice[] {
  return LIVING_CASES.map((item) => ({ caseId: item.id, classification: "boundary" as LifeClassification }));
}

export function assessCaseSort(value: unknown): CaseSortAssessment {
  try { return assessCaseSortUnsafe(value); }
  catch { return { ok: false, correct: 0, issues: ["wrong-count"], incorrectCaseIds: LIVING_CASES.map((item) => item.id), messages: ["The complete case sort could not be read safely."] }; }
}

function assessCaseSortUnsafe(value: unknown): CaseSortAssessment {
  if (!plainArray(value)) return failedSort("wrong-count", "Classify each of the 12 checked cases.");
  const issues: CaseSortIssueCode[] = [];
  const messages: string[] = [];
  const incorrect = new Set<string>();
  if (value.length !== LIVING_CASES.length) {
    issues.push("wrong-count");
    messages.push("Classify each of the 12 checked cases before submitting.");
  }
  const seen = new Set<string>();
  let correct = 0;
  for (const candidate of value) {
    if (!object(candidate) || !exactKeys(candidate, ["caseId", "classification"]) || typeof candidate.caseId !== "string" || !classification(candidate.classification)) {
      issues.push("unknown-case"); messages.push("A case choice is malformed or is not in the checked set."); continue;
    }
    if (seen.has(candidate.caseId)) {
      issues.push("duplicate-case"); incorrect.add(candidate.caseId); messages.push("Each checked case must appear exactly once."); continue;
    }
    seen.add(candidate.caseId);
    const expected = livingCaseById(candidate.caseId);
    if (!expected) {
      issues.push("unknown-case"); incorrect.add(candidate.caseId); messages.push("An unrecognised case cannot count as evidence."); continue;
    }
    if (expected.id === "virus" && candidate.classification !== "boundary") {
      issues.push("virus-not-boundary"); incorrect.add(candidate.caseId); messages.push("Keep the virus as the boundary/extension case rather than forcing it into the core three-way sort."); continue;
    }
    if (candidate.classification !== expected.classification) {
      issues.push("incorrect-classification"); incorrect.add(candidate.caseId); messages.push(feedbackFor(expected)); continue;
    }
    correct += 1;
  }
  for (const expected of LIVING_CASES) if (!seen.has(expected.id)) incorrect.add(expected.id);
  return { ok: issues.length === 0 && correct === LIVING_CASES.length, correct, issues: unique(issues), incorrectCaseIds: [...incorrect], messages: unique(messages) };
}

export function createCaseSortEvidenceResponse(choices: unknown): CaseSortEvidenceResponse {
  const assessment = assessCaseSort(choices);
  if (!assessment.ok || !plainArray(choices)) throw new Error("A current complete and correct 12-case sort is required.");
  return {
    activityVersion: LIVING_ACTIVITY_VERSION,
    provenanceSha256: LIVING_PROVENANCE_SHA256,
    classifications: LIVING_CASES.map((item) => ({ caseId: item.id, classification: item.classification })),
  };
}

export function assessCer(draft: CerDraft): CerAssessment {
  try { return assessCerUnsafe(draft); }
  catch { return { ok: false, issues: ["unknown-case"], messages: ["The CER response could not be read safely."] }; }
}

function assessCerUnsafe(draft: CerDraft): CerAssessment {
  const issues: CerIssueCode[] = [];
  const messages: string[] = [];
  if (!object(draft) || !exactKeys(draft, ["caseId", "classification", "claim", "evidenceIds", "reasoning", "limitation", "supportUsed", "workedExampleSeen"]) || typeof draft.caseId !== "string" || !classification(draft.classification) || typeof draft.claim !== "string" || typeof draft.reasoning !== "string" || typeof draft.limitation !== "string" || !["none", "prompt", "hint"].includes(draft.supportUsed) || typeof draft.workedExampleSeen !== "boolean" || !plainArray(draft.evidenceIds) || !draft.evidenceIds.every((value) => typeof value === "string")) {
    return { ok: false, issues: ["unknown-case"], messages: ["Use the structured CER fields without extra or malformed values."] };
  }
  const item = livingCaseById(draft.caseId);
  if (!item) return { ok: false, issues: ["unknown-case"], messages: ["Choose one checked case."] };
  if (item.boundary) {
    return { ok: false, issues: ["virus-boundary-only"], messages: ["The virus is an extension boundary for discussion, not a scored CER case. Choose one of the other 11 cases."] };
  }
  if (draft.workedExampleSeen) {
    issues.push("worked-example-practice-only"); messages.push("A worked example was revealed. Reset this CER and begin a fresh independent attempt before evidence can be saved.");
  }
  if (draft.classification !== item.classification) {
    issues.push("classification-mismatch"); messages.push(feedbackFor(item));
  }
  const claim = normalized(draft.claim);
  const reasoning = normalized(draft.reasoning);
  const limitation = normalized(draft.limitation);
  const combined = `${claim} ${reasoning} ${limitation}`.toLocaleLowerCase("en-AU");
  if (unsafeText(draft.claim) || unsafeText(draft.reasoning) || unsafeText(draft.limitation)) {
    issues.push("unsafe-text"); messages.push("Use plain scientific text without markup or control characters.");
  }
  if ([item.qualifier, ...item.claims.map((sourceClaim) => sourceClaim.text)].some((sourceText) => nearCopy(claim, sourceText) || nearCopy(reasoning, sourceText) || nearCopy(limitation, sourceText))) {
    issues.push("source-copy"); messages.push("Paraphrase the evidence in your own words rather than copying the source-backed case text.");
  }
  if (claim.length < 12) {
    issues.push("claim-empty"); messages.push("State a complete classification claim about the selected qualified case.");
  } else if (!statesClassification(claim, item.classification)) {
    issues.push("claim-does-not-state-classification"); messages.push(`State that this qualified case is ${classificationLabel(item.classification)}.`);
  }

  const evidenceIds = unique(draft.evidenceIds);
  if (evidenceIds.length !== draft.evidenceIds.length) {
    issues.push("duplicate-evidence"); messages.push("Choose each evidence observation once; repeated IDs do not add support.");
  }
  const canonicalIds = item.claims.filter((claimItem) => evidenceIds.includes(claimItem.id)).map((claimItem) => claimItem.id);
  if (stable(draft.evidenceIds) !== stable(canonicalIds)) {
    issues.push("evidence-order"); messages.push("Keep selected evidence in the case's canonical source order.");
  }
  if (evidenceIds.length < 2) {
    issues.push("evidence-count"); messages.push("Select at least two case observations as evidence.");
  }
  const selected = evidenceIds.map((id) => item.claims.find((claimItem) => claimItem.id === id));
  if (selected.some((claimItem) => !claimItem)) {
    issues.push("evidence-not-from-case"); messages.push("Use only evidence observations traced to the selected case.");
  }
  const validSelected = selected.filter((claimItem): claimItem is LifeClaim => Boolean(claimItem));
  const categories = new Set(validSelected.map((claimItem) => claimItem.category));
  if (categories.size < 2) {
    issues.push("evidence-category-count"); messages.push("Use evidence from at least two different life-characteristic categories.");
  }
  if (categories.size > 0 && [...categories].every((category) => category === "movement")) {
    issues.push("movement-only"); messages.push("Movement alone cannot establish that something is living.");
  }
  const livingPolicy = LIVING_SUPPORT[item.id];
  if (item.classification === "living" && (!livingPolicy
    || !livingPolicy.all.every((id) => evidenceIds.includes(id))
    || (livingPolicy.any && !livingPolicy.any.some((id) => evidenceIds.includes(id)))
    || validSelected.some((claimItem) => claimItem.state !== "present" || claimItem.category === "movement"))) {
    issues.push("evidence-state-does-not-support"); messages.push("A living claim needs at least two positive observations from different life-characteristic categories; unknown and movement-only clues cannot count.");
  }
  if (item.classification === "once-living" && stable(evidenceIds) !== stable(["leaf-provenance", "leaf-senescence", "leaf-membrane-damage"])) {
    issues.push("once-living-proof"); messages.push("Once-living requires documented living provenance, completed senescence and positive membrane-damage evidence; appearance alone is insufficient.");
  }
  const requiredNonLiving = NON_LIVING_REQUIRED[item.id];
  if (item.classification === "never-living" && (!requiredNonLiving || stable(evidenceIds) !== stable(requiredNonLiving))) {
    issues.push("non-biological-mechanism"); messages.push("Use positive evidence for the non-biological mechanism and lack of cellular organisation; an unknown or superficial clue cannot establish never-living.");
  }
  if (wordCount(reasoning) < 18) {
    issues.push("reasoning-too-short"); messages.push("Explain in at least 18 words how the selected observations work together to support the claim.");
  }
  if (!/\b(because|therefore|so|shows?|supports?|means?|which)\b/i.test(reasoning)) {
    issues.push("reasoning-connection"); messages.push("Connect the evidence to the claim using scientific reasoning, not a list of clues.");
  }
  const explainedEvidence = validSelected.filter((claimItem) => evidenceExplained(reasoning, claimItem));
  if (explainedEvidence.length < 2) {
    issues.push("evidence-not-explained"); messages.push("Explain what at least two selected observations show; qualification keywords by themselves are not reasoning.");
  }
  if (contradictsClassification(combined, item.classification) || validSelected.some((claimItem) => evidenceRetracted(reasoning, claimItem))) {
    issues.push("reasoning-contradiction"); messages.push("The reasoning contradicts the classification claim. Resolve the contradiction before saving evidence.");
  }
  if (wordCount(limitation) < 8) {
    issues.push("limitation-empty"); messages.push("State a limitation in at least eight words.");
  } else if (!validLimitation(limitation)) {
    issues.push("limitation-boundary"); messages.push("State that one clue is insufficient, or identify a relevant unknown/evidence boundary and what more would be needed.");
  } else if (limitationRetractsBoundary(limitation)) {
    issues.push("limitation-contradiction"); messages.push("The limitation retracts its own caution by treating one clue as proof. Resolve the contradiction before saving evidence.");
  }
  if (/\b(unknown|not observed|no evidence)\b[^.!?]{0,80}\b(absent|not present|does not have|never)\b/i.test(combined) || /\b(absent|not present)\b[^.!?]{0,80}\b(because|since)\b[^.!?]{0,40}\b(unknown|not observed|no evidence)\b/i.test(combined)) {
    issues.push("unknown-as-absence"); messages.push("Unknown or unobserved evidence is not evidence of absence.");
  }
  if (/\b(not alive|dead|never living)\b.{0,35}\b(did not|does not|cannot|has not|never)\b.{0,18}\breproduc/i.test(combined) || /\bmust\b.{0,16}\b(reproduce|breed)\b.{0,20}\b(alive|living)\b/i.test(combined)) {
    issues.push("visible-reproduction-required"); messages.push("An individual need not visibly reproduce during an observation to be living.");
  }
  if (/\bdorman(?:t|cy)\b.{0,30}\b(dead|not alive|never living)\b/i.test(combined) || /\b(dead|not alive|never living)\b.{0,30}\bdorman(?:t|cy)\b/i.test(combined)) {
    issues.push("dormancy-means-dead"); messages.push("Dormancy alone does not mean dead; this case requires positive viability evidence.");
  }
  if (/\bplants?\b.{0,30}\b(do not|don't|cannot|never)\b.{0,15}\b(respire|respond)\b/i.test(combined)) {
    issues.push("plants-do-not-respond-or-respire"); messages.push("Plants respire and respond even though they do not relocate like animals.");
  }
  return { ok: issues.length === 0, issues: unique(issues), messages: unique(messages) };
}

export function createCerEvidenceResponse(draft: CerDraft): CerEvidenceResponse {
  const assessment = assessCer(draft);
  const item = livingCaseById(draft.caseId);
  if (!assessment.ok || !item || item.boundary || draft.classification === "boundary") throw new Error("A valid non-virus CER is required.");
  return {
    activityVersion: LIVING_ACTIVITY_VERSION,
    provenanceSha256: LIVING_PROVENANCE_SHA256,
    caseId: item.id,
    classification: draft.classification,
    claim: normalized(draft.claim),
    evidenceIds: item.claims.filter((claimItem) => draft.evidenceIds.includes(claimItem.id)).map((claimItem) => claimItem.id),
    supportUsed: draft.supportUsed,
    reasoning: normalized(draft.reasoning),
    limitation: normalized(draft.limitation),
  };
}

export function isCaseSortEvidenceResponse(value: unknown): value is CaseSortEvidenceResponse {
  try {
    return object(value) && exactKeys(value, ["activityVersion", "provenanceSha256", "classifications"])
      && value.activityVersion === LIVING_ACTIVITY_VERSION && value.provenanceSha256 === LIVING_PROVENANCE_SHA256
      && assessCaseSort(value.classifications).ok;
  } catch { return false; }
}

export function isCerEvidenceResponse(value: unknown): value is CerEvidenceResponse {
  try {
    if (!object(value) || !exactKeys(value, ["activityVersion", "provenanceSha256", "caseId", "classification", "claim", "evidenceIds", "supportUsed", "reasoning", "limitation"])
      || value.activityVersion !== LIVING_ACTIVITY_VERSION || value.provenanceSha256 !== LIVING_PROVENANCE_SHA256
      || typeof value.caseId !== "string" || !classification(value.classification) || value.classification === "boundary"
      || typeof value.claim !== "string" || typeof value.reasoning !== "string" || typeof value.limitation !== "string" || !plainArray(value.evidenceIds)
      || !value.evidenceIds.every((item) => typeof item === "string") || !supportTier(value.supportUsed)) return false;
    const draft = { caseId: value.caseId, classification: value.classification, claim: value.claim, evidenceIds: value.evidenceIds, reasoning: value.reasoning, limitation: value.limitation, supportUsed: value.supportUsed, workedExampleSeen: false };
    return assessCer(draft).ok;
  } catch { return false; }
}

export function livingEvidenceFingerprint(value: CaseSortEvidenceResponse | CerEvidenceResponse): string {
  return stable(value);
}

export function categoryLabel(category: LifeEvidenceCategory): string {
  return ({
    "cellular-organisation": "cellular organisation", "energy-use": "energy use / metabolism",
    response: "response", "growth-development": "growth / development",
    "reproduction-life-cycle": "reproduction across a life cycle", regulation: "regulated internal processes",
    "waste-removal": "waste removal", movement: "movement",
  } as const)[category];
}

export function stateLabel(state: EvidenceState): string {
  return state === "present" ? "positive observation" : state === "absent" ? "positive evidence of absence" : "unknown — not observed";
}

function feedbackFor(item: LivingCase): string {
  if (item.id === "viable-dormant-seed" || item.id === "viable-brine-shrimp-cyst") return `Dormancy is not death. Use the explicit viability evidence: ${item.qualifier}`;
  if (item.id === "robot" || item.id === "moving-vehicle") return `Movement alone is insufficient. ${item.qualifier}`;
  return item.qualifier;
}
function failedSort(issue: CaseSortIssueCode, message: string): CaseSortAssessment { return { ok: false, correct: 0, issues: [issue], incorrectCaseIds: LIVING_CASES.map((item) => item.id), messages: [message] }; }
function statesClassification(claim: string, expected: LifeClassification): boolean {
  const text = claim.toLocaleLowerCase("en-AU").replace(/[–—]/g, "-");
  if (expected === "once-living") return (/\b(is|classif(?:y|ied)|consider(?:ed)?|claim(?:ed)?)\b[^.!?]{0,32}\bonce[- ]living\b/.test(text) || /\bwas living\b/.test(text)) && !/\b(not|never|cannot|can't|isn't)\b[^.!?]{0,24}\bonce[- ]living\b/.test(text);
  if (expected === "never-living") return /\b(is|classif(?:y|ied)|consider(?:ed)?|claim(?:ed)?)\b[^.!?]{0,32}\b(never[- ]living|non[- ]living)\b/.test(text) && !/\b(not|cannot|can't|isn't)\b[^.!?]{0,24}\b(never[- ]living|non[- ]living)\b/.test(text);
  return /\b(is|classif(?:y|ied)|consider(?:ed)?|claim(?:ed)?)\b[^.!?]{0,24}\bliving\b/.test(text)
    && !/\b(not|never|cannot|can't|isn't|no longer)\b[^.!?]{0,32}\bliving\b/.test(text)
    && !/\bliving\b[^.!?]{0,12}\b(?:not|however|but)\b/.test(text);
}
function contradictsClassification(text: string, expected: LifeClassification): boolean {
  if (expected === "living") return /\b(not|never|cannot|can't|isn't|no longer)\b[^.!?]{0,36}\b(?:alive|living)\b/.test(text) || /\b(?:is|means?|considered)\b[^.!?]{0,18}\b(?:dead|once[- ]living|never[- ]living)\b/.test(text);
  if (expected === "never-living") return /\b(?:but|however|although|actually|still|currently)\b[^.!?]{0,28}\b(?:is\s+)?(?:alive|living)\b/.test(text)
    || /(?:^|[.!?])[^.!?]*\b(?:is|means?|therefore)\b[^.!?]{0,18}\b(?:alive|living)\b/.test(text.replace(/\bnever[- ]living\b/g, "classification"));
  if (expected === "once-living") return /\b(?:but|however|although|actually|still|currently)\b[^.!?]{0,28}\b(?:is\s+)?living\b/.test(text)
    || /\bnever\b[^.!?]{0,16}\b(?:alive|living)\b/.test(text);
  return false;
}
function evidenceExplained(reasoning: string, claim: LifeClaim): boolean {
  const text = reasoning.toLocaleLowerCase("en-AU");
  const terms = EVIDENCE_TERMS[claim.id] ?? [];
  if (CELL_ABSENCE_IDS.has(claim.id)) return terms.some((term) => new RegExp(`\\b(no|not|without|lacks?|absent)\\b[^.!?]{0,24}${escapeRegex(term)}`, "i").test(text));
  return terms.some((term) => positiveMention(text, term));
}
function evidenceRetracted(reasoning: string, claim: LifeClaim): boolean {
  if (CELL_ABSENCE_IDS.has(claim.id) || claim.state !== "present") return false;
  const text = reasoning.toLocaleLowerCase("en-AU");
  return (EVIDENCE_TERMS[claim.id] ?? []).some((term) => new RegExp(`\\b(no|not|never|without|lacks?|absent|cannot|doesn't|isn't)\\b[^.!?;]{0,30}${escapeRegex(term)}`, "i").test(text));
}
function positiveMention(text: string, term: string): boolean {
  const index = text.indexOf(term); if (index < 0) return false;
  const before = text.slice(Math.max(0, index - 30), index);
  return !/\b(no|not|never|without|cannot|can't|doesn't|isn't|lacks?)\b[^.!?]*$/i.test(before);
}
function unsafeText(value: string): boolean { return /<\/?[a-z][^>]*>|!?(?:\[[^\]]*\])\([^)]*\)|`|\*\*|__|(?:^|\n)\s{0,3}#{1,6}\s|[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/i.test(value); }
function nearCopy(candidate: string, source: string): boolean {
  const a = tokens(candidate); const b = tokens(source); if (a.length < 8 || b.length < 8) return false;
  const aSet = new Set(a); const bSet = new Set(b); const overlap = [...bSet].filter((token) => aSet.has(token)).length;
  return overlap / bSet.size >= 0.82;
}
function tokens(value: string): string[] { return value.toLocaleLowerCase("en-AU").replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter((token) => token.length > 2 && !["the", "and", "that", "this", "with", "from"].includes(token)); }
function escapeRegex(value: string): string { return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function classification(value: unknown): value is LifeClassification { return typeof value === "string" && LIFE_CLASSIFICATIONS.includes(value as LifeClassification); }
function supportTier(value: unknown): value is "none" | "prompt" | "hint" { return value === "none" || value === "prompt" || value === "hint"; }
function classificationLabel(value: LifeClassification): string { return value.replace("-", " "); }
function normalized(value: string): string { return value.trim().replace(/\s+/g, " ").slice(0, 2000); }
function wordCount(value: string): number { return normalized(value).split(/\s+/).filter(Boolean).length; }
function validLimitation(value: string): boolean {
  const text = value.toLocaleLowerCase("en-AU");
  return /\b(one|single)\b[^.!?]{0,32}\b(clue|characteristic|observation|sign)\b[^.!?]{0,40}\b(not enough|insufficient|cannot|can't|does not decide|doesn't decide)\b/.test(text)
    || /\b(unknown|not observed|not measured|evidence limit|boundary)\b[^.!?]{0,70}\b(more|additional|need|needed|measure|test|observe|evidence)\b/.test(text)
    || /\b(this|the selected)\s+evidence\b[^.!?]{0,45}\b(does not|doesn't|cannot|can't)\b[^.!?]{0,35}\b(show|establish|decide|rule out)\b/.test(text);
}
function limitationRetractsBoundary(value: string): boolean {
  const text = value.toLocaleLowerCase("en-AU");
  return /\b(?:movement|growth|size|one|single|clue|characteristic|observation|sign)\b[^.!?;]{0,45}\b(?:alone\s+)?(?:(?:is|was)\s+(?!not\b|never\b)(?:enough|sufficient)|proves?|establishes?)\b[^.!?;]{0,35}\b(?:alive|living|life|classification|answer)\b/.test(text)
    || /\b(?:but|however|although|yet|actually|still)\b[^.!?;]{0,90}\b(?:proves?|decides?|establishes?|is\s+(?:enough|sufficient))\b[^.!?;]{0,35}\b(?:alive|living|life|classification|answer)\b/.test(text);
}
function unique<T>(values: readonly T[]): T[] { return [...new Set(values)]; }
function object(value: unknown): value is Record<string, unknown> { try { return typeof value === "object" && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype; } catch { return false; } }
function plainArray(value: unknown): value is unknown[] {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
    const keys = Reflect.ownKeys(value); if (keys.some((key) => typeof key === "symbol")) return false;
    const expected = Array.from({ length: value.length }, (_item, index) => String(index)).concat("length").sort();
    const actual = (keys as string[]).sort();
    return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
  } catch { return false; }
}
function exactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean { const actual = Object.keys(value).sort(); const expected = [...keys].sort(); return actual.length === expected.length && actual.every((key, index) => key === expected[index]); }
function stable(value: unknown): string { return JSON.stringify(value, (_key, candidate) => candidate && typeof candidate === "object" && !Array.isArray(candidate) ? Object.fromEntries(Object.entries(candidate).sort(([a], [b]) => a.localeCompare(b))) : candidate); }
