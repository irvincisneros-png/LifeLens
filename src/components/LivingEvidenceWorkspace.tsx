"use client";

import { useEffect, useRef, useState } from "react";
import {
  LIFE_CLASSIFICATIONS,
  LIVING_CASES,
  LIVING_REVIEW,
  LIVING_SOURCES,
  assessCaseSort,
  assessCer,
  categoryLabel,
  createCaseSortEvidenceResponse,
  createCerEvidenceResponse,
  livingCaseById,
  livingSourceById,
  stateLabel,
  type CerAssessment,
  type LifeClassification,
} from "@/src/science/living/evidence-engine";
import {
  appendLivingEvidence,
  createLivingEvidenceRecord,
  exportLivingEvidence,
  readLivingEvidence,
  replaceLivingEvidence,
  type LivingEvidenceRecord,
} from "@/src/science/living/evidence-store";

type SortDraft = Readonly<Record<string, LifeClassification | "">>;

export function LivingEvidenceWorkspace() {
  const [selectedId, setSelectedId] = useState(LIVING_CASES[0]!.id);
  const [sortDraft, setSortDraft] = useState<SortDraft>(() => Object.fromEntries(LIVING_CASES.map((item) => [item.id, ""])));
  const [sortFeedback, setSortFeedback] = useState<ReturnType<typeof assessCaseSort> | null>(null);
  const nonVirus = LIVING_CASES.filter((item) => !item.boundary);
  const [cerCaseId, setCerCaseId] = useState(nonVirus[0]!.id);
  const [cerClassification, setCerClassification] = useState<LifeClassification>("living");
  const [claim, setClaim] = useState("");
  const [evidenceIds, setEvidenceIds] = useState<readonly string[]>([]);
  const [reasoning, setReasoning] = useState("");
  const [limitation, setLimitation] = useState("");
  const [supportUsed, setSupportUsed] = useState<"none" | "prompt" | "hint">("none");
  const [workedExampleSeen, setWorkedExampleSeen] = useState(false);
  const [checkAnswers, setCheckAnswers] = useState({ movement: "", reproduction: "", unknown: "" });
  const [checkAttempts, setCheckAttempts] = useState(0);
  const [checkPassed, setCheckPassed] = useState(false);
  const [cerFeedback, setCerFeedback] = useState<CerAssessment | null>(null);
  const [records, setRecords] = useState<readonly LivingEvidenceRecord[]>([]);
  const [tier, setTier] = useState<"persistent" | "session" | "memory">("memory");
  const [warning, setWarning] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const deleteTrigger = useRef<HTMLButtonElement>(null);
  const keepEvidence = useRef<HTMLButtonElement>(null);
  const selected = livingCaseById(selectedId)!;
  const cerCase = livingCaseById(cerCaseId)!;

  useEffect(() => {
    const loaded = readLivingEvidence(browserStorage("localStorage"), browserStorage("sessionStorage"));
    const frame = requestAnimationFrame(() => { setRecords(loaded.records); setTier(loaded.tier); setWarning(loaded.warning); });
    return () => cancelAnimationFrame(frame);
  }, []);

  const updateSort = (caseId: string, classification: LifeClassification | "") => {
    setSortDraft((current) => ({ ...current, [caseId]: classification })); setSortFeedback(null);
  };
  const sortChoices = () => LIVING_CASES.flatMap((item) => sortDraft[item.id] ? [{ caseId: item.id, classification: sortDraft[item.id] as LifeClassification }] : []);
  const checkSort = () => {
    const result = assessCaseSort(sortChoices()); setSortFeedback(result);
    setMessage(result.ok ? "All 12 precisely qualified cases are correct. You may save this current sort." : `${result.correct} of 12 cases are correct. Inspect each qualification and use the specific feedback.`);
  };
  const saveSort = () => {
    try {
      const response = createCaseSortEvidenceResponse(sortChoices());
      saveRecord(createLivingEvidenceRecord("case-sort", response), "complete case-sort");
    } catch (error) { setMessage(error instanceof Error ? error.message : "The case sort was not saved."); }
  };
  const changeCerCase = (id: string) => {
    const item = livingCaseById(id)!;
    setCerCaseId(id); setCerClassification(item.classification); resetCerAttempt();
  };
  const toggleEvidence = (id: string, checked: boolean) => {
    const chosen = new Set(evidenceIds); if (checked) chosen.add(id); else chosen.delete(id);
    setEvidenceIds(cerCase.claims.filter((item) => chosen.has(item.id)).map((item) => item.id)); setCerFeedback(null);
  };
  const cerDraft = () => ({ caseId: cerCaseId, classification: cerClassification, claim, evidenceIds, reasoning, limitation, supportUsed, workedExampleSeen });
  const checkCer = () => {
    const result = assessCer(cerDraft()); setCerFeedback(result);
    setMessage(result.ok ? "The CER is scientifically supported and ready to save." : "The CER is not ready to save. Revise every listed issue; keywords alone do not count as reasoning.");
  };
  const saveCer = () => {
    if (!checkPassed) { setMessage("Complete the misconception Check before saving a CER."); return; }
    try { saveRecord(createLivingEvidenceRecord("cer", createCerEvidenceResponse(cerDraft())), "non-virus CER"); }
    catch (error) { setMessage(error instanceof Error ? error.message : "The CER was not saved."); }
  };
  const resetCerAttempt = () => { setClaim(""); setEvidenceIds([]); setReasoning(""); setLimitation(""); setCerFeedback(null); };
  const checkMisconceptions = () => {
    const valid = Boolean(
      checkAnswers.movement && checkAnswers.reproduction && checkAnswers.unknown,
    );
    const passed = checkAnswers.movement === "body" && checkAnswers.reproduction === "life-cycle" && checkAnswers.unknown === "unknown";
    if (valid) setCheckAttempts((current) => current + 1);
    setCheckPassed(valid && passed);
    setMessage(!valid ? "Choose one response for each idea before checking. An incomplete response does not count as an attempt." : passed ? "Misconception check complete. Explain a fresh non-virus case in your own words." : "Check each idea again. A prompt unlocks after one attempt, a hint after two and a practice-only worked example after three.");
  };
  const changeCheckAnswer = (key: "movement" | "reproduction" | "unknown", value: string) => {
    setCheckAnswers((current) => ({ ...current, [key]: value }));
    setCheckPassed(false);
    setCerFeedback(null);
  };
  const saveRecord = (record: LivingEvidenceRecord, label: string) => {
    const result = appendLivingEvidence(records, record, browserStorage("localStorage"), browserStorage("sessionStorage"));
    if (result.tier === "invalid") { setMessage(result.warning); return; }
    setRecords(result.records); if (result.tier !== "duplicate") setTier(result.tier); setWarning(result.warning);
    setMessage(result.tier === "duplicate" ? `This same ${label} is already saved; no duplicate was added.` : `Saved anonymous ${label} evidence${result.tier === "memory" ? " in this tab only" : result.tier === "session" ? " for this browser session" : " on this device"}.`);
  };
  const resetActivity = () => {
    setSortDraft(Object.fromEntries(LIVING_CASES.map((item) => [item.id, ""]))); setSortFeedback(null);
    resetCerAttempt(); setSupportUsed("none"); setWorkedExampleSeen(false); setCheckAnswers({ movement: "", reproduction: "", unknown: "" }); setCheckAttempts(0); setCheckPassed(false); setMessage("Unsaved case-sort, check and CER work was reset, including help history. Saved evidence is unchanged.");
  };
  const exportEvidence = () => {
    try { const blob = new Blob([exportLivingEvidence(records)], { type: "application/json" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "lifelens-living-evidence.json"; anchor.click(); URL.revokeObjectURL(url); setMessage("Anonymous living-things evidence download started."); }
    catch { setMessage("Export could not start. Saved evidence is unchanged; try My evidence."); }
  };
  const deleteEvidence = () => {
    const result = replaceLivingEvidence([], browserStorage("localStorage"), browserStorage("sessionStorage"));
    if (result.tier === "invalid" || result.tier === "duplicate" || (tier === "persistent" && result.tier !== "persistent") || (tier === "session" && result.tier === "memory")) { setMessage(result.warning ?? "Living-things evidence was not deleted because every reachable store could not be rewritten safely."); return; }
    setRecords([]); setTier(result.tier); setWarning(result.warning); deleteDialog.current?.close(); setMessage("Deleted saved 3.1.1 living-things evidence. Other evidence and display preferences were not changed.");
  };

  return <div className="page-shell living-workspace">
    <header id="orient" className="page-intro" aria-labelledby="living-title">
      <p className="eyebrow">Outcome 3.1.1 · evidence for living things</p>
      <h1 id="living-title" tabIndex={-1} data-route-heading>Decide from a body of evidence</h1>
      <p>Sort 12 precisely qualified cases, then write a claim-evidence-reasoning response. No single clue decides life: unknown means <em>not established</em>, never “absent”.</p>
      <p className="review-status" role="status"><strong>Sources checked:</strong> {LIVING_REVIEW.checkedAt}. Human science review is <strong>{LIVING_REVIEW.reviewStatus}</strong>.</p>
    </header>
    <nav className="rhythm-nav living-rhythm" aria-label="Living-things learning rhythm">{(["orient", "learn", "explore", "investigate", "check", "explain", "connect"] as const).map((step, index) => <a href={`#${step}`} key={step} data-control-id={`LIVE-RHYTHM:${step}`}><span>{index + 1}</span>{step[0]!.toUpperCase() + step.slice(1)}</a>)}</nav>

    <section id="learn" className="learning-section" aria-labelledby="living-learn-title">
      <p className="eyebrow">Learn</p><h2 id="living-learn-title">Seven characteristics work together</h2>
      <div className="life-characteristics" role="list">
        {["cellular-organisation", "energy-use", "response", "growth-development", "reproduction-life-cycle", "waste-removal", "regulation"].map((category, index) => <article role="listitem" key={category}><span>{index + 1}</span><h3>{categoryLabel(category as Parameters<typeof categoryLabel>[0])}</h3></article>)}
      </div>
      <div className="taxonomy-rule-grid life-guardrails">
        <article><h3>Movement is not enough</h3><p>Robots and vehicles move. Flames spread. Movement or increasing size alone cannot establish life.</p></article>
        <article><h3>Dormant can still be living</h3><p>A seed or cyst counts here only when the case supplies positive viability evidence. “Dormant” by itself leaves status uncertain.</p></article>
        <article><h3>One individual need not reproduce now</h3><p>Reproduction is considered across a life cycle or population. Plants respire and respond even though they do not relocate like animals.</p></article>
      </div>
      <aside className="model-note"><strong>Model boundary:</strong> viruses are the only extension case. They are acellular and host-dependent, so this activity discusses the boundary instead of forcing a Year 7 living/once-living/never-living answer.</aside>
    </section>

    <section id="explore" className="learning-section learning-section-soft" aria-labelledby="living-explore-title">
      <p className="eyebrow">Explore</p><h2 id="living-explore-title">Inspect each qualified case and its evidence</h2>
      <div className="living-case-layout">
        <div className="living-case-list" aria-label="Living-things cases">{LIVING_CASES.map((item) => <button type="button" key={item.id} aria-pressed={item.id === selectedId} onClick={() => setSelectedId(item.id)} data-control-id={`LIVE-CASE:${item.id}`}><span>{item.shortLabel}</span><small>{item.boundary ? "extension boundary" : "inspect evidence"}</small></button>)}</div>
        <article className="living-case-card">
          <div className="life-case-symbol" data-case={selected.id} aria-hidden="true"><span /><span /><span /></div>
          <p className="eyebrow">Precisely qualified case</p><h3>{selected.title}</h3><p className="case-qualifier">{selected.qualifier}</p>
          <dl className="claim-evidence-list">{selected.claims.map((claimItem) => <div key={claimItem.id}><dt>{categoryLabel(claimItem.category)} <span data-state={claimItem.state}>{stateLabel(claimItem.state)}</span></dt><dd>{claimItem.text}<small>Sources: {claimItem.sourceIds.map((sourceId, index) => { const source = livingSourceById(sourceId)!; return <span key={sourceId}>{index ? ", " : ""}<a href={source.url} target="_blank" rel="noreferrer">{source.publisher}</a></span>; })}</small></dd></div>)}</dl>
        </article>
      </div>
    </section>

    <section id="investigate" className="learning-section" aria-labelledby="living-practice-title">
      <p className="eyebrow">Investigate</p><h2 id="living-practice-title">Complete the 12-case sort</h2>
      <p>Use each case as written. “Boundary” is correct only for the virus; it is not a general “unsure” option.</p>
      <div className="case-sort-grid">{LIVING_CASES.map((item, index) => <label key={item.id}><span>{index + 1}. {item.shortLabel}</span><select aria-label={`Classification for ${item.shortLabel}`} value={sortDraft[item.id] ?? ""} onChange={(event) => updateSort(item.id, event.target.value as LifeClassification | "")} data-control-id={`LIVE-CLASSIFY:${item.id}`}><option value="">Choose a classification</option>{LIFE_CLASSIFICATIONS.map((value) => <option key={value} value={value}>{value.replace("-", " ")}</option>)}</select></label>)}</div>
      <div className="button-row"><button type="button" className="button button-primary" onClick={checkSort} data-control-id="LIVE-SORT-CHECK">Check complete case sort</button><button type="button" className="button button-secondary" disabled={!sortFeedback?.ok} onClick={saveSort} data-control-id="LIVE-SORT-SAVE">Save current complete sort</button></div>
      {sortFeedback && <div className={`taxonomy-feedback ${sortFeedback.ok ? "is-valid" : "is-invalid"}`} role="status"><h3>{sortFeedback.ok ? "All 12 cases are supported" : `${sortFeedback.correct} of 12 supported`}</h3>{!sortFeedback.ok && <ul>{sortFeedback.messages.map((item) => <li key={item}>{item}</li>)}</ul>}</div>}
    </section>

    <section id="check" className="learning-section learning-section-soft" aria-labelledby="living-check-title">
      <p className="eyebrow">Check</p><h2 id="living-check-title">Challenge three common shortcuts</h2>
      <div className="misconception-check">
        <fieldset><legend>A robot moves. What does movement show?</legend><label><input type="radio" name="movement-check" checked={checkAnswers.movement === "living"} onChange={() => changeCheckAnswer("movement", "living")} data-control-id="LIVE-CHECK:movement-living" /> It proves the robot is living</label><label><input type="radio" name="movement-check" checked={checkAnswers.movement === "body"} onChange={() => changeCheckAnswer("movement", "body")} data-control-id="LIVE-CHECK:movement-body" /> It is one clue that must be considered with a body of evidence</label></fieldset>
        <fieldset><legend>Must one individual visibly reproduce during the observation?</legend><label><input type="radio" name="reproduction-check" checked={checkAnswers.reproduction === "now"} onChange={() => changeCheckAnswer("reproduction", "now")} data-control-id="LIVE-CHECK:reproduction-now" /> Yes, or it is not living</label><label><input type="radio" name="reproduction-check" checked={checkAnswers.reproduction === "life-cycle"} onChange={() => changeCheckAnswer("reproduction", "life-cycle")} data-control-id="LIVE-CHECK:reproduction-life-cycle" /> No; use life-cycle or population evidence</label></fieldset>
        <fieldset><legend>A response was not observed. What state should be recorded?</legend><label><input type="radio" name="unknown-check" checked={checkAnswers.unknown === "absent"} onChange={() => changeCheckAnswer("unknown", "absent")} data-control-id="LIVE-CHECK:unknown-absent" /> Absent</label><label><input type="radio" name="unknown-check" checked={checkAnswers.unknown === "unknown"} onChange={() => changeCheckAnswer("unknown", "unknown")} data-control-id="LIVE-CHECK:unknown-unknown" /> Unknown — not established</label></fieldset>
      </div>
      <div className="button-row"><button type="button" className="button button-primary" onClick={checkMisconceptions} data-control-id="LIVE-CHECK">Check these ideas</button><button type="button" className="button button-quiet" disabled={checkAttempts < 1} onClick={() => setSupportUsed((current) => current === "none" ? "prompt" : current)} data-control-id="LIVE-HELP:prompt">Show prompt</button><button type="button" className="button button-quiet" disabled={checkAttempts < 2} onClick={() => setSupportUsed("hint")} data-control-id="LIVE-HELP:hint">Show hint</button><button type="button" className="button button-quiet" disabled={checkAttempts < 3} onClick={() => setWorkedExampleSeen(true)} data-control-id="LIVE-HELP:worked">Show practice-only worked example</button></div>
      {supportUsed !== "none" && <aside className="model-note"><strong>{supportUsed === "hint" ? "Hint" : "Prompt"}:</strong> Ask whether the observation is produced by cells and whether a second, different life characteristic supports the same classification.</aside>}
      {workedExampleSeen && <aside className="worked-example" role="note"><strong>Practice-only worked reasoning — cannot be saved in this activity attempt:</strong> A moving vehicle is never-living because fuel combustion and engineered mechanics explain its movement, and it has no cellular organisation. Movement by itself is insufficient. <button type="button" className="button button-secondary" onClick={resetActivity} data-control-id="LIVE-CER-FRESH">Reset the full activity for a fresh independent attempt</button></aside>}
      {checkPassed && <p className="taxonomy-feedback is-valid" role="status">All three shortcut ideas are corrected.</p>}
    </section>

    <section id="explain" className="learning-section" aria-labelledby="living-cer-title">
      <p className="eyebrow">Explain · CER</p><h2 id="living-cer-title">Explain one non-virus case</h2>
      <p>The validator requires case-specific support: positive observations for living, documented provenance plus death evidence for once-living, or a positive non-biological mechanism for never-living.</p>
      <div className="cer-form">
        <label>Case for CER<select value={cerCaseId} onChange={(event) => changeCerCase(event.target.value)} data-control-id="LIVE-CER-CASE">{nonVirus.map((item) => <option value={item.id} key={item.id}>{item.shortLabel}</option>)}</select></label>
        <label>Classification claim<select value={cerClassification} onChange={(event) => { setCerClassification(event.target.value as LifeClassification); setCerFeedback(null); }} data-control-id="LIVE-CER-CLASSIFICATION">{LIFE_CLASSIFICATIONS.filter((value) => value !== "boundary").map((value) => <option value={value} key={value}>{value.replace("-", " ")}</option>)}</select></label>
        <label className="cer-wide">Claim<textarea value={claim} onChange={(event) => { setClaim(event.target.value); setCerFeedback(null); }} maxLength={500} placeholder={`State that this qualified ${cerCase.shortLabel.toLowerCase()} is ${cerCase.classification.replace("-", " ")}.`} data-control-id="LIVE-CER-CLAIM" /></label>
        <fieldset className="cer-wide evidence-picker"><legend>Evidence observations — select the observations you will explain</legend>{cerCase.claims.map((claimItem) => <label key={claimItem.id}><input type="checkbox" checked={evidenceIds.includes(claimItem.id)} onChange={(event) => toggleEvidence(claimItem.id, event.target.checked)} data-control-id={`LIVE-CER-EVIDENCE:${claimItem.id}`} /><span><strong>{categoryLabel(claimItem.category)}</strong> — {claimItem.text} <em>{stateLabel(claimItem.state)}</em></span></label>)}</fieldset>
        <label className="cer-wide">Reasoning<textarea value={reasoning} onChange={(event) => { setReasoning(event.target.value); setCerFeedback(null); }} maxLength={2000} placeholder="Explain how at least two selected observations work together. Do not copy the case text." data-control-id="LIVE-CER-REASONING" /></label>
        <label className="cer-wide">Limitation<textarea value={limitation} onChange={(event) => { setLimitation(event.target.value); setCerFeedback(null); }} maxLength={700} placeholder="State why one characteristic is insufficient, or identify an unknown/evidence boundary and what more is needed." data-control-id="LIVE-CER-LIMITATION" /></label>
      </div>
      <p className="help-disclosure">Help recorded for this attempt: <strong>{supportUsed}</strong>. {workedExampleSeen ? "Worked example seen — reset before saving." : "No worked example has been used."}</p>
      <div className="button-row"><button type="button" className="button button-primary" onClick={checkCer} data-control-id="LIVE-CER-CHECK">Check CER</button><button type="button" className="button button-secondary" disabled={!cerFeedback?.ok || workedExampleSeen || !checkPassed} onClick={saveCer} data-control-id="LIVE-CER-SAVE">Save valid non-virus CER</button><button type="button" className="button button-quiet" onClick={resetCerAttempt} data-control-id="LIVE-CER-RESET">Reset CER attempt</button></div>
      {cerFeedback && <div className={`taxonomy-feedback ${cerFeedback.ok ? "is-valid" : "is-invalid"}`} role="status"><h3>{cerFeedback.ok ? "CER is supported" : `${cerFeedback.issues.length} revision${cerFeedback.issues.length === 1 ? "" : "s"} needed`}</h3>{!cerFeedback.ok && <ul>{cerFeedback.messages.map((item) => <li key={item}>{item}</li>)}</ul>}</div>}
    </section>

    <section id="connect" className="learning-section" aria-labelledby="living-connect-title">
      <p className="eyebrow">Connect</p><h2 id="living-connect-title">Keep uncertainty honest</h2><p>If an unfamiliar specimen lacks a response observation, report that response as <strong>unknown</strong>. Do not turn an unmade observation into “absent”. Ask what additional evidence—viability, cellular organisation, metabolism or life-cycle records—would resolve the case.</p>
      <p>{records.filter((item) => item.kind === "case-sort").length} current complete sort and {records.filter((item) => item.kind === "cer").length} distinct valid CER record{records.filter((item) => item.kind === "cer").length === 1 ? "" : "s"} are saved. Storage: <strong>{tier}</strong>.</p>
      {warning && <p className="storage-warning-inline" role="alert">{warning}</p>}
      <div className="button-row activity-actions"><button type="button" className="button button-quiet" onClick={resetActivity} data-control-id="LIVE-RESET">Reset unsaved living-things work</button><button type="button" className="button button-secondary" onClick={exportEvidence} disabled={!records.length} data-control-id="LIVE-EXPORT">Export living-things evidence</button><button ref={deleteTrigger} type="button" className="button button-danger" disabled={!records.length} onClick={() => { deleteDialog.current?.showModal(); requestAnimationFrame(() => keepEvidence.current?.focus()); }} data-control-id="LIVE-DELETE">Delete saved living-things evidence</button></div>
      {message && <p className="progress-message" role="status">{message}</p>}
      <p>Continue to <a href="/progress" data-control-id="CONTEXT-LINK:living-progress">My evidence</a> to review the complete anonymous local progress bundle.</p>
    </section>

    <section className="learning-section learning-section-soft" aria-labelledby="living-sources-title"><p className="eyebrow">Source register</p><h2 id="living-sources-title">Every claim is traceable</h2><p>{LIVING_REVIEW.rightsNote}</p><ul className="living-source-register">{LIVING_SOURCES.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a><span>{source.publisher} · {source.publishedOrUpdated} · checked {source.checkedAt}</span></li>)}</ul></section>

    <dialog ref={deleteDialog} aria-labelledby="living-delete-title" onClose={() => deleteTrigger.current?.focus()} className="progress-dialog"><form method="dialog"><p className="eyebrow">Living-things evidence deletion</p><h2 id="living-delete-title">Delete saved 3.1.1 evidence?</h2><p>This removes only living-things case-sort and CER records. Microscope, classification and display preferences remain unchanged.</p><div className="button-row"><button ref={keepEvidence} className="button button-secondary" value="cancel">Keep living-things evidence</button><button type="button" className="button button-danger" onClick={deleteEvidence}>Delete living-things evidence now</button></div></form></dialog>
  </div>;
}

function browserStorage(kind: "localStorage" | "sessionStorage"): Storage { try { return window[kind]; } catch { return unavailableStorage(); } }
function unavailableStorage(): Storage { const fail = () => { throw new Error("storage unavailable"); }; return { getItem: fail, setItem: fail, removeItem: fail, clear: fail, key: fail, get length() { return 0; } } as unknown as Storage; }
