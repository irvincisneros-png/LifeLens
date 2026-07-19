/** Pure rules and curated teaching evidence for NSW outcome 3.1.4. */
import comparisonProvenance from "@/src/data/classification-compare-provenance.json" with { type: "json" };

export const CLASSIFICATION_COMPARE_OUTCOME = "3.1.4" as const;
export const COMPARE_DATASET_PROVENANCE = comparisonProvenance;
export const COMPARE_DATASET_PROVENANCE_SHA256 = "bc38d51d04067dc37a52262f7e94de6d5a31fec3eec2494e4726f9e770e87a58" as const;

export const MATRIX_STATES = ["observed", "inferred", "classification decision", "unknown/not visible", "uncertain"] as const;
export type MatrixState = (typeof MATRIX_STATES)[number];
export type CompareSpecimenId = "common-wombat" | "eastern-grey-kangaroo" | "eastern-brown-snake" | "eastern-blue-tongue";
export type CompareFeatureId = "hair-fur" | "body-scales" | "visible-limbs" | "comparison-criterion";
export type CompareGroup = "mammals" | "reptiles";
export type FeatureMatrix = Readonly<Partial<Record<CompareSpecimenId, Partial<Record<CompareFeatureId, MatrixState>>>>>;

export const COMPARE_GROUPS: Readonly<Record<CompareGroup, Readonly<{ label: string; members: readonly CompareSpecimenId[] }>>> = {
  mammals: { label: "mammal teaching group", members: ["common-wombat", "eastern-grey-kangaroo"] },
  reptiles: { label: "reptile teaching group", members: ["eastern-brown-snake", "eastern-blue-tongue"] },
};

export const COMPARE_FEATURES: Readonly<Record<CompareFeatureId, string>> = {
  "hair-fur": "external hair or fur",
  "body-scales": "body scales",
  "visible-limbs": "limbs visible in this selected evidence",
  "comparison-criterion": "chosen comparison criterion (a decision, not a structural observation)",
};

export const COMPARE_SPECIMENS: readonly Readonly<{ id: CompareSpecimenId; name: string; group: CompareGroup; evidence: readonly string[] }>[] = [
  { id: "common-wombat", name: "Common wombat", group: "mammals", evidence: ["External hair/fur is visible in the selected teaching evidence.", "Limbs are visible in the selected teaching evidence.", "Body scales are not visible here; this does not show that scales are absent from the organism."] },
  { id: "eastern-grey-kangaroo", name: "Eastern grey kangaroo", group: "mammals", evidence: ["The accompanying reviewed description supports an inference of external hair/fur; the image crop alone is not used to observe it.", "Limbs are visible in the selected teaching evidence.", "Body scales are not visible here; this does not show absence."] },
  { id: "eastern-brown-snake", name: "Eastern brown snake", group: "reptiles", evidence: ["Body scales are visible in the selected teaching evidence.", "Limbs are not visible in this evidence. Record unknown/not visible, not absence.", "Hair/fur is not visible in this evidence. Record unknown/not visible, not absence."] },
  { id: "eastern-blue-tongue", name: "Eastern blue-tongue lizard", group: "reptiles", evidence: ["Body scales are visible in the selected teaching evidence.", "The selected crop does not make limb detail clear enough to decide. Record uncertain.", "Hair/fur is not visible in this evidence. Record unknown/not visible, not absence."] },
] as const;

export const CURATED_MATRIX: Readonly<Record<CompareSpecimenId, Readonly<Record<CompareFeatureId, MatrixState>>>> = {
  "common-wombat": { "hair-fur": "observed", "body-scales": "unknown/not visible", "visible-limbs": "observed", "comparison-criterion": "classification decision" },
  "eastern-grey-kangaroo": { "hair-fur": "inferred", "body-scales": "unknown/not visible", "visible-limbs": "observed", "comparison-criterion": "classification decision" },
  "eastern-brown-snake": { "hair-fur": "unknown/not visible", "body-scales": "observed", "visible-limbs": "unknown/not visible", "comparison-criterion": "classification decision" },
  "eastern-blue-tongue": { "hair-fur": "unknown/not visible", "body-scales": "observed", "visible-limbs": "uncertain", "comparison-criterion": "classification decision" },
};

export type WithinClaim = Readonly<{ group: CompareGroup | ""; feature: CompareFeatureId | "" }>;
export type BetweenClaim = "body-covering-difference" | "same-group-only" | "relatedness" | "";
export type CompareResponse = Readonly<{ matrix: FeatureMatrix; withinClaims: readonly WithinClaim[]; betweenClaim: BetweenClaim; conclusion: string; uncertainty: string }>;
export type CompareValidation = Readonly<{ valid: boolean; feedback: readonly string[] }>;

export function validateFeatureMatrix(matrix: FeatureMatrix): CompareValidation {
  const errors: string[] = [];
  for (const specimen of COMPARE_SPECIMENS) {
    for (const feature of Object.keys(COMPARE_FEATURES) as CompareFeatureId[]) {
      const selected = matrix[specimen.id]?.[feature];
      if (!MATRIX_STATES.includes(selected as MatrixState)) {
        errors.push(`Choose one of the five evidence states for ${specimen.name}: ${COMPARE_FEATURES[feature]}.`);
      } else if (selected !== CURATED_MATRIX[specimen.id][feature]) {
        errors.push(`${specimen.name}: ${COMPARE_FEATURES[feature]} is not supported by the curated evidence. Unknown/not visible never means absent.`);
      }
    }
  }
  return errors.length ? { valid: false, feedback: errors } : valid("The editable matrix matches the curated evidence, including its limits and decisions.");
}

export function validateWithinClaims(claims: readonly WithinClaim[]): CompareValidation {
  const errors: string[] = [];
  if (claims.length !== 2) errors.push("Make one within-group comparison for each teaching group.");
  const seen = new Set<CompareGroup>();
  for (const claim of claims) {
    if (claim.group !== "mammals" && claim.group !== "reptiles") { errors.push("Choose a teaching group for each within-group claim."); continue; }
    if (seen.has(claim.group)) errors.push("Use each teaching group once; duplicate within-group claims do not add evidence.");
    seen.add(claim.group);
    const required = claim.group === "mammals" ? "hair-fur" : "body-scales";
    if (claim.feature !== required) errors.push(`${COMPARE_GROUPS[claim.group].label}: choose the supported shared feature, ${COMPARE_FEATURES[required]}.`);
  }
  return errors.length ? { valid: false, feedback: errors } : valid("Your two within-group claims use the supported structural evidence.");
}

export function validateBetweenClaim(claim: BetweenClaim): CompareValidation {
  if (claim === "body-covering-difference") return valid("Correct. The teaching records support a cautious comparison of body-covering evidence between the two groups.");
  if (claim === "relatedness") return invalid("Visible similarities or differences in this small dataset do not establish evolutionary relatedness.");
  if (claim === "same-group-only") return invalid("Outcome 3.1.4 requires comparison both within and between the teaching groups.");
  return invalid("Choose a between-group comparison before saving.");
}

export function validateCompareConclusion(conclusion: string, uncertainty: string, matrix: FeatureMatrix = CURATED_MATRIX): CompareValidation {
  const errors: string[] = [];
  const normalisedConclusion = normalise(conclusion);
  const normalisedUncertainty = normalise(uncertainty);
  if (unsafe(conclusion) || !has(normalisedConclusion, ["within", "between"]) || !hasAny(normalisedConclusion, ["similar", "different", "difference"])) {
    errors.push("State a supported similarity within a group and a difference between groups; one-word conclusions cannot be saved.");
  }
  if (unsafe(uncertainty) || !hasAny(normalisedUncertainty, ["unknown", "uncertain", "not visible", "limit"])) {
    errors.push("Name an unknown/not visible or uncertain limit. Do not turn a missing observation into absence.");
  }
  if (/(evolut|ancestor|ancestr|phylogen|closely related|relatedness)/.test(`${normalisedConclusion} ${normalisedUncertainty}`)) {
    errors.push("This structural-feature investigation does not make phylogeny or relatedness claims.");
  }
  errors.push(...findUnknownAbsenceClaims(`${normalisedConclusion} ${normalisedUncertainty}`, matrix));
  return errors.length ? { valid: false, feedback: errors } : valid("Your conclusion compares the curated groups while retaining the evidence limits.");
}

export function validateCompareResponse(response: CompareResponse): CompareValidation {
  const feedback = [validateFeatureMatrix(response.matrix), validateWithinClaims(response.withinClaims), validateBetweenClaim(response.betweenClaim), validateCompareConclusion(response.conclusion, response.uncertainty, response.matrix)].flatMap((result) => result.valid ? [] : result.feedback);
  return feedback.length ? { valid: false, feedback } : valid("This is a complete, evidence-limited structural comparison record.");
}

export function isCompareEvidenceResponse(value: unknown): value is CompareResponse {
  if (!isRecord(value) || !hasExactKeys(value, ["matrix", "withinClaims", "betweenClaim", "conclusion", "uncertainty"]) || !isRecord(value.matrix) || !Array.isArray(value.withinClaims) || typeof value.betweenClaim !== "string" || typeof value.conclusion !== "string" || typeof value.uncertainty !== "string") return false;
  if (value.withinClaims.length !== 2 || !value.withinClaims.every((claim) => isRecord(claim) && hasExactKeys(claim, ["group", "feature"]) && typeof claim.group === "string" && typeof claim.feature === "string")) return false;
  for (const specimen of COMPARE_SPECIMENS) {
    const row = value.matrix[specimen.id];
    if (!isRecord(row) || !hasExactKeys(row, Object.keys(COMPARE_FEATURES))) return false;
    if (!(Object.keys(COMPARE_FEATURES) as CompareFeatureId[]).every((feature) => MATRIX_STATES.includes(row[feature] as MatrixState))) return false;
  }
  return validateCompareResponse(value as CompareResponse).valid;
}

export function compareEvidenceFingerprint(response: CompareResponse): string {
  return JSON.stringify({
    matrix: Object.fromEntries(COMPARE_SPECIMENS.map((specimen) => [specimen.id, Object.fromEntries((Object.keys(COMPARE_FEATURES) as CompareFeatureId[]).map((feature) => [feature, response.matrix[specimen.id]?.[feature] ?? ""]))])),
    withinClaims: response.withinClaims.map((claim) => ({ group: claim.group, feature: claim.feature })).sort((left, right) => `${left.group}:${left.feature}`.localeCompare(`${right.group}:${right.feature}`)),
    betweenClaim: response.betweenClaim,
    conclusion: normalise(response.conclusion),
    uncertainty: normalise(response.uncertainty),
  });
}

function valid(message: string): CompareValidation { return { valid: true, feedback: [message] }; }
function invalid(message: string): CompareValidation { return { valid: false, feedback: [message] }; }
function normalise(value: string): string { return value.toLocaleLowerCase().replace(/[^a-z\s/-]/g, " ").replace(/\s+/g, " ").trim(); }
function unsafe(value: string): boolean { return value.trim().length < 28 || value.trim().length > 1200 || /<[^>]*>/.test(value); }
function has(value: string, tokens: readonly string[]): boolean { return tokens.every((token) => value.includes(token)); }
function hasAny(value: string, tokens: readonly string[]): boolean { return tokens.some((token) => value.includes(token)); }
function findUnknownAbsenceClaims(text: string, matrix: FeatureMatrix): readonly string[] {
  const terms: Readonly<Record<Exclude<CompareFeatureId, "comparison-criterion">, string>> = {
    "hair-fur": "hair|fur", "body-scales": "scales?", "visible-limbs": "limbs?",
  };
  const errors: string[] = [];
  for (const specimen of COMPARE_SPECIMENS) {
    for (const feature of Object.keys(terms) as (Exclude<CompareFeatureId, "comparison-criterion">)[]) {
      if (matrix[specimen.id]?.[feature] !== "unknown/not visible") continue;
      const term = `(?:${terms[feature]})`;
      const morphology = feature === "hair-fur" ? "hairless|furless" : feature === "body-scales" ? "scaleless" : "limbless|legless";
      const absence = new RegExp(`(?:\\bno\\s+${term}\\b|\\bwithout\\s+${term}\\b|\\b${term}\\s+(?:is|are|was|were)?\\s*(?:not\\s+)?absent\\b|\\blacks?\\s+${term}\\b|\\b(?:does|do)\\s+not\\s+have\\s+${term}\\b|\\b${term}\\s+(?:is|are)?\\s*missing(?:\\s+from\\s+\\w+)?\\b|\\b(?:${morphology})\\b)`);
      if (absence.test(text)) errors.push(`${specimen.name}: ${COMPARE_FEATURES[feature]} is unknown/not visible in this evidence, so it cannot be claimed absent.`);
    }
  }
  return errors;
}
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value); }
function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean { const actual = Object.keys(value).sort(); return actual.length === keys.length && actual.every((key, index) => key === [...keys].sort()[index]); }
