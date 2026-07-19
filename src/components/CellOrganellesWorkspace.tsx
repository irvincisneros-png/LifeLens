"use client";
import { useEffect, useState } from "react";
import {
  ORGANELLES,
  ORGANELLE_REVIEW,
  ORGANELLE_SOURCES,
  assessFunctionMap,
  assessModelCorrection,
  createFunctionMapResponse,
  createModelCorrectionResponse,
  type OrganelleId,
} from "@/src/science/cells/organelles-engine";
import {
  appendCellsEvidence,
  createCellsEvidenceRecord,
  readCellsEvidence,
  type CellsEvidenceRecord,
} from "@/src/science/cells/evidence-store";
const blank = Object.fromEntries(ORGANELLES.map((x) => [x.id, ""])) as Record<
  OrganelleId,
  string
>;
export function CellOrganellesWorkspace() {
  const [matches, setMatches] = useState(blank);
  const [mapOk, setMapOk] = useState(false);
  const [correction, setCorrection] = useState("");
  const [limitation, setLimitation] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [support, setSupport] = useState<"none" | "prompt" | "hint">("none");
  const [worked, setWorked] = useState(false);
  const [correctionOk, setCorrectionOk] = useState(false);
  const [message, setMessage] = useState("");
  const [records, setRecords] = useState<readonly CellsEvidenceRecord[]>([]);
  useEffect(() => {
    const loaded = readCellsEvidence(storage("localStorage"), storage("sessionStorage"));
    const frame = requestAnimationFrame(() => {
      setRecords(loaded.records);
      if (loaded.warning) setMessage(loaded.warning);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const save = (
    kind: "function-map" | "model-correction",
    response: CellsEvidenceRecord["response"],
  ) => {
    try {
      const r = appendCellsEvidence(
        records,
        createCellsEvidenceRecord(kind, response),
        storage("localStorage"),
        storage("sessionStorage"),
      );
      setRecords(r.records);
      setMessage(
        r.warning ??
          (r.tier === "duplicate"
            ? "This evidence is already saved."
            : "Anonymous evidence saved."),
      );
    } catch {
      setMessage(
        "Evidence remains in this tab because browser storage is unavailable.",
      );
    }
  };
  const checkMap = () => {
    const a = assessFunctionMap({ matches });
    setMapOk(a.ok);
    setMessage(
      a.ok
        ? "All five structure–function matches are correct."
        : a.messages.join(" "),
    );
  };
  const checkCorrection = () => {
    const a = assessModelCorrection({
      correction,
      limitation,
      supportUsed: support,
      workedExampleSeen: worked,
    });
    if (a.valid) setAttempts((x) => x + 1);
    setCorrectionOk(a.ok);
    setMessage(
      a.ok ? "The correction is ready to save." : a.messages.join(" "),
    );
  };
  return (
    <article className="page-shell habitat-workspace">
      <header id="orient" className="page-intro">
        <p className="eyebrow">Stage 5 · outcome 3.2.3</p>
        <h1 tabIndex={-1} data-route-heading>Connect organelles with their functions</h1>
        <p>
          Match five required structures, then diagnose a deliberately flawed
          cell explanation. Functions here are introductory summaries, not
          literal one-job labels.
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
        ].map((x) => (
          <a key={x} href={`#${x}`} data-control-id={`ORGANELLES-RHYTHM:${x}`}>
            {x}
          </a>
        ))}
      </nav>
      <section id="learn" className="learning-section">
        <h2>Learn from the source register</h2>
        <dl>
          {ORGANELLES.map((x) => (
            <div key={x.id}>
              <dt>
                <strong>{x.label}</strong>
              </dt>
              <dd>{x.function}</dd>
            </div>
          ))}
        </dl>
        <p className="secondary-text">
          Review: {ORGANELLE_REVIEW.reviewStatus}. {ORGANELLE_REVIEW.scopeNote}
        </p>
        {ORGANELLE_SOURCES.map((x) => (
          <p key={x.id}>
            <a href={x.url} target="_blank" rel="noreferrer">
              {x.title}
            </a>{" "}
            · {x.licence}
          </p>
        ))}
      </section>
      <section id="explore" className="learning-section learning-section-soft">
        <h2>Explore: match structure and function</h2>
        {ORGANELLES.map((x) => (
          <label key={x.id}>
            {x.label}
            <select
              aria-label={`${x.label} function`}
              value={matches[x.id]}
              onChange={(e) => {
                setMatches({ ...matches, [x.id]: e.target.value });
                setMapOk(false);
              }}
              data-control-id={`ORGANELLES-MATCH:${x.id}`}
            >
              <option value="">Choose a function</option>
              {ORGANELLES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.function}
                </option>
              ))}
            </select>
          </label>
        ))}
        <div className="button-row">
          <button onClick={checkMap} data-control-id="ORGANELLES-MATCH:check">
            Check matches
          </button>
          <button
            disabled={!mapOk}
            onClick={() =>
              save(
                "function-map",
                createFunctionMapResponse(
                  matches as Record<OrganelleId, OrganelleId>,
                ),
              )
            }
            data-control-id="ORGANELLES-MATCH:save"
          >
            Save function map
          </button>
        </div>
      </section>
      <section id="investigate" className="learning-section">
        <h2>Investigate a flawed model</h2>
        <blockquote>
          “The membrane is an impermeable wall. The nucleus is the brain.
          Mitochondria make energy, chloroplasts collect food from soil, and
          cytoplasm is only empty filling.”
        </blockquote>
      </section>
      <section id="check" className="learning-section learning-section-soft">
        <h2>Check and improve</h2>
        <label>
          Scientific correction
          <textarea
            value={correction}
            onChange={(e) => { setCorrection(e.target.value); setCorrectionOk(false); }}
            data-control-id="ORGANELLES-CORRECT:text"
          />
        </label>
        <label>
          Model limitation
          <textarea
            value={limitation}
            onChange={(e) => { setLimitation(e.target.value); setCorrectionOk(false); }}
            data-control-id="ORGANELLES-CORRECT:limitation"
          />
        </label>
        <div className="button-row">
          <button
            onClick={checkCorrection}
            data-control-id="ORGANELLES-CORRECT:check"
          >
            Check correction
          </button>
          {attempts >= 1 && (
            <button
              onClick={() => { setSupport("prompt"); setCorrectionOk(false); }}
              data-control-id="ORGANELLES-HELP:prompt"
            >
              Show prompt
            </button>
          )}
          {attempts >= 2 && (
            <button
              onClick={() => { setSupport("hint"); setCorrectionOk(false); }}
              data-control-id="ORGANELLES-HELP:hint"
            >
              Show hint
            </button>
          )}
          {attempts >= 3 && (
            <button
              onClick={() => { setWorked(true); setCorrectionOk(false); }}
              data-control-id="ORGANELLES-HELP:worked"
            >
              Show practice-only example
            </button>
          )}
          <button
            disabled={!correctionOk || worked}
            onClick={() =>
              save(
                "model-correction",
                createModelCorrectionResponse({
                  correction,
                  limitation,
                  supportUsed: support,
                  workedExampleSeen: worked,
                }),
              )
            }
            data-control-id="ORGANELLES-CORRECT:save"
          >
            Save correction
          </button>
          <button
            onClick={() => {
              setCorrection("");
              setLimitation("");
              setAttempts(0);
              setSupport("none");
              setWorked(false);
              setCorrectionOk(false);
              setMessage("Activity draft reset.");
            }}
            data-control-id="ORGANELLES-CORRECT:reset"
          >
            Reset activity
          </button>
        </div>
        {support !== "none" && (
          <p>
            Prompt: replace each shortcut with a bounded function.{" "}
            {support === "hint" &&
              "Separate selective transport, reactions, DNA information, respiration and photosynthesis."}
          </p>
        )}
        {worked && (
          <p>
            Practice only: a strong answer names each structure, corrects the
            shortcut and states that real processes involve many steps. Reset
            before independent saving.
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
          Mitochondria and chloroplasts connect structure–function reasoning to
          the next process-model activity. Plants have mitochondria and respire.
        </p>
      </section>
    </article>
  );
}

function storage(kind: "localStorage" | "sessionStorage"): Storage {
  try { return window[kind]; } catch {
    const fail = () => { throw new Error("storage unavailable"); };
    return { getItem: fail, setItem: fail, removeItem: fail } as unknown as Storage;
  }
}
