"use client";

import { useState } from "react";
import {
  MASTERY_QUESTION_BANK,
  gradeMasteryAnswer,
  type MasteryRepresentationArtifact,
  type MasteryTemplate,
} from "@/src/assessment/mastery-question-bank";

type CheckedResponse = Readonly<{
  templateId: string;
  selected: readonly string[];
  correct: boolean;
}>;

/** A non-attesting local challenge: no identity, Progress write or grade. */
export function MasteryWorkspace() {
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [answer, setAnswer] = useState<readonly string[]>([]);
  const [text, setText] = useState("");
  const [pendingOrder, setPendingOrder] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [help, setHelp] = useState<string | null>(null);
  const [checkedTemplateIds, setCheckedTemplateIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [correctTemplateIds, setCorrectTemplateIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [sessionAttempts, setSessionAttempts] = useState(0);
  const [checkedResponse, setCheckedResponse] = useState<CheckedResponse | null>(
    null,
  );
  const question = MASTERY_QUESTION_BANK.templates[index]!;

  const resetQuestion = (nextIndex: number) => {
    setIndex(nextIndex);
    setAnswer([]);
    setText("");
    setPendingOrder("");
    setAttempts(0);
    setFeedback(null);
    setHelp(null);
    setCheckedResponse(null);
  };
  const response = question.answerKind === "text" ? [text] : answer;
  const check = () => {
    if (response.length === 0 || response.some((item) => !item.trim())) {
      setFeedback("Choose or type a complete response before checking it.");
      return;
    }
    const result = gradeMasteryAnswer(question, response);
    setAttempts((value) => value + 1);
    setSessionAttempts((value) => value + 1);
    setCheckedTemplateIds((current) => new Set([...current, question.id]));
    if (result.correct)
      setCorrectTemplateIds((current) => new Set([...current, question.id]));
    setCheckedResponse({
      templateId: question.id,
      selected: [...response],
      correct: result.correct,
    });
    setFeedback(result.feedback);
  };
  const toggle = (id: string) =>
    setAnswer((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  const choose = (id: string) => setAnswer([id]);
  const addOrder = () => {
    if (!pendingOrder || answer.includes(pendingOrder)) return;
    setAnswer((current) => [...current, pendingOrder]);
    setPendingOrder("");
    setFeedback(null);
  };

  return (
    <div className="page-shell practice-workspace">
      <header className="page-intro" aria-labelledby="mastery-title">
        <p className="eyebrow">Stage 6 · local challenge</p>
        <h1 id="mastery-title" tabIndex={-1} data-route-heading>
          Mastery challenge
        </h1>
        <p>
          Use a fixed, validated set of diagram-description, data, variables,
          explanation and application questions. Results stay in this tab: they
          are not authenticated mastery, a grade, teacher verification or
          Progress evidence.
        </p>
      </header>
      {!started ? (
        <section
          className="learning-section"
          aria-labelledby="mastery-start-title"
        >
          <h2 id="mastery-start-title">Start a local challenge</h2>
          <p>
            The bank contains {MASTERY_QUESTION_BANK.templates.length}{" "}
            deterministic templates across released Year 7 learning routes. It
            includes structured self-checks for scientific drawing, prepared
            slides and the dossier, but those activities retain their
            route-specific evidence and teacher-review boundaries.
          </p>
          <button
            type="button"
            className="button button-primary"
            onClick={() => setStarted(true)}
            data-control-id="MASTER-START"
          >
            Start mastery challenge
          </button>
        </section>
      ) : (
        <>
          <SessionSummary
            checkedCount={checkedTemplateIds.size}
            correctCount={correctTemplateIds.size}
            attempts={sessionAttempts}
            total={MASTERY_QUESTION_BANK.templates.length}
          />
          <section
            className="learning-section learning-section-soft"
            aria-labelledby="mastery-question-title"
          >
            <p className="eyebrow">
              Question {index + 1} of {MASTERY_QUESTION_BANK.templates.length} ·
              outcome {question.outcome}
            </p>
            <h2 id="mastery-question-title">{question.concept}</h2>
            <p className="practice-prompt">{question.prompt}</p>
            <p className="model-note">
              Representation: {labelForRepresentation(question.representation)}.
              Source route:{" "}
              <a
                href={question.provenance.route}
                data-control-id={`CONTEXT-LINK:mastery-source-${question.id}`}
              >
                {question.provenance.route}
              </a>
              .
            </p>
            <RepresentationArtifact artifact={question.representationArtifact} />
            <AnswerInput
              question={question}
              answer={answer}
              text={text}
              pendingOrder={pendingOrder}
              onText={setText}
              onToggle={toggle}
              onChoose={choose}
              onPending={setPendingOrder}
              onAddOrder={addOrder}
            />
            <div className="button-row">
              <button
                type="button"
                className="button button-primary"
                onClick={check}
                data-control-id="MASTER-CHECK"
              >
                Check response
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() =>
                  resetQuestion(
                    (index + 1) % MASTERY_QUESTION_BANK.templates.length,
                  )
                }
                data-control-id="MASTER-NEXT"
              >
                Next question
              </button>
            </div>
            {feedback && (
              <div
                className={
                  feedback.startsWith("Correct")
                    ? "feedback-success"
                    : "feedback-error"
                }
                role="status"
              >
                <strong>
                  {feedback.startsWith("Correct") ? "Correct" : "Feedback"}
                </strong>{" "}
                {feedback}
                <ResponseFeedback
                  question={question}
                  checkedResponse={checkedResponse}
                />
              </div>
            )}
          </section>
          <section
            className="learning-section"
            aria-labelledby="mastery-help-title"
          >
            <h2 id="mastery-help-title">Attempt-gated support</h2>
            <p>
              {attempts} local attempt{attempts === 1 ? "" : "s"} for this
              template. Support never answers another template or writes
              evidence.
            </p>
            <div className="button-row">
              <button
                type="button"
                className="button button-quiet"
                onClick={() => setHelp(question.help.prompt)}
                data-control-id="MASTER-HELP:prompt"
              >
                Show prompt
              </button>
              <button
                type="button"
                className="button button-quiet"
                disabled={attempts < 1}
                onClick={() => setHelp(question.help.hint)}
                data-control-id="MASTER-HELP:hint"
              >
                Show hint
              </button>
              <button
                type="button"
                className="button button-quiet"
                disabled={attempts < 2}
                onClick={() => setHelp(question.help.worked)}
                data-control-id="MASTER-HELP:worked"
              >
                Show worked reasoning
              </button>
            </div>
            {help && (
              <p className="progress-message" role="status">
                {help}
              </p>
            )}
          </section>
          <section
            className="learning-section learning-section-soft"
            aria-labelledby="mastery-boundary-title"
          >
            <h2 id="mastery-boundary-title">Boundary</h2>
            <p>
              Outcome 3.1.7 is explicitly deferred and absent. A local result
              cannot establish mastery: use the released activities and teacher
              review where those routes require them.
            </p>
          </section>
        </>
      )}
    </div>
  );
}

function SessionSummary(
  props: Readonly<{
    checkedCount: number;
    correctCount: number;
    attempts: number;
    total: number;
  }>,
) {
  const complete = props.checkedCount === props.total;
  return (
    <section
      className="learning-section mastery-session-summary"
      aria-labelledby="mastery-session-title"
    >
      <p className="eyebrow">Current-tab session</p>
      <h2 id="mastery-session-title">
        {complete ? "Local session summary" : "Local session progress"}
      </h2>
      <p aria-live="polite">
        {props.checkedCount} of {props.total} templates checked · {props.correctCount}{" "}
        resolved locally · {props.attempts} response
        {props.attempts === 1 ? "" : "s"} checked.
      </p>
      <progress
        value={props.checkedCount}
        max={props.total}
        aria-label={`${props.checkedCount} of ${props.total} local templates checked`}
      />
      <p className="model-note">
        {complete
          ? "Every template has been checked in this current-tab session. This is a completion summary, not an authenticated mastery result, grade, Progress record or teacher verification."
          : "Checking a template updates this transient summary only. It is not saved to Progress, a teacher record or an account."}
      </p>
    </section>
  );
}

function RepresentationArtifact(
  props: Readonly<{ artifact: MasteryRepresentationArtifact | undefined }>,
) {
  const artifact = props.artifact;
  if (!artifact) return null;
  if (artifact.visualType === "table")
    return (
      <section className="mastery-artifact mastery-artifact-table" aria-labelledby="mastery-artifact-title">
        <div className="table-scroll">
          <table>
            <caption id="mastery-artifact-title">{artifact.title}</caption>
            <thead>
              <tr><th scope="col">Evidence item</th><th scope="col">Released record</th></tr>
            </thead>
            <tbody>
              {artifact.entries.map((entry) => (
                <tr key={entry.label}><th scope="row">{entry.label}</th><td>{entry.value}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="model-note">Non-visual equivalent: {artifact.summary}</p>
      </section>
    );
  if (artifact.visualType === "diagram")
    return (
      <figure className="mastery-artifact mastery-artifact-diagram" aria-labelledby="mastery-artifact-title">
        <figcaption id="mastery-artifact-title">{artifact.title}</figcaption>
        <div className="mastery-diagram-canvas" aria-hidden="true">
          {artifact.entries.map((entry, index) => (
            <div className="mastery-diagram-node" key={entry.label} data-node={index + 1}>
              <strong>{entry.label}</strong><span>{entry.value}</span>
            </div>
          ))}
        </div>
        <dl className="mastery-artifact-list">
          {artifact.entries.map((entry) => <div key={entry.label}><dt>{entry.label}</dt><dd>{entry.value}</dd></div>)}
        </dl>
        <p className="model-note">Non-visual equivalent: {artifact.summary}</p>
      </figure>
    );
  if (artifact.visualType === "variables")
    return (
      <section className="mastery-artifact mastery-artifact-variables" aria-labelledby="mastery-artifact-title">
        <h3 id="mastery-artifact-title">{artifact.title}</h3>
        <dl className="mastery-variable-board">
          {artifact.entries.map((entry) => <div key={entry.label}><dt>{entry.label}</dt><dd>{entry.value}</dd></div>)}
        </dl>
        <p className="model-note">Non-visual equivalent: {artifact.summary}</p>
      </section>
    );
  return (
    <section className="mastery-artifact mastery-artifact-explanation" aria-labelledby="mastery-artifact-title">
      <h3 id="mastery-artifact-title">{artifact.title}</h3>
      <ol>
        {artifact.entries.map((entry) => <li key={entry.label}><strong>{entry.label}:</strong> {entry.value}</li>)}
      </ol>
      <p className="model-note">Non-visual equivalent: {artifact.summary}</p>
    </section>
  );
}

function ResponseFeedback(
  props: Readonly<{
    question: MasteryTemplate;
    checkedResponse: CheckedResponse | null;
  }>,
) {
  const checkedResponse = props.checkedResponse;
  if (checkedResponse?.templateId !== props.question.id) return null;
  const choices = props.question.choices.filter((choice) =>
    checkedResponse.selected.includes(choice.label),
  );
  if (choices.length === 0)
    return (
      <p className="mastery-response-reason">
        Your typed response is checked only against the published deterministic terms. Use the route evidence and attempt-gated support before revising.
      </p>
    );
  return (
    <ul className="mastery-response-reasons" aria-label="Why the selected response was checked this way">
      {choices.map((choice) => <li key={choice.id}><strong>{choice.label}:</strong> {choice.explanation}</li>)}
    </ul>
  );
}

function AnswerInput(
  props: Readonly<{
    question: MasteryTemplate;
    answer: readonly string[];
    text: string;
    pendingOrder: string;
    onText(value: string): void;
    onToggle(id: string): void;
    onChoose(id: string): void;
    onPending(value: string): void;
    onAddOrder(): void;
  }>,
) {
  const { question, answer } = props;
  if (question.answerKind === "text")
    return (
      <label className="practice-outcome">
        <span>Your precise response</span>
        <input
          value={props.text}
          onChange={(event) => props.onText(event.target.value)}
          data-control-id="MASTER-ANSWER:text"
          autoComplete="off"
        />
      </label>
    );
  if (question.answerKind === "order")
    return (
      <fieldset className="practice-options">
        <legend>Build the sequence in order</legend>
        <ol>
          {answer.map((id) => (
            <li key={id}>{id}</li>
          ))}
        </ol>
        <label>
          <span>Next item</span>
          <select
            value={props.pendingOrder}
            onChange={(event) => props.onPending(event.target.value)}
            data-control-id="MASTER-ANSWER:order"
          >
            <option value="">Choose next item</option>
            {question.choices
              .filter((choice) => !answer.includes(choice.label))
              .map((choice) => (
                <option key={choice.id} value={choice.label}>
                  {choice.label}
                </option>
              ))}
          </select>
        </label>
        <button
          type="button"
          className="button button-quiet"
          onClick={props.onAddOrder}
          disabled={!props.pendingOrder}
          data-control-id="MASTER-ORDER:add"
        >
          Add to sequence
        </button>
      </fieldset>
    );
  if (question.answerKind === "multi")
    return (
      <fieldset className="practice-options">
        <legend>Select every supported response</legend>
        {question.choices.map((choice) => (
          <label key={choice.id}>
            <input
              type="checkbox"
              checked={answer.includes(choice.label)}
              onChange={() => props.onToggle(choice.label)}
              data-control-id={`MASTER-ANSWER:${choice.id}`}
            />{" "}
            <span>{choice.label}</span>
          </label>
        ))}
      </fieldset>
    );
  return (
    <fieldset className="practice-options">
      <legend>Choose one response</legend>
      {question.choices.map((choice) => (
        <label key={choice.id}>
          <input
            type="radio"
            name="mastery-answer"
            checked={answer[0] === choice.label}
            onChange={() => props.onChoose(choice.label)}
            data-control-id={`MASTER-ANSWER:${choice.id}`}
          />{" "}
          <span>{choice.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function labelForRepresentation(
  value: MasteryTemplate["representation"],
): string {
  return {
    "selected-response": "selected response",
    "diagram-description": "diagram description with a text equivalent",
    "data-interpretation": "data interpretation",
    "variable-selection": "variable selection",
    "short-explanation": "short explanation",
    "ordered-sequence": "ordered sequence",
    "multi-select": "multiple supported selections",
  }[value];
}
