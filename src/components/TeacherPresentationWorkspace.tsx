"use client";

/* eslint-disable @next/next/no-img-element -- A native load error drives the configured-asset fallback contract. */

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  microscopeAssetRecords,
  microscopeSlideById,
} from "@/src/data/microscope-assets";
import {
  teacherBoardTopics,
  teacherOutcomeCoverage,
  teacherRouteBoardEntriesFor,
  type TeacherBoardTopic,
} from "@/src/teacher/released-route-board";
import {
  defaultTeacherAssignmentId,
  resetAllLifeLensBrowserData,
  teacherAssignmentFor,
  teacherAssignments,
  type TeacherAssignmentId,
} from "@/src/teacher/teacher-toolkit";

type LayerName = "labels" | "values" | "annotations" | "answers" | "limits";
type LayerState = Record<LayerName, boolean>;

type TeacherPreset = Readonly<{
  id: "onion-orient" | "onion-labels" | "scale-practice" | "model-limits";
  label: string;
  purpose: string;
  slideId: string;
  totalMagnification: number;
  question: string;
  answer: string;
  annotations: readonly string[];
  layers: LayerState;
}>;

const defaultPresetId: TeacherPreset["id"] = "onion-orient";

const teacherPresets: readonly TeacherPreset[] = [
  {
    id: "onion-orient",
    label: "Orient: onion epidermis",
    purpose: "Start with observation before scientific labels.",
    slideId: "mic-onion-epidermis",
    totalMagnification: 40,
    question:
      "What repeated pattern can the class observe before naming any structure?",
    answer:
      "Repeated adjoining cell boundaries form a pattern. A label should not be used as evidence on its own.",
    annotations: [
      "Ask for an observation first, then ask what evidence supports it.",
      "Invite uncertainty where the image does not show a feature clearly.",
    ],
    layers: {
      labels: false,
      values: true,
      annotations: true,
      answers: false,
      limits: false,
    },
  },
  {
    id: "onion-labels",
    label: "Learn: visible labels",
    purpose: "Reveal only declared, observable labels after discussion.",
    slideId: "mic-onion-epidermis",
    totalMagnification: 100,
    question:
      "Which visible feature supports describing the image as adjoining cells?",
    answer:
      "The repeated cell boundaries are directly visible. The view does not establish which organelles are present.",
    annotations: [
      "Use this after students have made an observation.",
      "Keep the distinction between observed feature and inferred structure explicit.",
    ],
    layers: {
      labels: true,
      values: true,
      annotations: true,
      answers: false,
      limits: false,
    },
  },
  {
    id: "scale-practice",
    label: "Investigate: scale practice",
    purpose: "Use the source-provided scale bar with its recorded uncertainty.",
    slideId: "mic-nanoflagellate-scale",
    totalMagnification: 400,
    question:
      "What must accompany a size estimate made from this instructional image?",
    answer:
      "State the source-derived scale, the estimate, units and the approximate 10% uncertainty. It is an instructional mapping pending teacher review.",
    annotations: [
      "The source bar is 5 µm; the cropped field is approximately 20 µm wide.",
      "Ask students to distinguish a measured estimate from an exact claim.",
    ],
    layers: {
      labels: true,
      values: true,
      annotations: true,
      answers: true,
      limits: true,
    },
  },
  {
    id: "model-limits",
    label: "Connect: model limits",
    purpose:
      "Compare authentic image evidence without overstating what a school light microscope can show.",
    slideId: "mic-ecoli-sem",
    totalMagnification: 400,
    question:
      "Why is this image useful for comparison but not evidence of a school light-microscope observation?",
    answer:
      "It is an SEM reference that uses electrons. It can support a resolution comparison, but it is not a school light-microscope view.",
    annotations: [
      "Use the preparation label before discussing the image.",
      "Do not infer internal organelles from this image.",
    ],
    layers: {
      labels: true,
      values: true,
      annotations: true,
      answers: true,
      limits: true,
    },
  },
] as const;

export function isTeacherPreset(
  value: string | undefined,
): value is TeacherPreset["id"] {
  return teacherPresets.some((preset) => preset.id === value);
}

export function TeacherPresentationWorkspace({
  initialPreset = defaultPresetId,
  initialAssignment = defaultTeacherAssignmentId,
  invalidPreset = false,
  invalidAssignment = false,
  initialAssetFailed = false,
}: Readonly<{
  initialPreset?: TeacherPreset["id"];
  initialAssignment?: TeacherAssignmentId;
  invalidPreset?: boolean;
  invalidAssignment?: boolean;
  initialAssetFailed?: boolean;
}>) {
  const [presetId, setPresetId] = useState<TeacherPreset["id"]>(initialPreset);
  const [layers, setLayers] = useState<LayerState>(
    () => presetFor(initialPreset).layers,
  );
  const [presentationSize, setPresentationSize] = useState(true);
  const [assetFailed, setAssetFailed] = useState(initialAssetFailed);
  const [boardTopic, setBoardTopic] = useState<TeacherBoardTopic>(
    "All released topics",
  );
  const [assignmentId, setAssignmentId] = useState<TeacherAssignmentId>(
    initialAssignment,
  );
  const [toolkitStatus, setToolkitStatus] = useState("");
  const currentResetDialog = useRef<HTMLDialogElement>(null);
  const allResetDialog = useRef<HTMLDialogElement>(null);

  const preset = useMemo(() => presetFor(presetId), [presetId]);
  const slide = useMemo(
    () => microscopeSlideById(preset.slideId),
    [preset.slideId],
  );
  const asset = useMemo(
    () =>
      microscopeAssetRecords.find((record) => record.assetId === slide.id) ??
      microscopeAssetRecords[0],
    [slide.id],
  );
  const routeBoardEntries = useMemo(
    () => teacherRouteBoardEntriesFor(boardTopic),
    [boardTopic],
  );
  const assignment = useMemo(
    () => teacherAssignmentFor(assignmentId),
    [assignmentId],
  );

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("preset", presetId);
    if (assignmentId === defaultTeacherAssignmentId) {
      url.searchParams.delete("assignment");
    } else {
      url.searchParams.set("assignment", assignmentId);
    }
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [assignmentId, presetId]);

  const choosePreset = (nextId: TeacherPreset["id"]) => {
    const nextPreset = presetFor(nextId);
    setPresetId(nextId);
    setLayers(nextPreset.layers);
    setAssetFailed(initialAssetFailed);
  };

  const resetPresentation = () => {
    const defaultPreset = presetFor(defaultPresetId);
    setPresetId(defaultPresetId);
    setLayers(defaultPreset.layers);
    setPresentationSize(true);
    setAssetFailed(initialAssetFailed);
  };

  const resetCurrentTeacherTools = () => {
    resetPresentation();
    setBoardTopic("All released topics");
    setAssignmentId(defaultTeacherAssignmentId);
    currentResetDialog.current?.close();
    setToolkitStatus("Teacher-tool configuration reset. No learner data was read or changed.");
  };

  const resetAllLifeLensData = () => {
    try {
      resetAllLifeLensBrowserData(window.localStorage);
      resetAllLifeLensBrowserData(window.sessionStorage);
      allResetDialog.current?.close();
      setToolkitStatus(
        "All LifeLens browser data on this device was cleared. This cannot be undone.",
      );
    } catch {
      allResetDialog.current?.close();
      setToolkitStatus(
        "LifeLens browser data could not be safely reset. Nothing further was changed; export any readable evidence before retrying.",
      );
    }
  };

  const printTeacherSheet = () => {
    window.print();
    setToolkitStatus("Print dialogue opened for the selected teacher sheet.");
  };

  const deepLink = `/teacher?preset=${preset.id}`;
  const assignmentDeepLink = `/teacher?assignment=${assignmentId}`;
  const totalObjective = Math.round(preset.totalMagnification / 10);

  return (
    <div className="page-shell teacher-page">
      <header className="teacher-intro">
        <div>
          <p className="eyebrow">
            Teacher tools · outcome launcher and presentation companion
          </p>
          <h1 tabIndex={-1} data-route-heading>
            Send students straight to today&apos;s science game.
          </h1>
          <p>
            Every released outcome now has a short public mini-game link for
            student devices. Use the outcome table to launch the exact game for
            your lesson; the longer evidence activities and microscope
            presentation tools remain available below. This page reads, stores
            and links no student answer, observation, Progress or identifying data.
          </p>
          <div className="button-row">
            <Link className="button button-primary" href="/play" data-control-id="TEACHER-GAME-OPEN:lobby">Open all student mini-games</Link>
            <a className="button button-secondary" href="#teacher-coverage-title" data-control-id="CONTEXT-LINK:teacher-game-links">Jump to outcome links</a>
          </div>
        </div>
        <aside
          className="teacher-readiness"
          aria-label="Teacher presentation readiness"
        >
          <strong>Science review pending</strong>
          <p>
            Slide identity, calibration language and classroom flow still
            require named teacher review.
          </p>
        </aside>
      </header>

      {invalidPreset && (
        <p className="teacher-warning" role="alert">
          That presentation preset is not recognised. The configured onion
          orientation preset is shown instead.
        </p>
      )}

      <section
        className="teacher-route-board"
        aria-labelledby="teacher-route-board-title"
      >
        <div className="teacher-route-board-heading">
          <div>
            <p className="eyebrow">Stage 6 · route briefing</p>
            <h2 id="teacher-route-board-title">
              Open a released student route
            </h2>
          </div>
          <label className="teacher-board-filter">
            <span>Route topic</span>
            <select
              value={boardTopic}
              data-control-id="TEACHER-BOARD-FILTER:topic"
              onChange={(event) =>
                setBoardTopic(event.target.value as TeacherBoardTopic)
              }
            >
              {teacherBoardTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="teacher-route-board-note" role="status">
          {routeBoardEntries.length} released{" "}
          {routeBoardEntries.length === 1 ? "route" : "routes"} shown. This is a
          local briefing list, not a student-record dashboard.
        </p>
        <div className="teacher-route-board-grid">
          {routeBoardEntries.map((entry) => (
            <article className="teacher-route-card" key={entry.path}>
              <p className="eyebrow">{entry.topic}</p>
              <h3>{entry.label}</h3>
              <p>{entry.learningFocus}</p>
              <p className="source-scope">
                <strong>Source boundary:</strong> {entry.sourceBoundary}
              </p>
              <p className="model-note">
                <strong>Review boundary:</strong> {entry.reviewBoundary}
              </p>
              <a
                className="button button-secondary"
                href={entry.path}
                data-control-id={`TEACHER-BOARD-OPEN:${entry.controlSuffix}`}
              >
                Open {entry.label}
              </a>
            </article>
          ))}
        </div>
        <aside className="worked-example" role="note">
          <strong>Scope boundary:</strong> The deferred cultural-classification
          outcome 3.1.7 is not listed, linked or substituted here. This
          teacher toolkit is local-only and never creates student tracking,
          approval or attestation.
        </aside>
      </section>

      {invalidAssignment && (
        <p className="teacher-warning" role="alert">
          That assignment preset is not recognised. The microscope
          investigation preset is shown instead.
        </p>
      )}

      <section className="teacher-toolkit" aria-labelledby="teacher-toolkit-title">
        <div className="teacher-toolkit-heading">
          <div>
            <p className="eyebrow">Classroom planning toolkit</p>
            <h2 id="teacher-toolkit-title">Plan, prompt and print locally</h2>
          </div>
          <p>
            These controls encode a route and teaching prompt only. They do
            not read student records, create accounts, collect names or imply
            that any work has been reviewed.
          </p>
        </div>
        <div className="teacher-toolkit-grid">
          <label className="teacher-select-label">
            <span>Assignment preset</span>
            <select
              value={assignmentId}
              data-control-id="TEACHER-ASSIGNMENT:select"
              onChange={(event) =>
                setAssignmentId(event.target.value as TeacherAssignmentId)
              }
            >
              {teacherAssignments.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.label}
                </option>
              ))}
            </select>
          </label>
          <div className="teacher-deep-link">
            <span className="teacher-control-label">Assignment deep link</span>
            <a
              href={assignmentDeepLink}
              data-control-id={`TEACHER-ASSIGNMENT:link:${assignment.id}`}
            >
              {assignmentDeepLink}
            </a>
            <span>Only this preset identifier is encoded.</span>
          </div>
          <a
            className="button button-primary"
            href={assignment.activityPath}
            data-control-id={`TEACHER-ACTIVITY-OPEN:${assignment.id}`}
          >
            Open {assignment.activityLabel}
          </a>
        </div>

        <div className="teacher-prompt-grid">
          <article>
            <p className="eyebrow">Outcome coverage</p>
            <p>
              <strong>{assignment.outcomeCodes.join(" · ")}</strong>
            </p>
            <p>Selected preset outcomes; the full released coverage is below.</p>
          </article>
          <article>
            <p className="eyebrow">Misconception prompt</p>
            <p>{assignment.misconceptionPrompt}</p>
          </article>
          <article>
            <p className="eyebrow">Suggested question</p>
            <p>{assignment.suggestedQuestion}</p>
          </article>
        </div>
      </section>

      <section className="teacher-coverage" aria-labelledby="teacher-coverage-title">
        <div className="teacher-toolkit-heading">
          <div>
            <p className="eyebrow">Student lesson launcher</p>
            <h2 id="teacher-coverage-title">One shareable mini-game for every released outcome</h2>
          </div>
          <p>
            Open a game and share its stable address with students. These links
            contain no student data and do not create a learner progress dashboard.
            The culturally specific outcome 3.1.7 remains deliberately absent.
          </p>
        </div>
        <div className="teacher-coverage-table-wrap">
          <table>
            <caption>Released LifeLens outcome mini-games and deeper activities</caption>
            <thead>
              <tr>
                <th>Outcome</th>
                <th>Focus</th>
                <th>Student mini-game</th>
                <th>Explore deeper</th>
                <th>Availability</th>
              </tr>
            </thead>
            <tbody>
              {teacherOutcomeCoverage.map((item) => (
                <tr key={item.code}>
                  <th>{item.code}</th>
                  <td>{item.focus}</td>
                  <td><Link className="teacher-game-link" href={item.playPath} data-control-id={`TEACHER-GAME-OPEN:${item.code}`}>Play {item.gameTitle}</Link></td>
                  <td><a href={item.route} data-control-id={`CONTEXT-LINK:teacher-outcome-${item.code.replaceAll(".", "-")}`}>{item.routeLabel}</a></td>
                  <td>{item.availability}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="teacher-print-sheet" aria-labelledby="teacher-print-title">
        <div className="teacher-toolkit-heading">
          <div>
            <p className="eyebrow">Printable planning sheet</p>
            <h2 id="teacher-print-title">{assignment.sheetTitle}</h2>
          </div>
          <button
            type="button"
            className="button button-secondary"
            onClick={printTeacherSheet}
            data-control-id="TEACHER-SHEET:print"
          >
            Print selected sheet
          </button>
        </div>
        <p>{assignment.sheetPurpose}</p>
        <ol className="teacher-sheet-fields">
          {assignment.sheetSections.map((section) => (
            <li key={section}>
              <strong>{section}</strong>
              <span aria-hidden="true" />
            </li>
          ))}
        </ol>
        <p className="model-note"><strong>Boundary:</strong> {assignment.caution}</p>
      </section>

      <section className="teacher-data-tools" aria-labelledby="teacher-data-tools-title">
        <div>
          <p className="eyebrow">Anonymous local data</p>
          <h2 id="teacher-data-tools-title">Evidence transfer and resets</h2>
          <p>
            Import, export and print anonymous evidence on the dedicated
            evidence page. It validates files before changes and does not
            create a class list or connect a record to a person.
          </p>
        </div>
        <div className="button-row">
          <a
            className="button button-secondary"
            href="/progress#evidence-tools-title"
            data-control-id="TEACHER-DATA:open-progress"
          >
            Open anonymous import/export
          </a>
          <button
            type="button"
            className="button button-quiet"
            onClick={() => currentResetDialog.current?.showModal()}
            data-control-id="TEACHER-RESET:current"
          >
            Reset teacher tools
          </button>
          <button
            type="button"
            className="button button-danger"
            onClick={() => allResetDialog.current?.showModal()}
            data-control-id="TEACHER-RESET:all"
          >
            Reset all LifeLens data
          </button>
        </div>
        {toolkitStatus && <p className="progress-message" role="status">{toolkitStatus}</p>}
      </section>

      <section
        className="teacher-controls"
        aria-labelledby="teacher-controls-title"
      >
        <div className="teacher-controls-heading">
          <div>
            <p className="eyebrow">Presenter controls</p>
            <h2 id="teacher-controls-title">Configured display state</h2>
          </div>
          <button
            type="button"
            className="button button-secondary"
            data-control-id="MIC-TEACHER-MODE"
            aria-label="Presentation layout"
            aria-pressed={presentationSize}
            onClick={() => setPresentationSize((current) => !current)}
          >
            {presentationSize
              ? "Use compact presenter layout"
              : "Use presentation-size layout"}
          </button>
        </div>

        <div className="teacher-control-grid">
          <label className="teacher-select-label">
            <span>Microscope preset</span>
            <select
              value={preset.id}
              data-control-id="MIC-TEACHER-PRESET"
              onChange={(event) =>
                choosePreset(event.target.value as TeacherPreset["id"])
              }
            >
              {teacherPresets.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {candidate.label}
                </option>
              ))}
            </select>
          </label>
          <div className="teacher-deep-link">
            <span className="teacher-control-label">
              Student-data-free deep link
            </span>
            <a
              href={deepLink}
              data-control-id={`MIC-TEACHER-PRESET:link:${preset.id}`}
            >
              {deepLink}
            </a>
            <span>Only the configured preset identifier is encoded.</span>
          </div>
          <fieldset className="teacher-layer-toggles">
            <legend>Show on the projected display</legend>
            {(
              [
                ["labels", "Show labels"],
                ["values", "Show values"],
                ["annotations", "Show annotations"],
                ["answers", "Show suggested answers"],
                ["limits", "Show model limitations"],
              ] as const
            ).map(([layer, label]) => (
              <label key={layer}>
                <input
                  type="checkbox"
                  checked={layers[layer]}
                  data-control-id={`MIC-TEACHER-TOGGLE:${layer}`}
                  onChange={() =>
                    setLayers((current) => ({
                      ...current,
                      [layer]: !current[layer],
                    }))
                  }
                />
                {label}
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            className="button button-quiet"
            data-control-id="MIC-TEACHER-RESET"
            onClick={resetPresentation}
          >
            Reset presentation
          </button>
        </div>
      </section>

      <section
        className="teacher-stage"
        data-presentation-size={presentationSize}
        aria-labelledby="teacher-stage-title"
      >
        <div className="teacher-stage-heading">
          <div>
            <p className="eyebrow">{preset.purpose}</p>
            <h2 id="teacher-stage-title">{slide.title}</h2>
          </div>
          <p className="teacher-prompt">
            <strong>Ask:</strong> {preset.question}
          </p>
        </div>

        <div className="teacher-display-layout">
          <figure className="teacher-micrograph">
            {assetFailed ? (
              <div className="teacher-asset-fallback" role="alert">
                <strong>Specimen image unavailable.</strong>
                <span>
                  The source record, semantic evidence and presentation controls
                  remain available. No decorative substitute is shown.
                </span>
              </div>
            ) : (
              <img
                src={slide.assetPath}
                alt={`Authentic source image: ${slide.title}. ${slide.visibleFeatures.map((feature) => feature.description).join(" ")}`}
                onError={() => setAssetFailed(true)}
              />
            )}
            <figcaption>
              Authentic source image · {slide.preparation}. Teacher science
              review: pending.
            </figcaption>
          </figure>

          <aside
            className="teacher-semantic-panel"
            aria-label="Current presentation state"
          >
            <h3>Current presentation state</h3>
            <dl>
              <div>
                <dt>Slide</dt>
                <dd>{slide.title}</dd>
              </div>
              <div>
                <dt>Presentation layout</dt>
                <dd>{presentationSize ? "Large" : "Compact"}</dd>
              </div>
              <div>
                <dt>Prompt</dt>
                <dd>{preset.question}</dd>
              </div>
              <div>
                <dt>Source record</dt>
                <dd>
                  <a href={asset.sourcePage} target="_blank" rel="noreferrer">
                    {asset.creatorInstitution}: {asset.title}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Licence</dt>
                <dd>{asset.licence}</dd>
              </div>
              <div>
                <dt>Uncertainty</dt>
                <dd>{asset.uncertainty}</dd>
              </div>
            </dl>
            <p>
              These controls change what the class sees, not microscope evidence
              or student records.
            </p>
          </aside>
        </div>

        <div className="teacher-layer-grid" aria-live="polite">
          {layers.labels && (
            <section
              className="teacher-layer"
              aria-labelledby="teacher-labels-title"
            >
              <h3 id="teacher-labels-title">Visible labels</h3>
              <ul>
                {slide.visibleFeatures.map((feature) => (
                  <li key={feature.id}>
                    <strong>{feature.label}:</strong> {feature.description}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {layers.values && (
            <section
              className="teacher-layer"
              aria-labelledby="teacher-values-title"
            >
              <h3 id="teacher-values-title">Values and source context</h3>
              <dl>
                <div>
                  <dt>Eyepiece × objective</dt>
                  <dd>
                    10× × {totalObjective}× = {preset.totalMagnification}×
                  </dd>
                </div>
                <div>
                  <dt>Calibration</dt>
                  <dd>
                    {slide.calibration.status === "calibrated"
                      ? `${slide.calibration.uncertaintyPercent}% approximate uncertainty`
                      : "Qualitative only — no size estimate"}
                  </dd>
                </div>
              </dl>
            </section>
          )}
          {layers.annotations && (
            <section
              className="teacher-layer"
              aria-labelledby="teacher-annotations-title"
            >
              <h3 id="teacher-annotations-title">Teacher annotations</h3>
              <ul>
                {preset.annotations.map((annotation) => (
                  <li key={annotation}>{annotation}</li>
                ))}
              </ul>
            </section>
          )}
          {layers.answers && (
            <section
              className="teacher-layer teacher-answer"
              aria-labelledby="teacher-answer-title"
            >
              <h3 id="teacher-answer-title">Suggested answer</h3>
              <p>{preset.answer}</p>
            </section>
          )}
          {layers.limits && (
            <section
              className="teacher-layer teacher-limits"
              aria-labelledby="teacher-limits-title"
            >
              <h3 id="teacher-limits-title">Model limitations</h3>
              <p>{slide.resolutionLimit}</p>
              <p>
                This presentation uses a fixed authentic source image and an
                instructional magnification display; it is not a physical
                optical simulation.
              </p>
            </section>
          )}
        </div>
      </section>

      <section
        className="teacher-route-notes"
        aria-labelledby="teacher-notes-title"
      >
        <h2 id="teacher-notes-title">Scope and fallback</h2>
        <p>
          This route intentionally does not offer pause or step controls: the
          presentation is static, so those controls would have no scientific
          effect. For live microscope controls and the full seven-step student
          activity, use the <a href="/microscope" data-control-id="CONTEXT-LINK:teacher-microscope">virtual microscope</a>.
        </p>
        <p>
          Print uses the browser print command. Presenter controls are omitted
          from print so the selected source image, prompt and any visible
          teaching layers remain readable on paper.
        </p>
      </section>

      <dialog
        ref={currentResetDialog}
        className="progress-dialog"
        aria-labelledby="teacher-reset-current-title"
      >
        <form method="dialog">
          <p className="eyebrow">Teacher configuration reset</p>
          <h2 id="teacher-reset-current-title">Reset teacher tools?</h2>
          <p>
            This restores the route filter, assignment preset and presenter
            controls on this page. It does not read, delete or change learner
            evidence.
          </p>
          <div className="button-row">
            <button
              type="button"
              className="button button-primary"
              onClick={resetCurrentTeacherTools}
              data-control-id="TEACHER-RESET:current-confirm"
            >
              Reset teacher tools
            </button>
            <button
              className="button button-secondary"
              data-control-id="TEACHER-RESET:current-cancel"
            >
              Cancel
            </button>
          </div>
        </form>
      </dialog>

      <dialog
        ref={allResetDialog}
        className="progress-dialog"
        aria-labelledby="teacher-reset-all-title"
      >
        <form method="dialog">
          <p className="eyebrow">All browser data reset</p>
          <h2 id="teacher-reset-all-title">Delete all LifeLens browser data?</h2>
          <p>
            This deletes LifeLens preferences and anonymous local evidence in
            this browser on this device. It cannot be undone and does not
            affect another browser, a school system or any teacher record.
          </p>
          <div className="button-row">
            <button
              type="button"
              className="button button-danger"
              onClick={resetAllLifeLensData}
              data-control-id="TEACHER-RESET:all-confirm"
            >
              Delete all LifeLens data
            </button>
            <button
              className="button button-secondary"
              data-control-id="TEACHER-RESET:all-cancel"
            >
              Cancel
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

function presetFor(id: TeacherPreset["id"]): TeacherPreset {
  return (
    teacherPresets.find((preset) => preset.id === id) ?? teacherPresets[0]!
  );
}
