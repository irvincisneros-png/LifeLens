"use client";

import { useEffect, useMemo, useState } from "react";
import {
  PREPARED_SLIDES_CONFIG,
  PREPARED_SLIDES_CONFIG_SHA256,
  createPreparedSlidesRecord,
  preparedSlidesConfigIntegrity,
  validatePreparedSlidesResponse,
  type PreparedSlideCategoryId,
  type PreparedSlidesResponse,
} from "@/src/science/cells/prepared-slides-engine";
import {
  appendPreparedSlidesEvidence,
  exportPreparedSlidesEvidence,
  readPreparedSlidesEvidence,
  resetPreparedSlidesEvidence,
} from "@/src/science/cells/prepared-slides-evidence-store";
import type { PreparedSlidesRecord } from "@/src/science/cells/prepared-slides-engine";

type Draft = Omit<PreparedSlidesResponse, "configSha256">;
const categories = PREPARED_SLIDES_CONFIG.categories;
const initialDraft = (): Draft => ({
  localGroupLabel: "",
  sessionLabel: "",
  procedureReference: "",
  aim: "",
  variables: { compared: "", controlledConditions: "" },
  methodRecord: "",
  safetyRecord: "",
  observations: categories.map((category) => ({
    categoryId: category.id,
    visibility: "observed",
    text: "",
    magnificationOrScale: "",
  })),
  drawings: categories.map((category) => ({
    categoryId: category.id,
    title: "",
    features: [],
    note: "",
    magnificationOrScale: "",
  })),
  comparison: { text: "", limitations: "" },
  conclusion: { text: "", limitations: "" },
});

export function PreparedSlidesWorkspace() {
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [records, setRecords] = useState<readonly PreparedSlidesRecord[]>([]);
  const [message, setMessage] = useState("");
  const integrity = preparedSlidesConfigIntegrity();
  useEffect(() => {
    const loaded = readPreparedSlidesEvidence(
      storage("localStorage"),
      storage("sessionStorage"),
    );
    const frame = requestAnimationFrame(() => {
      setRecords(loaded.records);
      setMessage(loaded.warning ?? "");
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const response = useMemo<PreparedSlidesResponse>(
    () => ({ configSha256: PREPARED_SLIDES_CONFIG_SHA256, ...draft }),
    [draft],
  );
  const feedback = useMemo(
    () => validatePreparedSlidesResponse(response),
    [response],
  );
  const complete = feedback.length === 0;
  const updateObservation = (
    categoryId: PreparedSlideCategoryId,
    text: string,
  ) =>
    setDraft((current) => ({
      ...current,
      observations: current.observations.map((item) =>
        item.categoryId === categoryId ? { ...item, text } : item,
      ),
    }));
  const updateDrawing = (
    categoryId: PreparedSlideCategoryId,
    patch: Partial<Draft["drawings"][number]>,
  ) =>
    setDraft((current) => ({
      ...current,
      drawings: current.drawings.map((item) =>
        item.categoryId === categoryId ? { ...item, ...patch } : item,
      ),
    }));
  const toggleFeature = (
    categoryId: PreparedSlideCategoryId,
    feature: string,
  ) =>
    setDraft((current) => ({
      ...current,
      drawings: current.drawings.map((item) =>
        item.categoryId !== categoryId
          ? item
          : {
              ...item,
              features: item.features.includes(feature)
                ? item.features.filter(
                    (currentFeature) => currentFeature !== feature,
                  )
                : [...item.features, feature],
            },
      ),
    }));
  const save = () => {
    if (!complete) {
      setMessage(`This record cannot be saved yet: ${feedback[0]}`);
      return;
    }
    const result = appendPreparedSlidesEvidence(
      records,
      createPreparedSlidesRecord(response),
      storage("localStorage"),
      storage("sessionStorage"),
    );
    setRecords(result.records);
    setMessage(
      result.warning ??
        "Recorded — awaiting external teacher review. This app has not verified or completed the practical.",
    );
  };
  const exportRecord = () => {
    try {
      const blob = new Blob([exportPreparedSlidesEvidence(records)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "lifelens-prepared-slides-record.json";
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage("Anonymous prepared-slide record export started.");
    } catch {
      setMessage(
        "Export could not start. Your record remains available in this browser session.",
      );
    }
  };
  return (
    <article className="page-shell habitat-workspace prepared-slides-workspace">
      <header id="orient" className="page-intro">
        <p className="eyebrow">Stage 5 · outcome 3.2.11</p>
        <h1 tabIndex={-1} data-route-heading>
          Teacher-supervised prepared slides
        </h1>
        <p>
          This is a scaffold and record for a real teacher-supervised practical.
          It does not simulate, verify, complete or attest the practical, and it
          never awards secure status.
        </p>
        <p className="review-status" role={integrity ? "status" : "alert"}>
          <strong>Released configuration:</strong>{" "}
          {integrity
            ? "SHA-256 verified"
            : "integrity check failed — do not record"}
          . Human science, safety and classroom review remains pending.
        </p>
      </header>
      <nav
        className="rhythm-nav"
        aria-label="Prepared-slide practical record steps"
      >
        {[
          "orient",
          "plan",
          "observe",
          "draw",
          "compare",
          "conclude",
          "review",
        ].map((step) => (
          <a
            key={step}
            href={`#${step}`}
            data-control-id={`PREP-SLIDES-RHYTHM:${step}`}
          >
            {step}
          </a>
        ))}
      </nav>
      <section id="plan" className="learning-section">
        <h2>1. Plan the local record</h2>
        <p>
          Use only local, non-personal labels. A label or reference does not
          confirm supervision, approval or completion.
        </p>
        <label>
          Local group label
          <input
            value={draft.localGroupLabel}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                localGroupLabel: event.target.value,
              }))
            }
            data-control-id="PREP-SLIDES:teacher-label"
          />
        </label>
        <label>
          Session label
          <input
            value={draft.sessionLabel}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                sessionLabel: event.target.value,
              }))
            }
            data-control-id="PREP-SLIDES:session-label"
          />
        </label>
        <label>
          Locally supplied procedure reference
          <textarea
            value={draft.procedureReference}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                procedureReference: event.target.value,
              }))
            }
            data-control-id="PREP-SLIDES:procedure-reference"
          />
        </label>
        <label>
          Aim
          <textarea
            value={draft.aim}
            onChange={(event) =>
              setDraft((current) => ({ ...current, aim: event.target.value }))
            }
            data-control-id="PREP-SLIDES:plan"
          />
        </label>
        <label>
          Variable being compared
          <textarea
            data-control-id="PREP-SLIDES:variables-compared"
            value={draft.variables.compared}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                variables: {
                  ...current.variables,
                  compared: event.target.value,
                },
              }))
            }
          />
        </label>
        <label>
          Conditions kept consistent
          <textarea
            data-control-id="PREP-SLIDES:controlled-conditions"
            value={draft.variables.controlledConditions}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                variables: {
                  ...current.variables,
                  controlledConditions: event.target.value,
                },
              }))
            }
          />
        </label>
        <label>
          High-level method record
          <textarea
            data-control-id="PREP-SLIDES:method"
            value={draft.methodRecord}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                methodRecord: event.target.value,
              }))
            }
          />
        </label>
        <label>
          High-level safety record
          <textarea
            data-control-id="PREP-SLIDES:safety"
            value={draft.safetyRecord}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                safetyRecord: event.target.value,
              }))
            }
          />
        </label>
        <details data-control-id="PREP-SLIDES:safety-boundary">
          <summary>High-level safety boundary</summary>
          <ul>
            {PREPARED_SLIDES_CONFIG.safety.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      </section>
      <section id="observe" className="learning-section learning-section-soft">
        <h2>2. Record visible observations</h2>
        <p>
          Describe only what you can see in the real prepared slide. “Not
          visible” and “uncertain” remain limited observations, never absence
          claims. Preview images and optional onion/cheek preparation references
          are not observation evidence or substitutes.
        </p>
        {categories.map((category) => {
          const observation = draft.observations.find(
            (item) => item.categoryId === category.id,
          )!;
          return (
            <fieldset key={category.id}>
              <legend>{category.label}</legend>
              <label>
                Visibility status
                <select
                  data-control-id={`PREP-SLIDES:visibility-${category.id}`}
                  value={observation.visibility}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      observations: current.observations.map((item) =>
                        item.categoryId === category.id
                          ? {
                              ...item,
                              visibility: event.target.value as
                                "observed" | "not-visible" | "uncertain",
                            }
                          : item,
                      ),
                    }))
                  }
                >
                  <option value="observed">Observed</option>
                  <option value="not-visible">Not visible in this view</option>
                  <option value="uncertain">Uncertain</option>
                </select>
              </label>
              <label>
                Magnification or approved scale
                <input
                  data-control-id={`PREP-SLIDES:observation-scale-${category.id}`}
                  value={observation.magnificationOrScale}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      observations: current.observations.map((item) =>
                        item.categoryId === category.id
                          ? {
                              ...item,
                              magnificationOrScale: event.target.value,
                            }
                          : item,
                      ),
                    }))
                  }
                  placeholder="100× or approved scale: local label"
                />
              </label>
              <label>
                Observation
                <textarea
                  value={observation.text}
                  onChange={(event) =>
                    updateObservation(category.id, event.target.value)
                  }
                  data-control-id={`PREP-SLIDES:observation-${category.id}`}
                />
              </label>
            </fieldset>
          );
        })}
      </section>
      <section id="draw" className="learning-section">
        <h2>3. Structured drawing alternative</h2>
        <p>
          Use this keyboard and non-visual alternative to record a drawing
          title, selected visible features, magnification or approved scale and
          a drawing note. It is a record of your real-practical drawing, not an
          image preview or substitute observation.
        </p>
        {categories.map((category) => {
          const drawing = draft.drawings.find(
            (item) => item.categoryId === category.id,
          )!;
          return (
            <fieldset key={category.id}>
              <legend>{category.label}</legend>
              <label>
                Drawing title
                <input
                  value={drawing.title}
                  onChange={(event) =>
                    updateDrawing(category.id, { title: event.target.value })
                  }
                  data-control-id={`PREP-SLIDES:drawing-title-${category.id}`}
                />
              </label>
              <label>
                Magnification or approved scale
                <input
                  data-control-id={`PREP-SLIDES:drawing-scale-${category.id}`}
                  value={drawing.magnificationOrScale}
                  onChange={(event) =>
                    updateDrawing(category.id, {
                      magnificationOrScale: event.target.value,
                    })
                  }
                  placeholder="100× or approved scale: local label"
                />
              </label>
              <p>Select 2–4 features you visibly represented.</p>
              {category.visibleFeatures.map((feature) => (
                <label key={feature}>
                  <input
                    type="checkbox"
                    checked={drawing.features.includes(feature)}
                    onChange={() => toggleFeature(category.id, feature)}
                    data-control-id={`PREP-SLIDES:drawing-feature-${category.id}-${feature}`}
                  />{" "}
                  {feature}
                </label>
              ))}
              <label>
                Drawing note
                <textarea
                  value={drawing.note}
                  onChange={(event) =>
                    updateDrawing(category.id, { note: event.target.value })
                  }
                  data-control-id={`PREP-SLIDES:drawing-note-${category.id}`}
                />
              </label>
            </fieldset>
          );
        })}
      </section>
      <section id="compare" className="learning-section learning-section-soft">
        <h2>4. Compare the two prepared-slide categories</h2>
        <label>
          Visible similarity or difference
          <textarea
            value={draft.comparison.text}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                comparison: { ...current.comparison, text: event.target.value },
              }))
            }
            data-control-id="PREP-SLIDES:comparison"
          />
        </label>
        <label>
          Comparison limitations
          <textarea
            data-control-id="PREP-SLIDES:comparison-limitations"
            value={draft.comparison.limitations}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                comparison: {
                  ...current.comparison,
                  limitations: event.target.value,
                },
              }))
            }
          />
        </label>
      </section>
      <section id="conclude" className="learning-section">
        <h2>5. Cautious conclusion</h2>
        <label>
          What do your recorded observations suggest?
          <textarea
            value={draft.conclusion.text}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                conclusion: { ...current.conclusion, text: event.target.value },
              }))
            }
            data-control-id="PREP-SLIDES:conclusion"
          />
        </label>
        <label>
          Conclusion limitations
          <textarea
            data-control-id="PREP-SLIDES:conclusion-limitations"
            value={draft.conclusion.limitations}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                conclusion: {
                  ...current.conclusion,
                  limitations: event.target.value,
                },
              }))
            }
          />
        </label>
        <p>
          This conclusion is a learner record, not a claim that the practical
          occurred or was externally checked.
        </p>
      </section>
      <section id="review" className="learning-section learning-section-soft">
        <h2>6. Validate, record and hand to a teacher</h2>
        <p>
          {complete
            ? "Record complete — awaiting external teacher review."
            : "Record incomplete. Resolve the validation notes before saving."}
        </p>
        {!complete && (
          <ul>
            {feedback.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <div className="button-row">
          <button
            className="button button-primary"
            type="button"
            disabled={!integrity}
            onClick={save}
            data-control-id="PREP-SLIDES:save"
          >
            Record for teacher review
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={exportRecord}
            data-control-id="PREP-SLIDES:export"
          >
            Export anonymous record
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => {
              try {
                window.print();
                setMessage(
                  "Print dialogue opened. The blank external teacher verification area is included.",
                );
              } catch {
                setMessage(
                  "Print did not open. Your local record has not changed.",
                );
              }
            }}
            data-control-id="PREP-SLIDES:print"
          >
            Print record
          </button>
          <button
            className="button button-quiet"
            type="button"
            onClick={() => {
              setDraft(initialDraft());
              setMessage(
                "Unsaved practical record reset. Saved records are unchanged.",
              );
            }}
            data-control-id="PREP-SLIDES:reset"
          >
            Reset unsaved record
          </button>
          <button
            className="button button-danger"
            type="button"
            data-control-id="PREP-SLIDES:delete-saved"
            onClick={() => {
              if (
                !window.confirm(
                  "Delete all saved prepared-slide records on this device? This cannot be undone.",
                )
              )
                return;
              const result = resetPreparedSlidesEvidence(
                storage("localStorage"),
                storage("sessionStorage"),
              );
              if (result.ok) setRecords([]);
              setMessage(
                result.warning ??
                  "Saved prepared-slide records were deleted on this device.",
              );
            }}
          >
            Delete saved records
          </button>
        </div>
        <p role="status">{message}</p>
        <div className="teacher-verification print-only">
          <h3>External teacher verification (blank)</h3>
          <p>
            Teacher review / comments:
            ________________________________________________
          </p>
          <p>
            Signature or initials: ____________________ Date:
            ____________________
          </p>
        </div>
        <p>
          Saved records: {records.length}.{" "}
          <a href="/progress" data-control-id="CONTEXT-LINK:prepared-slides-progress">Review anonymous progress</a>.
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
    return { getItem: fail, setItem: fail } as unknown as Storage;
  }
}
