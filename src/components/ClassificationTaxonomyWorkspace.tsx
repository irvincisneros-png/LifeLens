"use client";

import { useEffect, useRef, useState } from "react";
import {
  TAXA,
  TAXONOMIC_RANKS,
  TAXONOMY_NAMING_SOURCES,
  TAXONOMY_REVIEW,
  assessTaxonomyAttempt,
  compareTaxa,
  createTaxonomyEvidenceResponse,
  emptyRankPath,
  issueLabel,
  taxonById,
  valuesForRank,
  type RankPathDraft,
  type TaxonRecord,
  type TaxonomicRank,
  type TaxonomyAssessment,
  type TaxonomyCorrectionAttempt,
} from "@/src/science/classification/taxonomy-engine";
import {
  appendClassificationEvidence,
  createClassificationEvidenceRecord,
  exportClassificationEvidence,
  readClassificationEvidence,
  replaceClassificationEvidence,
  type ClassificationEvidenceRecord,
} from "@/src/science/classification/evidence-store";

export function ClassificationTaxonomyWorkspace() {
  const [taxonId, setTaxonId] = useState(TAXA[0]!.id);
  const [comparisonTaxonId, setComparisonTaxonId] = useState(TAXA[1]!.id);
  const [draftPath, setDraftPath] = useState<RankPathDraft>(emptyRankPath());
  const [scientificName, setScientificName] = useState("");
  const [assessment, setAssessment] = useState<TaxonomyAssessment | null>(null);
  const [corrections, setCorrections] = useState<readonly TaxonomyCorrectionAttempt[]>([]);
  const [records, setRecords] = useState<readonly ClassificationEvidenceRecord[]>([]);
  const [storageTier, setStorageTier] = useState<"persistent" | "session" | "memory">("memory");
  const [message, setMessage] = useState<string | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const deleteTrigger = useRef<HTMLButtonElement>(null);
  const keepEvidence = useRef<HTMLButtonElement>(null);
  const taxon = taxonById(taxonId)!;
  const pair = compareTaxa(taxonId, comparisonTaxonId)!;

  useEffect(() => {
    const persistent = browserStorage("localStorage");
    const session = browserStorage("sessionStorage");
    const loaded = readClassificationEvidence(persistent, session);
    const frame = requestAnimationFrame(() => { setRecords(loaded.records); setStorageTier(loaded.tier); setStorageWarning(loaded.warning); });
    return () => cancelAnimationFrame(frame);
  }, []);

  const changeTaxon = (id: string) => {
    setTaxonId(id); setDraftPath(emptyRankPath()); setScientificName(""); setAssessment(null); setCorrections([]); setMessage("Selected organism changed. Unsaved builder entries were reset; saved evidence is unchanged.");
  };

  const updateRank = (rank: TaxonomicRank, value: string) => {
    setDraftPath((current) => ({ ...current, [rank]: value })); setAssessment(null);
  };

  const checkAttempt = () => {
    const result = assessTaxonomyAttempt(taxonId, draftPath, scientificName);
    setAssessment(result);
    if (!result.ok) {
      const attempt = { rankPath: { ...draftPath }, scientificName, issues: result.issues } as const;
      setCorrections((current) => current.length >= 12 || sameAttempt(current.at(-1), attempt) ? current : [...current, attempt]);
      setMessage("Not ready to save. Use the specific correction feedback, then check the complete path and name again.");
    } else {
      setMessage("The seven-rank path and full binomial are valid for this checked teaching record. You may save this evidence.");
    }
  };

  const saveEvidence = () => {
    try {
      const response = createTaxonomyEvidenceResponse(taxonId, draftPath, scientificName, corrections);
      const record = createClassificationEvidenceRecord("taxonomy", "taxonomy-classification", "3.1.3", response);
      const result = appendClassificationEvidence(records, record, browserStorage("localStorage"), browserStorage("sessionStorage"));
      if (result.tier === "invalid") { setMessage(result.warning); return; }
      setRecords(result.records); if (result.tier !== "duplicate") setStorageTier(result.tier); setStorageWarning(result.warning);
      setMessage(result.tier === "duplicate" ? "This same checked classification is already saved; no duplicate was added." : `Saved anonymous taxonomy evidence${result.tier === "memory" ? " in this tab only" : result.tier === "session" ? " for this browser session" : " on this device"}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Evidence was not saved.");
    }
  };

  const resetDraft = () => {
    setDraftPath(emptyRankPath()); setScientificName(""); setAssessment(null); setCorrections([]); setMessage("Unsaved taxonomy work and correction history were reset. Saved evidence is unchanged.");
  };

  const exportEvidence = () => {
    try {
      const blob = new Blob([exportClassificationEvidence(records)], { type: "application/json" });
      const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "lifelens-classification-evidence.json"; anchor.click(); URL.revokeObjectURL(url);
      setMessage("Anonymous classification evidence download started.");
    } catch { setMessage("Export could not start. Saved evidence is unchanged; try the My evidence page."); }
  };

  const deleteTaxonomyEvidence = () => {
    const remaining = records.filter((record) => record.activity !== "taxonomy");
    const result = replaceClassificationEvidence(remaining, browserStorage("localStorage"), browserStorage("sessionStorage"));
    if (result.tier === "invalid" || result.tier === "duplicate") { setMessage(result.warning ?? "Taxonomy evidence was not changed."); return; }
    if (storageTier === "persistent" && result.tier !== "persistent") {
      setMessage("Taxonomy evidence was not deleted because the persistent LifeLens store could not be rewritten safely. Existing evidence remains unchanged."); return;
    }
    if (storageTier === "session" && result.tier === "memory") {
      setMessage("Taxonomy evidence was not deleted because the session LifeLens store could not be rewritten safely. Existing evidence remains unchanged."); return;
    }
    setRecords(result.records); setStorageTier(result.tier); setStorageWarning(result.warning); deleteDialog.current?.close();
    setMessage(`Deleted ${records.length - remaining.length} saved taxonomy record${records.length - remaining.length === 1 ? "" : "s"}. Other classification evidence and display preferences were not changed.`);
  };

  const savedTaxonomy = records.filter((record) => record.activity === "taxonomy");

  return <div className="page-shell classification-workspace taxonomy-workspace">
    <header className="page-intro" aria-labelledby="taxonomy-title">
      <p className="eyebrow">Outcome 3.1.3 · curated taxonomy snapshot</p>
      <h1 id="taxonomy-title" tabIndex={-1} data-route-heading>Trace a hierarchy and build a scientific name</h1>
      <p>Follow the exact required rank order, then construct a full two-word binomial. This activity uses four directly sourced Australian Faunal Directory records; it does not invent or look up taxa at runtime.</p>
      <p className="review-status" role="status"><strong>Source check:</strong> {TAXONOMY_REVIEW.checkedAt}. Human science review is <strong>{TAXONOMY_REVIEW.reviewStatus}</strong>.</p>
    </header>

    <section id="learn" className="learning-section" aria-labelledby="taxonomy-learn-title">
      <p className="eyebrow">Learn</p><h2 id="taxonomy-learn-title">Seven required ranks, in order</h2>
      <p className="rank-sequence">Kingdom → phylum → class → order → family → genus → species</p>
      <div className="taxonomy-rule-grid">
        <article><h3>A binomial is two words</h3><p><strong>Genus</strong> comes first and begins uppercase. The <strong>specific epithet</strong> comes second and is lowercase. Together they form the species name.</p></article>
        <article><h3>Display and handwriting</h3><p>In print or on screen, both words are italicised: <i>Macropus giganteus</i>. In handwriting, underline each word separately: <span className="handwritten-name"><span>Macropus</span> <span>giganteus</span></span>.</p></article>
        <article><h3>Two misconceptions</h3><p>“Eastern grey kangaroo” is a common name, not a binomial. “giganteus” is only a specific epithet, not the complete species name.</p></article>
      </div>
      <aside className="model-note"><strong>Revision limit:</strong> {TAXONOMY_REVIEW.scopeNote} A genus may be abbreviated only after its full first use in the same artefact; this builder assesses the full name.</aside>
      <div className="taxonomy-naming-sources"><h3>Inspect the naming-rule sources</h3><ul>{TAXONOMY_NAMING_SOURCES.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> <span>· checked {source.checkedAt}</span></li>)}</ul></div>
    </section>

    <section id="explore" className="learning-section learning-section-soft" aria-labelledby="taxonomy-explore-title">
      <p className="eyebrow">Explore</p><h2 id="taxonomy-explore-title">Select and trace one audited organism</h2>
      <fieldset className="taxon-selector"><legend>Teaching organism</legend>{TAXA.map((item) => <label key={item.id} data-selected={item.id === taxonId}><input type="radio" name="taxon" aria-label={`Use ${item.commonName}`} checked={item.id === taxonId} onChange={() => changeTaxon(item.id)} data-control-id={`TAXON-SELECT:${item.id}`} /><span aria-hidden="true"><strong>{item.commonName}</strong><i>{item.acceptedScientificName}</i></span></label>)}</fieldset>
      <div className="taxonomy-explore-grid">
        <article className="trace-card"><h3>{taxon.commonName}: required path</h3><ol>{TAXONOMIC_RANKS.map((rank) => <li key={rank}><span>{rank}</span><strong className={rank === "species" ? "scientific-name" : undefined}>{taxon.rankPath[rank]}</strong></li>)}</ol><p>{taxon.revisionNote}</p><p className="source-line"><a href={taxon.source.url} target="_blank" rel="noreferrer">Open the source record</a> · source modified {taxon.source.sourceLastModified} · checked {taxon.source.checkedAt}</p></article>
        <article className="hierarchy-card"><h3>Expandable hierarchy</h3><p>Open or close branches. The selected path is marked “selected”.</p><Hierarchy level={0} taxa={TAXA} selected={taxon} /></article>
      </div>
      <section className="taxon-pair-lab" aria-labelledby="pair-lab-title">
        <p className="eyebrow">Compare</p>
        <h3 id="pair-lab-title">Compare two paths, then separate rank evidence from feature evidence</h3>
        <p>Select a second audited organism. This comparison finds the lowest rank the two paths share and names the first rank that differs.</p>
        <label className="pair-selector"><span>Second organism</span><select aria-label="Second organism for taxonomy comparison" value={comparisonTaxonId} onChange={(event) => setComparisonTaxonId(event.target.value)} data-control-id="TAXON-PAIR:second"><option value={taxonId}>Choose a different organism</option>{TAXA.filter((item) => item.id !== taxonId).map((item) => <option key={item.id} value={item.id}>{item.commonName} — {item.acceptedScientificName}</option>)}</select></label>
        {comparisonTaxonId === taxonId ? <p className="model-note" role="status">Choose a different organism to compare two paths.</p> : <div className="taxon-pair-result" role="status">
          <p><strong>{pair.left.commonName}</strong> and <strong>{pair.right.commonName}</strong> have their lowest shared required rank at <strong>{pair.lowestSharedRank ?? "no shared required rank"}</strong>{pair.lowestSharedRank ? ` (${pair.left.rankPath[pair.lowestSharedRank]}).` : "."}</p>
          <p>The first different required rank is <strong>{pair.firstDifferentRank ?? "none"}</strong>{pair.firstDifferentRank ? `: ${pair.left.rankPath[pair.firstDifferentRank]} / ${pair.right.rankPath[pair.firstDifferentRank]}.` : "."}</p>
          <dl><div><dt>Shared structural feature record</dt><dd>{pair.sharedFeature}</dd></div><div><dt>Distinguishing feature record</dt><dd>{pair.distinguishingFeature}</dd></div></dl>
          <p className="model-note">{pair.evidenceLimit} Use <a href="/classify/compare" data-control-id="CONTEXT-LINK:taxonomy-compare">Feature comparison</a> to inspect the source-scoped structural records.</p>
        </div>}
      </section>
    </section>

    <section id="practice" className="learning-section" aria-labelledby="taxonomy-practice-title">
      <p className="eyebrow">Practice and check</p><h2 id="taxonomy-practice-title">Assemble the {taxon.commonName} record</h2>
      <p>Select one value at every required rank. Values from other audited paths are included, so the whole path—not one familiar word—must match.</p>
      <div className="rank-builder">{TAXONOMIC_RANKS.map((rank, index) => <label key={rank}><span aria-hidden="true">{index + 1}. {rank}</span><select aria-label={`${rank[0]!.toUpperCase()}${rank.slice(1)} rank`} value={draftPath[rank]} onChange={(event) => updateRank(rank, event.target.value)} data-control-id={`TAXON-RANK:${rank}`}><option value="">Choose {rank}</option>{valuesForRank(rank).map((value) => <option key={value} value={value}>{value}</option>)}</select></label>)}</div>
      <label className="binomial-builder"><span>Full scientific name</span><input value={scientificName} maxLength={120} autoComplete="off" spellCheck={false} onChange={(event) => { setScientificName(event.target.value); setAssessment(null); }} placeholder="Genus specific-epithet" data-control-id="BINOMIAL-INPUT" /></label>
      <p className="format-preview">Formatting preview: {scientificName.trim() ? <i aria-label={`Scientific-name preview: ${scientificName.trim().replace(/\s+/g, " ")}`}>{scientificName.trim().replace(/\s+/g, " ")}</i> : <span>enter a name</span>}</p>
      <div className="button-row"><button type="button" className="button button-primary" onClick={checkAttempt} data-control-id="TAXONOMY-CHECK">Check complete path and name</button><button type="button" className="button button-secondary" onClick={saveEvidence} disabled={!assessment?.ok} data-control-id="TAXONOMY-SAVE">Save checked taxonomy evidence</button></div>
      {assessment && <div className={`taxonomy-feedback ${assessment.ok ? "is-valid" : "is-invalid"}`} role="status"><h3>{assessment.ok ? "Checked and valid" : `${assessment.issues.length} correction${assessment.issues.length === 1 ? "" : "s"} needed`}</h3>{assessment.ok ? <p>The complete path matches the sourced record. Display the accepted species name as <i>{assessment.normalizedName}</i>.</p> : <ul>{assessment.messages.map((item) => <li key={item}>{item}</li>)}</ul>}</div>}
    </section>

    <section id="reflect" className="learning-section learning-section-soft" aria-labelledby="correction-title">
      <p className="eyebrow">Reflect</p><h2 id="correction-title">Correction history</h2>
      {corrections.length === 0 ? <p>No incorrect checked attempt is recorded in this unsaved activity yet.</p> : <ol className="correction-history">{corrections.map((attempt, index) => <li key={`${index}-${attempt.scientificName}`}><strong>Attempt {index + 1}:</strong> {attempt.scientificName.trim() || "no name entered"}<ul>{attempt.issues.map((issue) => <li key={issue}>{issueLabel(issue)}</li>)}</ul></li>)}</ol>}
      <p>{savedTaxonomy.length} validated taxonomy record{savedTaxonomy.length === 1 ? "" : "s"} saved locally.</p>
      {storageWarning && <p className="storage-warning-inline" role="alert">{storageWarning}</p>}
      <div className="button-row activity-actions"><button type="button" className="button button-quiet" onClick={resetDraft} data-control-id="TAXONOMY-RESET">Reset unsaved taxonomy work</button><button type="button" className="button button-secondary" onClick={exportEvidence} disabled={records.length === 0} data-control-id="TAXONOMY-EXPORT">Export anonymous classification evidence</button><button ref={deleteTrigger} type="button" className="button button-danger" disabled={savedTaxonomy.length === 0} onClick={() => { deleteDialog.current?.showModal(); requestAnimationFrame(() => keepEvidence.current?.focus()); }} data-control-id="TAXONOMY-DELETE">Delete saved taxonomy evidence</button></div>
      {message && <p className="progress-message" role="status">{message}</p>}
    </section>

    <section id="connect" className="learning-section" aria-labelledby="taxonomy-connect-title"><p className="eyebrow">Connect</p><h2 id="taxonomy-connect-title">Why the exact source matters</h2><p>Taxonomic classifications and accepted combinations can be revised as evidence and expert decisions change. This route reports one dated, attributable teaching snapshot. It does not present ranks as immutable or use one superficial feature to infer evolutionary relationship.</p><p>Continue to <a href="/progress" data-control-id="CONTEXT-LINK:taxonomy-progress">My evidence</a> to review, import, export, print or delete all named LifeLens evidence stores.</p></section>

    <dialog ref={deleteDialog} aria-labelledby="taxonomy-delete-title" onClose={() => deleteTrigger.current?.focus()} className="progress-dialog"><form method="dialog"><p className="eyebrow">Taxonomy evidence deletion</p><h2 id="taxonomy-delete-title">Delete saved taxonomy evidence?</h2><p>This removes only saved 3.1.3 taxonomy records. Purpose, comparison, key, microscope and drawing evidence and display preferences remain unchanged.</p><div className="button-row"><button ref={keepEvidence} className="button button-secondary" value="cancel">Keep taxonomy evidence</button><button type="button" className="button button-danger" onClick={deleteTaxonomyEvidence}>Delete taxonomy evidence now</button></div></form></dialog>
  </div>;
}

function Hierarchy({ level, taxa, selected }: { level: number; taxa: readonly TaxonRecord[]; selected: TaxonRecord }) {
  const rank = TAXONOMIC_RANKS[level]!;
  const values = [...new Set(taxa.map((taxon) => taxon.rankPath[rank]))];
  return <ul className="taxonomy-tree">{values.map((value) => {
    const branch = taxa.filter((taxon) => taxon.rankPath[rank] === value);
    const active = selected.rankPath[rank] === value;
    return <li key={`${rank}-${value}`}><details open={active}><summary><span>{rank}</span> <strong className={rank === "species" ? "scientific-name" : undefined}>{value}</strong>{active && <em>selected</em>}</summary>{level < TAXONOMIC_RANKS.length - 1 && <Hierarchy level={level + 1} taxa={branch} selected={selected} />}</details></li>;
  })}</ul>;
}

function browserStorage(kind: "localStorage" | "sessionStorage"): Storage {
  try { return window[kind]; } catch { return unavailableStorage(); }
}

function unavailableStorage(): Storage {
  const fail = () => { throw new Error("storage unavailable"); };
  return { getItem: fail, setItem: fail, removeItem: fail, clear: fail, key: fail, get length() { return 0; } } as unknown as Storage;
}

function sameAttempt(previous: TaxonomyCorrectionAttempt | undefined, next: TaxonomyCorrectionAttempt): boolean {
  return previous ? JSON.stringify(previous) === JSON.stringify(next) : false;
}
