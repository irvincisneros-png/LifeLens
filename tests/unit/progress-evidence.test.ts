import { describe, expect, it } from "vitest";
import { createEvidenceRecord } from "@/src/investigations/microscope-evidence";
import { createClassificationEvidenceRecord } from "@/src/science/classification/evidence-store";
import { CURATED_MATRIX } from "@/src/science/classification/compare-engine";
import {
  exportProgressBundle,
  mergeProgressBundles,
  parseProgressImport,
  previewProgressImport,
  progressRows,
  progressStatus,
} from "@/src/progress/evidence";
import {
  TAXA,
  assessTaxonomyAttempt,
  createTaxonomyEvidenceResponse,
} from "@/src/science/classification/taxonomy-engine";
import {
  LIVING_CASES,
  createCaseSortEvidenceResponse,
  createCerEvidenceResponse,
} from "@/src/science/living/evidence-engine";
import {
  createLivingEvidenceRecord,
  exportLivingEvidence,
} from "@/src/science/living/evidence-store";
import {
  HABITAT_MODEL_SEED,
  createHabitatInvestigationResponse,
  createHabitatReportResponse,
  createHabitatSurveyResponse,
} from "@/src/science/habitat/illawarra-engine";
import {
  CELL_STRUCTURES,
  createComparisonExplanationResponse,
  createStructureIdentificationResponse,
} from "@/src/science/cells/compare-engine";
import { createCellsEvidenceRecord } from "@/src/science/cells/evidence-store";
import {
  ORGANELLES,
  createFunctionMapResponse,
  createModelCorrectionResponse,
} from "@/src/science/cells/organelles-engine";
import {
  createProcessMapResponse,
  emptyProcessMap,
} from "@/src/science/cells/processes-engine";
import { exportPreparedSlidesEvidence } from "@/src/science/cells/prepared-slides-evidence-store";

const compare = {
  matrix: CURATED_MATRIX,
  withinClaims: [
    { group: "mammals", feature: "hair-fur" },
    { group: "reptiles", feature: "body-scales" },
  ],
  betweenClaim: "body-covering-difference",
  conclusion:
    "Within groups are similar and between groups have a different body-covering record.",
  uncertainty:
    "Unknown or not visible evidence remains a limit rather than absence.",
} as const;

describe("bounded progress evidence aggregation", () => {
  it("round-trips the exact anonymous combined envelope and rejects duplicate issued IDs", () => {
    const microscope = createEvidenceRecord({
      outcome: "3.2.5",
      kind: "observation",
      slideId: "mic-onion-epidermis",
      sourceAssetIds: ["mic-onion-epidermis"],
      response: {
        text: "Repeated adjoining cell boundaries are visible in the reviewed source image.",
      },
    });
    const classification = createClassificationEvidenceRecord(
      "compare",
      "structural-comparison",
      "3.1.4",
      compare,
    );
    const exported = exportProgressBundle({
      microscope: [microscope],
      classification: [classification],
      living: [],
    });
    expect(parseProgressImport(exported).bundle).toMatchObject({
      microscope: [microscope],
      classification: [classification],
    });

    const duplicate = JSON.parse(exported) as {
      bundles: { microscope: { records: unknown[] } };
    };
    duplicate.bundles.microscope.records.push(
      duplicate.bundles.microscope.records[0]!,
    );
    expect(() => parseProgressImport(JSON.stringify(duplicate))).toThrow(
      /repeats an evidence ID/i,
    );
  });

  it("never makes one comparison or canonical duplicates secure", () => {
    const first = createClassificationEvidenceRecord(
      "compare",
      "structural-comparison",
      "3.1.4",
      compare,
    );
    const one = {
      microscope: [],
      classification: [first],
      living: [],
    } as const;
    expect(progressStatus(one, "3.1.4")).toBe("developing");
    expect(progressStatus(mergeProgressBundles(one, one), "3.1.4")).toBe(
      "developing",
    );
    const sameResponseNewId = { ...first, id: `${first.id}-again` };
    const imported = {
      bundle: {
        microscope: [],
        classification: [first, sameResponseNewId],
        living: [],
      },
      source: "classification" as const,
    };
    expect(
      previewProgressImport(
        imported,
        { microscope: [], classification: [], living: [] },
        "replace",
      ),
    ).toMatchObject({ classification: 1 });
  });

  it("reuses the latest strict classification validator for forged key evidence", () => {
    const forged = createClassificationEvidenceRecord(
      "keys",
      "key-interpretation",
      "3.1.6",
      {
        fixtureId: "blue-tongue",
        path: [{ nodeId: "start", alternativeId: "start-hair", correct: true }],
        repairs: 0,
        resolvedId: "blue-tongue",
        keyVersion: "south-east-learning-set-v1",
      },
    );
    const envelope = {
      schema: "lifelens.classification-evidence",
      version: 2,
      applicationVersion: "1.0.0-stage.4",
      updatedAt: "2026-07-17T00:00:00.000Z",
      records: [forged],
    };
    expect(() => parseProgressImport(JSON.stringify(envelope))).toThrow(
      /released schema and version/i,
    );
  });

  it("requires two distinct taxa and a replayable correction before taxonomy can be secure", () => {
    const records = TAXA.slice(0, 2).map((taxon, index) => {
      const correction =
        index === 0
          ? (() => {
              const path = { ...taxon.rankPath, family: "wrong" };
              return [
                {
                  rankPath: path,
                  scientificName: taxon.specificEpithet,
                  issues: assessTaxonomyAttempt(
                    taxon.id,
                    path,
                    taxon.specificEpithet,
                  ).issues,
                },
              ];
            })()
          : [];
      const response = createTaxonomyEvidenceResponse(
        taxon.id,
        taxon.rankPath,
        taxon.acceptedScientificName,
        correction,
      );
      return createClassificationEvidenceRecord(
        "taxonomy",
        "taxonomy-classification",
        "3.1.3",
        response,
        new Date(`2026-07-17T00:0${index}:00.000Z`),
      );
    });
    expect(
      progressStatus(
        { microscope: [], classification: [records[0]!], living: [] },
        "3.1.3",
      ),
    ).toBe("developing");
    expect(
      progressStatus(
        {
          microscope: [],
          classification: [
            { ...records[0]!, id: `${records[0]!.id}-copy` },
            records[0]!,
          ],
          living: [],
        },
        "3.1.3",
      ),
    ).toBe("developing");
    expect(
      progressStatus(
        { microscope: [], classification: records, living: [] },
        "3.1.3",
      ),
    ).toBe("secure");
  });

  it("requires the current complete sort and a distinct valid non-virus CER for 3.1.1 secure", () => {
    const sort = createLivingEvidenceRecord(
      "case-sort",
      createCaseSortEvidenceResponse(
        LIVING_CASES.map((item) => ({
          caseId: item.id,
          classification: item.classification,
        })),
      ),
    );
    const cer = createLivingEvidenceRecord(
      "cer",
      createCerEvidenceResponse({
        caseId: "live-coral-colony",
        classification: "living",
        claim: "This qualified live coral colony is living.",
        evidenceIds: ["coral-polyps", "coral-waste"],
        reasoning:
          "The living polyps are organised as animal cells, and waste removal shows coordinated life processes; therefore the observations together support the claim.",
        limitation:
          "One characteristic alone is not enough to decide whether something is living.",
        supportUsed: "none",
        workedExampleSeen: false,
      }),
    );
    expect(
      progressStatus(
        { microscope: [], classification: [], living: [] },
        "3.1.1",
      ),
    ).toBe("not attempted");
    expect(
      progressStatus(
        { microscope: [], classification: [], living: [sort] },
        "3.1.1",
      ),
    ).toBe("developing");
    expect(
      progressStatus(
        { microscope: [], classification: [], living: [sort, cer] },
        "3.1.1",
      ),
    ).toBe("secure");
  });

  it("requires a separately valid Lake Illawarra survey and independent report for 3.1.5 secure", () => {
    const survey = createClassificationEvidenceRecord(
      "habitat",
      "habitat-survey",
      "3.1.5",
      createHabitatSurveyResponse({
        site: "hooka-point-mullet-creek",
        conditionIds: ["tide", "salinity", "soft-sediment"],
        observationIds: ["mangrove-roots", "saltmarsh-stems"],
        method:
          "I would follow the declared Hooka Point to creek-bridge observation points, record the supplied conditions and features, and avoid treating an unobserved feature in one snapshot as habitat absence.",
      }),
    );
    const report = createClassificationEvidenceRecord(
      "habitat",
      "habitat-report",
      "3.1.5",
      createHabitatReportResponse({
        site: "hooka-point-mullet-creek",
        observationId: "mangrove-roots",
        factorId: "soft-sediment",
        claim:
          "Mangrove aerial roots can help a mangrove in waterlogged estuarine mud rather than proving success for every individual.",
        reasoning:
          "Mangrove aerial roots can support gas exchange when soft sediment is waterlogged and low in oxygen. This feature can help the mangrove function in oxygen-poor soft sediment, but it does not guarantee survival or show every root in the habitat.",
        limitation:
          "This virtual snapshot cannot measure sediment oxygen, show seasonal variation or establish every mangrove feature in the field.",
        supportUsed: "none",
        workedExampleSeen: false,
      }),
    );
    expect(
      progressStatus(
        { microscope: [], classification: [survey], living: [] },
        "3.1.5",
      ),
    ).toBe("developing");
    expect(
      progressStatus(
        { microscope: [], classification: [survey, report], living: [] },
        "3.1.5",
      ),
    ).toBe("secure");
  });

  it("accepts a complete v3 habitat investigation while retaining v1 progress compatibility", () => {
    const response = createHabitatInvestigationResponse({
      site: "hooka-point-mullet-creek",
      modelSeed: HABITAT_MODEL_SEED,
      repeatRuns: 3,
      conditionIds: ["tide", "salinity", "soft-sediment"],
      observationIds: ["mangrove-roots", "saltmarsh-stems"],
      organismSurveyRecords: [{
        organismId: "grey-mangrove",
        temporaryId: "Plant A — mangrove form",
        acceptedId: "Avicennia marina subsp. australasica",
        structuralFeatures: "The teaching schematic shows opposite leaves and upright pencil-like aerial root structures above sediment.",
        microhabitat: "The source record describes an intertidal estuary fringe with saline waterlogged mud.",
        conditions: "The supplied conditions include tidal water, salinity and soft sediment with low oxygen.",
        behaviourOrForm: "Root and leaf form is shown, but growth, gas exchange and movement are not directly observed.",
        adaptationEvidence: "The source evidence links mangrove aerial roots with waterlogged mud; the diagram only shows the named form.",
        uncertaintyQuestion: "The record cannot prove this species was present at Hooka Point today; whether it occurs there requires field evidence.",
      }],
      aim: "Use the Lake Illawarra virtual source-record route to examine whether the supplied mangrove feature record is linked to a named environmental condition.",
      hypothesis:
        "If the supplied mangrove aerial-root record is compared with the fixed source cards, then it will be linked with waterlogged mud or soft sediment in this deterministic model.",
      independentVariable:
        "The independent comparison category is the supplied feature record, especially the mangrove aerial-root record rather than a manipulated living organism.",
      dependentVariable:
        "The dependent recorded outcome is whether the supplied record has a feature–condition link or association with a named condition.",
      controlledVariables:
        "The same checked source version, declared Hooka Point to Mullet Creek route, route stations and qualitative evidence boundary remain fixed for every repeat.",
      method:
        "I would follow the declared Hooka Point to creek-bridge observation points, record the supplied conditions and features, and avoid treating an unobserved feature in one snapshot as habitat absence.",
      safetyBoundary:
        "Any future fieldwork must stay in public-access areas under teacher supervision and follow school procedures; this virtual route does not replace fieldwork.",
      graphSelection: "not-applicable-fixed-qualitative-source-records",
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
    });
    const record = createClassificationEvidenceRecord(
      "habitat",
      "habitat-investigation",
      "3.1.5",
      response,
    );
    expect(
      progressStatus(
        { microscope: [], classification: [record], living: [] },
        "3.1.5",
      ),
    ).toBe("secure");
  });

  it("keeps 3.2.2 identification and 3.2.4 comparison progress independent", () => {
    const placements = Object.fromEntries(
      CELL_STRUCTURES.map((item) => [
        item.id,
        item.occurrence === "both" ? "both" : "plant",
      ]),
    ) as Parameters<typeof createStructureIdentificationResponse>[0];
    const structure = createCellsEvidenceRecord(
      "structure-identification",
      createStructureIdentificationResponse(placements),
    );
    const comparison = createCellsEvidenceRecord(
      "comparison-explanation",
      createComparisonExplanationResponse({
        explanation:
          "Both selected models share a cell membrane, cytoplasm, nucleus containing DNA and mitochondria. The selected plant model also includes a cell wall and chloroplasts, without claiming every plant cell has these visible structures.",
        limitation:
          "These selected typical teaching diagrams cannot represent every plant or animal cell, and a diagram label does not prove visibility in a particular micrograph.",
        supportUsed: "none",
        workedExampleSeen: false,
      }),
    );
    const base = { microscope: [], classification: [], living: [] } as const;
    expect(progressStatus({ ...base, cells: [structure] }, "3.2.2")).toBe(
      "secure",
    );
    expect(progressStatus({ ...base, cells: [structure] }, "3.2.4")).toBe(
      "not attempted",
    );
    expect(progressStatus({ ...base, cells: [comparison] }, "3.2.2")).toBe(
      "not attempted",
    );
    expect(progressStatus({ ...base, cells: [comparison] }, "3.2.4")).toBe(
      "secure",
    );
  });

  it("requires both organelle function-map and independent correction evidence for 3.2.3", () => {
    const matches = Object.fromEntries(
      ORGANELLES.map((item) => [item.id, item.id]),
    ) as Parameters<typeof createFunctionMapResponse>[0];
    const map = createCellsEvidenceRecord(
      "function-map",
      createFunctionMapResponse(matches),
    );
    const correction = createCellsEvidenceRecord(
      "model-correction",
      createModelCorrectionResponse({
        correction:
          "The selective cell membrane regulates movement. Cytoplasm is a region where many reactions occur. The nucleus contains DNA and gene information that helps regulate activities. Mitochondria are sites of respiration that transfer energy from food molecules. Chloroplasts use light in photosynthesis to build energy-rich substances.",
        limitation:
          "This introductory model is a summary of complex processes with many steps and does not prove microscope visibility.",
        supportUsed: "none",
        workedExampleSeen: false,
      }),
    );
    const base = { microscope: [], classification: [], living: [] } as const;
    expect(progressStatus({ ...base, cells: [map] }, "3.2.3")).toBe(
      "developing",
    );
    expect(progressStatus({ ...base, cells: [correction] }, "3.2.3")).toBe(
      "developing",
    );
    expect(progressStatus({ ...base, cells: [map, correction] }, "3.2.3")).toBe(
      "secure",
    );
    expect(progressStatus({ ...base, cells: [map, correction] }, "3.2.4")).toBe(
      "not attempted",
    );
  });

  it("keeps process evidence out of cell-theory status and record counts", () => {
    const mapping = emptyProcessMap();
    Object.assign(mapping.photosynthesis, {
      location: "chloroplasts",
      matterInputs: "carbon dioxide + water",
      matterOutputs: "glucose + oxygen",
      energyTransfer: "light to chemical stores",
      plant: "yes",
      animal: "no",
    });
    Object.assign(mapping["cellular-respiration"], {
      location: "mitochondria",
      matterInputs: "glucose + oxygen",
      matterOutputs: "carbon dioxide + water",
      energyTransfer: "food molecules to cell activities",
      plant: "yes",
      animal: "yes",
    });
    const process = createCellsEvidenceRecord(
      "process-map",
      createProcessMapResponse(mapping),
    );
    const bundle = {
      microscope: [],
      classification: [],
      living: [],
      cells: [process],
    } as const;
    expect(progressStatus(bundle, "3.2.6")).toBe("developing");
    expect(progressStatus(bundle, "3.2.1")).toBe("not attempted");
    expect(
      progressRows(bundle).find((row) => row.outcome === "3.2.1")?.records,
    ).toBe(0);
    expect(
      progressRows(bundle).find((row) => row.outcome === "3.2.6")?.records,
    ).toBe(1);
  });

  it("exports progress v5, explicitly migrates v1–v4 with empty later families, and accepts a direct living v1 envelope", () => {
    const current = JSON.parse(
      exportProgressBundle({ microscope: [], classification: [], living: [] }),
    ) as { version: number; bundles: Record<string, unknown> };
    expect(current.version).toBe(5);
    const v4 = structuredClone(current);
    delete v4.bundles.dossier;
    v4.version = 4;
    expect(parseProgressImport(JSON.stringify(v4))).toMatchObject({
      source: "progress-v4",
      bundle: { dossier: [] },
    });
    const v3 = structuredClone(v4);
    delete v3.bundles.preparedSlides;
    v3.version = 3;
    expect(parseProgressImport(JSON.stringify(v3))).toMatchObject({
      source: "progress-v3",
      bundle: { preparedSlides: [] },
    });
    const v2 = structuredClone(v3);
    delete v2.bundles.cells;
    v2.version = 2;
    expect(parseProgressImport(JSON.stringify(v2))).toMatchObject({
      source: "progress-v2",
      bundle: { cells: [] },
    });
    delete current.bundles.living;
    delete current.bundles.cells;
    delete current.bundles.preparedSlides;
    delete current.bundles.dossier;
    current.version = 1;
    expect(parseProgressImport(JSON.stringify(current))).toMatchObject({
      source: "progress-v1",
      bundle: { living: [], cells: [] },
    });
    const sort = createLivingEvidenceRecord(
      "case-sort",
      createCaseSortEvidenceResponse(
        LIVING_CASES.map((item) => ({
          caseId: item.id,
          classification: item.classification,
        })),
      ),
    );
    expect(parseProgressImport(exportLivingEvidence([sort]))).toMatchObject({
      source: "living",
      bundle: { living: [sort] },
    });
    expect(parseProgressImport(exportPreparedSlidesEvidence([]))).toMatchObject(
      { source: "prepared-slides", bundle: { preparedSlides: [] } },
    );
  });
});
