"use client";

import { useEffect, useMemo, useState } from "react";
import { OrganisationExplorer } from "@/src/components/OrganisationExplorer";
import {
  CELL_HIERARCHIES,
  CELL_ORGANISATION_REVIEW,
  assessOrganisationHierarchy,
  createOrganisationHierarchyResponse,
  type OrganisationCaseId,
} from "@/src/science/cells/organisation-engine";
import { CELL_SPECIALISATION_SOURCES } from "@/src/science/cells/specialisation-engine";
import {
  appendCellsEvidence,
  createCellsEvidenceRecord,
  readCellsEvidence,
  type CellsEvidenceRecord,
} from "@/src/science/cells/evidence-store";

const levels = ["Cell", "Tissue", "Organ", "Organ system", "Organism"] as const;
const emptyChain = ["", "", "", "", ""] as [
  string,
  string,
  string,
  string,
  string,
];

export function CellOrganisationWorkspace() {
  const [caseId, setCaseId] = useState<OrganisationCaseId | "">("");
  const [chain, setChain] = useState(emptyChain);
  const [explanation, setExplanation] = useState("");
  const [checked, setChecked] = useState(false);
  const [records, setRecords] = useState<readonly CellsEvidenceRecord[]>([]);
  const [message, setMessage] = useState("");
  const selected = useMemo(
    () => CELL_HIERARCHIES.find((item) => item.caseId === caseId),
    [caseId],
  );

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
  const reset = () => {
    setCaseId("");
    setChain(emptyChain);
    setExplanation("");
    setChecked(false);
    setMessage("Unsaved hierarchy reset. Saved evidence is unchanged.");
  };
  const check = () => {
    const result = assessOrganisationHierarchy({ caseId, chain, explanation });
    setChecked(result.ok);
    setMessage(
      result.ok
        ? "The chain and level explanation are ready to save."
        : result.messages.join(" "),
    );
  };
  const save = () => {
    if (!caseId) return;
    const result = appendCellsEvidence(
      records,
      createCellsEvidenceRecord(
        "organisation-hierarchy",
        createOrganisationHierarchyResponse(caseId, chain, explanation),
      ),
      storage("localStorage"),
      storage("sessionStorage"),
    );
    setRecords(result.records);
    setMessage(
      result.warning ??
        (result.tier === "duplicate"
          ? "That hierarchy is already saved."
          : result.tier === "memory"
            ? "Browser storage is unavailable. Evidence remains only while this tab stays open."
            : "Anonymous organisation evidence saved."),
    );
  };
  return (
    <article className="page-shell habitat-workspace">
      <header id="orient" className="page-intro">
        <p className="eyebrow">Stage 5 · outcome 3.2.9</p>
        <h1 tabIndex={-1} data-route-heading>
          From specialised cell to organism
        </h1>
        <p>
          Explore then build a declared cell → tissue → organ → organ system →
          organism chain. It is a relationship model, not a literal
          magnification sequence.
        </p>
        <p className="review-status" role="status">
          <strong>Sources checked:</strong> {CELL_ORGANISATION_REVIEW.checkedAt}
          . Human science review is{" "}
          <strong>{CELL_ORGANISATION_REVIEW.reviewStatus}</strong>.
        </p>
      </header>
      <nav
        className="rhythm-nav"
        aria-label="Cellular-organisation learning rhythm"
      >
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
            data-control-id={`CELL-ORG-RHYTHM:${step}`}
          >
            {step}
          </a>
        ))}
      </nav>
      <section id="learn" className="learning-section">
        <h2>Organisation is containment, not size alone</h2>
        <p>
          Similar cells form tissues; tissues contribute to organs; organs work
          in organ systems; organ systems contribute to an organism. Organelles
          are structures within cells.
        </p>
      </section>
      <section id="explore" className="learning-section learning-section-soft">
        <h2>Declared bounded chains</h2>
        <table>
          <caption>Selected human and flowering-plant examples</caption>
          <thead>
            <tr>
              {levels.map((item) => (
                <th key={item}>{item}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CELL_HIERARCHIES.map((item) => (
              <tr key={item.caseId}>
                {item.chain.map((part) => (
                  <td key={part}>{part}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Mature mammalian red blood cells are deliberately excluded: this
          activity does not claim one unambiguous organ-to-system chain for
          them.
        </p>
      </section>
      <OrganisationExplorer />
      <section id="investigate" className="learning-section">
        <h2>Build one chain from blank fields</h2>
        <label>
          Organisation case
          <select
            aria-label="Organisation case"
            value={caseId}
            onChange={(event) => {
              setCaseId(event.target.value as OrganisationCaseId | "");
              setChain(emptyChain);
              setChecked(false);
            }}
            data-control-id="CELL-ORG:case"
          >
            <option value="">Choose a declared case</option>
            {CELL_HIERARCHIES.map((item) => (
              <option key={item.caseId} value={item.caseId}>
                {item.chain[0]}
              </option>
            ))}
          </select>
        </label>
        {levels.map((level, index) => (
          <label key={level}>
            {level}
            <select
              aria-label={`${level} in organisation chain`}
              disabled={!selected}
              value={chain[index]}
              onChange={(event) => {
                const next = [...chain] as typeof emptyChain;
                next[index] = event.target.value;
                setChain(next);
                setChecked(false);
              }}
              data-control-id={`CELL-ORG:level-${index + 1}`}
            >
              <option value="">Choose {level.toLowerCase()}</option>
              {selected?.chain.map((part) => (
                <option key={part} value={part}>
                  {part}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label>
          Explain the levels and a boundary
          <textarea
            aria-label="Explain the levels and a boundary"
            value={explanation}
            onChange={(event) => {
              setExplanation(event.target.value);
              setChecked(false);
            }}
            data-control-id="CELL-ORG:explanation"
          />
        </label>
        <div className="button-row">
          <button
            className="button button-primary"
            type="button"
            onClick={check}
            data-control-id="CELL-ORG:check"
          >
            Check organisation chain
          </button>
          <button
            className="button button-secondary"
            type="button"
            disabled={!checked}
            onClick={save}
            data-control-id="CELL-ORG:save"
          >
            Save checked chain
          </button>
          <button
            className="button button-quiet"
            type="button"
            onClick={reset}
            data-control-id="CELL-ORG:reset"
          >
            Reset hierarchy
          </button>
        </div>
      </section>
      <section id="check" className="learning-section learning-section-soft">
        <h2>Required distinctions</h2>
        <ul>
          <li>An organelle is inside a cell; it is not a cell.</li>
          <li>A tissue is a group of similar cells; it is not an organ.</li>
          <li>
            A declared chain is a bounded example, not every possible organism
            chain.
          </li>
        </ul>
      </section>
      <section id="explain" className="learning-section">
        <h2>Keyboard and non-visual equivalent</h2>
        <p>
          The explorer uses native selects and buttons, and its adjacent table
          gives the same selected chain. It does not stand in for a
          prepared-slide practical.
        </p>
      </section>
      <section id="connect" className="learning-section learning-section-soft">
        <h2>Sources and evidence</h2>
        <p>{CELL_ORGANISATION_REVIEW.scopeNote}</p>
        <p role="status">{message}</p>
        <ul className="habitat-sources">
          {CELL_SPECIALISATION_SOURCES.filter((source) =>
            [
              "openstax-organisation",
              "openstax-roots",
              "openstax-leaves",
              "openstax-stems",
            ].includes(source.id),
          ).map((source) => (
            <li key={source.id}>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
              </a>{" "}
              · {source.publisher}; {source.locator}; checked {source.checkedAt}
            </li>
          ))}
        </ul>
        <p>
          Review saved evidence in <a href="/progress" data-control-id="CONTEXT-LINK:cell-organisation-progress">My evidence</a>.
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
