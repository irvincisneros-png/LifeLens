"use client";

import { useState, type CSSProperties } from "react";
import {
  CELL_MODELS,
  MODEL_STRUCTURE_DETAILS,
  modelFor,
  type CellModelId,
  type CellModelStructureId,
} from "@/src/science/cells/model-explorer";

const visualStructures: readonly CellModelStructureId[] = [
  "membrane",
  "cytoplasm",
  "nucleus",
  "mitochondria",
  "cell-wall",
  "chloroplast",
  "vacuole",
  "dna-region",
];

export function CellModelExplorer() {
  const [modelId, setModelId] = useState<CellModelId>("plant");
  const [view, setView] = useState<"diagram" | "function" | "microscope">(
    "diagram",
  );
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [exploded, setExploded] = useState(false);
  const [sameScale, setSameScale] = useState(true);
  const [selected, setSelected] = useState<CellModelStructureId>("membrane");
  const model = modelFor(modelId);
  const visible = model.structures as readonly CellModelStructureId[];
  const applicableSelected = visible.includes(selected)
    ? selected
    : visible[0]!;

  const reset = () => {
    setModelId("plant");
    setView("diagram");
    setRotation(0);
    setZoom(1);
    setExploded(false);
    setSameScale(true);
    setSelected("membrane");
  };
  return (
    <section
      className="learning-section cell-model-explorer"
      aria-labelledby="cell-model-explorer-title"
    >
      <p className="eyebrow">Interactive teaching model</p>
      <h2 id="cell-model-explorer-title">
        Inspect a cell model without mistaking it for microscope evidence
      </h2>
      <p>
        These are selected, not-to-scale diagrams. The table below is the
        complete equivalent for the visual scene.
      </p>
      <div className="model-controls">
        <label>
          Cell model
          <select
            aria-label="Cell model"
            value={modelId}
            onChange={(event) => {
              const next = event.target.value as CellModelId;
              setModelId(next);
              setSelected(modelFor(next).structures[0] as CellModelStructureId);
            }}
            data-control-id="CELL-MODEL-VIEW:model"
          >
            {CELL_MODELS.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </label>
        <fieldset>
          <legend>Representation</legend>
          {(["diagram", "function", "microscope"] as const).map((entry) => (
            <label key={entry}>
              <input
                type="radio"
                name="cell-model-view"
                value={entry}
                checked={view === entry}
                onChange={() => setView(entry)}
                data-control-id={`CELL-MODEL-VIEW:${entry}`}
              />{" "}
              {entry === "microscope"
                ? "Microscope-evidence boundary"
                : `${entry[0]!.toUpperCase()}${entry.slice(1)} view`}
            </label>
          ))}
        </fieldset>
        <div className="button-row">
          <button
            type="button"
            onClick={() => setRotation((value) => (value - 45 + 360) % 360)}
            data-control-id="CELL-MODEL-NAV:rotate-left"
          >
            Rotate left
          </button>
          <button
            type="button"
            onClick={() => setRotation((value) => (value + 45) % 360)}
            data-control-id="CELL-MODEL-NAV:rotate-right"
          >
            Rotate right
          </button>
          <button
            type="button"
            onClick={() =>
              setZoom((value) =>
                Math.max(0.8, Number((value - 0.2).toFixed(1))),
              )
            }
            disabled={zoom <= 0.8}
            data-control-id="CELL-MODEL-NAV:zoom-out"
          >
            Zoom out
          </button>
          <button
            type="button"
            onClick={() =>
              setZoom((value) =>
                Math.min(1.4, Number((value + 0.2).toFixed(1))),
              )
            }
            disabled={zoom >= 1.4}
            data-control-id="CELL-MODEL-NAV:zoom-in"
          >
            Zoom in
          </button>
          <button
            type="button"
            aria-pressed={exploded}
            onClick={() => setExploded((value) => !value)}
            data-control-id="CELL-MODEL-NAV:explode"
          >
            {exploded ? "Reassemble structures" : "Separate structures"}
          </button>
          <button
            type="button"
            onClick={reset}
            data-control-id="CELL-MODEL-NAV:reset"
          >
            Reset cell model
          </button>
        </div>
        <label>
          <input
            type="checkbox"
            checked={sameScale}
            onChange={(event) => setSameScale(event.target.checked)}
            data-control-id="CELL-MODEL-VIEW:same-scale"
          />{" "}
          Keep comparison silhouettes at the same teaching-model scale
        </label>
      </div>
      <div className="cell-model-stage" aria-live="polite">
        <div
          className={`cell-silhouette cell-silhouette-${model.shape} ${sameScale ? "cell-silhouette-same-scale" : ""}`}
          style={{ transform: `rotate(${rotation}deg) scale(${zoom})` }}
          aria-hidden="true"
        >
          {visible.map((structure, index) => (
            <span
              key={structure}
              className={`cell-part cell-part-${structure} ${exploded ? "is-exploded" : ""}`}
              style={{ "--part-index": index } as CSSProperties}
            />
          ))}
        </div>
        <p>
          <strong>{model.label}.</strong> {model.note} Rotation is a
          diagram-view control; it does not claim a fixed organelle position in
          a real cell.
        </p>
      </div>
      <div
        className={`same-scale-comparison ${sameScale ? "is-same-scale" : ""}`}
        aria-label="Selected plant and animal model silhouettes at the same teaching-model scale"
      >
        <div
          className="cell-silhouette cell-silhouette-plant"
          aria-hidden="true"
        />
        <span>Selected plant model</span>
        <div
          className="cell-silhouette cell-silhouette-animal"
          aria-hidden="true"
        />
        <span>Selected animal model</span>
      </div>
      <fieldset className="structure-picker">
        <legend>Inspect a declared structure</legend>
        {visible.map((structure) => (
          <button
            type="button"
            className="button button-secondary"
            key={structure}
            aria-pressed={applicableSelected === structure}
            onClick={() => setSelected(structure)}
            data-control-id={`CELL-STRUCTURE:${structure}`}
          >
            {MODEL_STRUCTURE_DETAILS[structure].label}
          </button>
        ))}
      </fieldset>
      <p className="model-note" role="status">
        <strong>{MODEL_STRUCTURE_DETAILS[applicableSelected].label}:</strong>{" "}
        {view === "function"
          ? MODEL_STRUCTURE_DETAILS[applicableSelected].function
          : view === "microscope"
            ? "This diagram label is not a claim that the structure is visible in a school micrograph. Check the microscope route’s reviewed evidence and visible-feature notes."
            : "Shown in this selected teaching model only; use Function view for the bounded function statement."}
      </p>
      <table>
        <caption>
          Non-visual cell-model equivalent: declared model structures
        </caption>
        <thead>
          <tr>
            <th>Structure</th>
            <th>In this model?</th>
            <th>Function/boundary</th>
          </tr>
        </thead>
        <tbody>
          {visualStructures.map((structure) => (
            <tr key={structure}>
              <th>{MODEL_STRUCTURE_DETAILS[structure].label}</th>
              <td>
                {visible.includes(structure)
                  ? "Included in this selected model"
                  : "Not included in this bounded model"}
              </td>
              <td>{MODEL_STRUCTURE_DETAILS[structure].function}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
