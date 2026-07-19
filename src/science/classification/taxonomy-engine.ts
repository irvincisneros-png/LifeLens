import provenance from "@/src/data/taxonomy-provenance.json" with { type: "json" };

export const TAXONOMY_OUTCOME = "3.1.3" as const;
export const TAXONOMY_ACTIVITY_VERSION = "taxonomy-path-and-binomial-v1" as const;
export const TAXONOMIC_RANKS = ["kingdom", "phylum", "class", "order", "family", "genus", "species"] as const;
export type TaxonomicRank = (typeof TAXONOMIC_RANKS)[number];
export type RankPath = Readonly<Record<TaxonomicRank, string>>;
export type RankPathDraft = Readonly<Record<TaxonomicRank, string>>;

export type TaxonRecord = Readonly<{
  id: string;
  commonName: string;
  acceptedScientificName: string;
  specificEpithet: string;
  rankPath: RankPath;
  synonyms: readonly string[];
  source: Readonly<{ id: string; title: string; url: string; publisher: string; sourceLastModified: string; checkedAt: string }>;
  revisionNote: string;
}>;

/**
 * A deliberately small bridge between the sourced rank paths and the separate
 * structural-comparison teaching records.  A rank is not itself a visible
 * feature, so the UI must never turn a shared rank into a biological claim.
 */
export type TaxonPairComparison = Readonly<{
  left: TaxonRecord;
  right: TaxonRecord;
  lowestSharedRank: TaxonomicRank | null;
  sharedRanks: readonly TaxonomicRank[];
  firstDifferentRank: TaxonomicRank | null;
  sharedFeature: string;
  distinguishingFeature: string;
  evidenceLimit: string;
}>;

export const TAXA = provenance.taxa as readonly TaxonRecord[];
export const TAXONOMY_NAMING_SOURCES = provenance.namingSources as readonly Readonly<{ id: "iczn-article-5" | "iczn-appendix-b"; title: string; url: string; checkedAt: string }>[];
export const TAXONOMY_REVIEW = {
  checkedAt: provenance.checkedAt,
  reviewStatus: provenance.reviewStatus as "pending",
  reviewedAt: provenance.reviewedAt as null,
  scopeNote: provenance.scopeNote,
} as const;

export type TaxonomyIssueCode =
  | `rank:${TaxonomicRank}`
  | "name-empty"
  | "name-word-count"
  | "name-common-name"
  | "name-epithet-only"
  | "name-genus-case"
  | "name-epithet-case"
  | "name-abbreviation-before-full-use"
  | "name-not-accepted";

export type TaxonomyAssessment = Readonly<{
  ok: boolean;
  normalizedName: string;
  issues: readonly TaxonomyIssueCode[];
  messages: readonly string[];
}>;

export type TaxonomyCorrectionAttempt = Readonly<{
  rankPath: RankPathDraft;
  scientificName: string;
  issues: readonly TaxonomyIssueCode[];
}>;

export type TaxonomyEvidenceResponse = Readonly<{
  activityVersion: typeof TAXONOMY_ACTIVITY_VERSION;
  taxonId: string;
  rankPath: RankPath;
  scientificName: string;
  correctionHistory: readonly TaxonomyCorrectionAttempt[];
  sourceIds: readonly [string, "iczn-article-5", "iczn-appendix-b"];
}>;

export function emptyRankPath(): RankPathDraft {
  return { kingdom: "", phylum: "", class: "", order: "", family: "", genus: "", species: "" };
}

export function taxonById(id: string): TaxonRecord | undefined {
  return TAXA.find((taxon) => taxon.id === id);
}

export function valuesForRank(rank: TaxonomicRank): readonly string[] {
  return [...new Set(TAXA.map((taxon) => taxon.rankPath[rank]))].sort((a, b) => a.localeCompare(b));
}

export function compareTaxa(leftId: string, rightId: string): TaxonPairComparison | undefined {
  const left = taxonById(leftId); const right = taxonById(rightId);
  if (!left || !right) return undefined;
  const sharedRanks = TAXONOMIC_RANKS.filter((rank) => left.rankPath[rank] === right.rankPath[rank]);
  const lowestSharedRank = [...sharedRanks].at(-1) ?? null;
  const firstDifferentRank = TAXONOMIC_RANKS.find((rank) => left.rankPath[rank] !== right.rankPath[rank]) ?? null;
  const groups = [left, right].map(teachingGroup);
  const bothMammals = groups.every((group) => group === "mammals");
  const bothReptiles = groups.every((group) => group === "reptiles");
  const sharedFeature = bothMammals
    ? "In the separate structural-comparison teaching records, both mammals have external hair/fur evidence."
    : bothReptiles
      ? "In the separate structural-comparison teaching records, both reptiles have body-scale evidence."
      : "This pair has no shared structural feature asserted by the bounded comparison records.";
  const distinguishingFeature = bothMammals || bothReptiles
    ? "The pair differs below its lowest shared rank; use the tree to identify the first different rank."
    : "The bounded comparison records distinguish the mammal teaching group by external hair/fur evidence and the reptile teaching group by body-scale evidence.";
  return {
    left, right, lowestSharedRank, sharedRanks, firstDifferentRank, sharedFeature, distinguishingFeature,
    evidenceLimit: "Shared rank labels organise this teaching snapshot; they do not prove a visible feature or evolutionary relationship. Structural-feature claims remain limited to the separate sourced comparison records.",
  };
}

export function assessTaxonomyAttempt(
  taxonId: string,
  rankPath: RankPathDraft,
  scientificName: string,
  context: Readonly<{ fullNameSeen?: boolean }> = {},
): TaxonomyAssessment {
  const taxon = taxonById(taxonId);
  if (!taxon) return { ok: false, normalizedName: normalizeName(scientificName), issues: ["name-not-accepted"], messages: ["Choose one organism from the audited teaching set."] };
  const issues: TaxonomyIssueCode[] = [];
  const messages: string[] = [];
  for (const rank of TAXONOMIC_RANKS) {
    if (rankPath[rank] !== taxon.rankPath[rank]) {
      issues.push(`rank:${rank}`);
      messages.push(`${labelRank(rank)} must match the checked ${taxon.commonName} path.`);
    }
  }

  const normalized = normalizeName(scientificName);
  const lower = normalized.toLocaleLowerCase("en-AU");
  const commonNames = TAXA.map((item) => item.commonName.toLocaleLowerCase("en-AU"));
  if (!normalized) {
    issues.push("name-empty"); messages.push("Enter the full two-word scientific name.");
  } else if (commonNames.includes(lower)) {
    issues.push("name-common-name"); messages.push("A common name is not a binomial scientific name.");
  } else if (TAXA.some((item) => item.specificEpithet === normalized)) {
    issues.push("name-epithet-only"); messages.push("The specific epithet alone is not the species name; write genus then specific epithet.");
  } else {
    const words = normalized.split(" ");
    if (words.length !== 2) {
      issues.push("name-word-count"); messages.push("A binomial has exactly two words: genus then specific epithet.");
    } else {
      const [genus, epithet] = words as [string, string];
      if (/^[A-Z]\.$/.test(genus) && !context.fullNameSeen) {
        issues.push("name-abbreviation-before-full-use"); messages.push("Write the genus in full before abbreviating it in the same artefact.");
      } else if (!/^[A-Z][a-z]+$/.test(genus)) {
        issues.push("name-genus-case"); messages.push("The genus begins with an uppercase letter and the remaining letters are lowercase.");
      }
      if (!/^[a-z]+$/.test(epithet)) {
        issues.push("name-epithet-case"); messages.push("The specific epithet is lowercase.");
      }
    }
    if (normalized !== taxon.acceptedScientificName) {
      issues.push("name-not-accepted"); messages.push(`Use the checked accepted name for this teaching record; spelling and case are not repaired automatically.`);
    }
  }
  return { ok: issues.length === 0, normalizedName: normalized, issues: unique(issues), messages: unique(messages) };
}

export function createTaxonomyEvidenceResponse(
  taxonId: string,
  rankPath: RankPathDraft,
  scientificName: string,
  correctionHistory: readonly TaxonomyCorrectionAttempt[],
): TaxonomyEvidenceResponse {
  const taxon = taxonById(taxonId);
  const assessment = assessTaxonomyAttempt(taxonId, rankPath, scientificName);
  if (!taxon || !assessment.ok || correctionHistory.length > 12 || !correctionHistory.every((attempt) => validCorrectionAttempt(taxonId, attempt))) {
    throw new Error("Taxonomy evidence can be created only from a current valid checked attempt and replayable correction history.");
  }
  return {
    activityVersion: TAXONOMY_ACTIVITY_VERSION,
    taxonId,
    rankPath: { ...rankPath },
    scientificName: assessment.normalizedName,
    correctionHistory: correctionHistory.map((attempt) => ({ rankPath: { ...attempt.rankPath }, scientificName: attempt.scientificName, issues: [...attempt.issues] })),
    sourceIds: [taxon.source.id, "iczn-article-5", "iczn-appendix-b"],
  };
}

export function isTaxonomyEvidenceResponse(value: unknown): value is TaxonomyEvidenceResponse {
  try { return isTaxonomyEvidenceResponseUnsafe(value); } catch { return false; }
}

function isTaxonomyEvidenceResponseUnsafe(value: unknown): value is TaxonomyEvidenceResponse {
  if (!object(value) || !exactKeys(value, ["activityVersion", "taxonId", "rankPath", "scientificName", "correctionHistory", "sourceIds"]) || value.activityVersion !== TAXONOMY_ACTIVITY_VERSION || typeof value.taxonId !== "string" || typeof value.scientificName !== "string" || !rankPath(value.rankPath) || !plainArray(value.correctionHistory) || value.correctionHistory.length > 12 || !plainArray(value.sourceIds) || value.sourceIds.length !== 3 || !value.sourceIds.every((source) => typeof source === "string")) return false;
  const taxon = taxonById(value.taxonId);
  if (!taxon || value.sourceIds[0] !== taxon.source.id || value.sourceIds[1] !== "iczn-article-5" || value.sourceIds[2] !== "iczn-appendix-b") return false;
  if (!assessTaxonomyAttempt(value.taxonId, value.rankPath, value.scientificName).ok) return false;
  const taxonId = value.taxonId;
  return value.correctionHistory.every((attempt) => validCorrectionAttempt(taxonId, attempt));
}

export function taxonomyEvidenceFingerprint(response: TaxonomyEvidenceResponse): string {
  return stable({ taxonId: response.taxonId, rankPath: response.rankPath, scientificName: response.scientificName, correctionHistory: response.correctionHistory, sourceIds: response.sourceIds });
}

export function issueLabel(issue: TaxonomyIssueCode): string {
  if (issue.startsWith("rank:")) return `${labelRank(issue.slice(5) as TaxonomicRank)} corrected`;
  switch (issue) {
    case "name-empty": return "missing name corrected";
    case "name-word-count": return "two-word structure corrected";
    case "name-common-name": return "common-name misconception corrected";
    case "name-epithet-only": return "epithet-only misconception corrected";
    case "name-genus-case": return "genus case corrected";
    case "name-epithet-case": return "specific-epithet case corrected";
    case "name-abbreviation-before-full-use": return "early genus abbreviation corrected";
    case "name-not-accepted": return "accepted spelling or combination corrected";
    default: return "taxonomy correction";
  }
}

function validCorrectionAttempt(taxonId: string, value: unknown): value is TaxonomyCorrectionAttempt {
  if (!object(value) || !exactKeys(value, ["rankPath", "scientificName", "issues"]) || !rankPath(value.rankPath) || typeof value.scientificName !== "string" || value.scientificName.length > 120 || !plainArray(value.issues) || value.issues.length === 0 || !value.issues.every(issueCode)) return false;
  const replay = assessTaxonomyAttempt(taxonId, value.rankPath, value.scientificName);
  return !replay.ok && stable(replay.issues) === stable(value.issues);
}

function issueCode(value: unknown): value is TaxonomyIssueCode {
  return typeof value === "string" && (TAXONOMIC_RANKS.some((rank) => value === `rank:${rank}`) || ["name-empty", "name-word-count", "name-common-name", "name-epithet-only", "name-genus-case", "name-epithet-case", "name-abbreviation-before-full-use", "name-not-accepted"].includes(value));
}

function rankPath(value: unknown): value is RankPathDraft {
  return object(value) && exactKeys(value, TAXONOMIC_RANKS) && TAXONOMIC_RANKS.every((rank) => typeof value[rank] === "string" && value[rank].length <= 80);
}

function normalizeName(value: string): string { return value.trim().replace(/\s+/g, " "); }
function teachingGroup(taxon: TaxonRecord): "mammals" | "reptiles" | "other" {
  return taxon.rankPath.class === "Mammalia" ? "mammals" : taxon.rankPath.class === "Reptilia" ? "reptiles" : "other";
}
function labelRank(rank: TaxonomicRank): string { return rank[0]!.toUpperCase() + rank.slice(1); }
function object(value: unknown): value is Record<string, unknown> {
  try { return typeof value === "object" && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype; } catch { return false; }
}
function plainArray(value: unknown): value is unknown[] {
  try {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key === "symbol")) return false;
    const expected = Array.from({ length: value.length }, (_item, index) => String(index)).concat("length").sort();
    const actual = (keys as string[]).sort();
    return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
  } catch { return false; }
}
function exactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean { const actual = Object.keys(value).sort(); const expected = [...keys].sort(); return actual.length === expected.length && actual.every((key, index) => key === expected[index]); }
function unique<T>(values: readonly T[]): readonly T[] { return [...new Set(values)]; }
function stable(value: unknown): string { return JSON.stringify(value, (_key, candidate) => candidate && typeof candidate === "object" && !Array.isArray(candidate) ? Object.fromEntries(Object.entries(candidate).sort(([a], [b]) => a.localeCompare(b))) : candidate); }
