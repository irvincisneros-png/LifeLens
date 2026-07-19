"use client";

import { useMemo, useState } from "react";
import {
  PURPOSE_CRITERIA,
  PURPOSE_SPECIMENS,
  purposeEvidenceStatus,
  validateBenefits,
  validateConnection,
  validateInvestigation,
  validateProvisionalGrouping,
  validatePurposeExplanation,
  type ClassificationBenefit,
  type ConnectChoice,
  type ExplanationResponse,
  type InvestigationChoice,
  type PurposeAssignments,
  type PurposeCriterion,
  type PurposeEvidenceRecord,
  type Validation,
} from "@/src/science/classification/purpose-engine";
import {
  appendClassificationEvidence,
  createClassificationEvidenceRecord,
  exportClassificationEvidence,
  readClassificationEvidence,
  type ClassificationEvidenceRecord,
} from "@/src/science/classification/evidence-store";

const unchecked: Validation = { valid: false, feedback: [] };
const initialExplanation: ExplanationResponse = { claim: "", evidence: "", reasoning: "" };

export function ClassificationPurposeWorkspace() {
  const [loadedEvidence] = useState(loadClassificationEvidence);
  const [criterion, setCriterion] = useState<PurposeCriterion | null>(null);
  const [labels, setLabels] = useState({ matches: "", doesNotMatch: "" });
  const [assignments, setAssignments] = useState<PurposeAssignments>({});
  const [groupingResult, setGroupingResult] = useState<Validation>(unchecked);
  const [investigationChoice, setInvestigationChoice] = useState<InvestigationChoice | null>(null);
  const [investigationResult, setInvestigationResult] = useState<Validation>(unchecked);
  const [benefits, setBenefits] = useState<readonly ClassificationBenefit[]>([]);
  const [benefitsResult, setBenefitsResult] = useState<Validation>(unchecked);
  const [explanation, setExplanation] = useState<ExplanationResponse>(initialExplanation);
  const [explanationResult, setExplanationResult] = useState<Validation>(unchecked);
  const [connection, setConnection] = useState<ConnectChoice | null>(null);
  const [connectionResult, setConnectionResult] = useState<Validation>(unchecked);
  const [records, setRecords] = useState<readonly ClassificationEvidenceRecord[]>(loadedEvidence.records);
  const [storageMessage, setStorageMessage] = useState<string | null>(loadedEvidence.warning);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const activityStatus = useMemo(() => purposeEvidenceStatus({
    grouping: groupingResult,
    investigation: investigationResult,
    benefits: benefitsResult,
    explanation: explanationResult,
    connection: connectionResult,
  }), [groupingResult, investigationResult, benefitsResult, explanationResult, connectionResult]);

  const resetActivity = () => {
    setCriterion(null);
    setLabels({ matches: "", doesNotMatch: "" });
    setAssignments({});
    setGroupingResult(unchecked);
    setInvestigationChoice(null);
    setInvestigationResult(unchecked);
    setBenefits([]);
    setBenefitsResult(unchecked);
    setExplanation(initialExplanation);
    setExplanationResult(unchecked);
    setConnection(null);
    setConnectionResult(unchecked);
    setStatusMessage("This activity was reset. Previously saved comparison and explanation evidence was preserved.");
  };

  const saveRecord = (kind: PurposeEvidenceRecord["kind"], response: PurposeEvidenceRecord["response"]): "persistent" | "session" | "memory" | "duplicate" | "invalid" => {
    const saved = appendClassificationEvidence(
      records,
      createClassificationEvidenceRecord("purpose", kind, "3.1.2", response as Readonly<Record<string, unknown>>),
      window.localStorage,
      window.sessionStorage,
    );
    if (saved.tier === "duplicate") {
      setStatusMessage(`This ${kind} evidence is already saved. Change and reassess the response before saving a new record.`);
      return "duplicate";
    }
    if (saved.tier === "invalid") {
      setStorageMessage(saved.warning);
      setStatusMessage("Evidence was not saved because it changed or no longer meets the released validation rules. Reassess the current response.");
      return "invalid";
    }
    setRecords(saved.records);
    setStorageMessage(saved.warning);
    return saved.tier;
  };

  const saveComparison = () => {
    const grouping = validateProvisionalGrouping(criterion, assignments, labels);
    const investigation = validateInvestigation(investigationChoice);
    setGroupingResult(grouping);
    setInvestigationResult(investigation);
    if (!grouping.valid || !investigation.valid) {
      setStatusMessage("Complete and check the grouping and curator comparison before saving comparison evidence.");
      return;
    }
    if (criterion === null || investigationChoice === null || !isCompleteAssignments(assignments)) {
      setStatusMessage("The comparison changed before it could be saved. Recheck the current grouping.");
      return;
    }
    const tier = saveRecord("comparison", { criterion, labels, assignments, investigationChoice });
    if (tier === "persistent") setStatusMessage("Comparison record saved anonymously on this device.");
    if (tier === "session") setStatusMessage("Comparison record is retained anonymously for this browser session only. Export it before closing LifeLens.");
    if (tier === "memory") setStatusMessage("Comparison record is retained only while this tab stays open. Export it before closing LifeLens.");
  };

  const saveExplanation = () => {
    const check = validateBenefits(benefits);
    const explanationValidation = validatePurposeExplanation(explanation);
    setBenefitsResult(check);
    setExplanationResult(explanationValidation);
    if (!check.valid || !explanationValidation.valid) {
      setStatusMessage("Revise the Check and Explain responses before saving explanation evidence.");
      return;
    }
    const tier = saveRecord("explanation", { benefits, explanation });
    if (tier === "persistent") setStatusMessage("Independently assessed explanation evidence saved anonymously on this device.");
    if (tier === "session") setStatusMessage("Explanation evidence is retained anonymously for this browser session only. Export it before closing LifeLens.");
    if (tier === "memory") setStatusMessage("Explanation evidence is retained only while this tab stays open. Export it before closing LifeLens.");
  };

  const exportEvidence = () => {
    try {
      const blob = new Blob([exportClassificationEvidence(records)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "lifelens-classification-purpose-evidence.json";
      anchor.click();
      URL.revokeObjectURL(url);
      setStatusMessage("Anonymous classification evidence download started.");
    } catch {
      setStatusMessage("The download did not start. Saved evidence remains available in this browser session.");
    }
  };

  return (
    <div className="page-shell classification-workspace">
      <header className="page-intro" aria-labelledby="classification-title">
        <p className="eyebrow">Classification essentials · outcome 3.1.2</p>
        <h1 id="classification-title" tabIndex={-1} data-route-heading>Why use classification?</h1>
        <p>Take the role of a collection curator. Use declared observations to organise a small collection, then test why shared evidence and names matter when people identify, compare and communicate about living things.</p>
      </header>

      <nav className="rhythm-nav" aria-label="Classification learning steps">
        {(["Orient", "Learn", "Explore", "Investigate", "Check", "Explain", "Connect"] as const).map((step) => (
          <a key={step} href={`#${step.toLowerCase()}`}>{step}</a>
        ))}
      </nav>

      <section id="orient" className="learning-section" aria-labelledby="orient-title">
        <p className="eyebrow">Orient</p>
        <h2 id="orient-title">One collection, many possible first groupings</h2>
        <p>A display drawer contains four Australian vertebrates. Before anyone can compare records, the curator needs to say which observation was used and how groups were named.</p>
        <aside className="model-note"><strong>Important:</strong> This is a small teaching collection. A two-group sort is not a complete scientific classification and does not establish evolutionary relatedness.</aside>
      </section>

      <section id="learn" className="learning-section learning-section-soft" aria-labelledby="learn-title">
        <p className="eyebrow">Learn</p>
        <h2 id="learn-title">Classification is more than a label</h2>
        <p>Scientists use shared, evidence-based systems to organise the diversity of life. Clear criteria and standardised names make it easier to identify organisms, communicate about them and compare records. The system is revised when evidence changes; it is not a set of permanently fixed boxes.</p>
        <p>For this activity, use only the written observations on the collection cards. Do not infer habitat, danger, diet or relatedness from a name or a similar-looking form.</p>
      </section>

      <section id="explore" className="learning-section" aria-labelledby="explore-title">
        <p className="eyebrow">Explore</p>
        <h2 id="explore-title">Make a transparent provisional grouping</h2>
        <fieldset>
          <legend>Choose the observable criterion for this practice sort</legend>
          {Object.entries(PURPOSE_CRITERIA).map(([id, detail]) => (
            <label className="choice-row" key={id}>
              <input type="radio" name="criterion" value={id} checked={criterion === id} data-control-id={`CLS-CRITERION:${id}`}
                onChange={() => { setCriterion(id as PurposeCriterion); setGroupingResult(unchecked); }} />
              <span><strong>{detail.label}</strong> — use only what the card states.</span>
            </label>
          ))}
        </fieldset>
        {criterion && <>
          <div className="two-column-form">
            <label>Temporary name for “{PURPOSE_CRITERIA[criterion].matchesLabel}”
              <input value={labels.matches} maxLength={80} data-control-id="CLS-CRITERION:matching-label" onChange={(event) => { setLabels((current) => ({ ...current, matches: event.target.value })); setGroupingResult(unchecked); }} />
            </label>
            <label>Temporary name for “{PURPOSE_CRITERIA[criterion].otherLabel}”
              <input value={labels.doesNotMatch} maxLength={80} data-control-id="CLS-CRITERION:other-label" onChange={(event) => { setLabels((current) => ({ ...current, doesNotMatch: event.target.value })); setGroupingResult(unchecked); }} />
            </label>
          </div>
          <div className="collection-grid" aria-label="Collection cards">
            {PURPOSE_SPECIMENS.map((specimen) => (
              <article className="specimen-card" key={specimen.id}>
                <h3>{specimen.name}</h3>
                <p>{specimen.observation}</p>
                <fieldset>
                  <legend>Place {specimen.name}</legend>
                  <label><input type="radio" name={specimen.id} value="matches" checked={assignments[specimen.id] === "matches"} data-control-id={`CLS-ASSIGN:${specimen.id}:matches`}
                    onChange={() => { setAssignments((current) => ({ ...current, [specimen.id]: "matches" })); setGroupingResult(unchecked); }} /> {PURPOSE_CRITERIA[criterion].matchesLabel}</label>
                  <label><input type="radio" name={specimen.id} value="does-not-match" checked={assignments[specimen.id] === "does-not-match"} data-control-id={`CLS-ASSIGN:${specimen.id}:other`}
                    onChange={() => { setAssignments((current) => ({ ...current, [specimen.id]: "does-not-match" })); setGroupingResult(unchecked); }} /> {PURPOSE_CRITERIA[criterion].otherLabel}</label>
                </fieldset>
              </article>
            ))}
          </div>
          <button type="button" className="button button-secondary" data-control-id="CLS-ASSIGN:check" onClick={() => setGroupingResult(validateProvisionalGrouping(criterion, assignments, labels))}>Check provisional grouping</button>
        </>}
        <Feedback result={groupingResult} />
      </section>

      <section id="investigate" className="learning-section learning-section-soft" aria-labelledby="investigate-title">
        <p className="eyebrow">Investigate</p>
        <h2 id="investigate-title">Compare two honest curators</h2>
        <div className="comparison-grid">
          <article><h3>Curator A</h3><p>Declares the criterion “the card records wings” and names groups “records wings” and “does not record wings”.</p></article>
          <article><h3>Curator B</h3><p>Declares the criterion “the card records hair/fur” and names groups “records hair/fur” and “does not record hair/fur”.</p></article>
        </div>
        <fieldset>
          <legend>What does this comparison show?</legend>
          <label className="choice-row"><input type="radio" name="comparison" value="different-criteria" checked={investigationChoice === "different-criteria"} data-control-id="CLS-COMPARE-GROUPS:different-criteria" onChange={() => { setInvestigationChoice("different-criteria"); setInvestigationResult(unchecked); }} /> <span>The same collection can form different groups when a declared criterion changes.</span></label>
          <label className="choice-row"><input type="radio" name="comparison" value="one-is-wrong" checked={investigationChoice === "one-is-wrong"} data-control-id="CLS-COMPARE-GROUPS:one-is-wrong" onChange={() => { setInvestigationChoice("one-is-wrong"); setInvestigationResult(unchecked); }} /> <span>One curator must be wrong because there is only one possible first grouping.</span></label>
          <label className="choice-row"><input type="radio" name="comparison" value="common-names" checked={investigationChoice === "common-names"} data-control-id="CLS-COMPARE-GROUPS:common-names" onChange={() => { setInvestigationChoice("common-names"); setInvestigationResult(unchecked); }} /> <span>Changing a common name is the only reason the groups differ.</span></label>
        </fieldset>
        <div className="button-row"><button type="button" className="button button-secondary" data-control-id="CLS-COMPARE-GROUPS:check" onClick={() => setInvestigationResult(validateInvestigation(investigationChoice))}>Check comparison</button><button type="button" className="button button-primary" data-control-id="CLS-COMPARE-GROUPS:save" onClick={saveComparison}>Save comparison record</button></div>
        <Feedback result={investigationResult} />
      </section>

      <section id="check" className="learning-section" aria-labelledby="check-title">
        <p className="eyebrow">Check</p>
        <h2 id="check-title">What can a shared classification system help people do?</h2>
        <p>Select every supported purpose. A partial answer is not accepted as evidence.</p>
        {([ ["organise", "Organise the diversity of life into a shared system."], ["identify", "Identify organisms using a shared set of evidence and names."], ["communicate", "Communicate clearly about which organism or group is meant."], ["compare", "Compare records and observations made by different people."] ] as const).map(([value, label]) => (
          <label className="choice-row" key={value}><input type="checkbox" checked={benefits.includes(value)} data-control-id={`CLS-PURPOSE-CHECK:${value}`}
            onChange={() => { setBenefits((current) => current.includes(value) ? current.filter((item) => item !== value) : [...current, value]); setBenefitsResult(unchecked); }} /> <span>{label}</span></label>
        ))}
        <button type="button" className="button button-secondary" data-control-id="CLS-PURPOSE-CHECK:submit" onClick={() => setBenefitsResult(validateBenefits(benefits))}>Check purpose answer</button>
        <Feedback result={benefitsResult} />
      </section>

      <section id="explain" className="learning-section learning-section-soft" aria-labelledby="explain-title">
        <p className="eyebrow">Explain</p>
        <h2 id="explain-title">Make a claim from evidence</h2>
        <label>Claim
          <select value={explanation.claim} data-control-id="CLS-PURPOSE-EXPLAIN:claim" onChange={(event) => { setExplanation((current) => ({ ...current, claim: event.target.value as ExplanationResponse["claim"] })); setExplanationResult(unchecked); }}>
            <option value="">Choose a claim</option><option value="shared-system">Classification is a shared, evidence-based system for organising the diversity of life.</option><option value="fixed-boxes">Classification puts organisms into permanently fixed boxes.</option><option value="common-names">Common names alone always communicate precisely.</option>
          </select>
        </label>
        <label>Evidence from the curator comparison
          <textarea value={explanation.evidence} maxLength={1200} data-control-id="CLS-PURPOSE-EXPLAIN:evidence" onChange={(event) => { setExplanation((current) => ({ ...current, evidence: event.target.value })); setExplanationResult(unchecked); }} placeholder="State how the criterion changed the groups." />
        </label>
        <label>Reasoning
          <textarea value={explanation.reasoning} maxLength={1200} data-control-id="CLS-PURPOSE-EXPLAIN:reasoning" onChange={(event) => { setExplanation((current) => ({ ...current, reasoning: event.target.value })); setExplanationResult(unchecked); }} placeholder="Link agreed criteria and names to organising, identifying and communicating." />
        </label>
        <div className="button-row"><button type="button" className="button button-secondary" data-control-id="CLS-PURPOSE-EXPLAIN:submit" onClick={() => setExplanationResult(validatePurposeExplanation(explanation))}>Assess explanation</button><button type="button" className="button button-primary" data-control-id="CLS-PURPOSE-EXPLAIN:save" onClick={saveExplanation}>Save explanation evidence</button></div>
        <Feedback result={explanationResult} />
      </section>

      <section id="connect" className="learning-section" aria-labelledby="connect-title">
        <p className="eyebrow">Connect</p>
        <h2 id="connect-title">Hand over a biodiversity record</h2>
        <p>A ranger needs another team to identify and compare records collected next month. Which record choice best supports that work?</p>
        <fieldset>
          <legend>Choose the strongest reason</legend>
          <label className="choice-row"><input type="radio" name="connect" value="shared-labels" checked={connection === "shared-labels"} data-control-id="CLS-PURPOSE-CONNECT:shared-labels" onChange={() => { setConnection("shared-labels"); setConnectionResult(unchecked); }} /> <span>Use shared evidence-based criteria and names, so teams can identify and compare the records.</span></label>
          <label className="choice-row"><input type="radio" name="connect" value="colour-order" checked={connection === "colour-order"} data-control-id="CLS-PURPOSE-CONNECT:colour-order" onChange={() => { setConnection("colour-order"); setConnectionResult(unchecked); }} /> <span>Arrange records by the curator’s favourite colour, because that is quickest.</span></label>
          <label className="choice-row"><input type="radio" name="connect" value="single-observer" checked={connection === "single-observer"} data-control-id="CLS-PURPOSE-CONNECT:single-observer" onChange={() => { setConnection("single-observer"); setConnectionResult(unchecked); }} /> <span>Keep the observations with one person, because only that person can interpret them.</span></label>
        </fieldset>
        <button type="button" className="button button-secondary" data-control-id="CLS-PURPOSE-CONNECT:submit" onClick={() => setConnectionResult(validateConnection(connection))}>Check connection</button>
        <Feedback result={connectionResult} />
      </section>

      <aside className="evidence-panel" aria-live="polite"><strong>Activity evidence:</strong> {activityStatus}. Saved comparison records: {records.filter((record) => record.activity === "purpose" && record.kind === "comparison").length}. Saved explanation records: {records.filter((record) => record.activity === "purpose" && record.kind === "explanation").length}.</aside>
      {storageMessage && <p className="storage-warning" role="alert">{storageMessage}</p>}
      {statusMessage && <p className="scope-notice" role="status">{statusMessage}</p>}
      <div className="button-row activity-actions"><button type="button" className="button button-quiet" data-control-id="CLS-PURPOSE-RESET" onClick={resetActivity}>Reset this activity</button><button type="button" className="button button-secondary" data-control-id="CLS-PURPOSE-EXPORT" onClick={exportEvidence} disabled={records.length === 0}>Export anonymous classification evidence</button></div>
      <p className="model-note"><strong>Model limitation:</strong> Similar visible features can be misleading (for example, superficially similar forms can arise in unrelated groups). This activity teaches transparent grouping decisions; it does not infer evolutionary relationships.</p>
      <p className="review-note">Teacher science review pending. Human science, accessibility and classroom-flow sign-off remain required before release.</p>
    </div>
  );
}

function Feedback({ result }: Readonly<{ result: Validation }>) {
  if (result.feedback.length === 0) return null;
  return <div className={result.valid ? "feedback feedback-success" : "feedback feedback-error"} role="status"><strong>{result.valid ? "Checked" : "Revise"}.</strong> {result.feedback.map((message) => <p key={message}>{message}</p>)}</div>;
}

function loadClassificationEvidence(): Readonly<{ records: readonly ClassificationEvidenceRecord[]; warning: string | null }> {
  if (typeof window === "undefined") return { records: [], warning: null };
  return readClassificationEvidence(window.localStorage, window.sessionStorage);
}

function isCompleteAssignments(
  assignments: PurposeAssignments,
): assignments is Readonly<Record<"kookaburra" | "brown-snake" | "blue-tongue" | "wombat", "matches" | "does-not-match">> {
  return ["kookaburra", "brown-snake", "blue-tongue", "wombat"].every((id) => assignments[id as keyof PurposeAssignments] === "matches" || assignments[id as keyof PurposeAssignments] === "does-not-match");
}
