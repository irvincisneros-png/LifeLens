"use client";

import { useEffect, useRef, useState } from "react";
import {
  AUTOMATED_PRACTICE_OUTCOMES,
  DEFERRED_OR_REVIEW_ONLY_OUTCOMES,
  PRACTICE_QUESTION_BANK,
  questionForPracticeId,
  type PracticeOutcome,
  type PracticeQuestion,
} from "@/src/assessment/practice-question-bank";
import {
  LOCAL_PRACTICE_USE_NOTICE,
  appendPracticeAttempt,
  createPracticeAttempt,
  practiceHelpForAttempts,
  practiceOutcomeReadiness,
  readPracticeAttempts,
  resetPracticeAttempts,
  type PracticeAttempt,
} from "@/src/assessment/practice-attempt-store";

type Mode = "diagnostic" | "guided" | "checkpoint";
const DIAGNOSTIC_IDS = [
  "practice-living-characteristics-a",
  "practice-taxonomy-binomial-a",
  "practice-habitat-adaptation-a",
  "practice-cell-theory-a",
  "practice-organelle-function-a",
  "practice-structure-function-a",
] as const;

export function PracticeWorkspace() {
  const [attempts, setAttempts] = useState<readonly PracticeAttempt[]>([]);
  const [tierWarning, setTierWarning] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("diagnostic");
  const [outcome, setOutcome] = useState<PracticeOutcome>("3.2.1");
  const [diagnosticIndex, setDiagnosticIndex] = useState(0);
  const [guidedIndex, setGuidedIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [workedSeen, setWorkedSeen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const keepDelete = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const loaded = readPracticeAttempts(
      storage("localStorage"),
      storage("sessionStorage"),
    );
    const frame = requestAnimationFrame(() => {
      setAttempts(loaded.attempts);
      setTierWarning(loaded.warning);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const question = activeQuestion(mode, outcome, diagnosticIndex, guidedIndex);
  const attemptCount = attempts.filter(
    (attempt) => attempt.questionId === question.id,
  ).length;
  const readiness = practiceOutcomeReadiness(attempts, outcome);
  const support = (level: "prompt" | "hint" | "worked") =>
    practiceHelpForAttempts(question.id, attempts, level);

  const changeMode = (next: Mode) => {
    setMode(next);
    setSelectedAnswer("");
    setFeedback(null);
    setWorkedSeen(false);
    setMessage(null);
  };
  const moveQuestion = () => {
    if (mode === "diagnostic")
      setDiagnosticIndex((value) => (value + 1) % DIAGNOSTIC_IDS.length);
    else setGuidedIndex((value) => value + 1);
    setSelectedAnswer("");
    setFeedback(null);
    setWorkedSeen(false);
    setMessage(null);
  };
  const checkAnswer = () => {
    if (!selectedAnswer) {
      setFeedback("Choose one response before checking your answer.");
      return;
    }
    const option = question.options.find((item) => item.id === selectedAnswer);
    if (!option) {
      setFeedback("That response is outside the released local question bank.");
      return;
    }
    const attempt = createPracticeAttempt(question.id, selectedAnswer);
    const saved = appendPracticeAttempt(
      attempts,
      attempt,
      storage("localStorage"),
      storage("sessionStorage"),
    );
    if (saved.tier === "invalid") {
      setFeedback(saved.warning);
      return;
    }
    setAttempts(saved.attempts);
    setTierWarning(saved.warning);
    setFeedback(
      option.correct ? option.explanation : `Not yet. ${option.explanation}`,
    );
    setMessage(
      option.correct
        ? "This local practice check was recorded for this device or browser session."
        : "This local practice check was recorded so targeted help can unlock. It is not Progress evidence.",
    );
  };
  const resetView = () => {
    setSelectedAnswer("");
    setFeedback(null);
    setWorkedSeen(false);
    setMessage(
      "The current draft and visible help were reset. Saved local practice attempts are unchanged.",
    );
  };
  const deleteAttempts = () => {
    const result = resetPracticeAttempts(
      storage("localStorage"),
      storage("sessionStorage"),
    );
    setAttempts(result.attempts);
    setTierWarning(result.warning);
    setMessage(
      result.warning ??
        "Saved local practice attempts were deleted from this device.",
    );
    deleteDialog.current?.close();
  };

  return (
    <div className="page-shell practice-workspace">
      <header className="page-intro" aria-labelledby="practice-title">
        <p className="eyebrow">Stage 6 · local practice</p>
        <h1 id="practice-title" tabIndex={-1} data-route-heading>
          Practice science ideas
        </h1>
        <p>
          Use released text-selected-response questions to diagnose
          misconceptions, practise one outcome at a time, or take a local
          checkpoint. {LOCAL_PRACTICE_USE_NOTICE}
        </p>
      </header>

      <section
        className="learning-section"
        aria-labelledby="practice-mode-title"
      >
        <p className="eyebrow">Choose a mode</p>
        <h2 id="practice-mode-title">One local practice space</h2>
        <fieldset className="practice-mode-picker">
          <legend>Practice mode</legend>
          <label>
            <input
              type="radio"
              name="practice-mode"
              checked={mode === "diagnostic"}
              onChange={() => changeMode("diagnostic")}
              data-control-id="PRACTICE-MODE:diagnostic"
            />{" "}
            Diagnostic — a fixed cross-outcome sample
          </label>
          <label>
            <input
              type="radio"
              name="practice-mode"
              checked={mode === "guided"}
              onChange={() => changeMode("guided")}
              data-control-id="PRACTICE-MODE:guided"
            />{" "}
            Guided — choose one released outcome
          </label>
          <label>
            <input
              type="radio"
              name="practice-mode"
              checked={mode === "checkpoint"}
              onChange={() => changeMode("checkpoint")}
              data-control-id="PRACTICE-MODE:checkpoint"
            />{" "}
            Checkpoint — local practice-ready guidance only
          </label>
        </fieldset>
        <label className="practice-outcome">
          <span>
            Released outcome{" "}
            {mode === "diagnostic"
              ? "(used when you switch to guided or checkpoint)"
              : ""}
          </span>
          <select
            value={outcome}
            disabled={mode === "diagnostic"}
            onChange={(event) => {
              setOutcome(event.target.value as PracticeOutcome);
              setGuidedIndex(0);
              resetView();
            }}
            data-control-id="PRACTICE-OUTCOME"
          >
            {AUTOMATED_PRACTICE_OUTCOMES.map((id) => (
              <option key={id} value={id}>
                {id} — {outcomeLabel(id)}
              </option>
            ))}
          </select>
        </label>
        {mode === "checkpoint" && (
          <p className="model-note" role="status">
            <strong>Local practice status:</strong> {readiness}. It is based
            only on this browser’s self-recorded answers, never on identity,
            supervision or Progress evidence.
          </p>
        )}
      </section>

      <section
        className="learning-section learning-section-soft"
        aria-labelledby="question-title"
      >
        <p className="eyebrow">
          {mode === "diagnostic"
            ? `Diagnostic ${diagnosticIndex + 1} of ${DIAGNOSTIC_IDS.length}`
            : `${mode === "guided" ? "Guided" : "Checkpoint"} · ${question.outcome}`}
        </p>
        <h2 id="question-title">{question.concept}</h2>
        <p className="practice-prompt">{question.prompt}</p>
        <fieldset className="practice-options">
          <legend>Choose one response</legend>
          {question.options.map((option) => (
            <label key={option.id}>
              <input
                type="radio"
                name="practice-answer"
                checked={selectedAnswer === option.id}
                onChange={() => {
                  setSelectedAnswer(option.id);
                  setFeedback(null);
                }}
                data-control-id={`PRACTICE-ANSWER:${option.id}`}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="button-row">
          <button
            type="button"
            className="button button-primary"
            onClick={checkAnswer}
            data-control-id="PRACTICE-CHECK"
          >
            Check answer
          </button>
          <button
            type="button"
            className="button button-secondary"
            onClick={moveQuestion}
            data-control-id="PRACTICE-NEXT"
          >
            Next question
          </button>
        </div>
        {feedback && (
          <p
            className={
              selectedAnswer === "correct"
                ? "feedback-success"
                : "feedback-error"
            }
            role="status"
          >
            <strong>
              {selectedAnswer === "correct" ? "Correct" : "Feedback"}
            </strong>{" "}
            {feedback}
          </p>
        )}
      </section>

      <section className="learning-section" aria-labelledby="help-title">
        <p className="eyebrow">Support</p>
        <h2 id="help-title">Prompt, hint, worked reasoning</h2>
        <p>
          {attemptCount} saved local attempt{attemptCount === 1 ? "" : "s"} for
          this question. Prompt is available now; hint unlocks after one attempt
          and worked reasoning after two.
        </p>
        <div className="button-row">
          <button
            type="button"
            className="button button-quiet"
            onClick={() => setMessage(support("prompt").text)}
            data-control-id="PRACTICE-HELP:prompt"
          >
            Show prompt
          </button>
          <button
            type="button"
            className="button button-quiet"
            disabled={!support("hint").available}
            onClick={() => setMessage(support("hint").text)}
            data-control-id="PRACTICE-HELP:hint"
          >
            Show hint
          </button>
          <button
            type="button"
            className="button button-quiet"
            disabled={!support("worked").available}
            onClick={() => {
              setWorkedSeen(true);
              setMessage(support("worked").text);
            }}
            data-control-id="PRACTICE-HELP:worked"
          >
            Show worked reasoning
          </button>
        </div>
        {workedSeen && (
          <aside className="worked-example" role="note">
            <strong>Worked reasoning is visible:</strong> This question’s worked
            reasoning has been opened for local practice. It does not create
            Progress evidence or authenticated mastery.
          </aside>
        )}
        {message && (
          <p className="progress-message" role="status">
            {message}
          </p>
        )}
        {tierWarning && (
          <p className="storage-warning" role="alert">
            {tierWarning}
          </p>
        )}
      </section>

      <section
        className="learning-section learning-section-soft"
        aria-labelledby="boundary-title"
      >
        <p className="eyebrow">Scope boundary</p>
        <h2 id="boundary-title">What stays out of Practice</h2>
        <ul>
          <li>
            <strong>3.1.7</strong> remains explicitly deferred; no cultural
            classification substitute is generated here.
          </li>
          <li>
            <strong>3.2.7</strong> remains evidence-only through{" "}
            <a href="/microscope/drawing" data-control-id="CONTEXT-LINK:practice-drawing">scientific drawing</a>.
          </li>
          <li>
            <strong>3.2.11</strong> is a real teacher-supervised practical; use{" "}
            <a href="/investigations/prepared-slides" data-control-id="CONTEXT-LINK:practice-prepared-slides">prepared slides</a>.
          </li>
          <li>
            <strong>3.3.1</strong> remains teacher-review-only in the{" "}
            <a href="/dossier" data-control-id="CONTEXT-LINK:practice-dossier">kangaroo dossier</a>.
          </li>
        </ul>
        <p className="model-note">
          Excluded outcomes: {DEFERRED_OR_REVIEW_ONLY_OUTCOMES.join(", ")}.
        </p>
      </section>
      <section
        className="learning-section"
        aria-labelledby="practice-data-title"
      >
        <p className="eyebrow">This device</p>
        <h2 id="practice-data-title">Reset or delete local practice</h2>
        <p>
          Reset changes only the current unsaved view. Deletion removes local
          practice attempts after confirmation; it cannot delete evidence
          because Practice does not create any.
        </p>
        <div className="button-row">
          <button
            type="button"
            className="button button-quiet"
            onClick={resetView}
            data-control-id="PRACTICE-RESET"
          >
            Reset current view
          </button>
          <button
            type="button"
            className="button button-danger"
            disabled={attempts.length === 0}
            onClick={() => {
              deleteDialog.current?.showModal();
              requestAnimationFrame(() => keepDelete.current?.focus());
            }}
            data-control-id="PRACTICE-DELETE"
          >
            Delete saved practice attempts
          </button>
        </div>
      </section>
      <dialog
        ref={deleteDialog}
        className="progress-dialog"
        aria-labelledby="practice-delete-title"
      >
        <form method="dialog">
          <h2 id="practice-delete-title">
            Delete saved local practice attempts?
          </h2>
          <p>
            This deletes only the local Practice records on this device or
            browser session. It does not affect Progress evidence.
          </p>
          <div className="button-row">
            <button
              ref={keepDelete}
              type="button"
              className="button button-quiet"
              onClick={() => deleteDialog.current?.close()}
              data-control-id="PRACTICE-DELETE:keep"
            >
              Keep attempts
            </button>
            <button
              type="button"
              className="button button-danger"
              onClick={deleteAttempts}
              data-control-id="PRACTICE-DELETE:confirm"
            >
              Delete attempts
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

function activeQuestion(
  mode: Mode,
  outcome: PracticeOutcome,
  diagnosticIndex: number,
  guidedIndex: number,
): PracticeQuestion {
  if (mode === "diagnostic")
    return questionForPracticeId(DIAGNOSTIC_IDS[diagnosticIndex]!)!;
  const eligible = PRACTICE_QUESTION_BANK.questions.filter(
    (question) => question.outcome === outcome,
  );
  return eligible[guidedIndex % eligible.length]!;
}
function outcomeLabel(outcome: PracticeOutcome): string {
  return (
    {
      "3.1.1": "Characteristics of living things",
      "3.1.2": "Purpose of classification",
      "3.1.3": "Taxonomy and binomials",
      "3.1.4": "Structural comparison",
      "3.1.5": "Habitat adaptation",
      "3.1.6": "Dichotomous keys",
      "3.2.1": "Cell theory",
      "3.2.2": "Plant and animal structures",
      "3.2.3": "Organelle functions",
      "3.2.4": "Cell comparison",
      "3.2.5": "Microscopy",
      "3.2.6": "Cellular processes",
      "3.2.8": "Specialised cells",
      "3.2.9": "Cellular organisation",
      "3.2.10": "Structure and function",
    } as const
  )[outcome];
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
