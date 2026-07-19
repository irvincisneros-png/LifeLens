"use client";

import { useEffect, useState } from "react";
import { CellModelExplorer } from "@/src/components/CellModelExplorer";
import {
  CELL_COMPARE_REVIEW,
  CELL_COMPARE_SOURCES,
  CELL_STRUCTURES,
  assessComparisonExplanation,
  assessStructureIdentification,
  createComparisonExplanationResponse,
  createStructureIdentificationResponse,
  type CompareAssessment,
  type Placement,
  type StructureId,
} from "@/src/science/cells/compare-engine";
import {
  appendCellsEvidence,
  createCellsEvidenceRecord,
  readCellsEvidence,
  type CellsEvidenceRecord,
} from "@/src/science/cells/evidence-store";

type Support = "none" | "prompt" | "hint";
const initialPlacements = Object.fromEntries(
  CELL_STRUCTURES.map((item) => [item.id, ""]),
) as Record<StructureId, Placement>;

export function CellCompareWorkspace() {
  const [placements, setPlacements] = useState(initialPlacements);
  const [explanation, setExplanation] = useState("");
  const [limitation, setLimitation] = useState("");
  const [structureAssessment, setStructureAssessment] =
    useState<CompareAssessment | null>(null);
  const [explanationAssessment, setExplanationAssessment] =
    useState<CompareAssessment | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [support, setSupport] = useState<Support>("none");
  const [worked, setWorked] = useState(false);
  const [records, setRecords] = useState<readonly CellsEvidenceRecord[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  useEffect(() => {
    const loaded = readCellsEvidence(
      storage("localStorage"),
      storage("sessionStorage"),
    );
    const frame = requestAnimationFrame(() => {
      setRecords(loaded.records);
      setWarning(loaded.warning);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const draft = () => ({
    explanation,
    limitation,
    supportUsed: support,
    workedExampleSeen: worked,
  });
  const checkStructures = () => {
    const result = assessStructureIdentification({ placements });
    setStructureAssessment(result);
    setMessage(
      result.ok
        ? "Structure identification is supported and can be saved."
        : "Revise the listed structure placements.",
    );
  };
  const checkExplanation = () => {
    const result = assessComparisonExplanation(draft());
    if (result.valid) setAttempts((count) => count + 1);
    setExplanationAssessment(result);
    setMessage(
      result.ok
        ? "Comparison and limitation are supported and can be saved."
        : "Revise the listed comparison boundaries. Help unlocks after each check.",
    );
  };
  const save = (
    kind: "structure-identification" | "comparison-explanation",
  ) => {
    try {
      const response =
        kind === "structure-identification"
          ? createStructureIdentificationResponse(placements)
          : createComparisonExplanationResponse(draft());
      const result = appendCellsEvidence(
        records,
        createCellsEvidenceRecord(kind, response),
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
          ? "That checked response is already saved."
          : `Saved anonymous ${kind === "structure-identification" ? "structure-identification" : "comparison-explanation"} evidence${result.tier === "session" ? " for this browser session" : result.tier === "memory" ? " in this tab only" : " on this device"}.`,
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Evidence was not saved.",
      );
    }
  };
  const resetExplanation = () => {
    setExplanation("");
    setLimitation("");
    setAttempts(0);
    setSupport("none");
    setWorked(false);
    setExplanationAssessment(null);
    setMessage(
      "Unsaved comparison and help history were reset. Saved evidence is unchanged.",
    );
  };
  return (
    <div className="page-shell habitat-workspace">
      <header id="orient" className="page-intro">
        <p className="eyebrow">Outcomes 3.2.2 and 3.2.4 · cell comparison</p>
        <h1 tabIndex={-1} data-route-heading>
          Compare plant and animal cell models
        </h1>
        <p>
          Use two selected typical eukaryotic teaching models. Diagram labels
          are model information, not proof of what is visible in a micrograph.
        </p>
        <p className="review-status" role="status">
          <strong>Sources checked:</strong> {CELL_COMPARE_REVIEW.checkedAt}.
          Human science review is{" "}
          <strong>{CELL_COMPARE_REVIEW.reviewStatus}</strong>.
        </p>
      </header>
      <nav className="rhythm-nav" aria-label="Cell-comparison learning rhythm">
        {[
          "orient",
          "learn",
          "explore",
          "investigate",
          "check",
          "explain",
          "connect",
        ].map((step, index) => (
          <a
            key={step}
            href={`#${step}`}
            data-control-id={`CELL-COMPARE-RHYTHM:${step}`}
          >
            <span>{index + 1}</span>
            {step[0]!.toUpperCase() + step.slice(1)}
          </a>
        ))}
      </nav>
      <section id="learn" className="learning-section">
        <p className="eyebrow">Learn</p>
        <h2>Typical models, not stereotypes</h2>
        <p>
          Both selected models include a membrane, cytoplasm, nucleus containing
          DNA and mitochondria. The selected plant model also includes a cell
          wall, chloroplasts and a large central vacuole. These are model
          occurrences, not claims about every cell.
        </p>
      </section>
      <section id="explore" className="learning-section learning-section-soft">
        <p className="eyebrow">Explore</p>
        <h2>Inspect the claim-level catalogue</h2>
        <table>
          <caption>Semantic structure table</caption>
          <thead>
            <tr>
              <th>Structure</th>
              <th>Selected-model occurrence</th>
              <th>Evidence boundary</th>
            </tr>
          </thead>
          <tbody>
            {CELL_STRUCTURES.map((item) => (
              <tr key={item.id}>
                <th>{item.label}</th>
                <td>
                  {item.occurrence === "both"
                    ? "Both selected models"
                    : "Selected plant model"}
                </td>
                <td>
                  {item.limit ??
                    "A diagram label does not prove visibility in a micrograph."}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <CellModelExplorer />
      </section>
      <section id="investigate" className="learning-section">
        <p className="eyebrow">Investigate</p>
        <h2>Identify shared and selected plant-model structures</h2>
        <fieldset>
          <legend>Place every declared structure</legend>
          {CELL_STRUCTURES.map((item) => (
            <label key={item.id} className="habitat-picker">
              <span>{item.label}</span>
              <select
                aria-label={`${item.label} placement`}
                value={placements[item.id]}
                onChange={(event) => {
                  setPlacements((current) => ({
                    ...current,
                    [item.id]: event.target.value as Placement,
                  }));
                  setStructureAssessment(null);
                }}
                data-control-id={`CELL-COMPARE:${item.id}`}
              >
                <option value="">Choose a placement</option>
                <option value="both">Both selected models</option>
                <option value="plant">Selected plant model</option>
              </select>
            </label>
          ))}
        </fieldset>
        <div className="venn-construction" aria-live="polite">
          <p>
            <strong>Your Venn construction</strong> — the placement selects
            above place structures into these declared regions.
          </p>
          <div>
            <h3>Selected plant model</h3>
            <ul>
              {CELL_STRUCTURES.filter(
                (item) => placements[item.id] === "plant",
              ).map((item) => (
                <li key={item.id}>{item.label}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Both selected models</h3>
            <ul>
              {CELL_STRUCTURES.filter(
                (item) => placements[item.id] === "both",
              ).map((item) => (
                <li key={item.id}>{item.label}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Not yet placed</h3>
            <ul>
              {CELL_STRUCTURES.filter((item) => !placements[item.id]).map(
                (item) => (
                  <li key={item.id}>{item.label}</li>
                ),
              )}
            </ul>
          </div>
        </div>
        <div className="button-row">
          <button
            type="button"
            className="button button-primary"
            onClick={checkStructures}
            data-control-id="CELL-COMPARE:check-structures"
          >
            Check structure identification
          </button>
          <button
            type="button"
            className="button button-secondary"
            disabled={!structureAssessment?.ok}
            onClick={() => save("structure-identification")}
            data-control-id="CELL-COMPARE:save-structures"
          >
            Save structure evidence
          </button>
        </div>
        <Feedback assessment={structureAssessment} />
      </section>
      <section id="check" className="learning-section learning-section-soft">
        <p className="eyebrow">Check</p>
        <h2>Guard against stereotypes</h2>
        <ul>
          <li>
            The selected animal model does not contain chloroplasts or a
            cellulose cell wall.
          </li>
          <li>
            Do not extend a selected teaching model into a claim about every
            plant cell.
          </li>
          <li>
            Plant and animal cells vary in shape; typical diagrams are not fixed
            templates.
          </li>
        </ul>
        <div className="button-row">
          <button
            type="button"
            className="button button-primary"
            onClick={checkExplanation}
            data-control-id="CELL-COMPARE:check-draft"
          >
            Check comparison draft
          </button>
          <button
            type="button"
            className="button button-quiet"
            disabled={attempts < 1}
            onClick={() => setSupport("prompt")}
            data-control-id="CELL-COMPARE:prompt"
          >
            Show prompt
          </button>
          <button
            type="button"
            className="button button-quiet"
            disabled={attempts < 2}
            onClick={() => setSupport("hint")}
            data-control-id="CELL-COMPARE:hint"
          >
            Show hint
          </button>
          <button
            type="button"
            className="button button-quiet"
            disabled={attempts < 3}
            onClick={() => {
              setWorked(true);
              setExplanationAssessment(null);
            }}
            data-control-id="CELL-COMPARE:worked"
          >
            Show practice-only example
          </button>
        </div>
        {support !== "none" && (
          <aside className="model-note">
            <strong>{support === "hint" ? "Hint" : "Prompt"}:</strong> Name one
            shared structure, one selected plant-model structure and what the
            typical diagram cannot establish.
          </aside>
        )}
        {worked && (
          <aside className="worked-example">
            <strong>Practice-only example — cannot be saved:</strong> Both
            models show a membrane and mitochondria. The selected plant model
            also shows a cell wall, but a typical diagram cannot represent every
            cell or prove micrograph visibility.{" "}
            <button
              type="button"
              className="button button-secondary"
              onClick={resetExplanation}
            >
              Reset for an independent comparison
            </button>
          </aside>
        )}
      </section>
      <section id="explain" className="learning-section">
        <p className="eyebrow">Explain</p>
        <h2>Write an evidence-limited comparison</h2>
        <label className="habitat-text">
          Comparison explanation
          <textarea
            maxLength={900}
            value={explanation}
            onChange={(event) => {
              setExplanation(event.target.value);
              setExplanationAssessment(null);
            }}
            data-control-id="CELL-COMPARE:explanation"
            placeholder="Compare shared structures and selected plant-model structures without making universal shape or occurrence claims."
          />
        </label>
        <label className="habitat-text">
          Model limitation
          <textarea
            maxLength={700}
            value={limitation}
            onChange={(event) => {
              setLimitation(event.target.value);
              setExplanationAssessment(null);
            }}
            data-control-id="CELL-COMPARE:limitation"
            placeholder="State why selected typical diagrams cannot describe every cell or prove micrograph visibility."
          />
        </label>
        <div className="button-row">
          <button
            type="button"
            className="button button-primary"
            onClick={checkExplanation}
            data-control-id="CELL-COMPARE:check-explanation"
          >
            Check complete comparison
          </button>
          <button
            type="button"
            className="button button-secondary"
            disabled={worked || !explanationAssessment?.ok}
            onClick={() => save("comparison-explanation")}
            data-control-id="CELL-COMPARE:save-explanation"
          >
            Save comparison evidence
          </button>
          <button
            type="button"
            className="button button-quiet"
            onClick={resetExplanation}
            data-control-id="CELL-COMPARE:reset"
          >
            Reset comparison
          </button>
        </div>
        <Feedback assessment={explanationAssessment} />
      </section>
      <section id="connect" className="learning-section learning-section-soft">
        <p className="eyebrow">Connect</p>
        <h2>Source and saved evidence</h2>
        <p>{CELL_COMPARE_REVIEW.scopeNote}</p>
        <p>
          {
            records.filter(
              (record) =>
                record.kind === "structure-identification" ||
                record.kind === "comparison-explanation",
            ).length
          }{" "}
          valid comparison record(s) saved locally.{" "}
          {warning && <span role="alert">{warning}</span>}
        </p>
        {message && (
          <p role="status" className="progress-message">
            {message}
          </p>
        )}
        <ul>
          {CELL_COMPARE_SOURCES.map((source) => (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>{" "}
              · {source.publisher}; {source.locator}; checked {source.checkedAt}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
function Feedback({ assessment }: { assessment: CompareAssessment | null }) {
  return assessment ? (
    <div
      role="status"
      className={assessment.ok ? "feedback-success" : "feedback-error"}
    >
      <strong>{assessment.ok ? "Supported" : "Not ready"}</strong>
      {assessment.messages.length ? (
        <ul>
          {assessment.messages.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      ) : (
        <p>All declared requirements are met.</p>
      )}
    </div>
  ) : null;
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
