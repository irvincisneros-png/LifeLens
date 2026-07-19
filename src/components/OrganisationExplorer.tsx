"use client";
import { useState } from "react";
import { CELL_HIERARCHIES } from "@/src/science/cells/organisation-engine";

const levels = ["Cell", "Tissue", "Organ", "Organ system", "Organism"] as const;
export function OrganisationExplorer() {
  const [caseId, setCaseId] = useState(CELL_HIERARCHIES[0]!.caseId);
  const [level, setLevel] = useState(0);
  const selected = CELL_HIERARCHIES.find((entry) => entry.caseId === caseId)!;
  return (
    <section
      className="learning-section organisation-explorer"
      aria-labelledby="organisation-explorer-title"
    >
      <p className="eyebrow">Zoomable organisation explorer</p>
      <h2 id="organisation-explorer-title">Move through one declared chain</h2>
      <label>
        Organisation explorer case
        <select
          aria-label="Organisation explorer case"
          value={caseId}
          onChange={(event) => {
            setCaseId(event.target.value as typeof caseId);
            setLevel(0);
          }}
          data-control-id="ORG-EXPLORER:case"
        >
          {CELL_HIERARCHIES.map((entry) => (
            <option key={entry.caseId} value={entry.caseId}>
              {entry.chain[0]}
            </option>
          ))}
        </select>
      </label>
      <div className="organisation-zoom" aria-live="polite">
        <p>
          <strong>{levels[level]}:</strong> {selected.chain[level]}
        </p>
        <div className="button-row">
          <button
            type="button"
            disabled={level === 0}
            onClick={() => setLevel((value) => value - 1)}
            data-control-id="ORG-EXPLORER:zoom-in"
          >
            Zoom in one level
          </button>
          <button
            type="button"
            disabled={level === levels.length - 1}
            onClick={() => setLevel((value) => value + 1)}
            data-control-id="ORG-EXPLORER:zoom-out"
          >
            Zoom out one level
          </button>
          <button
            type="button"
            onClick={() => setLevel(0)}
            data-control-id="ORG-EXPLORER:reset"
          >
            Reset organisation explorer
          </button>
        </div>
      </div>
      <table>
        <caption>Non-visual organisation explorer equivalent</caption>
        <thead>
          <tr>
            {levels.map((item) => (
              <th key={item}>{item}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {selected.chain.map((part) => (
              <td key={part}>{part}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <p className="model-note">
        This is one declared example chain. It shows organisation, not a literal
        magnification scale or every tissue contribution.
      </p>
    </section>
  );
}
