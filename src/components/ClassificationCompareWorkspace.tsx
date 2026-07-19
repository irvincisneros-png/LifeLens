"use client";

import { useMemo, useState } from "react";
import {
  COMPARE_DATASET_PROVENANCE, COMPARE_DATASET_PROVENANCE_SHA256, COMPARE_FEATURES, COMPARE_GROUPS, COMPARE_SPECIMENS, MATRIX_STATES,
  validateBetweenClaim, validateCompareConclusion, validateCompareResponse,
  validateFeatureMatrix, validateWithinClaims,
  type BetweenClaim, type CompareFeatureId, type CompareGroup, type CompareResponse,
  type FeatureMatrix, type MatrixState, type WithinClaim,
} from "@/src/science/classification/compare-engine";
import {
  appendClassificationEvidence, createClassificationEvidenceRecord, exportClassificationEvidence,
  readClassificationEvidence, type ClassificationEvidenceRecord,
} from "@/src/science/classification/evidence-store";
import { StructuralBreadthVisual } from "@/src/components/ClassificationStructureVisuals";

const unchecked: Readonly<{ valid: boolean; feedback: readonly string[] }> = { valid: false, feedback: [] };
const initialClaims: readonly WithinClaim[] = [{ group: "", feature: "" }, { group: "", feature: "" }];

export function ClassificationCompareWorkspace() {
  const [loadedEvidence] = useState(() => typeof window === "undefined"
    ? { records: [] as readonly ClassificationEvidenceRecord[], tier: "memory" as const, warning: null }
    : readClassificationEvidence(window.localStorage, window.sessionStorage));
  const [matrix, setMatrix] = useState<FeatureMatrix>({});
  const [withinClaims, setWithinClaims] = useState<readonly WithinClaim[]>(initialClaims);
  const [betweenClaim, setBetweenClaim] = useState<BetweenClaim>("");
  const [conclusion, setConclusion] = useState("");
  const [uncertainty, setUncertainty] = useState("");
  const [matrixResult, setMatrixResult] = useState(unchecked);
  const [withinResult, setWithinResult] = useState(unchecked);
  const [betweenResult, setBetweenResult] = useState(unchecked);
  const [conclusionResult, setConclusionResult] = useState(unchecked);
  const [records, setRecords] = useState<readonly ClassificationEvidenceRecord[]>(loadedEvidence.records);
  const [storageMessage, setStorageMessage] = useState<string | null>(loadedEvidence.warning);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const response = useMemo<CompareResponse>(() => ({ matrix, withinClaims, betweenClaim, conclusion, uncertainty }), [matrix, withinClaims, betweenClaim, conclusion, uncertainty]);
  const savedCount = records.filter((record) => record.activity === "compare" && record.kind === "structural-comparison").length;

  const setCell = (specimen: (typeof COMPARE_SPECIMENS)[number]["id"], feature: CompareFeatureId, state: MatrixState) => {
    setMatrix((current) => ({ ...current, [specimen]: { ...current[specimen], [feature]: state } }));
    setMatrixResult(unchecked);
  };
  const setClaim = (index: number, patch: Partial<WithinClaim>) => {
    setWithinClaims((current) => current.map((claim, claimIndex) => claimIndex === index ? { ...claim, ...patch } : claim));
    setWithinResult(unchecked);
  };
  const resetActivity = () => {
    setMatrix({}); setWithinClaims(initialClaims); setBetweenClaim(""); setConclusion(""); setUncertainty("");
    setMatrixResult(unchecked); setWithinResult(unchecked); setBetweenResult(unchecked); setConclusionResult(unchecked);
    setStatusMessage("This comparison activity was reset. Saved structural-comparison evidence was preserved.");
  };
  const checkAll = () => {
    setMatrixResult(validateFeatureMatrix(matrix));
    setWithinResult(validateWithinClaims(withinClaims));
    setBetweenResult(validateBetweenClaim(betweenClaim));
    setConclusionResult(validateCompareConclusion(conclusion, uncertainty, matrix));
  };
  const save = () => {
    const validation = validateCompareResponse(response);
    checkAll();
    if (!validation.valid) { setStatusMessage("Complete the evidence matrix, both within-group claims, the between-group claim, conclusion and uncertainty before saving."); return; }
    const saved = appendClassificationEvidence(records, createClassificationEvidenceRecord("compare", "structural-comparison", "3.1.4", response), window.localStorage, window.sessionStorage);
    if (saved.tier === "duplicate") { setStatusMessage("This structural-comparison record is already saved. Revise and recheck the response before saving another record."); return; }
    if (saved.tier === "invalid") { setStorageMessage(saved.warning); setStatusMessage("This response changed or failed strict validation before it could be saved. Recheck the current comparison."); return; }
    setRecords(saved.records); setStorageMessage(saved.warning);
    setStatusMessage(saved.tier === "persistent" ? "Structural-comparison record saved anonymously on this device." : saved.tier === "session" ? "Structural-comparison record is retained anonymously for this browser session only. Export it before closing LifeLens." : "Structural-comparison record is retained only while this tab stays open. Export it before closing LifeLens.");
  };
  const exportEvidence = () => {
    try {
      const blob = new Blob([exportClassificationEvidence(records),], { type: "application/json" });
      const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
      anchor.href = url; anchor.download = "lifelens-classification-evidence.json"; anchor.click(); URL.revokeObjectURL(url);
      setStatusMessage("Anonymous classification evidence download started.");
    } catch { setStatusMessage("The download did not start. Saved evidence remains available in this browser session."); }
  };

  return <div className="page-shell classification-workspace compare-workspace">
    <header className="page-intro" aria-labelledby="classification-compare-title">
      <p className="eyebrow">Classification essentials · outcome 3.1.4</p>
      <h1 id="classification-compare-title" tabIndex={-1} data-route-heading>Compare structural features carefully</h1>
      <p>Use a small curated teaching dataset to record what the evidence shows, what is inferred, and what remains unknown or uncertain. Then compare structural features within and between the two teaching groups.</p>
    </header>
    <nav className="rhythm-nav" aria-label="Structural comparison learning steps">{(["Orient", "Learn", "Explore", "Investigate", "Check", "Explain", "Connect"] as const).map((step) => <a key={step} href={`#${step.toLowerCase()}`}>{step}</a>)}</nav>

    <section id="orient" className="learning-section" aria-labelledby="compare-orient-title"><p className="eyebrow">Orient</p><h2 id="compare-orient-title">A bounded evidence investigation</h2><p>This is a curated structural-feature exercise, not a survey of every feature of these organisms. It compares a mammal teaching group with a reptile teaching group and does not establish evolutionary relationships.</p><aside className="model-note"><strong>Evidence rule:</strong> “unknown/not visible” means this selected evidence does not support a claim. It never means a feature is absent from the organism.</aside></section>
    <section id="learn" className="learning-section learning-section-soft" aria-labelledby="compare-learn-title"><p className="eyebrow">Learn</p><h2 id="compare-learn-title">Use exactly five evidence states</h2><dl className="state-key">{MATRIX_STATES.map((state) => <div key={state}><dt>{state}</dt><dd>{state === "observed" ? "Visible in the selected teaching evidence." : state === "inferred" ? "Supported by the supplied description, not directly observed here." : state === "classification decision" ? "A chosen comparison criterion; it is not an observation." : state === "unknown/not visible" ? "The selected evidence cannot support a presence or absence claim." : "The selected evidence is too unclear to decide."}</dd></div>)}</dl></section>
    <section id="explore" className="learning-section" aria-labelledby="compare-explore-title"><p className="eyebrow">Explore</p><h2 id="compare-explore-title">Inspect the curated evidence notes</h2><div className="collection-grid">{COMPARE_SPECIMENS.map((specimen) => <article className="specimen-card" key={specimen.id}><p className="eyebrow">{COMPARE_GROUPS[specimen.group].label}</p><h3>{specimen.name}</h3><ul>{specimen.evidence.map((note) => <li key={note}>{note}</li>)}</ul></article>)}</div><p className="model-note">The evidence notes are the accessible, non-visual equivalent of this curated viewer. They deliberately include incomplete and uncertain observations.</p><details className="source-register"><summary>Sources and evidence provenance</summary><p>This route uses sourced textual/semantic records and original code-native teaching diagrams; it displays no external or generated evidence image. Review status: {COMPARE_DATASET_PROVENANCE.review.status}. Local provenance-artifact SHA-256: <code>{COMPARE_DATASET_PROVENANCE_SHA256}</code>.</p><ul>{COMPARE_DATASET_PROVENANCE.records.map((record) => <li key={record.specimenId}><a href={record.sourceUrl} target="_blank" rel="noreferrer">{record.attribution}</a> — {record.evidenceUse}</li>)}</ul></details></section>
    <section id="investigate" className="learning-section learning-section-soft" aria-labelledby="compare-investigate-title"><p className="eyebrow">Investigate</p><h2 id="compare-investigate-title">Build the editable feature matrix</h2><p>Select one of the five states for every cell. The final row records a comparison choice, rather than a structural observation.</p><div className="matrix-scroll"><table className="feature-matrix"><caption>Editable structural-feature evidence matrix</caption><thead><tr><th scope="col">Specimen</th>{(Object.keys(COMPARE_FEATURES) as CompareFeatureId[]).map((feature) => <th scope="col" key={feature}>{COMPARE_FEATURES[feature]}</th>)}</tr></thead><tbody>{COMPARE_SPECIMENS.map((specimen) => <tr key={specimen.id}><th scope="row">{specimen.name}<small>{COMPARE_GROUPS[specimen.group].label}</small></th>{(Object.keys(COMPARE_FEATURES) as CompareFeatureId[]).map((feature) => <td key={feature}><label className="visually-hidden" htmlFor={`${specimen.id}-${feature}`}>{specimen.name}: {COMPARE_FEATURES[feature]}</label><select id={`${specimen.id}-${feature}`} value={matrix[specimen.id]?.[feature] ?? ""} data-control-id={`CLS-FEATURE-CELL:${specimen.id}:${feature}`} onChange={(event) => setCell(specimen.id, feature, event.target.value as MatrixState)}><option value="">Choose evidence state</option>{MATRIX_STATES.map((state) => <option value={state} key={state}>{state}</option>)}</select></td>)}</tr>)}</tbody></table></div><button type="button" className="button button-secondary" data-control-id="CLS-MATRIX-SUBMIT:matrix-check" onClick={() => setMatrixResult(validateFeatureMatrix(matrix))}>Check evidence matrix</button><Feedback result={matrixResult} /></section>
    <section id="check" className="learning-section" aria-labelledby="compare-check-title"><p className="eyebrow">Check</p><h2 id="compare-check-title">Compare within each teaching group</h2><p>Make one claim for mammals and one for reptiles using the strongest shared feature in this limited dataset.</p><div className="two-column-form">{withinClaims.map((claim, index) => <fieldset key={index}><legend>Within-group claim {index + 1}</legend><label>Teaching group<select value={claim.group} data-control-id={`CLS-SPECIMEN:group-${index + 1}`} onChange={(event) => setClaim(index, { group: event.target.value as CompareGroup })}><option value="">Choose a group</option>{(Object.keys(COMPARE_GROUPS) as CompareGroup[]).map((group) => <option key={group} value={group}>{COMPARE_GROUPS[group].label}</option>)}</select></label><label>Shared structural feature<select value={claim.feature} data-control-id={`CLS-SPECIMEN:feature-${index + 1}`} onChange={(event) => setClaim(index, { feature: event.target.value as CompareFeatureId })}><option value="">Choose a feature</option>{(Object.keys(COMPARE_FEATURES) as CompareFeatureId[]).filter((feature) => feature !== "comparison-criterion").map((feature) => <option key={feature} value={feature}>{COMPARE_FEATURES[feature]}</option>)}</select></label></fieldset>)}</div><button type="button" className="button button-secondary" data-control-id="CLS-SPECIMEN:check" onClick={() => setWithinResult(validateWithinClaims(withinClaims))}>Check within-group claims</button><Feedback result={withinResult} /></section>
    <section id="explain" className="learning-section learning-section-soft" aria-labelledby="compare-explain-title"><p className="eyebrow">Explain</p><h2 id="compare-explain-title">Compare between the teaching groups</h2><fieldset><legend>Which statement is supported by this bounded dataset?</legend><label className="choice-row"><input type="radio" name="between" checked={betweenClaim === "body-covering-difference"} data-control-id="CLS-SPECIMEN:between-supported" onChange={() => { setBetweenClaim("body-covering-difference"); setBetweenResult(unchecked); }} /><span>The selected records support a cautious difference in body-covering evidence between these teaching groups.</span></label><label className="choice-row"><input type="radio" name="between" checked={betweenClaim === "same-group-only"} data-control-id="CLS-SPECIMEN:between-within-only" onChange={() => { setBetweenClaim("same-group-only"); setBetweenResult(unchecked); }} /><span>Only within-group comparison is needed, so there is no between-group result.</span></label><label className="choice-row"><input type="radio" name="between" checked={betweenClaim === "relatedness"} data-control-id="CLS-SPECIMEN:between-relatedness" onChange={() => { setBetweenClaim("relatedness"); setBetweenResult(unchecked); }} /><span>These visible differences prove the groups are not evolutionarily related.</span></label></fieldset><button type="button" className="button button-secondary" data-control-id="CLS-SPECIMEN:between-check" onClick={() => setBetweenResult(validateBetweenClaim(betweenClaim))}>Check between-group claim</button><Feedback result={betweenResult} /></section>
    <section id="connect" className="learning-section" aria-labelledby="compare-connect-title"><p className="eyebrow">Connect</p><h2 id="compare-connect-title">Conclude without overstating the evidence</h2><label>Evidence-limited conclusion<textarea value={conclusion} maxLength={1200} data-control-id="CLS-MATRIX-SUBMIT:conclusion" onChange={(event) => { setConclusion(event.target.value); setConclusionResult(unchecked); }} placeholder="Compare a similarity within a group and a difference between groups." /></label><label>Uncertainty or limit<textarea value={uncertainty} maxLength={1200} data-control-id="CLS-MATRIX-SUBMIT:uncertainty" onChange={(event) => { setUncertainty(event.target.value); setConclusionResult(unchecked); }} placeholder="Name what is unknown/not visible or uncertain in this evidence." /></label><div className="button-row"><button type="button" className="button button-secondary" data-control-id="CLS-MATRIX-SUBMIT:complete-check" onClick={checkAll}>Check complete comparison</button><button type="button" className="button button-primary" data-control-id="CLS-MATRIX-SUBMIT:save" onClick={save}>Save structural-comparison record</button></div><Feedback result={conclusionResult} /></section>
    <aside className="evidence-panel" aria-live="polite"><strong>Activity evidence:</strong> saved structural-comparison records: {savedCount}.</aside>
    {storageMessage && <p className="storage-warning" role="alert">{storageMessage}</p>}{statusMessage && <p className="scope-notice" role="status">{statusMessage}</p>}
    <div className="button-row activity-actions"><button type="button" className="button button-quiet" data-control-id="CLS-MATRIX-SUBMIT:reset" onClick={resetActivity}>Reset this comparison</button><button type="button" className="button button-secondary" data-control-id="CLS-MATRIX-SUBMIT:export" disabled={records.length === 0} onClick={exportEvidence}>Export anonymous classification evidence</button></div>
    <p className="model-note"><strong>Model limitation:</strong> This small structural-feature dataset supports careful identification and comparison only. Similarities and differences here do not reconstruct evolutionary relationships.</p><p className="review-note">Teacher science review pending. Human science, accessibility and classroom-flow sign-off remain required before release.</p>
    <StructuralBreadthVisual />
  </div>;
}

function Feedback({ result }: Readonly<{ result: Readonly<{ valid: boolean; feedback: readonly string[] }> }>) {
  if (!result.feedback.length) return null;
  return <div className={result.valid ? "feedback feedback-success" : "feedback feedback-error"} role="status"><strong>{result.valid ? "Checked" : "Revise"}.</strong>{result.feedback.map((message) => <p key={message}>{message}</p>)}</div>;
}
