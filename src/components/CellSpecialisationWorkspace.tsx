"use client";
import { useEffect, useState } from "react";
import {
  CELL_SPECIALISATION_REVIEW,
  CELL_SPECIALISATION_SOURCES,
  SPECIALISED_CELLS,
  assessSpecialisationExplanation,
  assessSpecialisationMap,
  createSpecialisationExplanationResponse,
  createSpecialisationMapResponse,
  type SpecialisedCellId,
} from "@/src/science/cells/specialisation-engine";
import {
  appendCellsEvidence,
  createCellsEvidenceRecord,
  readCellsEvidence,
  type CellsEvidenceRecord,
} from "@/src/science/cells/evidence-store";
const blank = Object.fromEntries(
  SPECIALISED_CELLS.map((x) => [x.id, ""]),
) as Record<SpecialisedCellId, string>;
export function CellSpecialisationWorkspace() {
  const [links, setLinks] = useState(blank),
    [mapOk, setMapOk] = useState(false),
    [caseId, setCaseId] = useState<SpecialisedCellId | "">(""),
    [explanation, setExplanation] = useState(""),
    [divisionOfLabour, setDivisionOfLabour] = useState(""),
    [limitation, setLimitation] = useState(""),
    [attempts, setAttempts] = useState(0),
    [support, setSupport] = useState<"none" | "prompt" | "hint">("none"),
    [worked, setWorked] = useState(false),
    [explanationOk, setExplanationOk] = useState(false),
    [records, setRecords] = useState<readonly CellsEvidenceRecord[]>([]),
    [message, setMessage] = useState("");
  useEffect(() => {
    const loaded = readCellsEvidence(
      storage("localStorage"),
      storage("sessionStorage"),
    );
    const frame = requestAnimationFrame(() => {
      setRecords(loaded.records);
      setMessage(loaded.warning ?? "");
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const draft = () => ({
    caseId: caseId as SpecialisedCellId,
    explanation,
    divisionOfLabour,
    limitation,
    supportUsed: support,
    workedExampleSeen: worked,
  });
  const check = () => {
    const result = assessSpecialisationExplanation(draft());
    if (result.valid) setAttempts((x) => x + 1);
    setExplanationOk(result.ok);
    setMessage(
      result.ok
        ? "This independent case explanation is ready to save."
        : result.messages.join(" "),
    );
  };
  const save = (
    kind:
      | "specialisation-map"
      | "specialisation-explanation"
      | "specialisation-range",
    response: CellsEvidenceRecord["response"],
  ) => {
    const result = appendCellsEvidence(
      records,
      createCellsEvidenceRecord(kind, response),
      storage("localStorage"),
      storage("sessionStorage"),
    );
    setRecords(result.records);
    setMessage(
      result.warning ??
        (result.tier === "duplicate"
          ? "That checked evidence is already saved."
          : result.tier === "memory"
            ? "Browser storage is unavailable. Evidence remains only while this tab stays open."
            : "Anonymous evidence saved."),
    );
  };
  const reset = () => {
    setCaseId("");
    setExplanation("");
    setDivisionOfLabour("");
    setLimitation("");
    setAttempts(0);
    setSupport("none");
    setWorked(false);
    setExplanationOk(false);
    setMessage(
      "Unsaved explanation and support history were reset. Saved evidence is unchanged.",
    );
  };
  return (
    <article className="page-shell habitat-workspace">
      <header id="orient" className="page-intro">
        <p className="eyebrow">Stage 5 · outcomes 3.2.8 and 3.2.10</p>
        <h1 tabIndex={-1} data-route-heading>
          How specialised cells support a function
        </h1>
        <p>
          Use six declared cases to link a feature with a function. These are
          source-linked teaching models, not prepared-slide observations.
        </p>
        <p className="review-status" role="status">
          <strong>Sources checked:</strong>{" "}
          {CELL_SPECIALISATION_REVIEW.checkedAt}. Human science review is{" "}
          <strong>{CELL_SPECIALISATION_REVIEW.reviewStatus}</strong>.
        </p>
      </header>
      <nav className="rhythm-nav" aria-label="Specialised-cell learning rhythm">
        {[
          "orient",
          "learn",
          "explore",
          "investigate",
          "check",
          "explain",
          "connect",
        ].map((step) => (
          <a
            key={step}
            href={`#${step}`}
            data-control-id={`CELL-SPEC-RHYTHM:${step}`}
          >
            {step}
          </a>
        ))}
      </nav>
      <section id="learn" className="learning-section">
        <h2>Six selected cases</h2>
        <table>
          <caption>Source-linked structure–function models</caption>
          <thead>
            <tr>
              <th>Cell</th>
              <th>Feature</th>
              <th>Function</th>
              <th>Boundary</th>
            </tr>
          </thead>
          <tbody>
            {SPECIALISED_CELLS.map((cell) => (
              <tr key={cell.id}>
                <th>{cell.label}</th>
                <td>{cell.feature}</td>
                <td>{cell.function}</td>
                <td>{cell.limit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="explore" className="learning-section learning-section-soft">
        <h2>Careful causal language</h2>
        <p>
          Say that a feature helps, supports, allows or increases a function. Do
          not say a cell decided, designed itself or changed because it needed
          to.
        </p>
      </section>
      <section id="investigate" className="learning-section">
        <h2>Match each cell to its declared feature</h2>
        {SPECIALISED_CELLS.map((cell) => (
          <label key={cell.id}>
            {cell.label}
            <select
              aria-label={`${cell.label} feature`}
              value={links[cell.id]}
              onChange={(event) => {
                setLinks((current) => ({
                  ...current,
                  [cell.id]: event.target.value,
                }));
                setMapOk(false);
              }}
              data-control-id={`CELL-SPEC-MAP:${cell.id}`}
            >
              <option value="">Choose a feature</option>
              {SPECIALISED_CELLS.map((option) => (
                <option key={option.id} value={option.featureId}>
                  {option.feature}
                </option>
              ))}
            </select>
          </label>
        ))}
        <div className="button-row">
          <button
            className="button button-primary"
            type="button"
            onClick={() => {
              const result = assessSpecialisationMap({ links });
              setMapOk(result.ok);
              setMessage(
                result.ok
                  ? "All six feature links are supported."
                  : result.messages.join(" "),
              );
            }}
            data-control-id="CELL-SPEC-MAP:check"
          >
            Check feature links
          </button>
          <button
            className="button button-secondary"
            type="button"
            disabled={!mapOk}
            onClick={() =>
              save("specialisation-map", createSpecialisationMapResponse(links))
            }
            data-control-id="CELL-SPEC-MAP:save"
          >
            Save 3.2.8 feature map
          </button>
        </div>
      </section>
      <section id="check" className="learning-section learning-section-soft">
        <h2>Check an independent case explanation</h2>
        <label>
          Selected specialised cell
          <select
            aria-label="Selected specialised cell"
            value={caseId}
            onChange={(event) => {
              setCaseId(event.target.value as SpecialisedCellId | "");
              setExplanationOk(false);
            }}
            data-control-id="CELL-SPEC-EXPLAIN:case"
          >
            <option value="">Choose a case</option>
            {SPECIALISED_CELLS.map((cell) => (
              <option key={cell.id} value={cell.id}>
                {cell.label}
              </option>
            ))}
          </select>
        </label>
        <div className="button-row">
          <button
            className="button button-primary"
            type="button"
            onClick={check}
            data-control-id="CELL-SPEC-EXPLAIN:check"
          >
            Check explanation draft
          </button>
          <button
            className="button button-quiet"
            type="button"
            disabled={attempts < 1}
            onClick={() => {
              setSupport("prompt");
              setExplanationOk(false);
            }}
            data-control-id="CELL-SPEC-HELP:prompt"
          >
            Show prompt
          </button>
          <button
            className="button button-quiet"
            type="button"
            disabled={attempts < 2}
            onClick={() => {
              setSupport("hint");
              setExplanationOk(false);
            }}
            data-control-id="CELL-SPEC-HELP:hint"
          >
            Show hint
          </button>
          <button
            className="button button-quiet"
            type="button"
            disabled={attempts < 3}
            onClick={() => {
              setWorked(true);
              setExplanationOk(false);
            }}
            data-control-id="CELL-SPEC-HELP:worked"
          >
            Show practice-only example
          </button>
        </div>
        {support !== "none" && (
          <aside className="model-note">
            Name the selected case feature and function, then explain how the
            feature supports it.
          </aside>
        )}
        {worked && (
          <aside className="worked-example">
            <strong>Practice-only example — cannot be saved:</strong> A root
            hair cell extension increases surface area and helps absorb water
            and minerals. Reset for independent evidence.
          </aside>
        )}
      </section>
      <section id="explain" className="learning-section">
        <h2>Write independently</h2>
        <label>
          Structure–function explanation
          <textarea
            aria-label="Structure–function explanation"
            value={explanation}
            onChange={(event) => {
              setExplanation(event.target.value);
              setExplanationOk(false);
            }}
            data-control-id="CELL-SPEC-EXPLAIN:text"
          />
        </label>
        <label>
          Why specialisation is needed in a multicellular organism
          <textarea
            aria-label="Why specialisation is needed in a multicellular organism"
            value={divisionOfLabour}
            onChange={(event) => {
              setDivisionOfLabour(event.target.value);
              setExplanationOk(false);
            }}
            data-control-id="CELL-SPEC-EXPLAIN:labour"
          />
        </label>
        <label>
          Model or evidence limitation
          <textarea
            aria-label="Model or evidence limitation"
            value={limitation}
            onChange={(event) => {
              setLimitation(event.target.value);
              setExplanationOk(false);
            }}
            data-control-id="CELL-SPEC-EXPLAIN:limitation"
          />
        </label>
        <div className="button-row">
          <button
            className="button button-primary"
            type="button"
            onClick={check}
            data-control-id="CELL-SPEC-EXPLAIN:check-complete"
          >
            Check complete explanation
          </button>
          <button
            className="button button-secondary"
            type="button"
            disabled={!explanationOk || worked}
            onClick={() =>
              save(
                "specialisation-explanation",
                createSpecialisationExplanationResponse(draft()),
              )
            }
            data-control-id="CELL-SPEC-EXPLAIN:save"
          >
            Save 3.2.8 explanation
          </button>
          <button
            className="button button-secondary"
            type="button"
            disabled={!explanationOk || worked}
            onClick={() =>
              save(
                "specialisation-range",
                createSpecialisationExplanationResponse(draft()),
              )
            }
            data-control-id="CELL-SPEC-RANGE:save"
          >
            Save 3.2.10 range case
          </button>
          <button
            className="button button-quiet"
            type="button"
            onClick={reset}
            data-control-id="CELL-SPEC-EXPLAIN:reset"
          >
            Reset explanation
          </button>
        </div>
        <p>
          For secure 3.2.10 evidence, save independent checked explanations for
          at least one animal case and one plant case.
        </p>
      </section>
      <section id="connect" className="learning-section learning-section-soft">
        <h2>Sources and boundaries</h2>
        <p>{CELL_SPECIALISATION_REVIEW.scopeNote}</p>
        <p role="status">{message}</p>
        <ul className="habitat-sources">
          {CELL_SPECIALISATION_SOURCES.map((source) => (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>{" "}
              · {source.publisher}; {source.locator}; checked {source.checkedAt}
            </li>
          ))}
        </ul>
        <p>
          The prepared-slide practical is available as a separate, non-attesting{" "}
          <a
            href="/investigations/prepared-slides"
            data-control-id="CONTEXT-LINK:cell-specialisation-prepared-slides"
          >
            teacher-supervised practical record
          </a>
          . Continue with{" "}
          <a
            href="/cells/organisation"
            data-control-id="CONTEXT-LINK:cell-specialisation-organisation"
          >
            cellular organisation
          </a>{" "}
          or review{" "}
          <a
            href="/progress"
            data-control-id="CONTEXT-LINK:cell-specialisation-progress"
          >
            My evidence
          </a>
          .
        </p>
      </section>
    </article>
  );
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
