"use client";
import { useEffect, useState } from "react";
import {
  CELL_PROCESSES,
  CELL_PROCESS_CLAIMS,
  CELL_PROCESS_REVIEW,
  CELL_PROCESS_SOURCES,
  PROCESS_MAP_OPTIONS,
  assessProcessCorrection,
  assessProcessMap,
  createProcessCorrectionResponse,
  createProcessMapResponse,
  emptyProcessMap,
  type CellProcessId,
  type ProcessMapEntry,
} from "@/src/science/cells/processes-engine";
import {
  appendCellsEvidence,
  createCellsEvidenceRecord,
  readCellsEvidence,
  type CellsEvidenceRecord,
} from "@/src/science/cells/evidence-store";
import { ProcessFlowExplorer } from "@/src/components/ProcessFlowExplorer";

const fields = [
  ["location", "Organelle", PROCESS_MAP_OPTIONS.locations],
  ["matterInputs", "Matter inputs", PROCESS_MAP_OPTIONS.matterInputs],
  ["matterOutputs", "Matter outputs", PROCESS_MAP_OPTIONS.matterOutputs],
  ["energyTransfer", "Energy transfer", PROCESS_MAP_OPTIONS.energyTransfer],
  ["plant", "Occurs in plant cells", PROCESS_MAP_OPTIONS.plant],
  ["animal", "Occurs in animal cells", PROCESS_MAP_OPTIONS.animal],
] as const;

export function CellProcessesWorkspace() {
  const [mapping, setMapping] = useState(emptyProcessMap);
  const [mapOk, setMapOk] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [limitation, setLimitation] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [support, setSupport] = useState<"none" | "prompt" | "hint">("none");
  const [worked, setWorked] = useState(false);
  const [correctionOk, setCorrectionOk] = useState(false);
  const [records, setRecords] = useState<readonly CellsEvidenceRecord[]>([]);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const loaded = readCellsEvidence(
      storage("localStorage"),
      storage("sessionStorage"),
    );
    const frame = requestAnimationFrame(() => {
      setRecords(loaded.records);
      if (loaded.warning) setMessage(loaded.warning);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const save = (
    kind: "process-map" | "process-correction",
    response: CellsEvidenceRecord["response"],
  ) => {
    try {
      const saved = appendCellsEvidence(
        records,
        createCellsEvidenceRecord(kind, response),
        storage("localStorage"),
        storage("sessionStorage"),
      );
      setRecords(saved.records);
      setMessage(
        saved.warning ??
          (saved.tier === "duplicate"
            ? "This evidence is already saved."
            : "Anonymous evidence saved."),
      );
    } catch {
      setMessage(
        "Evidence remains in this tab because browser storage is unavailable.",
      );
    }
  };
  const update = (
    process: CellProcessId,
    field: keyof ProcessMapEntry,
    value: string,
  ) => {
    setMapping((current) => ({
      ...current,
      [process]: { ...current[process], [field]: value },
    }));
    setMapOk(false);
  };
  const checkMap = () => {
    const result = assessProcessMap({ mapping });
    setMapOk(result.ok);
    setMessage(
      result.ok
        ? "Both process models correctly separate matter from energy transfer."
        : result.messages.join(" "),
    );
  };
  const checkCorrection = () => {
    const result = assessProcessCorrection({
      explanation,
      limitation,
      supportUsed: support,
      workedExampleSeen: worked,
    });
    if (result.valid) setAttempts((x) => x + 1);
    setCorrectionOk(result.ok);
    setMessage(
      result.ok
        ? "The independent process explanation is ready to save."
        : result.messages.join(" "),
    );
  };
  return (
    <article className="page-shell habitat-workspace">
      <header id="orient" className="page-intro">
        <p className="eyebrow">Stage 5 · outcome 3.2.6</p>
        <h1 tabIndex={-1} data-route-heading>
          Link photosynthesis and cellular respiration
        </h1>
        <p>
          Trace two conceptual process models without treating matter as energy.
          Plants carry out cellular respiration as well as photosynthesis;
          animal cells respire but do not photosynthesise.
        </p>
      </header>
      <nav className="rhythm-nav" aria-label="Learning rhythm">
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
            data-control-id={`CELL-PROCESS-RHYTHM:${step}`}
          >
            {step}
          </a>
        ))}
      </nav>
      <section id="learn" className="learning-section">
        <h2>Learn: matter and energy are different parts of the model</h2>
        <table>
          <caption>Source-linked conceptual process overview</caption>
          <thead>
            <tr>
              <th scope="col">Process and location</th>
              <th scope="col">Matter inputs</th>
              <th scope="col">Matter outputs</th>
              <th scope="col">Energy transfer</th>
              <th scope="col">Occurrence</th>
            </tr>
          </thead>
          <tbody>
            {CELL_PROCESSES.map((process) => (
              <tr key={process.id}>
                <th scope="row">
                  {process.label}
                  <br />
                  <span className="secondary-text">{process.location}</span>
                </th>
                <td>{process.matterInputs.join(" + ")}</td>
                <td>{process.matterOutputs.join(" + ")}</td>
                <td>{process.energyModel}</td>
                <td>{process.occurrence}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="secondary-text">
          Review: {CELL_PROCESS_REVIEW.reviewStatus}.{" "}
          {CELL_PROCESS_REVIEW.scopeNote}
        </p>
        {CELL_PROCESS_SOURCES.map((source) => (
          <p key={source.id}>
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.title}
            </a>{" "}
            · {source.licence}
          </p>
        ))}
      </section>
      <section id="explore" className="learning-section learning-section-soft">
        <h2>Explore: build both process maps</h2>
        <p>
          Choose a value in every row. The table is the complete semantic and
          keyboard-operable activity path.
        </p>
        <ProcessFlowExplorer />
        {CELL_PROCESSES.map((process) => (
          <fieldset key={process.id}>
            <legend>{process.label}</legend>
            {fields.map(([field, label, options]) => (
              <label key={field}>
                {label}
                <select
                  aria-label={`${process.label} ${label}`}
                  value={mapping[process.id][field]}
                  onChange={(event) =>
                    update(process.id, field, event.target.value)
                  }
                  data-control-id={`CELL-PROCESS-MAP:${process.id}-${field}`}
                >
                  <option value="">Choose</option>
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </fieldset>
        ))}
        <div className="button-row">
          <button onClick={checkMap} data-control-id="CELL-PROCESS-MAP:check">
            Check process maps
          </button>
          <button
            disabled={!mapOk}
            onClick={() =>
              save("process-map", createProcessMapResponse(mapping))
            }
            data-control-id="CELL-PROCESS-MAP:save"
          >
            Save process map
          </button>
        </div>
      </section>
      <section id="investigate" className="learning-section">
        <h2>Investigate a flawed explanation</h2>
        <blockquote>
          “Plants get their food from soil and only photosynthesise. Animals
          respire. Mitochondria make energy, while chloroplasts turn light into
          matter in one step.”
        </blockquote>
        <ul>
          {CELL_PROCESS_CLAIMS.map((claim) => (
            <li key={claim.id}>{claim.text}</li>
          ))}
        </ul>
      </section>
      <section id="check" className="learning-section learning-section-soft">
        <h2>Check and improve independently</h2>
        <label>
          Corrected process explanation
          <textarea
            value={explanation}
            onChange={(e) => {
              setExplanation(e.target.value);
              setCorrectionOk(false);
            }}
            data-control-id="CELL-PROCESS-CORRECT:text"
          />
        </label>
        <label>
          Model limitation
          <textarea
            value={limitation}
            onChange={(e) => {
              setLimitation(e.target.value);
              setCorrectionOk(false);
            }}
            data-control-id="CELL-PROCESS-CORRECT:limitation"
          />
        </label>
        <div className="button-row">
          <button
            onClick={checkCorrection}
            data-control-id="CELL-PROCESS-CORRECT:check"
          >
            Check explanation
          </button>
          {attempts >= 1 && (
            <button
              onClick={() => {
                setSupport("prompt");
                setCorrectionOk(false);
              }}
              data-control-id="CELL-PROCESS-HELP:prompt"
            >
              Show prompt
            </button>
          )}
          {attempts >= 2 && (
            <button
              onClick={() => {
                setSupport("hint");
                setCorrectionOk(false);
              }}
              data-control-id="CELL-PROCESS-HELP:hint"
            >
              Show hint
            </button>
          )}
          {attempts >= 3 && (
            <button
              onClick={() => {
                setWorked(true);
                setCorrectionOk(false);
              }}
              data-control-id="CELL-PROCESS-HELP:worked"
            >
              Show practice-only example
            </button>
          )}
          <button
            disabled={!correctionOk || worked}
            onClick={() =>
              save(
                "process-correction",
                createProcessCorrectionResponse({
                  explanation,
                  limitation,
                  supportUsed: support,
                  workedExampleSeen: worked,
                }),
              )
            }
            data-control-id="CELL-PROCESS-CORRECT:save"
          >
            Save process explanation
          </button>
          <button
            onClick={() => {
              setExplanation("");
              setLimitation("");
              setAttempts(0);
              setSupport("none");
              setWorked(false);
              setCorrectionOk(false);
              setMessage("Activity draft reset.");
            }}
            data-control-id="CELL-PROCESS-CORRECT:reset"
          >
            Reset activity
          </button>
        </div>
        {support !== "none" && (
          <p>
            Prompt: trace location, matter and energy separately for both
            processes.{" "}
            {support === "hint" &&
              "Include what plant and animal cells do, then correct both flawed shortcuts."}
          </p>
        )}
        {worked && (
          <p>
            Practice only: a strong response traces each process, states that
            plants do both, and limits the model to a many-step simplified
            overview. Reset before independent saving.
          </p>
        )}
      </section>
      <section id="explain" className="learning-section">
        <h2>Explain</h2>
        <p aria-live="polite">{message}</p>
      </section>
      <section id="connect" className="learning-section learning-section-soft">
        <h2>Connect</h2>
        <p>
          Photosynthesis stores transferred energy in energy-rich substances.
          Cellular respiration transfers energy from food molecules for cell
          activities. Matter cycles through the linked models; energy is
          transferred and transformed.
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
