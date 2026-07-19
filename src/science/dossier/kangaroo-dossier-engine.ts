import provenance from "@/src/data/kangaroo-dossier-provenance.json" with { type: "json" };
import { taxonById, type RankPath } from "@/src/science/classification/taxonomy-engine";

export const DOSSIER_OUTCOME = "3.3.1" as const;
export const DOSSIER_ACTIVITY_VERSION = "eastern-grey-kangaroo-dossier-v1" as const;
export const DOSSIER_PROVENANCE_SHA256 = "cf7fc52f73e3d7afae00d888d63017c836d73d708c81001607c2cfbeefeb4d6b" as const;
export const DOSSIER_ORGANISM_ID = "eastern-grey-kangaroo" as const;
export const DOSSIER = provenance;
export const DOSSIER_SOURCES = provenance.sources;
export const DOSSIER_CHARACTERISTICS = provenance.livingCharacteristics;
export type DossierSourceId = (typeof DOSSIER_SOURCES)[number]["id"];
export type CharacteristicId = (typeof DOSSIER_CHARACTERISTICS)[number]["id"];
export type DossierScope = "organism-specific" | "mammal-general" | "general-biology" | "organism-specific + general-biology";

export type CharacteristicResponse = Readonly<{ sourceId: DossierSourceId; reasoning: string }>;
export type DossierDraft = Readonly<{
  characteristics: Readonly<Record<CharacteristicId, CharacteristicResponse>>;
  cellConnection: string;
  cellLimitation: string;
  habitatAdaptation: string;
  habitatLimitation: string;
  synthesis: string;
  synthesisSourceIds: readonly DossierSourceId[];
}>;
export type DossierResponse = Readonly<{
  activityVersion: typeof DOSSIER_ACTIVITY_VERSION;
  provenanceSha256: typeof DOSSIER_PROVENANCE_SHA256;
  organismId: typeof DOSSIER_ORGANISM_ID;
  taxonomy: RankPath;
  characteristics: Readonly<Record<CharacteristicId, CharacteristicResponse>>;
  cellConnection: string;
  cellLimitation: string;
  habitatAdaptation: string;
  habitatLimitation: string;
  synthesis: string;
  synthesisSourceIds: readonly DossierSourceId[];
}>;
export type DossierAssessment = Readonly<{ ok: boolean; issues: readonly string[]; messages: readonly string[] }>;

const CHARACTERISTIC_CONCEPTS: Readonly<Record<CharacteristicId, RegExp>> = {
  "cellular-organisation": /\b(?:cell|cells|cellular|eukaryot)\b/i,
  "energy-use": /\b(?:energy|diet|food|feed|herbivor|grass|respir)\b/i,
  response: /\b(?:respond|response|behavio(?:u)?r|shade|shelter|graze|dusk|condition)\b/i,
  "growth-development": /\b(?:grow|growth|develop|development|young|joey|pouch)\b/i,
  "reproduction-life-cycle": /\b(?:reproduc|breed|mating|mate|life cycle|joey|newborn)\b/i,
  "waste-removal": /\b(?:waste|urea|ammonia|excret)\b/i,
  regulation: /\b(?:regulat\w*|homeostas\w*|internal condition)\b/i,
  movement: /\b(?:mov|hop|leg|tendon|tail)\b/i,
};
const SCOPE_QUALIFIER = /\b(?:general biology|mammal-general|mammal general|not direct|does not directly|not an observation|not observed)\b/i;

export function emptyDossierDraft(): DossierDraft {
  return {
    characteristics: Object.fromEntries(DOSSIER_CHARACTERISTICS.map((item) => [item.id, { sourceId: item.sourceIds[0], reasoning: "" }])) as DossierDraft["characteristics"],
    cellConnection: "", cellLimitation: "", habitatAdaptation: "", habitatLimitation: "", synthesis: "", synthesisSourceIds: [],
  };
}

export function assessDossier(value: unknown): DossierAssessment {
  try { return assess(value); } catch { return fail("structure", "Use the released dossier fields only."); }
}

function assess(value: unknown): DossierAssessment {
  if (!plain(value) || (!exact(value, ["characteristics", "cellConnection", "cellLimitation", "habitatAdaptation", "habitatLimitation", "synthesis", "synthesisSourceIds"]) && !exact(value, ["activityVersion", "provenanceSha256", "organismId", "taxonomy", "characteristics", "cellConnection", "cellLimitation", "habitatAdaptation", "habitatLimitation", "synthesis", "synthesisSourceIds"]))) return fail("structure", "Use the released dossier fields only.");
  const issues: string[] = [];
  const textFields = [value.cellConnection, value.cellLimitation, value.habitatAdaptation, value.habitatLimitation, value.synthesis];
  if (!textFields.every((item) => typeof item === "string") || !Array.isArray(value.synthesisSourceIds) || !value.synthesisSourceIds.every((id) => source(id))) return fail("structure", "Use text fields and registered source IDs only.");
  if (!plain(value.characteristics) || !exact(value.characteristics, DOSSIER_CHARACTERISTICS.map((item) => item.id))) return fail("characteristics", "Give every living characteristic a source selection and reasoning.");
  const characteristics = value.characteristics;
  for (const characteristic of DOSSIER_CHARACTERISTICS) {
    const response = characteristics[characteristic.id];
    if (!plain(response) || !exact(response, ["sourceId", "reasoning"]) || !source(response.sourceId) || !characteristic.sourceIds.includes(response.sourceId) || typeof response.reasoning !== "string" || meaningful(response.reasoning) < 38) issues.push(`characteristic:${characteristic.id}`);
    else {
      if (unsafe(response.reasoning) || sourceLike(response.reasoning)) issues.push(`characteristic-copy:${characteristic.id}`);
      if (!CHARACTERISTIC_CONCEPTS[characteristic.id]!.test(response.reasoning)) issues.push(`characteristic-semantic:${characteristic.id}`);
      const selectedSource = sourceById(response.sourceId)!;
      if (selectedSource.scope !== "organism-specific" && !SCOPE_QUALIFIER.test(response.reasoning)) issues.push(`characteristic-scope:${characteristic.id}`);
    }
  }
  const cellConnection = textFields[0]!;
  const cellLimitation = textFields[1]!;
  const habitatAdaptation = textFields[2]!;
  const habitatLimitation = textFields[3]!;
  const synthesis = textFields[4]!;
  const all = textFields.join(" ");
  if (unsafe(all)) issues.push("unsafe-text");
  if (sourceLike(synthesis) || sourceLike(habitatAdaptation)) issues.push("source-copy");
  if (/\b(?:built|designed|evolved|changed|developed) (?:to|because it needed to|in order to)\b|\b(?:wants?|decides?|tries?) to\b/i.test(all)) issues.push("teleology");
  if (/\b(?:photosynthes|chloroplast)\b/i.test(all)) issues.push("animal-photosynthesis");
  if (meaningful(cellConnection) < 100 || !/animal/i.test(cellConnection) || !/cell|eukaryot/i.test(cellConnection) || !/respir|mitochond/i.test(cellConnection) || !SCOPE_QUALIFIER.test(cellConnection)) issues.push("cell-connection");
  if (meaningful(cellLimitation) < 45 || !/general|not direct|cannot|does not|limitation/i.test(cellLimitation)) issues.push("cell-limitation");
  if (!/\b(?:mallee|woodland|farmland|forest|scrub)\b/i.test(habitatAdaptation)) issues.push("habitat");
  if (meaningful(habitatAdaptation) < 110 || /\b(?:large ears?|heat exchange|grassland|detect(?:ion)? prey|communicat(?:e|ion)|digestion)\b/i.test(habitatAdaptation) || !/\b(?:leg tendons?|tendons?)\b/i.test(habitatAdaptation) || !/\b(?:fast speed|fast hopping|fast movement|hopping)\b/i.test(habitatAdaptation) || !/(?:tendon[^.!?]{0,100}(?:sprung ropes?|spring|help[^.!?]{0,35}propel|propel|minimum effort)|sprung ropes?[^.!?]{0,100}(?:tendon|propel))/i.test(habitatAdaptation)) issues.push("adaptation");
  if (meaningful(habitatLimitation) < 45 || !/not direct|does not|cannot|limited|measure/i.test(habitatLimitation) || !/tendon|force|energy|speed|individual/i.test(habitatLimitation)) issues.push("adaptation-limitation");
  const synthesisIds = value.synthesisSourceIds as readonly DossierSourceId[];
  if (new Set(synthesisIds).size !== synthesisIds.length || synthesisIds.length < 3 || !synthesisIds.includes("australian-museum-eastern-grey")) issues.push("synthesis-sources");
  if (meaningful(synthesis) < 160 || meaningful(synthesis) > 1000 || !/uncertain|limit|not direct|cannot|does not/i.test(synthesis) || !/\b(?:eastern grey kangaroos?|kangaroos?|macropus)\b/i.test(synthesis) || !/\b(?:mallee|woodland|farmland|forest|scrub|diet|herbivor|grass|joey|pouch|tendon|hop(?:ping)?)\b/i.test(synthesis)) issues.push("synthesis");
  const genericOnly = DOSSIER_CHARACTERISTICS.every((item) => (characteristics[item.id] as CharacteristicResponse).sourceId !== "australian-museum-eastern-grey");
  if (genericOnly) issues.push("generic-only-species-proof");
  const messages: Record<string, string> = {
    structure: "Use the released dossier fields only.", characteristics: "Give every living characteristic a source selection and reasoning.", "unsafe-text": "Use plain scientific text without markup or control characters.", "source-copy": "Paraphrase registered-source claims in your own words.", teleology: "Describe a feature, condition and mechanism without saying the animal was designed or changed because it needed to.", "animal-photosynthesis": "Animals do not photosynthesise and animal cells do not have chloroplasts.", "cell-connection": "Connect animal eukaryotic cells and cellular respiration, and label the general-biology scope as not a direct observation.", "cell-limitation": "State that the general biology connection is not a direct observation of this species.", habitat: "Use the Australian Museum habitat wording: mallee scrub, woodland, farmland with remnant vegetation, forest, or denser scrub/forest.", adaptation: "Explain the declared leg tendons → fast hopping → sprung-rope propulsion mechanism; do not substitute ears, heat exchange or grassland.", "adaptation-limitation": "Add a limitation about the unmeasured tendon force, energy cost, speed or individual kangaroo.", "synthesis-sources": "Select at least three different registered sources, including the Australian Museum species source.", synthesis: "Write a 160–1000 character synthesis with an explicit uncertainty.", "generic-only-species-proof": "Use organism-specific evidence as well as mammal-general or general-biology context.",
  };
  const expanded = issues.flatMap((issue) => issue.startsWith("characteristic-copy:") ? ["source-copy"] : issue.startsWith("characteristic-semantic:") ? ["characteristics"] : issue.startsWith("characteristic-scope:") ? ["characteristics"] : issue.startsWith("characteristic:") ? ["characteristics"] : [issue]);
  return { ok: issues.length === 0, issues: [...new Set(issues)], messages: [...new Set(expanded)].map((issue) => messages[issue] ?? "Revise the dossier using the registered evidence.") };
}

export function createDossierResponse(draft: DossierDraft): DossierResponse {
  const taxon = taxonById(DOSSIER_ORGANISM_ID);
  if (!taxon) throw new Error("The audited eastern grey kangaroo taxonomy record is unavailable.");
  const response: DossierResponse = { activityVersion: DOSSIER_ACTIVITY_VERSION, provenanceSha256: DOSSIER_PROVENANCE_SHA256, organismId: DOSSIER_ORGANISM_ID, taxonomy: taxon.rankPath, ...draft };
  if (!assess(response).ok) throw new Error("A complete, independent dossier response is required.");
  return response;
}
export function isDossierResponse(value: unknown): value is DossierResponse { return plain(value) && exact(value, ["activityVersion", "provenanceSha256", "organismId", "taxonomy", "characteristics", "cellConnection", "cellLimitation", "habitatAdaptation", "habitatLimitation", "synthesis", "synthesisSourceIds"]) && value.activityVersion === DOSSIER_ACTIVITY_VERSION && value.provenanceSha256 === DOSSIER_PROVENANCE_SHA256 && value.organismId === DOSSIER_ORGANISM_ID && taxonomyMatches(value.taxonomy) && assess(value).ok; }
export function dossierFingerprint(response: DossierResponse): string { return stable(response); }
export function sourceById(id: string) { return DOSSIER_SOURCES.find((item) => item.id === id); }
function source(value: unknown): value is DossierSourceId { return typeof value === "string" && Boolean(sourceById(value)); }
function taxonomyMatches(value: unknown): value is RankPath { const taxon = taxonById(DOSSIER_ORGANISM_ID); if (!taxon) return false; return JSON.stringify(value) === JSON.stringify(taxon.rankPath); }
function meaningful(value: string) { return value.trim().replace(/\s+/g, " ").length; }
function unsafe(value: string) { return /[<>\u0000-\u001f]/.test(value); }
function sourceLike(value: string) { const compact = value.trim().toLocaleLowerCase("en-AU"); return DOSSIER_CHARACTERISTICS.some((item) => item.claim.toLocaleLowerCase("en-AU").includes(compact) && compact.length > 36) || provenance.adaptation.mechanism.toLocaleLowerCase("en-AU").includes(compact) && compact.length > 36; }
function stable(value: unknown): string { return JSON.stringify(value, (_key, candidate) => candidate && typeof candidate === "object" && !Array.isArray(candidate) ? Object.fromEntries(Object.entries(candidate).sort(([a], [b]) => a.localeCompare(b))) : candidate); }
function plain(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype; }
function exact(value: Record<string, unknown>, keys: readonly string[]) { const actual = Object.keys(value).sort(), expected = [...keys].sort(); return actual.length === expected.length && actual.every((key, index) => key === expected[index]); }
function fail(issue: string, message: string): DossierAssessment { return { ok: false, issues: [issue], messages: [message] }; }
