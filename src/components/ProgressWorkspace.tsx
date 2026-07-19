"use client";

import { useEffect, useRef, useState } from "react";
import {
  CLASSIFICATION_EVIDENCE_KEY,
  CLASSIFICATION_EVIDENCE_SESSION_KEY,
  LEGACY_CLASSIFICATION_PURPOSE_KEY,
  LEGACY_CLASSIFICATION_PURPOSE_SESSION_KEY,
  createEnvelope,
  readClassificationEvidence,
} from "@/src/science/classification/evidence-store";
import { MICROSCOPE_EVIDENCE_KEY } from "@/src/investigations/microscope-evidence";
import { parseStoredMicroscopeEvidence } from "@/src/investigations/microscope-evidence-schema";
import {
  LIVING_EVIDENCE_KEY,
  LIVING_EVIDENCE_SESSION_KEY,
  createLivingEvidenceEnvelope,
  readLivingEvidence,
} from "@/src/science/living/evidence-store";
import {
  CELLS_EVIDENCE_KEY,
  CELLS_EVIDENCE_SESSION_KEY,
  createCellsEvidenceEnvelope,
  readCellsEvidence,
} from "@/src/science/cells/evidence-store";
import {
  PREPARED_SLIDES_EVIDENCE_KEY,
  PREPARED_SLIDES_EVIDENCE_SESSION_KEY,
  PREPARED_SLIDES_SESSION_AUTHORITY_KEY,
  createPreparedSlidesEnvelope,
  readPreparedSlidesEvidence,
} from "@/src/science/cells/prepared-slides-evidence-store";
import {
  DOSSIER_EVIDENCE_KEY,
  DOSSIER_EVIDENCE_SESSION_KEY,
  createDossierEvidenceEnvelope,
  readDossierEvidence,
} from "@/src/science/dossier/kangaroo-dossier-evidence-store";
import {
  PROGRESS_SESSION_AUTHORITY_KEY,
  progressSessionAuthorityActive,
} from "@/src/progress/storage-authority";
import {
  copyableProgressSummary,
  emptyProgressBundle,
  exportProgressBundle,
  mergeProgressBundles,
  parseProgressImport,
  previewProgressImport,
  progressRows,
  sanitizeProgressBundle,
  type ProgressBundle,
  type ProgressImport,
  type ProgressStatus,
} from "@/src/progress/evidence";

const MICROSCOPE_SESSION_KEY = "lifelens:v1:microscope-evidence:session";
const MICROSCOPE_SESSION_MARKER =
  "lifelens:v1:microscope-evidence:session-fallback";
const lifelensEvidenceKeys = [
  MICROSCOPE_EVIDENCE_KEY,
  MICROSCOPE_SESSION_KEY,
  MICROSCOPE_SESSION_MARKER,
  CLASSIFICATION_EVIDENCE_KEY,
  CLASSIFICATION_EVIDENCE_SESSION_KEY,
  LEGACY_CLASSIFICATION_PURPOSE_KEY,
  LEGACY_CLASSIFICATION_PURPOSE_SESSION_KEY,
  LIVING_EVIDENCE_KEY,
  LIVING_EVIDENCE_SESSION_KEY,
  CELLS_EVIDENCE_KEY,
  CELLS_EVIDENCE_SESSION_KEY,
  PREPARED_SLIDES_EVIDENCE_KEY,
  PREPARED_SLIDES_EVIDENCE_SESSION_KEY,
  PREPARED_SLIDES_SESSION_AUTHORITY_KEY,
  DOSSIER_EVIDENCE_KEY,
  DOSSIER_EVIDENCE_SESSION_KEY,
  PROGRESS_SESSION_AUTHORITY_KEY,
] as const;

export function ProgressWorkspace() {
  const [bundle, setBundle] = useState<ProgressBundle>(emptyProgressBundle());
  const [tier, setTier] = useState<"persistent" | "session" | "memory">(
    "memory",
  );
  const [warning, setWarning] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | ProgressStatus>("all");
  const [pending, setPending] = useState<ProgressImport | null>(null);
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const [message, setMessage] = useState<string | null>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const importDialog = useRef<HTMLDialogElement>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const deleteTrigger = useRef<HTMLButtonElement>(null);
  const keepEvidence = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    loadProgressBundle().then(
      ({ bundle: next, tier: nextTier, warning: nextWarning }) => {
        setBundle(next);
        setTier(nextTier);
        setWarning(nextWarning);
      },
    );
  }, []);

  const rows = progressRows(bundle).filter(
    (row) => filter === "all" || row.status === filter,
  );
  const summary = copyableProgressSummary(bundle);
  const preview = pending
    ? previewProgressImport(pending, bundle, importMode)
    : null;

  const chooseFile = () => importInput.current?.click();
  const readFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setMessage(
        "Import not started: the selected file is larger than the 2 MB safety limit.",
      );
      return;
    }
    try {
      const parsed = parseProgressImport(await file.text());
      setPending(parsed);
      setImportMode("merge");
      setMessage(null);
      importDialog.current?.showModal();
    } catch (error) {
      setPending(null);
      setMessage(
        error instanceof Error
          ? `Import not applied: ${error.message}`
          : "Import not applied: the file could not be validated.",
      );
    }
  };

  const applyImport = () => {
    if (!pending) return;
    const next = sanitizeProgressBundle(
      importMode === "merge"
        ? mergeProgressBundles(bundle, pending.bundle)
        : pending.bundle,
    );
    const result = writeProgressBundle(next);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setBundle(next);
    setTier(result.tier);
    setWarning(result.warning);
    setPending(null);
    importDialog.current?.close();
    setMessage(
      `${importMode === "merge" ? "Merged" : "Replaced"} anonymous evidence after validating the complete ${pending.source} bundle. ${result.message}`,
    );
  };

  const exportEvidence = () => {
    try {
      const blob = new Blob([exportProgressBundle(bundle)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "lifelens-anonymous-progress.json";
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage("Anonymous progress export started.");
    } catch {
      setMessage(
        "Export could not start. Use the copyable summary below; your local evidence has not changed.",
      );
    }
  };

  const print = () => {
    try {
      window.print();
      setMessage(
        "Print dialogue opened. If it is blocked, use the copyable summary below.",
      );
    } catch {
      setMessage(
        "Print did not open. Use the copyable summary below; your local evidence has not changed.",
      );
    }
  };

  const resetView = () => {
    setFilter("all");
    setMessage("Progress view reset. Submitted evidence is unchanged.");
  };
  const resetActivity = () => {
    setPending(null);
    importDialog.current?.close();
    setMessage(
      "Import preview reset. Submitted evidence and progress view are unchanged.",
    );
  };
  const deleteEvidence = () => {
    const result = writeProgressBundle(emptyProgressBundle(), true);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setBundle(emptyProgressBundle());
    setTier(result.tier);
    setWarning(result.warning);
    deleteDialog.current?.close();
    setMessage(
      "Submitted LifeLens microscope, classification, living-things, cells, prepared-slide and dossier records were deleted. Preferences were not changed.",
    );
  };
  const openDelete = () => {
    deleteDialog.current?.showModal();
    requestAnimationFrame(() => keepEvidence.current?.focus());
  };

  return (
    <div className="page-shell progress-page">
      <section className="progress-hero" aria-labelledby="progress-title">
        <p className="eyebrow">
          Anonymous local evidence · released Stage 2–5 activities
        </p>
        <h1 id="progress-title" tabIndex={-1} data-route-heading>
          Progress from released activities
        </h1>
        <p>
          Only implemented outcomes are shown. Status is evidence guidance, not
          a grade: <strong>secure</strong> needs the outcome&apos;s complete
          validated evidence pattern, including an explanation or application
          where required. Prepared-slide and dossier records can only be{" "}
          <strong>teacher review required</strong> pending human review.
        </p>
        <p className="progress-storage" role={warning ? "alert" : "status"}>
          Storage: <strong>{tier}</strong>
          {warning
            ? ` — ${warning}`
            : ". No name, account, device identifier or analytics data is collected."}
        </p>
      </section>

      <section
        className="progress-panel"
        aria-labelledby="progress-summary-title"
      >
        <div className="section-heading compact-heading">
          <div>
            <p className="eyebrow">Evidence status</p>
            <h2 id="progress-summary-title">Implemented learning outcomes</h2>
          </div>
          <label className="progress-filter">
            Show status{" "}
            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as "all" | ProgressStatus)
              }
              data-control-id="PROGRESS-FILTER"
            >
              <option value="all">All statuses</option>
              <option value="not attempted">Not attempted</option>
              <option value="developing">Developing</option>
              <option value="secure">Secure</option>
              <option value="teacher review required">
                Teacher review required
              </option>
            </select>
          </label>
        </div>
        <div className="progress-grid">
          {rows.map((row) => (
            <article className="progress-card" key={row.outcome}>
              <p className="eyebrow">Outcome {row.outcome}</p>
              <h3>{row.task}</h3>
              <p>
                <span
                  className={`progress-status status-${row.status.replace(" ", "-")}`}
                >
                  {row.status}
                </span>
              </p>
              <p>
                {row.records} validated evidence record
                {row.records === 1 ? "" : "s"} retained locally.
              </p>
              {row.outcome === "3.1.5" && habitatSpeciesSummary(bundle).length > 0 && (
                <p>
                  Organism survey IDs retained: {habitatSpeciesSummary(bundle).join(", ")}.
                </p>
              )}
              <details data-control-id={`PROGRESS-DETAIL:${row.outcome}`}>
                <summary>How this status is decided</summary>
                <p>{criteria(row.outcome)}</p>
              </details>
            </article>
          ))}
        </div>
      </section>

      <section
        className="progress-panel"
        aria-labelledby="evidence-tools-title"
      >
        <p className="eyebrow">Portable evidence</p>
        <h2 id="evidence-tools-title">Export, import, print and reset</h2>
        <p>
          Imports are anonymous, validated in memory before any change, and
          limited to 2 MB. Merge removes canonical duplicates; replace only
          changes evidence after the confirmation below.
        </p>
        <div className="button-row">
          <button
            className="button button-primary"
            type="button"
            onClick={exportEvidence}
            data-control-id="EVIDENCE-EXPORT:progress"
          >
            Export anonymous progress
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={chooseFile}
            data-control-id="EVIDENCE-IMPORT:progress"
          >
            Import anonymous progress
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={print}
            data-control-id="EVIDENCE-PRINT:progress"
          >
            Print progress summary
          </button>
        </div>
        <input
          ref={importInput}
          className="visually-hidden"
          type="file"
          data-control-id="EVIDENCE-IMPORT:file"
          accept="application/json,.json"
          onChange={readFile}
          aria-label="Choose anonymous LifeLens evidence file"
        />
        <div className="button-row progress-resets">
          <button
            className="button button-quiet"
            type="button"
            onClick={resetView}
            data-control-id="PROGRESS-FILTER:reset-view"
          >
            Reset progress view
          </button>
          <button
            className="button button-quiet"
            type="button"
            onClick={resetActivity}
            data-control-id="EVIDENCE-IMPORT:reset-preview"
          >
            Reset import preview
          </button>
          <button
            ref={deleteTrigger}
            className="button button-danger"
            type="button"
            onClick={openDelete}
            data-control-id="EVIDENCE-RESET-ALL:progress"
          >
            Delete submitted LifeLens evidence
          </button>
        </div>
        {message && (
          <p role="status" className="progress-message">
            {message}
          </p>
        )}
        <label className="copy-summary">
          Copyable progress summary
          <textarea
            readOnly
            value={summary}
            data-control-id="EVIDENCE-EXPORT:copy-summary"
          />
        </label>
      </section>

      <dialog
        ref={importDialog}
        aria-labelledby="import-title"
        onCancel={() => setPending(null)}
        className="progress-dialog"
      >
        <form method="dialog">
          <p className="eyebrow">Validated import preview</p>
          <h2 id="import-title">Choose how to apply anonymous evidence</h2>
          {preview && (
            <>
              <p>
                {preview.microscope} microscope, {preview.classification}{" "}
                classification, {preview.living} living-things, {preview.cells}{" "}
                cells, {preview.preparedSlides} prepared-slide and{" "}
                {preview.dossier} dossier records would be available after
                canonical duplicate handling.
              </p>
              <ul>
                {preview.issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            </>
          )}
          <fieldset>
            <legend>Import choice</legend>
            <label>
              <input
                type="radio"
                name="import-mode"
                data-control-id="EVIDENCE-IMPORT:mode-merge"
                checked={importMode === "merge"}
                onChange={() => setImportMode("merge")}
              />{" "}
              Merge with current validated evidence
            </label>
            <label>
              <input
                type="radio"
                name="import-mode"
                data-control-id="EVIDENCE-IMPORT:mode-replace"
                checked={importMode === "replace"}
                onChange={() => setImportMode("replace")}
              />{" "}
              Replace submitted LifeLens evidence
            </label>
          </fieldset>
          <div className="button-row">
            <button
              type="button"
              className="button button-primary"
              onClick={applyImport}
              data-control-id="EVIDENCE-IMPORT:confirm"
            >
              Confirm {importMode} import
            </button>
            <button
              className="button button-secondary"
              value="cancel"
              data-control-id="EVIDENCE-IMPORT:cancel"
            >
              Cancel import
            </button>
          </div>
        </form>
      </dialog>
      <dialog
        ref={deleteDialog}
        aria-labelledby="delete-title"
        className="progress-dialog"
        onClose={() => deleteTrigger.current?.focus()}
      >
        <form method="dialog">
          <p className="eyebrow">Evidence deletion</p>
          <h2 id="delete-title">Delete submitted LifeLens evidence?</h2>
          <p>
            This deletes anonymous microscope, classification, living-things,
            cells, prepared-slide and dossier evidence in LifeLens storage on
            this device. It does not change display preferences. This cannot be
            undone.
          </p>
          <div className="button-row">
            <button
              ref={keepEvidence}
              className="button button-secondary"
              value="cancel"
              data-control-id="EVIDENCE-RESET-ALL:keep"
            >
              Keep evidence
            </button>
            <button
              type="button"
              className="button button-danger"
              onClick={deleteEvidence}
              data-control-id="EVIDENCE-RESET-ALL:confirm"
            >
              Delete evidence now
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

function habitatSpeciesSummary(bundle: ProgressBundle): readonly string[] {
  const names = bundle.classification.flatMap((record) => {
    if (record.kind !== "habitat-investigation") return [];
    const surveys = record.response.organismSurveyRecords;
    if (!Array.isArray(surveys)) return [];
    return surveys.flatMap((survey) =>
      typeof survey === "object" && survey !== null &&
      "acceptedId" in survey && typeof survey.acceptedId === "string"
        ? [survey.acceptedId]
        : [],
    );
  });
  return [...new Set(names)];
}

function criteria(outcome: string): string {
  return (
    (
      {
        "3.1.1":
          "A current complete 12-case sort and a separately valid non-virus claim-evidence-reasoning response are both required.",
        "3.2.1":
          "A correct organism-to-cell scale order and a separate independent explanation of all three cell-theory statements with a model limitation are required.",
        "3.2.2":
          "A complete, correct placement of all declared shared and selected plant-model structures is required.",
        "3.2.4":
          "A separate independently validated comparison and model limitation are required.",
        "3.2.5":
          "Distinct valid observations from two slides plus a check, explanation and investigation are required.",
        "3.2.7":
          "Valid scientific drawings from two different reviewed single-celled sources are required.",
        "3.2.8":
          "A complete declared feature map and a separate independent structure–function, division-of-labour and limitation response are required.",
        "3.2.9":
          "One complete checked declared cell-to-organism hierarchy and explanation distinguishing every level is required.",
        "3.2.10":
          "Independent valid feature-to-function explanations for at least one animal and one plant case are required.",
        "3.2.11":
          "One complete released-configuration prepared-slide record is retained. It always requires external teacher review and can never be marked secure by this app.",
        "3.3.1":
          "One complete eastern grey kangaroo dossier is retained. It remains teacher review required while human science/content review is pending.",
        "3.1.2":
          "A valid grouping comparison and a separate written explanation are required.",
        "3.1.3":
          "Valid seven-rank and binomial records for two distinct taxa are required, including at least one replayable correction history.",
        "3.1.4":
          "Two distinct valid structural comparisons are required; each includes a written conclusion and evidence limit.",
        "3.1.5":
          "A valid Lake Illawarra virtual survey and a separate independent feature-to-condition report with a limitation are required.",
        "3.1.6":
          "A repaired key interpretation and a separately validated key-builder application are required.",
      } as Record<string, string>
    )[outcome] ?? "Only released evidence is counted."
  );
}

export async function loadProgressBundle(
  override?: ProgressStorageTargets,
): Promise<{
  bundle: ProgressBundle;
  tier: "persistent" | "session" | "memory";
  warning: string | null;
}> {
  if (!override && typeof window === "undefined")
    return {
      bundle: emptyProgressBundle(),
      tier: "memory",
      warning: "Browser storage is unavailable during this render.",
    };
  const local = override
    ? override.local
      ? safeStorage(override.local)
      : { storage: unavailableStorage(), available: false }
    : safeBrowserStorage("localStorage");
  const session = override
    ? override.session
      ? safeStorage(override.session)
      : { storage: unavailableStorage(), available: false }
    : safeBrowserStorage("sessionStorage");
  const sessionAuthoritative = progressSessionAuthorityActive(session.storage);
  const activeLocal = sessionAuthoritative
    ? { storage: unavailableStorage(), available: false }
    : local;
  const microscope = readMicroscope(activeLocal, session);
  // This call deliberately performs the released v1 purpose migration before
  // aggregation, so a learner need not revisit the original activity first.
  const classificationLoad = readClassificationEvidence(
    activeLocal.storage,
    session.storage,
  );
  const classification = classificationLoad.records;
  const livingLoad = readLivingEvidence(activeLocal.storage, session.storage);
  const living = livingLoad.records;
  const cellsLoad = readCellsEvidence(activeLocal.storage, session.storage);
  const cells = cellsLoad.records;
  const preparedLoad = readPreparedSlidesEvidence(
    activeLocal.storage,
    session.storage,
    sessionAuthoritative,
  );
  const preparedSlides = preparedLoad.records;
  const dossierLoad = readDossierEvidence(activeLocal.storage, session.storage);
  const dossier = dossierLoad.records;
  const classificationTier =
    classificationLoad.tier === "memory" && activeLocal.available
      ? "persistent"
      : classificationLoad.tier;
  const classificationWarning =
    !activeLocal.available && !session.available
      ? "Browser storage is unavailable. Classification evidence is retained only while this tab stays open."
      : !activeLocal.available
        ? "Persistent storage is unavailable. Classification evidence is available for this browser session only."
        : classificationLoad.warning;
  const tier = [
    microscope.tier,
    classificationTier,
    livingLoad.tier,
    cellsLoad.tier,
    preparedLoad.tier,
    dossierLoad.tier,
  ].includes("memory")
    ? "memory"
    : [
          microscope.tier,
          classificationTier,
          livingLoad.tier,
          cellsLoad.tier,
          preparedLoad.tier,
          dossierLoad.tier,
        ].includes("session")
      ? "session"
      : "persistent";
  const warnings = [
    sessionAuthoritative
      ? "A complete validated progress change is using the session-authoritative evidence set because persistent storage could not be updated."
      : null,
    microscope.warning,
    classificationWarning,
    livingLoad.warning,
    cellsLoad.warning,
    preparedLoad.warning,
    dossierLoad.warning,
  ].filter((value): value is string => Boolean(value));
  return {
    bundle: {
      microscope: microscope.records,
      classification,
      living,
      cells,
      preparedSlides,
      dossier,
    },
    tier,
    warning: warnings.length ? [...new Set(warnings)].join(" ") : null,
  };
}

function safeStorage(storage: Storage): {
  storage: Storage;
  available: boolean;
} {
  try {
    storage.getItem("lifelens:storage-probe");
    return { storage, available: true };
  } catch {
    return { storage: unavailableStorage(), available: false };
  }
}

function safeBrowserStorage(kind: "localStorage" | "sessionStorage"): {
  storage: Storage;
  available: boolean;
} {
  try {
    return safeStorage(window[kind]);
  } catch {
    return { storage: unavailableStorage(), available: false };
  }
}

function browserStorage(
  kind: "localStorage" | "sessionStorage",
): Storage | null {
  try {
    return window[kind];
  } catch {
    return null;
  }
}

function unavailableStorage(): Storage {
  const fail = () => {
    throw new Error("storage unavailable");
  };
  return {
    getItem: fail,
    setItem: fail,
    removeItem: fail,
    clear: fail,
    key: fail,
    get length() {
      return 0;
    },
  } as unknown as Storage;
}

function readMicroscope(
  local: ReturnType<typeof safeStorage>,
  session: ReturnType<typeof safeStorage>,
): {
  records: readonly import("@/src/investigations/microscope-evidence").MicroscopeEvidenceRecord[];
  tier: "persistent" | "session" | "memory";
  warning: string | null;
} {
  const read = (storage: Storage, key: string) => {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  };
  const localRaw = read(local.storage, MICROSCOPE_EVIDENCE_KEY);
  const sessionRaw = read(session.storage, MICROSCOPE_SESSION_KEY);
  const marker = read(session.storage, MICROSCOPE_SESSION_MARKER) === "true";
  const parse = (raw: string | null) => {
    if (!raw) return { records: [], rejected: [], truncated: false };
    try {
      return parseStoredMicroscopeEvidence(JSON.parse(raw));
    } catch {
      return {
        records: [],
        rejected: [
          {
            path: "records",
            message: "Saved microscope evidence could not be read.",
          },
        ],
        truncated: false,
      };
    }
  };
  const primary = marker ? parse(sessionRaw) : parse(localRaw);
  const fallback = marker ? parse(localRaw) : parse(sessionRaw);
  const chosePrimary =
    primary.records.length ||
    (!primary.rejected.length &&
      (marker ? sessionRaw !== null : localRaw !== null));
  const chosen = chosePrimary ? primary : fallback;
  const usedSession = marker
    ? chosePrimary
    : !chosePrimary && sessionRaw !== null;
  const tier =
    !local.available && !session.available
      ? "memory"
      : usedSession || (!local.available && session.available)
        ? "session"
        : "persistent";
  const warning = chosen.rejected.length
    ? `${chosen.rejected.length} invalid saved microscope evidence record${chosen.rejected.length === 1 ? " was" : "s were"} ignored.`
    : tier === "session"
      ? `${!chosePrimary && localRaw ? "Saved microscope evidence could not be read; session evidence was used. " : ""}Persistent storage is unavailable. Microscope evidence is available for this browser session only; export it before closing LifeLens.`
      : tier === "memory"
        ? "Browser storage is unavailable. Microscope evidence is retained only while this tab stays open."
        : null;
  return { records: chosen.records, tier, warning };
}

export type ProgressWriteResult = {
  ok: boolean;
  tier: "persistent" | "session" | "memory";
  warning: string | null;
  message: string;
};
type ProgressStorageTargets = Readonly<{
  local: Storage | null;
  session: Storage | null;
}>;
type TransactionState =
  "committed" | "rolled-back" | "rollback-failed" | "unavailable";

export function writeProgressBundle(
  bundle: ProgressBundle,
  deleting = false,
  override?: ProgressStorageTargets,
): ProgressWriteResult {
  const microscope = JSON.stringify(bundle.microscope);
  const classification = JSON.stringify(createEnvelope(bundle.classification));
  const living = JSON.stringify(createLivingEvidenceEnvelope(bundle.living));
  const cells = JSON.stringify(createCellsEvidenceEnvelope(bundle.cells ?? []));
  const preparedSlides = JSON.stringify(
    createPreparedSlidesEnvelope(bundle.preparedSlides ?? []),
  );
  const dossier = JSON.stringify(
    createDossierEvidenceEnvelope(bundle.dossier ?? []),
  );
  const local = override ? override.local : browserStorage("localStorage");
  const session = override
    ? override.session
    : browserStorage("sessionStorage");
  const snapshotBoth = () => {
    if (!local || !session) throw new Error("storage unavailable");
    return {
      local: lifelensEvidenceKeys.map(
        (key) => [key, local.getItem(key)] as const,
      ),
      session: lifelensEvidenceKeys.map(
        (key) => [key, session.getItem(key)] as const,
      ),
    };
  };
  const restoreEntries = (
    storage: Storage,
    saved: readonly (readonly [string, string | null])[],
  ): boolean => {
    let restored = true;
    for (const [key, value] of saved)
      try {
        if (value === null) storage.removeItem(key);
        else storage.setItem(key, value);
      } catch {
        restored = false;
      }
    return restored;
  };
  const persistentTransaction = (): TransactionState => {
    if (!local || !session) return "unavailable";
    let saved: ReturnType<typeof snapshotBoth>;
    try {
      saved = snapshotBoth();
    } catch {
      return "unavailable";
    }
    try {
      if (deleting) {
        for (const key of lifelensEvidenceKeys) {
          local.removeItem(key);
          session.removeItem(key);
        }
      } else {
        local.setItem(MICROSCOPE_EVIDENCE_KEY, microscope);
        local.setItem(CLASSIFICATION_EVIDENCE_KEY, classification);
        local.setItem(LIVING_EVIDENCE_KEY, living);
        local.setItem(CELLS_EVIDENCE_KEY, cells);
        local.setItem(PREPARED_SLIDES_EVIDENCE_KEY, preparedSlides);
        local.setItem(DOSSIER_EVIDENCE_KEY, dossier);
        for (const key of lifelensEvidenceKeys) session.removeItem(key);
        for (const key of [
          LEGACY_CLASSIFICATION_PURPOSE_KEY,
          LEGACY_CLASSIFICATION_PURPOSE_SESSION_KEY,
          PROGRESS_SESSION_AUTHORITY_KEY,
        ] as const)
          local.removeItem(key);
      }
      return "committed";
    } catch {
      const restoredLocal = restoreEntries(local, saved.local);
      const restoredSession = restoreEntries(session, saved.session);
      return restoredLocal && restoredSession
        ? "rolled-back"
        : "rollback-failed";
    }
  };
  const sessionTransaction = (): TransactionState => {
    if (!session) return "unavailable";
    let saved: readonly (readonly [string, string | null])[];
    try {
      saved = lifelensEvidenceKeys.map(
        (key) => [key, session.getItem(key)] as const,
      );
    } catch {
      return "unavailable";
    }
    try {
      for (const key of lifelensEvidenceKeys) session.removeItem(key);
      session.setItem(MICROSCOPE_SESSION_KEY, microscope);
      session.setItem(CLASSIFICATION_EVIDENCE_SESSION_KEY, classification);
      session.setItem(LIVING_EVIDENCE_SESSION_KEY, living);
      session.setItem(CELLS_EVIDENCE_SESSION_KEY, cells);
      session.setItem(PREPARED_SLIDES_EVIDENCE_SESSION_KEY, preparedSlides);
      session.setItem(DOSSIER_EVIDENCE_SESSION_KEY, dossier);
      session.setItem(MICROSCOPE_SESSION_MARKER, "true");
      session.setItem(PROGRESS_SESSION_AUTHORITY_KEY, "true");
      return "committed";
    } catch {
      return restoreEntries(session, saved) ? "rolled-back" : "rollback-failed";
    }
  };
  const persistentResult = persistentTransaction();
  if (persistentResult === "committed")
    return {
      ok: true,
      tier: "persistent",
      warning: null,
      message: deleting
        ? "Evidence was removed from every named LifeLens store."
        : "Evidence saved on this device.",
    };
  if (persistentResult === "rollback-failed")
    return {
      ok: false,
      tier: "memory",
      warning:
        "A storage write failed and the previous four-family evidence set could not be fully restored.",
      message:
        "Evidence was not changed safely. Reload and export the readable evidence before trying again.",
    };
  if (deleting)
    return {
      ok: false,
      tier: "memory",
      warning:
        "Evidence deletion could not be completed and verified across every reachable LifeLens store.",
      message:
        persistentResult === "rolled-back"
          ? "Evidence was not deleted; the previous evidence set was restored."
          : "Evidence was not deleted because all named stores could not be reached safely.",
    };
  const sessionResult = sessionTransaction();
  if (sessionResult === "committed")
    return {
      ok: true,
      tier: "session",
      warning:
        "Persistent storage could not be updated. A complete session-authoritative microscope, classification, living-things and cell-theory set is active; export before closing LifeLens.",
      message: "Evidence saved as one complete session-authoritative set.",
    };
  if (sessionResult === "rollback-failed")
    return {
      ok: false,
      tier: "memory",
      warning:
        "The session fallback failed and its previous state could not be fully restored.",
      message:
        "Evidence was not changed safely. Reload and export the readable evidence before trying again.",
    };
  return {
    ok: true,
    tier: "memory",
    warning:
      "Browser storage is unavailable. Evidence is retained only while this tab stays open; export it before closing LifeLens.",
    message:
      "Evidence is retained only while this tab stays open; saved stores were not changed.",
  };
}
