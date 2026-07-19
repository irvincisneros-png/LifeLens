import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  HABITAT_MODEL_SEED,
  HABITAT_PROVENANCE_SHA256,
  HABITAT_REVIEW,
  assessInvestigation,
  assessReport,
  assessSurvey,
  createHabitatInvestigationResponse,
  createHabitatReportResponse,
  createHabitatSurveyResponse,
  habitatResultRows,
  isHabitatInvestigationResponse,
  isHabitatReportResponse,
  isHabitatSurveyResponse,
} from "@/src/science/habitat/illawarra-engine";

const organismSurveyRecords = [{
    organismId: "grey-mangrove" as const,
    temporaryId: "Plant A — mangrove form",
    acceptedId: "Avicennia marina subsp. australasica",
    structuralFeatures: "The teaching schematic shows opposite leaves and upright pencil-like aerial root structures above sediment.",
    microhabitat: "The source record describes an intertidal estuary fringe with saline waterlogged mud.",
    conditions: "The supplied conditions include tidal water, salinity and soft sediment with low oxygen.",
    behaviourOrForm: "Root and leaf form is shown, but growth, gas exchange and movement are not directly observed.",
    adaptationEvidence: "The source evidence links mangrove aerial roots with waterlogged mud; the diagram only shows the named form.",
    uncertaintyQuestion: "The record cannot prove this species was present at Hooka Point today; whether it occurs there requires field evidence.",
  }];
const survey = {
  site: "hooka-point-mullet-creek" as const,
  conditionIds: ["tide", "salinity", "soft-sediment"],
  observationIds: ["mangrove-roots", "saltmarsh-stems"],
  method:
    "In this virtual Hooka Point to Mullet Creek observation route, I would record the supplied conditions and features at each observation point and avoid treating an unobserved feature in one snapshot as habitat absence or a field measurement.",
};
const report = {
  site: "hooka-point-mullet-creek" as const,
  observationId: "mangrove-roots" as const,
  factorId: "soft-sediment" as const,
  claim:
    "Mangrove aerial roots can help a mangrove in waterlogged estuarine mud rather than proving success for every individual.",
  reasoning:
    "Mangrove aerial roots can support gas exchange when soft sediment is waterlogged and low in oxygen. This feature can help the mangrove function in oxygen-poor soft sediment, but it does not guarantee survival or show every root in the habitat.",
  limitation:
    "This virtual snapshot cannot measure sediment oxygen, show seasonal variation or establish every mangrove feature in the field.",
  supportUsed: "none" as const,
  workedExampleSeen: false,
};
const investigation = {
  site: "hooka-point-mullet-creek" as const,
  modelSeed: HABITAT_MODEL_SEED,
  repeatRuns: 3 as const,
  conditionIds: ["tide", "salinity", "soft-sediment"],
  observationIds: ["mangrove-roots", "saltmarsh-stems"],
  organismSurveyRecords,
  aim: "Use the Lake Illawarra virtual source-record route to examine whether the supplied mangrove feature record is linked to a named environmental condition.",
  hypothesis:
    "If the supplied mangrove aerial-root record is compared with the fixed source cards, then it will be linked with waterlogged mud or soft sediment in this deterministic model.",
  independentVariable:
    "The independent comparison category is the supplied feature record, especially the mangrove aerial-root record rather than a manipulated living organism.",
  dependentVariable:
    "The dependent recorded outcome is whether the supplied record has a feature–condition link or association with a named condition.",
  controlledVariables:
    "The same checked source version, declared Hooka Point to Mullet Creek route, route stations and qualitative evidence boundary remain fixed for every repeat.",
  method: survey.method,
  safetyBoundary:
    "Any future fieldwork must stay in public-access areas under teacher supervision and follow school procedures; this virtual route does not replace fieldwork.",
  graphSelection: "not-applicable-fixed-qualitative-source-records" as const,
  xAxisLabel: "",
  yAxisLabel: "",
  pattern:
    "The qualitative source record pattern links mangrove aerial roots with waterlogged mud, but it is a source-record pattern and not an organism count, abundance measurement or causal proof.",
  conclusion:
    "Mangrove aerial roots can help gas exchange in waterlogged, oxygen-poor soft sediment, but this cautious source-record link does not prove survival for every individual.",
  limitations:
    "This virtual deterministic snapshot cannot measure oxygen, salinity, abundance, seasonal change or replace a supervised field observation.",
  improvements:
    "A supervised field investigation could measure salinity and sediment oxygen, use repeated quadrats or transects, and replicate sampling across times and locations.",
};

describe("Lake Illawarra habitat engine", () => {
  it("pins source claims and keeps human review pending", () => {
    expect(
      createHash("sha256")
        .update(readFileSync("src/data/illawarra-habitat-provenance.json"))
        .digest("hex"),
    ).toBe(HABITAT_PROVENANCE_SHA256);
    expect(HABITAT_REVIEW).toMatchObject({
      checkedAt: "2026-07-18",
      reviewStatus: "pending",
      reviewedAt: null,
    });
  });
  it("requires a bounded virtual survey and a cautious independent report", () => {
    expect(assessSurvey(survey).ok).toBe(true);
    expect(
      assessSurvey({ ...survey, conditionIds: ["tide"] }).issues,
    ).toContain("conditions");
    expect(assessReport(report).ok).toBe(true);
    expect(
      assessReport({
        ...report,
        reasoning: "The mangrove changed because it needed to survive in salt.",
      }).issues,
    ).toContain("reasoning");
  });
  it("rejects vague methods, mismatched report fields and unrelated keyword prose", () => {
    expect(
      assessSurvey({
        ...survey,
        method: "I looked at some plants and wrote down what I saw.",
      }).issues,
    ).toContain("method");
    expect(
      assessReport({ ...report, factorId: "tide" as never }).issues,
    ).toContain("structure");
    expect(
      assessReport({ ...report, observationId: "saltmarsh-stems" as never })
        .issues,
    ).toContain("structure");
    expect(
      assessReport({
        ...report,
        reasoning:
          "Saltmarsh stems can help with salinity and tides, while shorebirds use the estuary habitat across seasons.",
      }).issues,
    ).toContain("reasoning");
    expect(
      assessReport({
        ...report,
        reasoning:
          "Mangrove aerial roots are visible. Oxygen and mud are important words, so this is an adaptation explanation.",
      }).issues,
    ).toContain("reasoning");
  });
  it("revalidates saved responses and rejects worked-example evidence", () => {
    const savedSurvey = createHabitatSurveyResponse(survey);
    const savedReport = createHabitatReportResponse(report);
    expect(isHabitatSurveyResponse(savedSurvey)).toBe(true);
    expect(isHabitatReportResponse(savedReport)).toBe(true);
    expect(
      isHabitatReportResponse({ ...savedReport, workedExampleSeen: true }),
    ).toBe(false);
    expect(isHabitatSurveyResponse({ ...savedSurvey, unexpected: true })).toBe(
      false,
    );
  });
  it("validates the complete deterministic investigation contract without pretending it is field data", () => {
    expect(assessInvestigation(investigation).ok).toBe(true);
    const saved = createHabitatInvestigationResponse(investigation);
    expect(isHabitatInvestigationResponse(saved)).toBe(true);
    expect(
      assessInvestigation({ ...investigation, organismSurveyRecords: [] }).issues,
    ).toContain("organism-survey");
    expect(
      assessInvestigation({
        ...investigation,
        organismSurveyRecords: [{
          ...investigation.organismSurveyRecords[0]!,
          acceptedId: "invented species",
        }],
      }).issues,
    ).toContain("organism-survey");
    expect(
      assessInvestigation({ ...investigation, repeatRuns: 2 }).issues,
    ).toContain("structure");
    expect(
      assessInvestigation({
        ...investigation,
        graphSelection: "source-record-link-count",
        xAxisLabel: "",
        yAxisLabel: "",
      }).issues,
    ).toContain("graph");
    expect(
      assessInvestigation({
        ...investigation,
        pattern:
          "There are many mangroves, proving this habitat is successful.",
      }).issues,
    ).toContain("pattern");
    expect(habitatResultRows()).toEqual(habitatResultRows());
    expect(
      habitatResultRows().every(
        (row) =>
          row.measuredValue === "not measured" && row.unit === "not applicable",
      ),
    ).toBe(true);
  });
});
