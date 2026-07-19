"use client";

import { useEffect, useState, type CSSProperties } from "react";
import {
  HABITAT_CONDITIONS,
  HABITAT_OBSERVATIONS,
  HABITAT_ORGANISM_INSPECTIONS,
  HABITAT_ORGANISM_DATASET,
  HABITAT_REVIEW,
  HABITAT_SAMPLING_METHODS,
  HABITAT_SOURCES,
  HABITAT_SURVEY_STATIONS,
  assessInvestigation,
  assessReport,
  assessSurvey,
  createHabitatInvestigationResponse,
  createHabitatReportResponse,
  createHabitatSurveyResponse,
  habitatResultRows,
  habitatSourceById,
  HABITAT_MODEL_SEED,
  type HabitatAssessment,
  type HabitatGraphSelection,
  type HabitatOrganismDatasetRecord,
} from "@/src/science/habitat/illawarra-engine";
import {
  appendClassificationEvidence,
  createClassificationEvidenceRecord,
  readClassificationEvidence,
  type ClassificationEvidenceRecord,
} from "@/src/science/classification/evidence-store";

type Support = "none" | "prompt" | "hint";

export function HabitatInvestigationWorkspace() {
  const [conditionIds, setConditionIds] = useState<readonly string[]>([]);
  const [observationIds, setObservationIds] = useState<readonly string[]>([]);
  const [samplingMethod, setSamplingMethod] =
    useState<(typeof HABITAT_SAMPLING_METHODS)[number]["id"]>(
      "observation-point",
    );
  const [stationId, setStationId] =
    useState<(typeof HABITAT_SURVEY_STATIONS)[number]["id"]>("hooka-point");
  const [inspectionId, setInspectionId] =
    useState<(typeof HABITAT_ORGANISM_INSPECTIONS)[number]["id"]>(
      "mangrove-roots",
    );
  const [organismId, setOrganismId] =
    useState<HabitatOrganismDatasetRecord["id"]>("grey-mangrove");
  const [temporaryId, setTemporaryId] = useState("");
  const [structuralFeatures, setStructuralFeatures] = useState("");
  const [microhabitat, setMicrohabitat] = useState("");
  const [organismConditions, setOrganismConditions] = useState("");
  const [behaviourOrForm, setBehaviourOrForm] = useState("");
  const [adaptationEvidence, setAdaptationEvidence] = useState("");
  const [uncertaintyQuestion, setUncertaintyQuestion] = useState("");
  const [method, setMethod] = useState("");
  const [surveyAssessment, setSurveyAssessment] =
    useState<HabitatAssessment | null>(null);
  const [aim, setAim] = useState("");
  const [hypothesis, setHypothesis] = useState("");
  const [independentVariable, setIndependentVariable] = useState("");
  const [dependentVariable, setDependentVariable] = useState("");
  const [controlledVariables, setControlledVariables] = useState("");
  const [safetyBoundary, setSafetyBoundary] = useState("");
  const [graphSelection, setGraphSelection] = useState<HabitatGraphSelection>(
    "not-applicable-fixed-qualitative-source-records",
  );
  const [xAxisLabel, setXAxisLabel] = useState("");
  const [yAxisLabel, setYAxisLabel] = useState("");
  const [pattern, setPattern] = useState("");
  const [improvements, setImprovements] = useState("");
  const [investigationAssessment, setInvestigationAssessment] =
    useState<HabitatAssessment | null>(null);
  const observationId = "mangrove-roots" as const;
  const factorId = "soft-sediment" as const;
  const [claim, setClaim] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [limitation, setLimitation] = useState("");
  const [reportAssessment, setReportAssessment] =
    useState<HabitatAssessment | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [support, setSupport] = useState<Support>("none");
  const [workedExampleSeen, setWorkedExampleSeen] = useState(false);
  const [records, setRecords] = useState<
    readonly ClassificationEvidenceRecord[]
  >([]);
  const [message, setMessage] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  useEffect(() => {
    const loaded = readClassificationEvidence(
      storage("localStorage"),
      storage("sessionStorage"),
    );
    const frame = requestAnimationFrame(() => {
      setRecords(loaded.records);
      setWarning(loaded.warning);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const surveyDraft = () => ({
    site: "hooka-point-mullet-creek" as const,
    conditionIds,
    observationIds,
    method,
  });
  const reportDraft = () => ({
    site: "hooka-point-mullet-creek" as const,
    observationId,
    factorId,
    claim,
    reasoning,
    limitation,
    supportUsed: support,
    workedExampleSeen,
  });
  const investigationDraft = () => ({
    site: "hooka-point-mullet-creek" as const,
    modelSeed: HABITAT_MODEL_SEED,
    repeatRuns: 3 as const,
    conditionIds,
    observationIds,
    organismSurveyRecords: [
      {
        organismId,
        temporaryId,
        acceptedId: HABITAT_ORGANISM_DATASET.find(
          (item) => item.id === organismId,
        )!.acceptedId,
        structuralFeatures,
        microhabitat,
        conditions: organismConditions,
        behaviourOrForm,
        adaptationEvidence,
        uncertaintyQuestion,
      },
    ],
    aim,
    hypothesis,
    independentVariable,
    dependentVariable,
    controlledVariables,
    method,
    safetyBoundary,
    graphSelection,
    xAxisLabel,
    yAxisLabel,
    pattern,
    conclusion: claim,
    limitations: limitation,
    improvements,
  });
  const toggle = (
    collection: readonly string[],
    id: string,
    checked: boolean,
    setter: (next: readonly string[]) => void,
  ) => {
    setter(
      checked ? [...collection, id] : collection.filter((item) => item !== id),
    );
    setSurveyAssessment(null);
  };
  const checkSurvey = () => {
    const next = assessSurvey(surveyDraft());
    setSurveyAssessment(next);
    setMessage(
      next.ok
        ? "The virtual survey is complete and can be saved."
        : "Revise each listed survey requirement before saving.",
    );
  };
  const checkReport = () => {
    const next = assessReport(reportDraft());
    if (next.valid) setAttempts((value) => value + 1);
    setReportAssessment(next);
    setMessage(
      next.ok
        ? "The report makes a cautious feature–condition explanation and can be saved."
        : "Revise each report issue. A prompt unlocks after one attempt, a hint after two, and a practice example after three.",
    );
  };
  const checkInvestigation = () => {
    const next = assessInvestigation(investigationDraft());
    setInvestigationAssessment(next);
    setMessage(
      next.ok
        ? "The complete virtual investigation is ready to save, export or print."
        : "Complete the investigation contract before saving it as one record.",
    );
  };
  const saveSurvey = () =>
    save(
      "habitat-survey",
      () => createHabitatSurveyResponse(surveyDraft()),
      "survey",
    );
  const saveReport = () =>
    save(
      "habitat-report",
      () => createHabitatReportResponse(reportDraft()),
      "report",
    );
  const saveInvestigation = () =>
    save(
      "habitat-investigation",
      () => createHabitatInvestigationResponse(investigationDraft()),
      "complete investigation",
    );
  const save = (
    kind: "habitat-survey" | "habitat-report" | "habitat-investigation",
    response: () => Readonly<Record<string, unknown>>,
    label: string,
  ) => {
    try {
      const result = appendClassificationEvidence(
        records,
        createClassificationEvidenceRecord(
          "habitat",
          kind,
          "3.1.5",
          response(),
        ),
        storage("localStorage"),
        storage("sessionStorage"),
      );
      if (result.tier === "invalid") {
        setMessage(result.warning);
        return;
      }
      setRecords(result.records);
      setWarning(result.warning);
      setMessage(
        result.tier === "duplicate"
          ? `This same checked ${label} is already saved; no duplicate was added.`
          : `Saved anonymous Lake Illawarra ${label} evidence${result.tier === "session" ? " for this browser session" : result.tier === "memory" ? " in this tab only" : " on this device"}.`,
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Evidence was not saved.",
      );
    }
  };
  const resetReport = () => {
    setClaim("");
    setReasoning("");
    setLimitation("");
    setAim("");
    setHypothesis("");
    setIndependentVariable("");
    setDependentVariable("");
    setControlledVariables("");
    setSafetyBoundary("");
    setGraphSelection("not-applicable-fixed-qualitative-source-records");
    setXAxisLabel("");
    setYAxisLabel("");
    setPattern("");
    setImprovements("");
    setTemporaryId("");
    setStructuralFeatures("");
    setMicrohabitat("");
    setOrganismConditions("");
    setBehaviourOrForm("");
    setAdaptationEvidence("");
    setUncertaintyQuestion("");
    setReportAssessment(null);
    setInvestigationAssessment(null);
    setAttempts(0);
    setSupport("none");
    setWorkedExampleSeen(false);
    setMessage(
      "Unsaved investigation entries and help history were reset. Saved evidence is unchanged.",
    );
  };
  const revealWorkedExample = () => {
    setWorkedExampleSeen(true);
    setReportAssessment(null);
    setMessage(
      "Practice-only worked reasoning is open. Saving is disabled until you reset this report for a fresh independent attempt.",
    );
  };
  const saved = records.filter((record) => record.activity === "habitat");
  const selectedStation = HABITAT_SURVEY_STATIONS.find(
    (item) => item.id === stationId,
  )!;
  const selectedMethod = HABITAT_SAMPLING_METHODS.find(
    (item) => item.id === samplingMethod,
  )!;
  const selectedInspection = HABITAT_ORGANISM_INSPECTIONS.find(
    (item) => item.id === inspectionId,
  )!;
  const selectedOrganism = HABITAT_ORGANISM_DATASET.find(
    (item) => item.id === organismId,
  )!;
  const resultRows = habitatResultRows();
  const exportSnapshot = (format: "csv" | "json") => {
    const assessment = assessInvestigation(investigationDraft());
    const snapshot = {
      schema: "lifelens.habitat-investigation-export",
      version: 1,
      exportedAt: new Date().toISOString(),
      anonymous: true,
      validation: { complete: assessment.ok, messages: assessment.messages },
      investigation: investigationDraft(),
      results: resultRows,
    };
    const text =
      format === "json" ? JSON.stringify(snapshot, null, 2) : toCsv(snapshot);
    try {
      downloadText(
        text,
        `lifelens-lake-illawarra-investigation.${format}`,
        format === "json" ? "application/json" : "text/csv",
      );
      setMessage(
        `${format.toUpperCase()} ${assessment.ok ? "investigation" : "working draft"} export downloaded. It contains no name or account data.`,
      );
    } catch {
      setMessage(
        `The ${format.toUpperCase()} export could not be downloaded. Your work remains on this page; use the browser's save/copy tools if needed.`,
      );
    }
  };
  const printInvestigation = () => {
    try {
      window.print();
      setMessage(
        "Opened the browser print view for this investigation. Printing does not save evidence.",
      );
    } catch {
      setMessage(
        "The browser could not open print. Your investigation remains unchanged.",
      );
    }
  };

  return (
    <div className="page-shell habitat-workspace">
      <header
        id="orient"
        className="page-intro"
        aria-labelledby="habitat-title"
      >
        <p className="eyebrow">
          Outcome 3.1.5 · Australian habitat investigation
        </p>
        <h1 id="habitat-title" tabIndex={-1} data-route-heading>
          Investigate adaptations at Lake Illawarra
        </h1>
        <p>
          Use a source-scoped virtual transect at Hooka Point and Mullet Creek.
          Record sourced conditions and observations, then make one cautious
          adaptation explanation. No supplied illustration is organism evidence.
        </p>
        <p className="review-status" role="status">
          <strong>Sources checked:</strong> {HABITAT_REVIEW.checkedAt}. Human
          science review is <strong>{HABITAT_REVIEW.reviewStatus}</strong>.
        </p>
      </header>
      <nav className="rhythm-nav" aria-label="Habitat learning rhythm">
        {(
          [
            "orient",
            "learn",
            "explore",
            "investigate",
            "check",
            "explain",
            "connect",
          ] as const
        ).map((step, index) => (
          <a
            href={`#${step}`}
            key={step}
            data-control-id={`HAB-RHYTHM:${step}`}
          >
            <span>{index + 1}</span>
            {step[0]!.toUpperCase() + step.slice(1)}
          </a>
        ))}
      </nav>
      <section
        id="learn"
        className="learning-section"
        aria-labelledby="habitat-learn"
      >
        <p className="eyebrow">Learn</p>
        <h2 id="habitat-learn">Adaptation is not a choice an organism makes</h2>
        <div className="taxonomy-rule-grid">
          <article>
            <h3>Feature + condition</h3>
            <p>
              Describe an inherited feature, then explain how it can help in a
              named condition. Avoid “it changed because it needed to”.
            </p>
          </article>
          <article>
            <h3>Evidence is bounded</h3>
            <p>
              A visible feature supports an observation. It does not prove that
              every individual has it, or that it guarantees survival.
            </p>
          </article>
          <article>
            <h3>Conditions change</h3>
            <p>
              Tides, salinity, sediment and catchment inputs can vary. A
              snapshot is not a full seasonal survey.
            </p>
          </article>
        </div>
      </section>
      <section
        id="explore"
        className="learning-section learning-section-soft"
        aria-labelledby="habitat-explore"
      >
        <p className="eyebrow">Explore</p>
        <h2 id="habitat-explore">
          Survey the declared Hooka Point → Mullet Creek route
        </h2>
        <p id="habitat-panorama-description">
          This panoramic spatial organiser is deliberately atmospheric only. The
          selectable stations and inspection cards below are text-based,
          source-linked records—not generated organism evidence.
        </p>
        <div
          className="habitat-panorama"
          aria-describedby="habitat-panorama-description"
        >
          <div className="habitat-panorama-water" />
          <div className="habitat-panorama-reeds" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          {HABITAT_SURVEY_STATIONS.map((station, index) => (
            <button
              key={station.id}
              type="button"
              className="habitat-hotspot"
              style={
                {
                  "--station-x": `${18 + index * 36}%`,
                  "--station-y": `${index === 1 ? 38 : 54}%`,
                } as CSSProperties
              }
              aria-pressed={stationId === station.id}
              onClick={() => setStationId(station.id)}
              data-control-id={`HAB-STATION:${station.id}`}
            >
              <span>{index + 1}</span>
              {station.title}
            </button>
          ))}
        </div>
        <div className="habitat-survey-tools">
          <fieldset>
            <legend>Choose a virtual sampling organiser</legend>
            {HABITAT_SAMPLING_METHODS.map((method) => (
              <label key={method.id}>
                <input
                  type="radio"
                  name="sampling-method"
                  checked={samplingMethod === method.id}
                  onChange={() => setSamplingMethod(method.id)}
                  data-control-id={`HAB-METHOD:${method.id}`}
                />{" "}
                <strong>{method.label}</strong>
              </label>
            ))}
          </fieldset>
          <article className="habitat-inspection-card" aria-live="polite">
            <p className="eyebrow">Current method</p>
            <h3>
              {selectedMethod.label}: {selectedStation.title}
            </h3>
            <p>{selectedMethod.use}</p>
            <p>
              <strong>Station:</strong> {selectedStation.location}.{" "}
              {selectedStation.focus}
            </p>
            <p className="model-note">
              <strong>Limit:</strong> {selectedMethod.limit}
            </p>
            <Sources ids={selectedStation.sourceIds} />
          </article>
        </div>
        <div className="habitat-inspection-grid">
          <label className="pair-selector">
            <span>Inspect a local organism or plant-community record</span>
            <select
              aria-label="Habitat organism inspection"
              value={inspectionId}
              onChange={(event) =>
                setInspectionId(event.target.value as typeof inspectionId)
              }
              data-control-id="HAB-INSPECT:organism"
            >
              {HABITAT_ORGANISM_INSPECTIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <article className="habitat-inspection-card" aria-live="polite">
            <p className="eyebrow">{selectedInspection.category}</p>
            <h3>{selectedInspection.title}</h3>
            <p>{selectedInspection.evidence}</p>
            <p className="model-note">
              <strong>Evidence boundary:</strong> {selectedInspection.limit}
            </p>
            <Sources ids={selectedInspection.sourceIds} />
          </article>
        </div>
        <section className="habitat-organism-survey" aria-labelledby="organism-survey-title">
          <p className="eyebrow">Species-level organism survey</p>
          <h3 id="organism-survey-title">Separate what is shown, sourced and still uncertain</h3>
          <p>
            Choose one reviewed teaching record. Its original schematic is a
            data-native form diagram—not a photograph, field observation or
            identification result. The atmospheric panorama above supplies no
            organism evidence.
          </p>
          <label className="pair-selector">
            <span>Teaching record</span>
            <select
              value={organismId}
              onChange={(event) => {
                setOrganismId(event.target.value as typeof organismId);
                setTemporaryId("");
                setStructuralFeatures("");
                setMicrohabitat("");
                setOrganismConditions("");
                setBehaviourOrForm("");
                setAdaptationEvidence("");
                setUncertaintyQuestion("");
                setInvestigationAssessment(null);
              }}
              data-control-id="HAB-ORGANISM:record"
            >
              {HABITAT_ORGANISM_DATASET.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.commonName} — {item.acceptedId}
                </option>
              ))}
            </select>
          </label>
          <div className="habitat-inspection-grid">
            <OrganismTeachingDiagram record={selectedOrganism} />
            <article className="habitat-inspection-card">
              <h4>{selectedOrganism.commonName}</h4>
              <p><strong>Temporary reference ID:</strong> {selectedOrganism.temporaryId}</p>
              <p><strong>Accepted ID:</strong> <i>{selectedOrganism.acceptedId}</i></p>
              <p><strong>Observable structure:</strong> {selectedOrganism.structuralFeatures}</p>
              <p><strong>Microhabitat:</strong> {selectedOrganism.microhabitat}</p>
              <p><strong>Conditions:</strong> {selectedOrganism.conditions}</p>
              <p><strong>Behaviour or form shown:</strong> {selectedOrganism.behaviourOrForm}</p>
              <p><strong>Adaptation evidence boundary:</strong> {selectedOrganism.adaptationEvidence}</p>
              <p><strong>Uncertainty:</strong> {selectedOrganism.uncertainty}</p>
              <Sources ids={selectedOrganism.sourceIds} />
            </article>
          </div>
          <div className="habitat-contract-grid">
            <label>Temporary ID
              <input value={temporaryId} onChange={(event) => { setTemporaryId(event.target.value); setInvestigationAssessment(null); }} data-control-id="HAB-ORGANISM:temporary-id" />
            </label>
            <label>Accepted ID
              <input value={selectedOrganism.acceptedId} readOnly aria-describedby="accepted-id-note" data-control-id="HAB-ORGANISM:accepted-id" />
              <small id="accepted-id-note">Pinned to the cited authoritative record; changing teaching records resets this survey draft.</small>
            </label>
            <SurveyField label="Observable structural features" value={structuralFeatures} setValue={setStructuralFeatures} control="structure" onDirty={() => setInvestigationAssessment(null)} />
            <SurveyField label="Microhabitat" value={microhabitat} setValue={setMicrohabitat} control="microhabitat" onDirty={() => setInvestigationAssessment(null)} />
            <SurveyField label="Environmental conditions" value={organismConditions} setValue={setOrganismConditions} control="conditions" onDirty={() => setInvestigationAssessment(null)} />
            <SurveyField label="Behaviour or form shown" value={behaviourOrForm} setValue={setBehaviourOrForm} control="behaviour-form" onDirty={() => setInvestigationAssessment(null)} />
            <SurveyField label="Adaptation evidence and its boundary" value={adaptationEvidence} setValue={setAdaptationEvidence} control="adaptation" onDirty={() => setInvestigationAssessment(null)} wide />
            <SurveyField label="Uncertainty or next question" value={uncertaintyQuestion} setValue={setUncertaintyQuestion} control="uncertainty" onDirty={() => setInvestigationAssessment(null)} wide />
          </div>
        </section>
        <p className="model-note">
          <strong>Method boundary:</strong> This virtual survey route does not
          measure salinity, test sediment oxygen, identify an organism from a
          photograph or replace supervised fieldwork.
        </p>
      </section>
      <section
        id="investigate"
        className="learning-section"
        aria-labelledby="habitat-investigate"
      >
        <p className="eyebrow">Investigate</p>
        <h2 id="habitat-investigate">Build your observation table</h2>
        <fieldset className="habitat-picker">
          <legend>Choose at least three sourced conditions</legend>
          {HABITAT_CONDITIONS.map((item) => (
            <label key={item.id}>
              <input
                type="checkbox"
                checked={conditionIds.includes(item.id)}
                onChange={(event) =>
                  toggle(
                    conditionIds,
                    item.id,
                    event.target.checked,
                    setConditionIds,
                  )
                }
                data-control-id={`HAB-CONDITION:${item.id}`}
              />
              <span>
                <strong>{item.label}</strong> — {item.evidence}{" "}
                <Sources ids={item.sourceIds} />
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="habitat-picker">
          <legend>Choose at least two sourced observations</legend>
          {HABITAT_OBSERVATIONS.map((item) => (
            <label key={item.id}>
              <input
                type="checkbox"
                checked={observationIds.includes(item.id)}
                onChange={(event) =>
                  toggle(
                    observationIds,
                    item.id,
                    event.target.checked,
                    setObservationIds,
                  )
                }
                data-control-id={`HAB-OBSERVATION:${item.id}`}
              />
              <span>
                <strong>{item.title}</strong> — {item.observation}
                <em>{item.note}</em>
                <Sources ids={item.sourceIds} />
              </span>
            </label>
          ))}
        </fieldset>
        <label className="habitat-text">
          <span>Virtual observation method</span>
          <textarea
            value={method}
            maxLength={700}
            onChange={(event) => {
              setMethod(event.target.value);
              setSurveyAssessment(null);
            }}
            placeholder="Describe the observation points, what you recorded, and how you would avoid treating absence in one snapshot as absence from the habitat."
            data-control-id="HAB-SURVEY:method"
          />
        </label>
        <div className="button-row">
          <button
            type="button"
            className="button button-primary"
            onClick={checkSurvey}
            data-control-id="HAB-SURVEY:check"
          >
            Check survey
          </button>
          <button
            type="button"
            className="button button-secondary"
            disabled={!surveyAssessment?.ok}
            onClick={saveSurvey}
            data-control-id="HAB-SURVEY:save"
          >
            Save checked survey
          </button>
        </div>
        <Feedback assessment={surveyAssessment} />
      </section>
      <section
        className="learning-section habitat-investigation-contract"
        aria-labelledby="habitat-contract"
      >
        <p className="eyebrow">Investigation contract</p>
        <h2 id="habitat-contract">
          Plan a repeatable, bounded virtual observation investigation
        </h2>
        <p>
          This is a source-record investigation, not a field experiment. The
          supplied model is deterministic: three repeats use seed{" "}
          <code>{HABITAT_MODEL_SEED}</code> and return the same fixed source
          cards. No variability, abundance, salinity or sediment-oxygen
          measurement is modelled.
        </p>
        <div className="habitat-contract-grid">
          <label>
            Aim
            <textarea
              value={aim}
              maxLength={700}
              onChange={(event) => {
                setAim(event.target.value);
                setInvestigationAssessment(null);
              }}
              placeholder="State what the Lake Illawarra virtual source-record investigation will examine."
              data-control-id="HAB-INVESTIGATION:aim"
            />
          </label>
          <label>
            Testable if–then hypothesis
            <textarea
              value={hypothesis}
              maxLength={700}
              onChange={(event) => {
                setHypothesis(event.target.value);
                setInvestigationAssessment(null);
              }}
              placeholder="If the supplied mangrove aerial-root record is examined, then it will be linked with waterlogged or soft sediment in this fixed model."
              data-control-id="HAB-INVESTIGATION:hypothesis"
            />
          </label>
          <label>
            Independent variable / comparison category
            <textarea
              value={independentVariable}
              maxLength={700}
              onChange={(event) => {
                setIndependentVariable(event.target.value);
                setInvestigationAssessment(null);
              }}
              placeholder="Name the supplied record or feature category compared; do not imply a manipulated organism variable."
              data-control-id="HAB-INVESTIGATION:iv"
            />
          </label>
          <label>
            Dependent variable / recorded outcome
            <textarea
              value={dependentVariable}
              maxLength={700}
              onChange={(event) => {
                setDependentVariable(event.target.value);
                setInvestigationAssessment(null);
              }}
              placeholder="Name the feature–condition link recorded, not organism abundance, survival or a measurement."
              data-control-id="HAB-INVESTIGATION:dv"
            />
          </label>
          <label className="contract-wide">
            Controlled variables and evidence boundary
            <textarea
              value={controlledVariables}
              maxLength={1000}
              onChange={(event) => {
                setControlledVariables(event.target.value);
                setInvestigationAssessment(null);
              }}
              placeholder="State the fixed source set/version, declared route/stations and the same qualitative evidence boundary used for every repeat."
              data-control-id="HAB-INVESTIGATION:controls"
            />
          </label>
          <article className="contract-wide model-note">
            <strong>Method and repeat rule</strong>
            <p>
              Use the virtual observation method entered above. Three repeats
              use the same fixed seed and source cards; that reproducibility is
              not biological variability.
            </p>
          </article>
          <label className="contract-wide">
            Safety and fieldwork boundary
            <textarea
              value={safetyBoundary}
              maxLength={1000}
              onChange={(event) => {
                setSafetyBoundary(event.target.value);
                setInvestigationAssessment(null);
              }}
              placeholder="State public-access and teacher/supervision limits for any future fieldwork, and that this virtual activity does not replace fieldwork."
              data-control-id="HAB-INVESTIGATION:safety"
            />
          </label>
        </div>
        <h3>Results: fixed source-record table</h3>
        <div className="table-scroll">
          <table>
            <caption>
              Three deterministic repeats of the same model: qualitative source
              records only
            </caption>
            <thead>
              <tr>
                <th scope="col">Repeat</th>
                <th scope="col">Station</th>
                <th scope="col">Supplied record</th>
                <th scope="col">Environmental link</th>
                <th scope="col">Measured value</th>
                <th scope="col">Unit</th>
              </tr>
            </thead>
            <tbody>
              {resultRows.map((row) => (
                <tr key={`${row.repeat}-${row.station}`}>
                  <td>{row.repeat}</td>
                  <th scope="row">{row.station}</th>
                  <td>{row.suppliedRecord}</td>
                  <td>{row.environmentalLink}</td>
                  <td>{row.measuredValue}</td>
                  <td>{row.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <fieldset className="habitat-graph-choice">
          <legend>Graph selection</legend>
          <label>
            <input
              type="radio"
              checked={
                graphSelection ===
                "not-applicable-fixed-qualitative-source-records"
              }
              onChange={() => {
                setGraphSelection(
                  "not-applicable-fixed-qualitative-source-records",
                );
                setXAxisLabel("");
                setYAxisLabel("");
                setInvestigationAssessment(null);
              }}
              data-control-id="HAB-INVESTIGATION:graph-na"
            />{" "}
            No graph is scientifically appropriate: these are fixed qualitative
            source records with no measured numerical variable or unit.
          </label>
          <label>
            <input
              type="radio"
              checked={graphSelection === "source-record-link-count"}
              onChange={() => {
                setGraphSelection("source-record-link-count");
                setInvestigationAssessment(null);
              }}
              data-control-id="HAB-INVESTIGATION:graph-records"
            />{" "}
            Source-record inventory graph only (not a graph of organisms,
            abundance or field measurements).
          </label>
        </fieldset>
        {graphSelection === "source-record-link-count" && (
          <div className="habitat-contract-grid">
            <label>
              X-axis label
              <input
                value={xAxisLabel}
                onChange={(event) => {
                  setXAxisLabel(event.target.value);
                  setInvestigationAssessment(null);
                }}
                placeholder="Supplied record category"
                data-control-id="HAB-INVESTIGATION:x-axis"
              />
            </label>
            <label>
              Y-axis label with unit
              <input
                value={yAxisLabel}
                onChange={(event) => {
                  setYAxisLabel(event.target.value);
                  setInvestigationAssessment(null);
                }}
                placeholder="Number of supplied records (records)"
                data-control-id="HAB-INVESTIGATION:y-axis"
              />
            </label>
          </div>
        )}
        <label className="habitat-text">
          Pattern interpretation
          <textarea
            value={pattern}
            maxLength={1000}
            onChange={(event) => {
              setPattern(event.target.value);
              setInvestigationAssessment(null);
            }}
            placeholder="Interpret the qualitative source-record pattern without claiming organism counts, abundance or causal proof."
            data-control-id="HAB-INVESTIGATION:pattern"
          />
        </label>
        <label className="habitat-text">
          Improvements
          <textarea
            value={improvements}
            maxLength={1000}
            onChange={(event) => {
              setImprovements(event.target.value);
              setInvestigationAssessment(null);
            }}
            placeholder="Suggest a supervised field method with measured, replicated sampling that could improve the evidence."
            data-control-id="HAB-INVESTIGATION:improvements"
          />
        </label>
        <div className="button-row">
          <button
            type="button"
            className="button button-primary"
            onClick={checkInvestigation}
            data-control-id="HAB-INVESTIGATION:check"
          >
            Check complete investigation
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => exportSnapshot("csv")}
            data-control-id="HAB-INVESTIGATION:export-csv"
          >
            Download CSV
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => exportSnapshot("json")}
            data-control-id="HAB-INVESTIGATION:export-json"
          >
            Download JSON
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={printInvestigation}
            data-control-id="HAB-INVESTIGATION:print"
          >
            Print investigation
          </button>
        </div>
        <Feedback assessment={investigationAssessment} />
        <section
          className="print-only habitat-print-summary"
          aria-label="Printable investigation record"
        >
          <h3>Investigation record</h3>
          <dl>
            <dt>Aim</dt>
            <dd>{aim || "Not entered"}</dd>
            <dt>Hypothesis</dt>
            <dd>{hypothesis || "Not entered"}</dd>
            <dt>Independent variable / comparison category</dt>
            <dd>{independentVariable || "Not entered"}</dd>
            <dt>Dependent variable / recorded outcome</dt>
            <dd>{dependentVariable || "Not entered"}</dd>
            <dt>Controlled variables</dt>
            <dd>{controlledVariables || "Not entered"}</dd>
            <dt>Safety / fieldwork boundary</dt>
            <dd>{safetyBoundary || "Not entered"}</dd>
            <dt>Organism survey record</dt>
            <dd>
              Temporary ID: {temporaryId || "Not entered"}; accepted ID: {selectedOrganism.acceptedId};
              observable structure: {structuralFeatures || "Not entered"}; microhabitat: {microhabitat || "Not entered"};
              conditions: {organismConditions || "Not entered"}; behaviour/form shown: {behaviourOrForm || "Not entered"};
              adaptation evidence: {adaptationEvidence || "Not entered"}; uncertainty/question: {uncertaintyQuestion || "Not entered"}.
            </dd>
            <dt>Graph selection</dt>
            <dd>
              {graphSelection ===
              "not-applicable-fixed-qualitative-source-records"
                ? "No graph: fixed qualitative source records have no measured numerical variable or unit."
                : `${xAxisLabel || "Unlabelled x-axis"}; ${yAxisLabel || "Unlabelled y-axis"}`}
            </dd>
            <dt>Pattern</dt>
            <dd>{pattern || "Not entered"}</dd>
            <dt>Conclusion</dt>
            <dd>{claim || "Not entered"}</dd>
            <dt>Limitations</dt>
            <dd>{limitation || "Not entered"}</dd>
            <dt>Improvements</dt>
            <dd>{improvements || "Not entered"}</dd>
          </dl>
        </section>
      </section>
      <section
        id="check"
        className="learning-section learning-section-soft"
        aria-labelledby="habitat-check"
      >
        <p className="eyebrow">Check</p>
        <h2 id="habitat-check">
          Use the one adaptation link this evidence supports
        </h2>
        <p>
          This report is intentionally bounded: mangrove pneumatophores (aerial
          roots) in oxygen-poor, soft sediment. Other habitat observations are
          valuable survey records, but they are not assessed as adaptation
          explanations in this version.
        </p>
        <div className="button-row">
          <button
            type="button"
            className="button button-primary"
            onClick={checkReport}
            data-control-id="HAB-REPORT:check"
          >
            Check report draft
          </button>
          <button
            type="button"
            className="button button-quiet"
            disabled={attempts < 1}
            onClick={() =>
              setSupport((current) => (current === "none" ? "prompt" : current))
            }
            data-control-id="HAB-HELP:prompt"
          >
            Show prompt
          </button>
          <button
            type="button"
            className="button button-quiet"
            disabled={attempts < 2}
            onClick={() => setSupport("hint")}
            data-control-id="HAB-HELP:hint"
          >
            Show hint
          </button>
          <button
            type="button"
            className="button button-quiet"
            disabled={attempts < 3}
            onClick={revealWorkedExample}
            data-control-id="HAB-HELP:worked"
          >
            Show practice-only example
          </button>
        </div>
        {support !== "none" && (
          <aside className="model-note">
            <strong>{support === "hint" ? "Hint" : "Prompt"}:</strong> Name
            mangrove pneumatophores/aerial roots and oxygen-poor soft sediment.
            Use “can help” rather than “proves” or “always”.
          </aside>
        )}
        {workedExampleSeen && (
          <aside className="worked-example">
            <strong>Practice-only example — cannot be saved:</strong> Mangrove
            aerial roots can help gas exchange when sediment is waterlogged and
            low in oxygen. A virtual snapshot cannot measure oxygen or show
            every root at every tide.{" "}
            <button
              className="button button-secondary"
              type="button"
              onClick={resetReport}
            >
              Reset for a fresh independent report
            </button>
          </aside>
        )}
      </section>
      <section
        id="explain"
        className="learning-section"
        aria-labelledby="habitat-explain"
      >
        <p className="eyebrow">Explain · scientific report</p>
        <h2 id="habitat-explain">Write one cautious adaptation report</h2>
        <div className="cer-form">
          <p className="cer-wide model-note">
            <strong>Selected evidence link:</strong> mangrove pneumatophores
            (aerial roots) ↔ oxygen-poor, soft sediment. This selection is fixed
            because it is the only adaptation explanation currently supported by
            the reviewed source set.
          </p>
          <label className="cer-wide">
            Claim
            <textarea
              value={claim}
              maxLength={700}
              onChange={(event) => {
                setClaim(event.target.value);
                setReportAssessment(null);
              }}
              placeholder="State a cautious claim about mangrove pneumatophores/aerial roots in soft sediment."
              data-control-id="HAB-REPORT:claim"
            />
          </label>
          <label className="cer-wide">
            Reasoning
            <textarea
              value={reasoning}
              maxLength={2000}
              onChange={(event) => {
                setReasoning(event.target.value);
                setReportAssessment(null);
              }}
              placeholder="Explain how mangrove pneumatophores/aerial roots can help in oxygen-poor, soft sediment. Use your own words."
              data-control-id="HAB-REPORT:reasoning"
            />
          </label>
          <label className="cer-wide">
            Limitation
            <textarea
              value={limitation}
              maxLength={700}
              onChange={(event) => {
                setLimitation(event.target.value);
                setReportAssessment(null);
              }}
              placeholder="State what this virtual snapshot cannot establish or measure."
              data-control-id="HAB-REPORT:limitation"
            />
          </label>
        </div>
        <div className="button-row">
          <button
            type="button"
            className="button button-primary"
            onClick={checkReport}
            data-control-id="HAB-REPORT:check-explain"
          >
            Check complete report
          </button>
          <button
            type="button"
            className="button button-secondary"
            disabled={workedExampleSeen || !reportAssessment?.ok}
            onClick={saveReport}
            data-control-id="HAB-REPORT:save"
          >
            Save checked report
          </button>
          <button
            type="button"
            className="button button-primary"
            disabled={workedExampleSeen || !investigationAssessment?.ok}
            onClick={saveInvestigation}
            data-control-id="HAB-INVESTIGATION:save"
          >
            Save complete investigation
          </button>
          <button
            type="button"
            className="button button-quiet"
            onClick={resetReport}
            data-control-id="HAB-REPORT:reset"
          >
            Reset report
          </button>
        </div>
        <Feedback assessment={reportAssessment} />
      </section>
      <section
        id="connect"
        className="learning-section learning-section-soft"
        aria-labelledby="habitat-connect"
      >
        <p className="eyebrow">Connect</p>
        <h2 id="habitat-connect">Use sources and limits honestly</h2>
        <p>{HABITAT_REVIEW.scopeNote}</p>
        <p>
          {saved.length} validated habitat record{saved.length === 1 ? "" : "s"}{" "}
          saved locally. {warning && <span role="alert">{warning}</span>}
        </p>
        {message && (
          <p className="progress-message" role="status">
            {message}
          </p>
        )}
        <h3>Source register</h3>
        <ul className="habitat-sources">
          {HABITAT_SOURCES.map((source) => (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>{" "}
              · {source.publisher} · {source.publishedOrUpdated}; locator:{" "}
              {source.locator}; basis:{" "}
              {source.evidenceBasis.replaceAll("-", " ")} · checked{" "}
              {source.checkedAt}
            </li>
          ))}
        </ul>
        <p>
          Review all saved evidence in <a href="/progress" data-control-id="CONTEXT-LINK:habitat-progress">My evidence</a>.
        </p>
      </section>
    </div>
  );
}

function Sources({ ids }: { ids: readonly string[] }) {
  return (
    <small className="source-line">
      Sources:{" "}
      {ids.map((id, index) => {
        const source = habitatSourceById(id)!;
        return (
          <span key={id}>
            {index ? ", " : ""}
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.publisher}
            </a>
          </span>
        );
      })}
    </small>
  );
}
function SurveyField({
  label,
  value,
  setValue,
  control,
  onDirty,
  wide = false,
}: {
  label: string;
  value: string;
  setValue: (value: string) => void;
  control: string;
  onDirty: () => void;
  wide?: boolean;
}) {
  return (
    <label className={wide ? "contract-wide" : undefined}>
      {label}
      <textarea
        value={value}
        maxLength={900}
        onChange={(event) => {
          setValue(event.target.value);
          onDirty();
        }}
        data-control-id={`HAB-ORGANISM:${control}`}
      />
    </label>
  );
}

function OrganismTeachingDiagram({
  record,
}: {
  record: HabitatOrganismDatasetRecord;
}) {
  return (
    <figure className="habitat-inspection-card">
      <svg
        viewBox="0 0 360 220"
        role="img"
        aria-label={`${record.commonName} teaching schematic. ${record.structuralFeatures} This is an original explanatory form diagram, not organism evidence or an identification image.`}
      >
        <rect x="1" y="1" width="358" height="218" rx="18" fill="#eef7f3" stroke="#325b55" />
        {record.id === "grey-mangrove" && (
          <>
            <path d="M70 145 C110 120 145 92 190 52 M144 94 C115 75 95 62 70 55 M166 74 C205 72 230 58 256 42" fill="none" stroke="#5b4432" strokeWidth="10" strokeLinecap="round" />
            <g fill="#5b8f68" stroke="#325b55" strokeWidth="2"><ellipse cx="67" cy="52" rx="24" ry="10" transform="rotate(18 67 52)"/><ellipse cx="260" cy="40" rx="25" ry="10" transform="rotate(-16 260 40)"/><ellipse cx="211" cy="68" rx="24" ry="10"/><ellipse cx="112" cy="75" rx="24" ry="10" transform="rotate(20 112 75)"/></g>
            <path d="M25 173 H335" stroke="#96714d" strokeWidth="8" />
            {[45,82,122,165,212,258,304].map((x) => <path key={x} d={`M${x} 171 v-35`} stroke="#735a3f" strokeWidth="5" strokeLinecap="round" />)}
            <text x="180" y="205" textAnchor="middle" fontSize="13">pencil-like aerial roots shown above sediment</text>
          </>
        )}
        {record.id === "swamp-oak" && (
          <>
            <path d="M50 175 C115 135 170 100 300 42" fill="none" stroke="#684b35" strokeWidth="12" strokeLinecap="round" />
            {[95,135,175,215,255].map((x, index) => <g key={x}><path d={`M${x} ${150-index*20} q-8 -55 ${10-index*2} -92`} fill="none" stroke="#4d8062" strokeWidth="5"/><path d={`M${x+8} ${120-index*17} q35 -30 58 -42`} fill="none" stroke="#4d8062" strokeWidth="4" strokeDasharray="10 4"/></g>)}
            <ellipse cx="238" cy="93" rx="17" ry="22" fill="#846447" stroke="#4a392c" strokeWidth="3" />
            <text x="180" y="205" textAnchor="middle" fontSize="13">jointed branchlets and cone-like form</text>
          </>
        )}
        {record.id === "little-tern" && (
          <>
            <path d="M78 126 Q150 44 190 108 Q225 50 304 119 Q238 102 204 141 L222 169 L183 151 L154 171 L166 140 Q127 102 78 126Z" fill="#f8f5e9" stroke="#334c5c" strokeWidth="4" />
            <circle cx="188" cy="112" r="4" fill="#243742" />
            <path d="M198 117 l25 8 -23 7" fill="#d6a542" stroke="#70551f" strokeWidth="2" />
            <text x="180" y="205" textAnchor="middle" fontSize="13">pointed-wing flight form; colours are not diagnostic</text>
          </>
        )}
      </svg>
      <figcaption>
        <strong>Original data-native teaching schematic.</strong> Not to scale;
        not a photograph, field observation, diagnostic key or evidence of
        presence. Equivalent structural description appears beside it.
      </figcaption>
    </figure>
  );
}
function Feedback({ assessment }: { assessment: HabitatAssessment | null }) {
  return assessment ? (
    <div
      className={`taxonomy-feedback ${assessment.ok ? "is-valid" : "is-invalid"}`}
      role="status"
    >
      <h3>{assessment.ok ? "Checked and ready to save" : "Revision needed"}</h3>
      {assessment.ok ? (
        <p>The response meets the current evidence requirements.</p>
      ) : (
        <ul>
          {assessment.messages.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  ) : null;
}
function toCsv(snapshot: Readonly<Record<string, unknown>>): string {
  const investigation = snapshot.investigation as Record<string, unknown>;
  const results = snapshot.results as readonly Record<string, unknown>[];
  const metadata = Object.entries(investigation).flatMap(([field, value]) => {
    if (field === "organismSurveyRecords" && Array.isArray(value))
      return value.flatMap((record, index) =>
        Object.entries(record as Record<string, unknown>).map(([recordField, recordValue]) => [
          `organism-survey-${index + 1}`,
          recordField,
          String(recordValue),
        ]),
      );
    return [[
      "investigation",
      field,
      Array.isArray(value) ? value.join(" | ") : String(value),
    ]];
  });
  const header = ["section", "field", "value"];
  const resultRows = results.flatMap((row, index) =>
    Object.entries(row).map(([field, value]) => [
      `result-${index + 1}`,
      field,
      String(value),
    ]),
  );
  return [header, ...metadata, ...resultRows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

function downloadText(text: string, name: string, type: string): void {
  const url = URL.createObjectURL(
    new Blob([text], { type: `${type};charset=utf-8` }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function storage(kind: "localStorage" | "sessionStorage"): Storage {
  try {
    return window[kind];
  } catch {
    const fail = () => {
      throw new Error("storage unavailable");
    };
    return {
      getItem: fail,
      setItem: fail,
      removeItem: fail,
    } as unknown as Storage;
  }
}
