import provenance from "@/src/data/illawarra-habitat-provenance.json" with { type: "json" };
import { hasCompleteTextAttempt } from "@/src/assessment/attempt-validity";

export const HABITAT_OUTCOME = "3.1.5" as const;
export const HABITAT_ACTIVITY_VERSION = "lake-illawarra-report-v1" as const;
/** Versioned, complete investigation contract. The v1 survey/report records remain
 * readable so a previously exported anonymous bundle is never silently lost. */
export const HABITAT_INVESTIGATION_ACTIVITY_VERSION =
  "lake-illawarra-investigation-v3" as const;
export const HABITAT_MODEL_SEED = "illawarra-3.1.5-fixed-source-v1" as const;
export const HABITAT_PROVENANCE_SHA256 =
  "0fb7b9d9e6c34c6fbd84d55389792b6c246a6b2ebd4a2d8f02040d1241cd5c6d" as const;

export type HabitatSource = Readonly<{
  id: string;
  publisher: string;
  title: string;
  url: string;
  checkedAt: string;
  publishedOrUpdated: string;
  locator: string;
  evidenceBasis:
    | "local-habitat-occurrence"
    | "general-adaptation"
    | "site-access"
    | "management-context"
    | "taxonomy-reference"
    | "species-reference";
}>;
export type HabitatCondition = Readonly<{
  id: "tide" | "salinity" | "soft-sediment" | "stormwater";
  label: string;
  evidence: string;
  sourceIds: readonly string[];
}>;
export type HabitatObservation = Readonly<{
  id: "mangrove-roots" | "saltmarsh-stems" | "swamp-oak" | "shorebird-habitat";
  title: string;
  observation: string;
  note: string;
  sourceIds: readonly string[];
}>;

export const HABITAT_SOURCES = provenance.sources as readonly HabitatSource[];
export const HABITAT_CONDITIONS =
  provenance.conditions as readonly HabitatCondition[];
export const HABITAT_OBSERVATIONS =
  provenance.observations as readonly HabitatObservation[];
export const HABITAT_REVIEW = provenance.review as Readonly<{
  checkedAt: string;
  reviewStatus: "pending";
  reviewedAt: null;
  scopeNote: string;
}>;

export type HabitatOrganismDatasetRecord = Readonly<{
  id: "grey-mangrove" | "swamp-oak" | "little-tern";
  temporaryId: string;
  acceptedId: string;
  commonName: string;
  structuralFeatures: string;
  microhabitat: string;
  conditions: string;
  behaviourOrForm: string;
  adaptationEvidence: string;
  uncertainty: string;
  sourceIds: readonly string[];
  diagramKind: "data-native-teaching-schematic";
}>;
export const HABITAT_ORGANISM_DATASET =
  provenance.organismSurveyDataset as readonly HabitatOrganismDatasetRecord[];

export type HabitatOrganismSurveyRecord = Readonly<{
  organismId: HabitatOrganismDatasetRecord["id"];
  temporaryId: string;
  acceptedId: string;
  structuralFeatures: string;
  microhabitat: string;
  conditions: string;
  behaviourOrForm: string;
  adaptationEvidence: string;
  uncertaintyQuestion: string;
}>;

export const HABITAT_SURVEY_STATIONS = [
  {
    id: "hooka-point",
    title: "Hooka Point",
    kind: "observation point",
    location: "Sealed path and public viewing area",
    focus:
      "Start with the site access boundary and make no claim that an organism is present just because the habitat can support it.",
    sourceIds: ["wcc-access"],
  },
  {
    id: "creek-bridges",
    title: "Hooka and Mullet Creek bridges",
    kind: "transect waypoint",
    location: "Tidal-edge public viewing points",
    focus:
      "Compare locations along the declared route without treating the diagram as a measured distance or a survey result.",
    sourceIds: ["wcc-access", "nsw-entrance"],
  },
  {
    id: "estuary-fringe",
    title: "Estuary fringe",
    kind: "virtual quadrat zone",
    location: "Saltmarsh, mangrove and swamp-oak habitat context",
    focus:
      "Inspect text records for plant communities and conditions; virtual quadrats do not count organisms or replace field sampling.",
    sourceIds: ["wcc-lake", "nsw-estuary-plants"],
  },
] as const;

export const HABITAT_SAMPLING_METHODS = [
  {
    id: "observation-point",
    label: "Observation point",
    use: "Choose one declared viewing location and record the supplied condition and observation notes.",
    limit: "No presence, abundance or behaviour is measured by this interface.",
  },
  {
    id: "transect",
    label: "Transect route",
    use: "Compare the three declared route stations in sequence: Hooka Point → creek bridges → estuary fringe.",
    limit:
      "This is a route organiser, not a mapped distance, belt transect or count.",
  },
  {
    id: "quadrat",
    label: "Virtual quadrat",
    use: "Focus a bounded estuary-fringe zone and compare supplied text records for features and conditions.",
    limit: "No quadrat number, area, density or organism count is claimed.",
  },
] as const;

export const HABITAT_ORGANISM_INSPECTIONS = [
  {
    id: "mangrove-roots",
    title: "Mangrove aerial roots",
    category: "plant feature record",
    evidence:
      "The NSW estuary guidance describes aerial roots associated with mangroves growing in saline, waterlogged mud.",
    limit:
      "This is a general adaptation source, not a photographed local individual or an oxygen measurement.",
    sourceIds: ["nsw-estuary-plants"],
  },
  {
    id: "saltmarsh-stems",
    title: "Saltmarsh plant community",
    category: "plant-community record",
    evidence:
      "Council identifies protected saltmarsh plant communities at Lake Illawarra.",
    limit:
      "The record does not identify a particular saltmarsh species or establish a local population count.",
    sourceIds: ["wcc-lake"],
  },
  {
    id: "swamp-oak",
    title: "Swamp-oak floodplain forest",
    category: "plant-community record",
    evidence:
      "Council identifies protected swamp-oak floodplain forest and describes habitat links for local birds and fish.",
    limit:
      "It is habitat context, not direct evidence of an individual animal's diet, behaviour or presence.",
    sourceIds: ["wcc-lake"],
  },
  {
    id: "shorebird-habitat",
    title: "Little tern habitat context",
    category: "bird-habitat record",
    evidence:
      "NSW identifies Lake Illawarra as habitat for threatened species including little terns.",
    limit:
      "Habitat suitability never establishes that a little tern was seen at a particular time or point.",
    sourceIds: ["nsw-lake"],
  },
] as const;

export type HabitatSurveyResponse = Readonly<{
  activityVersion: typeof HABITAT_ACTIVITY_VERSION;
  provenanceSha256: typeof HABITAT_PROVENANCE_SHA256;
  site: "hooka-point-mullet-creek";
  conditionIds: readonly string[];
  observationIds: readonly string[];
  method: string;
}>;
export type HabitatReportResponse = Readonly<{
  activityVersion: typeof HABITAT_ACTIVITY_VERSION;
  provenanceSha256: typeof HABITAT_PROVENANCE_SHA256;
  site: "hooka-point-mullet-creek";
  observationId: "mangrove-roots";
  factorId: "soft-sediment";
  claim: string;
  reasoning: string;
  limitation: string;
  supportUsed: "none" | "prompt" | "hint";
  workedExampleSeen: boolean;
}>;
export type HabitatGraphSelection =
  | "not-applicable-fixed-qualitative-source-records"
  | "source-record-link-count";
export type HabitatInvestigationResponse = Readonly<{
  activityVersion: typeof HABITAT_INVESTIGATION_ACTIVITY_VERSION;
  provenanceSha256: typeof HABITAT_PROVENANCE_SHA256;
  site: "hooka-point-mullet-creek";
  modelSeed: typeof HABITAT_MODEL_SEED;
  repeatRuns: 3;
  conditionIds: readonly string[];
  observationIds: readonly string[];
  organismSurveyRecords: readonly HabitatOrganismSurveyRecord[];
  aim: string;
  hypothesis: string;
  independentVariable: string;
  dependentVariable: string;
  controlledVariables: string;
  method: string;
  safetyBoundary: string;
  graphSelection: HabitatGraphSelection;
  xAxisLabel: string;
  yAxisLabel: string;
  pattern: string;
  conclusion: string;
  limitations: string;
  improvements: string;
}>;
export type HabitatAssessment = Readonly<{
  ok: boolean;
  valid: boolean;
  issues: readonly string[];
  messages: readonly string[];
}>;
export type HabitatResultRow = Readonly<{
  repeat: 1 | 2 | 3;
  station: string;
  suppliedRecord: string;
  environmentalLink: string;
  measuredValue: "not measured";
  unit: "not applicable";
}>;

export function habitatSourceById(id: string): HabitatSource | undefined {
  return HABITAT_SOURCES.find((source) => source.id === id);
}

export function assessSurvey(value: unknown): HabitatAssessment {
  if (
    !record(value) ||
    !oneOfExact(value, [
      ["site", "conditionIds", "observationIds", "method"],
      [
        "activityVersion",
        "provenanceSha256",
        "site",
        "conditionIds",
        "observationIds",
        "method",
      ],
    ]) ||
    value.site !== "hooka-point-mullet-creek" ||
    !strings(value.conditionIds) ||
    !strings(value.observationIds) ||
    typeof value.method !== "string"
  )
    return failure("Use the declared survey fields only.");
  const conditionIds = unique(value.conditionIds);
  const observationIds = unique(value.observationIds);
  const issues: string[] = [];
  if (
    conditionIds.length < 3 ||
    conditionIds.some(
      (id) => !HABITAT_CONDITIONS.some((item) => item.id === id),
    )
  )
    issues.push("conditions");
  if (
    observationIds.length < 2 ||
    observationIds.some(
      (id) => !HABITAT_OBSERVATIONS.some((item) => item.id === id),
    )
  )
    issues.push("observations");
  if (!methodIsSemanticallyBounded(value.method) || contradiction(value.method))
    issues.push("method");
  return issues.length
    ? { ok: false, valid: true, issues, messages: issues.map(messageForSurvey) }
    : { ok: true, valid: true, issues: [], messages: [] };
}

export function assessReport(value: unknown): HabitatAssessment {
  if (
    !record(value) ||
    !oneOfExact(value, [
      [
        "site",
        "observationId",
        "factorId",
        "claim",
        "reasoning",
        "limitation",
        "supportUsed",
        "workedExampleSeen",
      ],
      [
        "activityVersion",
        "provenanceSha256",
        "site",
        "observationId",
        "factorId",
        "claim",
        "reasoning",
        "limitation",
        "supportUsed",
        "workedExampleSeen",
      ],
    ]) ||
    value.site !== "hooka-point-mullet-creek" ||
    value.observationId !== "mangrove-roots" ||
    value.factorId !== "soft-sediment" ||
    typeof value.claim !== "string" ||
    typeof value.reasoning !== "string" ||
    typeof value.limitation !== "string" ||
    !["none", "prompt", "hint"].includes(String(value.supportUsed)) ||
    typeof value.workedExampleSeen !== "boolean"
  )
    return failure(
      "This report is deliberately limited to the selected mangrove pneumatophore and soft-sediment evidence fields.",
    );
  const issues: string[] = [];
  const valid = hasCompleteTextAttempt([value.claim, value.reasoning, value.limitation]);
  if (value.workedExampleSeen) issues.push("worked-example");
  if (!meaningful(value.claim, 35) || contradiction(value.claim))
    issues.push("claim");
  if (!reasoningIsMangroveSedimentBound(value.reasoning))
    issues.push("reasoning");
  if (
    !meaningful(value.limitation, 35) ||
    !/(snapshot|not observed|season|field|measure|cannot|limited)/.test(
      value.limitation.toLowerCase(),
    )
  )
    issues.push("limitation");
  return issues.length
    ? { ok: false, valid, issues, messages: issues.map(messageForReport) }
    : { ok: true, valid: true, issues: [], messages: [] };
}

/**
 * Validates a complete virtual-observation investigation. It deliberately does
 * not pretend the supplied qualitative source cards are organism counts or a
 * field experiment. The fixed seed/repeats make the model reproducible, not
 * variable.
 */
export function assessInvestigation(value: unknown): HabitatAssessment {
  const keys = [
    "site",
    "modelSeed",
    "repeatRuns",
    "conditionIds",
    "observationIds",
    "organismSurveyRecords",
    "aim",
    "hypothesis",
    "independentVariable",
    "dependentVariable",
    "controlledVariables",
    "method",
    "safetyBoundary",
    "graphSelection",
    "xAxisLabel",
    "yAxisLabel",
    "pattern",
    "conclusion",
    "limitations",
    "improvements",
  ] as const;
  const fullKeys = ["activityVersion", "provenanceSha256", ...keys] as const;
  if (
    !record(value) ||
    !oneOfExact(value, [keys, fullKeys]) ||
    value.site !== "hooka-point-mullet-creek" ||
    value.modelSeed !== HABITAT_MODEL_SEED ||
    value.repeatRuns !== 3 ||
    !strings(value.conditionIds) ||
    !strings(value.observationIds) ||
    !Array.isArray(value.organismSurveyRecords) ||
    !stringsOf(value, [
      "aim",
      "hypothesis",
      "independentVariable",
      "dependentVariable",
      "controlledVariables",
      "method",
      "safetyBoundary",
      "xAxisLabel",
      "yAxisLabel",
      "pattern",
      "conclusion",
      "limitations",
      "improvements",
    ]) ||
    ![
      "not-applicable-fixed-qualitative-source-records",
      "source-record-link-count",
    ].includes(String(value.graphSelection))
  )
    return failure(
      "Use the declared Lake Illawarra investigation fields only.",
    );
  const issues: string[] = [];
  const survey = assessSurvey({
    site: value.site,
    conditionIds: value.conditionIds,
    observationIds: value.observationIds,
    method: value.method,
  });
  if (!survey.ok) issues.push("observations");
  if (!validOrganismSurveyRecords(value.organismSurveyRecords))
    issues.push("organism-survey");
  if (
    !meaningful(value.aim, 45) ||
    !/(lake illawarra|hooka|mullet)/i.test(value.aim) ||
    !/(virtual|source|record|observ)/i.test(value.aim)
  )
    issues.push("aim");
  if (
    !meaningful(value.hypothesis, 55) ||
    !/\bif\b.*\bthen\b/i.test(value.hypothesis) ||
    !/(mangrove|aerial root|pneumatophore)/i.test(value.hypothesis) ||
    !/(soft sediment|waterlogged|mud)/i.test(value.hypothesis)
  )
    issues.push("hypothesis");
  if (
    !meaningful(value.independentVariable, 35) ||
    !/(record|feature|category|supplied)/i.test(value.independentVariable)
  )
    issues.push("independent-variable");
  if (
    !meaningful(value.dependentVariable, 35) ||
    !/(link|pair|association|condition)/i.test(value.dependentVariable)
  )
    issues.push("dependent-variable");
  if (
    !meaningful(value.controlledVariables, 55) ||
    !/(source|version|route|station|boundary)/i.test(value.controlledVariables)
  )
    issues.push("controlled-variables");
  if (
    !meaningful(value.safetyBoundary, 55) ||
    !/(public|supervis|teacher|fieldwork|do not|access)/i.test(
      value.safetyBoundary,
    ) ||
    !/(virtual|replace|not replace)/i.test(value.safetyBoundary)
  )
    issues.push("safety");
  if (
    value.graphSelection === "not-applicable-fixed-qualitative-source-records"
  ) {
    if (value.xAxisLabel.trim() || value.yAxisLabel.trim())
      issues.push("graph");
  } else if (
    !meaningful(value.xAxisLabel, 8) ||
    !meaningful(value.yAxisLabel, 8) ||
    !/(record|supplied)/i.test(value.xAxisLabel) ||
    !/(number|count).*record|record.*count/i.test(value.yAxisLabel)
  )
    issues.push("graph");
  if (
    !meaningful(value.pattern, 45) ||
    !/(qualitative|source|record|not.*count|not.*abundance)/i.test(
      value.pattern,
    ) ||
    contradiction(value.pattern)
  )
    issues.push("pattern");
  if (
    !meaningful(value.conclusion, 55) ||
    !/(mangrove|aerial root|pneumatophore)/i.test(value.conclusion) ||
    !/(can help|may help|could help)/i.test(value.conclusion) ||
    contradiction(value.conclusion)
  )
    issues.push("conclusion");
  if (
    !meaningful(value.limitations, 50) ||
    !/(virtual|snapshot|field|measure|cannot|not.*replace)/i.test(
      value.limitations,
    )
  )
    issues.push("limitations");
  if (
    !meaningful(value.improvements, 50) ||
    !/(field|measure|repeat|replicate|sample|quadrat|transect)/i.test(
      value.improvements,
    )
  )
    issues.push("improvements");
  return issues.length
    ? { ok: false, valid: true, issues, messages: issues.map(messageForInvestigation) }
    : { ok: true, valid: true, issues: [], messages: [] };
}

export function habitatResultRows(): readonly HabitatResultRow[] {
  const sourceRows = [
    [
      "Hooka Point",
      "Public access / viewing boundary",
      "No organism count or condition measurement supplied",
    ],
    [
      "Hooka and Mullet Creek bridges",
      "Route comparison waypoint",
      "No mapped distance, belt-transect or count supplied",
    ],
    [
      "Estuary fringe",
      "Mangrove aerial-root source record",
      "General source link: aerial roots with saline, waterlogged mud",
    ],
  ] as const;
  return ([1, 2, 3] as const).flatMap((repeat) =>
    sourceRows.map(([station, suppliedRecord, environmentalLink]) => ({
      repeat,
      station,
      suppliedRecord,
      environmentalLink,
      measuredValue: "not measured" as const,
      unit: "not applicable" as const,
    })),
  );
}

export function createHabitatInvestigationResponse(
  draft: Omit<
    HabitatInvestigationResponse,
    "activityVersion" | "provenanceSha256"
  >,
): HabitatInvestigationResponse {
  const response = {
    activityVersion: HABITAT_INVESTIGATION_ACTIVITY_VERSION,
    provenanceSha256: HABITAT_PROVENANCE_SHA256,
    ...draft,
  } as const;
  if (!assessInvestigation(response).ok)
    throw new Error(
      "A complete, bounded Lake Illawarra investigation is required.",
    );
  return response;
}

export function createHabitatSurveyResponse(
  draft: Omit<HabitatSurveyResponse, "activityVersion" | "provenanceSha256">,
): HabitatSurveyResponse {
  const response = {
    activityVersion: HABITAT_ACTIVITY_VERSION,
    provenanceSha256: HABITAT_PROVENANCE_SHA256,
    ...draft,
  } as const;
  if (!assessSurvey(response).ok)
    throw new Error(
      "A complete, evidence-based Lake Illawarra survey is required.",
    );
  return response;
}
export function createHabitatReportResponse(
  draft: Omit<HabitatReportResponse, "activityVersion" | "provenanceSha256">,
): HabitatReportResponse {
  const response = {
    activityVersion: HABITAT_ACTIVITY_VERSION,
    provenanceSha256: HABITAT_PROVENANCE_SHA256,
    ...draft,
  } as const;
  if (!assessReport(response).ok)
    throw new Error("A complete independent adaptation report is required.");
  return response;
}
export function isHabitatSurveyResponse(
  value: unknown,
): value is HabitatSurveyResponse {
  try {
    return (
      record(value) &&
      exact(value, [
        "activityVersion",
        "provenanceSha256",
        "site",
        "conditionIds",
        "observationIds",
        "method",
      ]) &&
      value.activityVersion === HABITAT_ACTIVITY_VERSION &&
      value.provenanceSha256 === HABITAT_PROVENANCE_SHA256 &&
      assessSurvey(value).ok
    );
  } catch {
    return false;
  }
}
export function isHabitatReportResponse(
  value: unknown,
): value is HabitatReportResponse {
  try {
    return (
      record(value) &&
      exact(value, [
        "activityVersion",
        "provenanceSha256",
        "site",
        "observationId",
        "factorId",
        "claim",
        "reasoning",
        "limitation",
        "supportUsed",
        "workedExampleSeen",
      ]) &&
      value.activityVersion === HABITAT_ACTIVITY_VERSION &&
      value.provenanceSha256 === HABITAT_PROVENANCE_SHA256 &&
      value.site === "hooka-point-mullet-creek" &&
      assessReport(value).ok
    );
  } catch {
    return false;
  }
}
export function isHabitatInvestigationResponse(
  value: unknown,
): value is HabitatInvestigationResponse {
  try {
    return (
      record(value) &&
      exact(value, [
        "activityVersion",
        "provenanceSha256",
        "site",
        "modelSeed",
        "repeatRuns",
        "conditionIds",
        "observationIds",
        "organismSurveyRecords",
        "aim",
        "hypothesis",
        "independentVariable",
        "dependentVariable",
        "controlledVariables",
        "method",
        "safetyBoundary",
        "graphSelection",
        "xAxisLabel",
        "yAxisLabel",
        "pattern",
        "conclusion",
        "limitations",
        "improvements",
      ]) &&
      value.activityVersion === HABITAT_INVESTIGATION_ACTIVITY_VERSION &&
      value.provenanceSha256 === HABITAT_PROVENANCE_SHA256 &&
      assessInvestigation(value).ok
    );
  } catch {
    return false;
  }
}
export function habitatEvidenceFingerprint(
  value:
    | HabitatSurveyResponse
    | HabitatReportResponse
    | HabitatInvestigationResponse,
): string {
  return JSON.stringify(value);
}

function failure(message: string): HabitatAssessment {
  return { ok: false, valid: false, issues: ["structure"], messages: [message] };
}
function messageForSurvey(issue: string): string {
  return (
    {
      conditions: "Select three different sourced conditions.",
      observations: "Record two different sourced observations.",
      method:
        "Name the virtual Hooka Point/Mullet Creek observation route, state what you record, and explain that a snapshot/unobserved feature is not a field measurement or habitat absence claim.",
    } as Record<string, string>
  )[issue]!;
}
function messageForReport(issue: string): string {
  return (
    {
      "worked-example":
        "A worked example was opened. Reset this report and begin a fresh independent attempt before evidence can be saved.",
      claim:
        "State a specific, cautious adaptation claim rather than saying an organism changed because it needed to.",
      reasoning:
        "Use the selected mangrove pneumatophore/aerial-root feature and oxygen-poor soft sediment only. Explain how it can help; a keyword list or another adaptation is not accepted here.",
      limitation:
        "State what this virtual snapshot cannot establish, such as season, direct measurement or an unobserved condition.",
    } as Record<string, string>
  )[issue]!;
}
function messageForInvestigation(issue: string): string {
  return (
    {
      observations:
        "Complete the sourced observation table and limitation-aware virtual method.",
      "organism-survey":
        "Complete at least one organism survey record: temporary and accepted ID, observable structure, microhabitat, conditions, behaviour or form shown, bounded adaptation evidence, and an uncertainty or question.",
      aim: "State a specific aim for the Lake Illawarra virtual source-record investigation.",
      hypothesis:
        "Write an if–then hypothesis about mangrove aerial roots and waterlogged or soft sediment in this fixed model.",
      "independent-variable":
        "Identify the supplied record or feature category you compare; this is not a manipulated organism variable.",
      "dependent-variable":
        "Identify the recorded feature–condition link or association, not abundance or survival.",
      "controlled-variables":
        "Name the fixed source set/version and route, station or evidence boundary that stays the same.",
      safety:
        "State the public-access/supervision boundary and that this virtual activity does not replace fieldwork.",
      graph:
        "Either select the justified no-graph path with empty axes, or label a source-record inventory graph with its record-count axis.",
      pattern:
        "Interpret the qualitative source-record pattern without claiming counts, abundance or causal proof.",
      conclusion:
        "Use the mangrove aerial-root and soft-sediment link with cautious ‘can/may help’ language.",
      limitations:
        "Explain what the virtual source cards, deterministic repeats or snapshot cannot establish.",
      improvements:
        "Suggest a supervised field method or measured, replicated sampling improvement.",
    } as Record<string, string>
  )[issue]!;
}
function meaningful(text: string, minimum: number): boolean {
  return (
    text.trim().length >= minimum &&
    !/^(?:\W|\w){0,25}$/u.test(text.trim()) &&
    new Set(text.toLowerCase().match(/[a-z]{3,}/g) ?? []).size >= 5
  );
}
function validOrganismSurveyRecords(value: unknown): boolean {
  if (!Array.isArray(value) || value.length < 1 || value.length > 3) return false;
  const seen = new Set<string>();
  return value.every((candidate) => {
    if (
      !record(candidate) ||
      !exact(candidate, [
        "organismId",
        "temporaryId",
        "acceptedId",
        "structuralFeatures",
        "microhabitat",
        "conditions",
        "behaviourOrForm",
        "adaptationEvidence",
        "uncertaintyQuestion",
      ])
    )
      return false;
    const reference = HABITAT_ORGANISM_DATASET.find(
      (item) => item.id === candidate.organismId,
    );
    if (!reference || seen.has(reference.id)) return false;
    seen.add(reference.id);
    return (
      candidate.acceptedId.trim() === reference.acceptedId &&
      candidate.temporaryId.trim().length >= 3 &&
      candidate.temporaryId.trim().length <= 80 &&
      /[a-z]/i.test(candidate.temporaryId) &&
      meaningful(candidate.structuralFeatures, 35) &&
      /(show|observ|visible|structure|form|leaf|root|wing|branch)/i.test(
        candidate.structuralFeatures,
      ) &&
      meaningful(candidate.microhabitat, 25) &&
      meaningful(candidate.conditions, 25) &&
      meaningful(candidate.behaviourOrForm, 30) &&
      meaningful(candidate.adaptationEvidence, 45) &&
      /(source|evidence|diagram|record|support)/i.test(
        candidate.adaptationEvidence,
      ) &&
      meaningful(candidate.uncertaintyQuestion, 35) &&
      /(uncertain|cannot|question|not establish|not prove|might|whether)/i.test(
        candidate.uncertaintyQuestion,
      ) &&
      !contradiction(candidate.adaptationEvidence)
    );
  });
}
function contradiction(text: string): boolean {
  return /\b(?:because (?:it )?needed to|always|proves|guarantees|not adapted|cannot help)\b/i.test(
    text,
  );
}
function methodIsSemanticallyBounded(text: string): boolean {
  const value = text.toLowerCase();
  return (
    meaningful(text, 80) &&
    /(hooka|mullet|observation point|creek bridge)/.test(value) &&
    /record/.test(value) &&
    /(condition|feature|observation)/.test(value) &&
    /(virtual|snapshot)/.test(value) &&
    /(absence|not observed|cannot measure|not a field)/.test(value)
  );
}
function reasoningIsMangroveSedimentBound(text: string): boolean {
  const value = text.toLowerCase();
  return (
    meaningful(text, 90) &&
    /(mangrove|pneumatophore|aerial root)/.test(value) &&
    /(oxygen-poor|low oxygen)/.test(value) &&
    /(soft sediment|waterlogged mud|waterlogged sediment|mud)/.test(value) &&
    /(support|help|allows|enable)/.test(value) &&
    !/(saltmarsh|stem|salinity|tide|shorebird|swamp oak)/.test(value) &&
    !contradiction(text)
  );
}
// The parser validates every accessed member immediately after this plain-object
// boundary; `any` here avoids falsely asserting one uniform value type.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function record(value: unknown): value is Record<string, any> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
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
function oneOfExact(
  value: Record<string, unknown>,
  sets: readonly (readonly string[])[],
): boolean {
  return sets.some((keys) => exact(value, keys));
}
function strings(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    Object.getPrototypeOf(value) === Array.prototype &&
    value.every((item) => typeof item === "string")
  );
}
function stringsOf(
  value: Record<string, unknown>,
  fields: readonly string[],
): boolean {
  return fields.every((field) => typeof value[field] === "string");
}
function unique(value: readonly string[]): readonly string[] {
  return [...new Set(value)];
}
