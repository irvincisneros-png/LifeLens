"use client";

/* eslint-disable @next/next/no-img-element -- A native load error drives the reviewed-asset fallback contract. */

import { useMemo, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { microscopeQuestions, helpForAttempt, validateCer, validateCheckAnswer, type HelpLevel } from "@/src/assessment/microscope-assessment";
import { microscopeAssetRecords, microscopeSlideById, microscopeSlides } from "@/src/data/microscope-assets";
import {
  createEvidenceRecord,
  outcomeStatus,
  validateInvestigation,
  validateObservation,
  type InvestigationDraft,
} from "@/src/investigations/microscope-evidence";
import { useMicroscopeEvidence } from "@/src/investigations/useMicroscopeEvidence";
import {
  adjustFocus,
  centreSpecimen,
  changeObjective,
  evaluateFocus,
  fieldOfViewMicrometres,
  initialMicroscopeState,
  isCentred,
  moveStage,
  setContrast,
  setIllumination,
  setStain,
  totalMagnification,
} from "@/src/science/microscope/engine";
import { estimateSpecimenSize, scaleBar } from "@/src/science/microscope/measurement";
import type { MicroscopeState, MicroscopeTransition } from "@/src/science/microscope/types";

const rhythm = ["Orient", "Learn", "Explore", "Investigate", "Check", "Explain", "Connect"] as const;
const helpRank: Readonly<Record<HelpLevel, number>> = { prompt: 0, hint: 1, worked: 2 };
type FeatureStatus = "observed" | "uncertain" | "not visible";
type ObservationRow = Readonly<{ id: number; slideId: string; specimen: string; text: string; feature: string; status: FeatureStatus }>;

const emptyInvestigation: InvestigationDraft = {
  question: "How do visible cell forms differ between reviewed microscope images?",
  aim: "Compare visible features across reviewed specimen groups.",
  hypothesis: "Different specimen groups will show different visible cell forms and arrangements.",
  independentVariable: "Selected reviewed specimen group",
  dependentVariable: "Visible features recorded",
  controlledVariables: "Objective, illumination, contrast and observation method",
  method: "Centre each specimen, focus it and record only reviewed visible features.",
  safety: "Follow teacher instructions, carry a real microscope with two hands and begin at low power.",
  conclusion: "",
  limitation: "This source-image model has resolution and calibration limits and does not replace a real microscope.",
};

export function MicroscopeWorkspace({
  initialPreset = "onion",
  initialAssetFailed = false,
}: {
  initialPreset?: string;
  initialAssetFailed?: boolean;
}) {
  const initialSlide = microscopeSlideById(slideForPreset(initialPreset));
  const [slide, setSlide] = useState(initialSlide);
  const [scope, setScope] = useState<MicroscopeState>(() => initialMicroscopeState(initialSlide));
  const [notice, setNotice] = useState("Begin at 4× objective. Centre the specimen before increasing power.");
  const [assetFailed, setAssetFailed] = useState(initialAssetFailed);
  const [showScale, setShowScale] = useState(false);
  const [measuring, setMeasuring] = useState(false);
  const [measurementAxis, setMeasurementAxis] = useState("horizontal");
  const [occupiedFraction, setOccupiedFraction] = useState("");
  const [measurementText, setMeasurementText] = useState("");
  const [observationText, setObservationText] = useState("");
  const [featureStatus, setFeatureStatus] = useState<FeatureStatus>("observed");
  const [observations, setObservations] = useState<readonly ObservationRow[]>([]);
  const [investigation, setInvestigation] = useState<InvestigationDraft>(emptyInvestigation);
  const [investigationErrors, setInvestigationErrors] = useState<readonly string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [checkFeedback, setCheckFeedback] = useState<Record<string, string>>({});
  const [help, setHelp] = useState<Record<string, string>>({});
  const [helpUsed, setHelpUsed] = useState<Record<string, readonly HelpLevel[]>>({});
  const [cer, setCer] = useState({ claim: "", evidence: "", reasoning: "" });
  const [cerFeedback, setCerFeedback] = useState<readonly string[]>([]);
  const [connectAnswer, setConnectAnswer] = useState("");
  const [connectFeedback, setConnectFeedback] = useState("");
  const [actionStatus, setActionStatus] = useState("");
  const evidence = useMicroscopeEvidence();

  const focus = evaluateFocus(slide, scope);
  const fieldOfView = fieldOfViewMicrometres(slide, scope.objective);
  const currentScale = showScale ? scaleBar(slide, scope.objective, 420) : null;
  const selectedFeature = slide.visibleFeatures[0];
  const status = outcomeStatus(evidence.records, "3.2.5");

  const imageStyle = {
    "--scope-blur": `${focus.blurPixels}px`,
    "--scope-light": String(0.45 + scope.illumination / 100),
    "--scope-contrast": `${scope.contrast}%`,
    "--scope-scale": String(Math.max(1, scope.objective / 4)),
    "--scope-x": `${(0.5 - scope.stageX) * 100}%`,
    "--scope-y": `${(0.5 - scope.stageY) * 100}%`,
  } as CSSProperties;

  const apply = (transition: MicroscopeTransition) => {
    // A refused radio change still mutates the browser's checked property before
    // React handles it. Clone even unchanged scientific state so controlled
    // controls are reconciled back to the authoritative engine result.
    setScope({ ...transition.nextState });
    setNotice(transition.notices.map((item) => item.message).join(" "));
  };

  const chooseSlide = (id: string) => {
    const next = microscopeSlideById(id);
    setSlide(next);
    setScope(initialMicroscopeState(next));
    setAssetFailed(false);
    setShowScale(false);
    setMeasuring(false);
    setMeasurementText("");
    setOccupiedFraction("");
    setNotice(`${next.title} selected. Begin at 4× and centre the specimen before increasing power.`);
  };

  const handleSlideKeys = (event: KeyboardEvent<HTMLSelectElement>) => {
    if (!["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const currentIndex = microscopeSlides.findIndex((item) => item.id === slide.id);
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? microscopeSlides.length - 1
        : Math.min(microscopeSlides.length - 1, Math.max(0, currentIndex + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : -1)));
    const next = microscopeSlides[nextIndex];
    if (next && next.id !== slide.id) chooseSlide(next.id);
  };

  const move = (dx: number, dy: number) => apply(moveStage(scope, dx, dy));

  const handleStageKeys = (event: KeyboardEvent<HTMLButtonElement>) => {
    const movement: Record<string, readonly [number, number]> = {
      ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05],
    };
    if (event.key === "Home") {
      event.preventDefault();
      apply(centreSpecimen(scope, slide));
      return;
    }
    const delta = movement[event.key];
    if (delta) {
      event.preventDefault();
      move(delta[0], delta[1]);
    }
  };

  const handleStagePointer = (event: PointerEvent<HTMLButtonElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (event.clientY - bounds.top) / bounds.height));
    apply(moveStage(scope, x - scope.stageX, y - scope.stageY));
  };

  const runMeasurement = () => {
    const result = estimateSpecimenSize(slide, scope.objective, occupiedFraction);
    if (!result.valid) {
      setMeasurementText(result.error);
      return;
    }
    setMeasurementText(`Estimated ${measurementAxis} size: ${result.display}, ${result.uncertainty}.`);
  };

  const addMeasurement = () => {
    if (!measurementText.startsWith("Estimated")) return;
    setObservationText((current) => `${current}${current ? " " : ""}${measurementText}`);
    setNotice("Size estimate added to the unsaved observation.");
  };

  const addObservation = () => {
    const errors = validateObservation(observationText);
    if (errors.length > 0 || !selectedFeature) {
      setActionStatus(errors[0] ?? "This slide has no reviewed visible feature to record.");
      return;
    }
    const normalisedText = observationText.trim().replace(/\s+/g, " ").toLocaleLowerCase();
    const duplicate = observations.some((row) =>
      row.slideId === slide.id
      && row.feature === selectedFeature.label
      && row.status === featureStatus
      && row.text.trim().replace(/\s+/g, " ").toLocaleLowerCase() === normalisedText,
    );
    if (duplicate) {
      setActionStatus("That identical observation is already in the results table. Edit or delete the existing row instead of adding a duplicate.");
      return;
    }
    setObservations((current) => [...current, {
      id: Date.now(), slideId: slide.id, specimen: slide.title, text: observationText.trim(),
      feature: selectedFeature.label, status: featureStatus,
    }]);
    setObservationText("");
    setActionStatus("Observation added to the results table. It is not yet submitted as evidence.");
  };

  const saveInvestigation = () => {
    const errors = [...validateInvestigation(investigation)];
    if (new Set(observations.map((row) => row.slideId)).size < 2) {
      errors.push("Add observations from at least two reviewed slides before saving the investigation.");
    }
    setInvestigationErrors(errors);
    if (errors.length > 0) return;
    const records = observations.map((row) => createEvidenceRecord({
      outcome: "3.2.5", kind: "observation", slideId: row.slideId,
      sourceAssetIds: [row.slideId], response: { text: row.text, feature: row.feature, status: row.status },
    }));
    records.push(createEvidenceRecord({
      outcome: "3.2.5",
      kind: "investigation",
      response: { ...investigation },
      sourceAssetIds: [...new Set(observations.map((row) => row.slideId))],
    }));
    const accepted = evidence.saveMany(records);
    setActionStatus(accepted
      ? evidenceRetentionMessage(evidence.currentStorageMode(), "Investigation evidence")
      : "Evidence was not saved. Review the validation or storage warning.");
  };

  const checkAnswer = (questionId: string) => {
    const answer = answers[questionId] ?? "";
    const result = validateCheckAnswer(questionId, answer);
    if (result.valid) {
      setAttempts((current) => ({
        ...current,
        [questionId]: (current[questionId] ?? 0) + 1,
      }));
    }
    setCheckFeedback((current) => ({ ...current, [questionId]: result.feedback }));
    if (result.valid && result.correct) {
      const record = createEvidenceRecord({
        outcome: "3.2.5", kind: "check", response: { questionId, answer }, helpUsed: helpUsed[questionId] ?? [],
      });
      evidence.saveMany([record]);
    }
  };

  const showHelp = (questionId: string, level: HelpLevel) => {
    const result = helpForAttempt(questionId, attempts[questionId] ?? 0, level);
    setHelp((current) => ({ ...current, [questionId]: result.text }));
    if (result.available) {
      setHelpUsed((current) => ({
        ...current,
        [questionId]: [...new Set([...(current[questionId] ?? []), level])].sort((left, right) => helpRank[left] - helpRank[right]),
      }));
    }
  };

  const saveCer = () => {
    const result = validateCer(cer);
    setCerFeedback(result.feedback);
    if (!result.valid) return;
    const record = createEvidenceRecord({ outcome: "3.2.5", kind: "explanation", response: cer });
    const accepted = evidence.saveMany([record]);
    setActionStatus(accepted ? "Explanation saved as evidence." : "Explanation was not saved.");
  };

  const checkConnect = () => {
    const feedback = connectAnswer === "electron-resolution"
      ? "Correct. The SEM uses electrons and a different preparation/resolution system, so it is reference evidence—not what a school light microscope would show."
      : connectAnswer === "bacteria-animal"
        ? "Not yet. Bacteria are not tiny animal cells, and this SEM does not justify that claim."
        : connectAnswer === "objective-created"
          ? "Not yet. Changing a classroom objective cannot create detail absent from the source or optical system."
          : "Choose a response before checking the connection.";
    setConnectFeedback(feedback);
  };

  const resetView = () => {
    setScope(initialMicroscopeState(slide));
    setShowScale(false);
    setMeasuring(false);
    setMeasurementText("");
    setNotice("Microscope view reset. Submitted evidence and the results table were preserved.");
  };

  const resetActivity = () => {
    if (!window.confirm("Clear the unsaved observation table, investigation draft, check responses and explanation? Submitted evidence will be preserved.")) return;
    setObservations([]);
    setObservationText("");
    setInvestigation(emptyInvestigation);
    setInvestigationErrors([]);
    setAnswers({});
    setAttempts({});
    setCheckFeedback({});
    setHelp({});
    setHelpUsed({});
    setCer({ claim: "", evidence: "", reasoning: "" });
    setCerFeedback([]);
    setConnectAnswer("");
    setConnectFeedback("");
    setMeasuring(false);
    setOccupiedFraction("");
    setMeasurementText("");
    setActionStatus("Unsaved microscope activity cleared. Submitted evidence was preserved.");
  };

  const copyableSummary = useMemo(() => evidence.records.map((record) => `${record.createdAt} — ${record.kind} — outcome ${record.outcome}`).join("\n"), [evidence.records]);

  return (
    <div className="microscope-page">
      <header className="microscope-hero page-shell">
        <div>
          <p className="eyebrow">Stage 2 · microscope investigation</p>
          <h1 tabIndex={-1} data-route-heading>Evidence comes before labels.</h1>
          <p className="hero-lede">Operate a model microscope, compare authentic source images and record only what the evidence supports.</p>
          <div className="release-flags" aria-label="Release status">
            <span>Anonymous local evidence</span><span>Keyboard complete</span><span>Teacher science review pending</span>
          </div>
          <div className="button-row"><a className="button button-secondary" href="/microscope/drawing" data-control-id="MIC-DRAW-OPEN:microscope">Open scientific drawing</a></div>
        </div>
        <aside className="outcome-card" aria-label="Current outcome status">
          <span>Outcome 3.2.5</span><strong>{status}</strong>
          <p>Secure needs observations from multiple slides, a check, an investigation and a valid explanation.</p>
        </aside>
      </header>

      <nav className="rhythm-nav" aria-label="Microscope learning steps">
        <div className="page-shell">
          {rhythm.map((step, index) => <a key={step} href={`#${step.toLowerCase()}`} data-control-id={`MIC-SECTION:${step.toLowerCase()}`}><span>{index + 1}</span>{step}</a>)}
        </div>
      </nav>

      <div className="page-shell microscope-flow">
        <section id="orient" className="learning-step" aria-labelledby="orient-title">
          <StepHeading number="01" label="Orient" title="How much can an image honestly show?" id="orient-title" />
          <div className="two-column-copy">
            <p>Learning intention: use microscope controls safely, distinguish magnification from resolution, and compare visible cell evidence across specimen groups.</p>
            <div className="safety-note"><strong>Real microscope safety</strong><p>Carry with two hands, begin on low power, centre before increasing power, avoid coarse focus at high power, and follow teacher instructions for slides and stains.</p></div>
          </div>
        </section>

        <section id="learn" className="learning-step" aria-labelledby="learn-title">
          <StepHeading number="02" label="Learn" title="Two lenses. One narrower field." id="learn-title" />
          <div className="concept-grid">
            <article><span className="formula">10× × objective</span><h3>Total magnification</h3><p>Multiply eyepiece by objective: 40×, 100× or 400× total.</p></article>
            <article><span className="formula">FOV₂ = FOV₁ × O₁ ÷ O₂</span><h3>Field of view</h3><p>For the same instrument, field diameter decreases as objective power increases.</p></article>
            <article><span className="formula">size ≈ fraction × FOV</span><h3>Measurement</h3><p>Only calibrated source evidence enables a size estimate. Magnification alone is not calibration.</p></article>
          </div>
        </section>

        <section id="explore" className="learning-step explore-step" aria-labelledby="explore-title">
          <StepHeading number="03" label="Explore freely" title="Operate the microscope." id="explore-title" />
          <div className="microscope-workspace">
            <div className="scope-panel">
              <div className="scope-toolbar">
                <label htmlFor="slide-select">Specimen slide</label>
                <select id="slide-select" value={slide.id} onChange={(event) => chooseSlide(event.target.value)} onKeyDown={handleSlideKeys} data-control-id="MIC-SLIDE">
                  {microscopeSlides.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                </select>
              </div>
              <div className="scope-view" data-stain={scope.stain} style={imageStyle}>
                {!assetFailed ? <img src={slide.assetPath} alt={`${slide.title}, authentic source microscope evidence`} onError={() => { setAssetFailed(true); setNotice("This asset did not load. The semantic state remains available; select another reviewed specimen."); }} /> : <div className="asset-fallback" role="alert"><strong>Specimen image unavailable</strong><p>No decorative substitute is shown. Use the semantic state below or select another reviewed slide.</p></div>}
                <span className="field-mask" aria-hidden="true" />
                {currentScale && <span className="scale-bar" style={{ width: `${currentScale.cssPixels}px` }}><b>{currentScale.specimenMicrometres} µm</b></span>}
              </div>
              <p className="attribution">{slide.attribution}</p>
              <p className="scope-notice" role="status" aria-live="polite">{notice}</p>
            </div>

            <div className="scope-controls" aria-label="Microscope controls">
              <fieldset className="control-group"><legend>Objective lens</legend><div className="segmented-control">{([4, 10, 40] as const).map((objective) => <label key={objective}><input type="radio" name="objective" value={objective} checked={scope.objective === objective} onChange={() => apply(changeObjective(scope, slide, objective))} data-control-id={`MIC-OBJECTIVE:${objective}`} /> <span>{objective}×</span></label>)}</div><small>Total {totalMagnification(scope.objective)}×</small></fieldset>

              <div className="control-group"><h3>Stage position</h3><div className="stage-controls"><span /><button type="button" onClick={() => move(0, -0.05)} data-control-id="MIC-STAGE-UP" aria-label="Move specimen up">↑</button><span /><button type="button" onClick={() => move(-0.05, 0)} data-control-id="MIC-STAGE-LEFT" aria-label="Move specimen left">←</button><button type="button" onClick={() => apply(centreSpecimen(scope, slide))} data-control-id="MIC-CENTRE">Centre</button><button type="button" onClick={() => move(0.05, 0)} data-control-id="MIC-STAGE-RIGHT" aria-label="Move specimen right">→</button><span /><button type="button" onClick={() => move(0, 0.05)} data-control-id="MIC-STAGE-DOWN" aria-label="Move specimen down">↓</button><span /></div>
                <button type="button" className="stage-map" onKeyDown={handleStageKeys} onPointerDown={handleStagePointer} data-control-id="MIC-STAGE-MAP" aria-label="Specimen stage map; use arrow keys to move and Home to centre"><span style={{ left: `${scope.stageX * 100}%`, top: `${scope.stageY * 100}%` }} /></button><small>{isCentred(scope, slide) ? "Centred" : "Not centred"} · X {Math.round(scope.stageX * 100)}%, Y {Math.round(scope.stageY * 100)}%</small>
              </div>

              <div className="control-group"><h3>Focus</h3><div className="focus-grid"><button type="button" aria-label="Coarse focus lower" onClick={() => apply(adjustFocus(scope, slide, "coarse", -1))} data-control-id="MIC-COARSE-DEC">Coarse −</button><button type="button" aria-label="Coarse focus higher" onClick={() => apply(adjustFocus(scope, slide, "coarse", 1))} data-control-id="MIC-COARSE-INC">Coarse +</button><button type="button" aria-label="Fine focus lower" onClick={() => apply(adjustFocus(scope, slide, "fine", -1))} data-control-id="MIC-FINE-DEC">Fine −</button><button type="button" aria-label="Fine focus higher" onClick={() => apply(adjustFocus(scope, slide, "fine", 1))} data-control-id="MIC-FINE-INC">Fine +</button></div><small>{focus.semantic} · quality {Math.round(focus.quality * 100)}%</small></div>

              <div className="control-group range-controls"><label>Illumination <output>{Math.round(scope.illumination)}%</output><input type="range" aria-label="Illumination" min="0" max="100" value={scope.illumination} onChange={(event) => apply(setIllumination(scope, Number(event.target.value)))} data-control-id="MIC-LIGHT" /></label><label>Contrast <output>{Math.round(scope.contrast)}%</output><input type="range" aria-label="Contrast" min="50" max="150" value={scope.contrast} onChange={(event) => apply(setContrast(scope, Number(event.target.value)))} data-control-id="MIC-CONTRAST" /></label></div>

              <div className="control-group"><label htmlFor="stain-select">Stain or display preset</label><select id="stain-select" value={scope.stain} onChange={(event) => apply(setStain(scope, slide, event.target.value))} data-control-id="MIC-STAIN"><option value="natural">Natural source colours</option>{slide.stains.map((stain) => <option key={stain} value={stain}>{stain}</option>)}</select><small>Contrast assist is a display change, not a real stain and does not add evidence.</small></div>

              <div className="control-group measurement-controls"><label className="check-row light-check"><input type="checkbox" checked={showScale} disabled={slide.calibration.status !== "calibrated"} onChange={(event) => setShowScale(event.target.checked)} data-control-id="MIC-SCALE-TOGGLE" /> <span>Show calibrated scale bar</span></label><button type="button" onClick={() => setMeasuring((current) => !current)} disabled={slide.calibration.status !== "calibrated"} data-control-id="MIC-MEASURE-START">Measure specimen size</button>{slide.calibration.status === "qualitative" && <p className="calibration-warning">Measurement unavailable: {slide.calibration.reason}</p>}
                {measuring && slide.calibration.status === "calibrated" && <div className="measurement-form"><label>Measurement axis<select value={measurementAxis} onChange={(event) => setMeasurementAxis(event.target.value)} data-control-id="MIC-MEASURE-AXIS"><option value="horizontal">Horizontal</option><option value="vertical">Vertical</option></select></label><label>Fraction of field occupied<input value={occupiedFraction} onChange={(event) => setOccupiedFraction(event.target.value)} inputMode="decimal" placeholder="0.35" data-control-id="MIC-MEASURE-AXIS:fraction" /></label><button type="button" onClick={runMeasurement}>Calculate estimate</button>{measurementText && <p role="status">{measurementText}</p>}<button type="button" onClick={addMeasurement} disabled={!measurementText.startsWith("Estimated")} data-control-id="MIC-MEASURE-SAVE">Add size estimate to observation</button></div>}
              </div>

              <button type="button" className="button button-quiet" onClick={resetView} data-control-id="MIC-RESET-VIEW">Reset microscope view</button>
            </div>
          </div>

          <details className="semantic-state" open><summary>Current microscope state — semantic alternative</summary><div className="table-scroll" tabIndex={0} aria-label="Current microscope state table"><table><tbody><StateRow label="Slide" value={slide.title} /><StateRow label="Evidence role" value={slide.role} /><StateRow label="Calibration" value={slide.calibration.status === "calibrated" ? `${fieldOfView?.toFixed(1)} µm field at current objective; ${slide.calibration.basis}` : `Qualitative only — ${slide.calibration.reason}`} /><StateRow label="Objective / total" value={`${scope.objective}× / ${totalMagnification(scope.objective)}×`} /><StateRow label="Stage" value={`${isCentred(scope, slide) ? "centred" : "not centred"}; X ${Math.round(scope.stageX * 100)}%, Y ${Math.round(scope.stageY * 100)}%`} /><StateRow label="Focus" value={`${focus.semantic}; quality ${Math.round(focus.quality * 100)}%`} /><StateRow label="Illumination / contrast" value={`${Math.round(scope.illumination)}% / ${Math.round(scope.contrast)}%`} /><StateRow label="Resolution limit" value={slide.resolutionLimit} /></tbody></table></div></details>
        </section>

        <section id="investigate" className="learning-step" aria-labelledby="investigate-title">
          <StepHeading number="04" label="Investigate" title="Compare what is visible—not what you expect." id="investigate-title" />
          <div className="investigation-grid">
            <div className="observation-form"><h3>Current observation</h3><label>Observation for {slide.title}<textarea value={observationText} maxLength={2000} onChange={(event) => setObservationText(event.target.value)} data-control-id="MIC-OBS-TEXT" /></label><span className="character-count">{Array.from(observationText).length}/2,000</span>{selectedFeature && <fieldset><legend>Evidence status for {selectedFeature.label}</legend>{(["observed", "uncertain", "not visible"] as const).map((item) => <label key={item}><input type="radio" name="feature-status" checked={featureStatus === item} onChange={() => setFeatureStatus(item)} data-control-id={`MIC-OBS-FEATURE:${item}`} /> {item}</label>)}</fieldset>}<button type="button" className="button button-secondary" onClick={addObservation} data-control-id="MIC-TABLE-ADD">Add observation to results table</button></div>
            <div className="investigation-fields"><h3>Investigation plan and conclusion</h3>{(Object.keys(emptyInvestigation) as (keyof InvestigationDraft)[]).map((field) => <label key={field}>{fieldLabel(field)}<textarea value={investigation[field]} onChange={(event) => setInvestigation((current) => ({ ...current, [field]: event.target.value }))} data-control-id={`MIC-INVESTIGATION:${field}`} /></label>)}</div>
          </div>
          <div className="results-table"><h3>Observation results</h3>{observations.length === 0 ? <p>No observations added yet.</p> : <div className="table-scroll" tabIndex={0}><table><thead><tr><th>Specimen</th><th>Feature/status</th><th>Observation</th><th>Action</th></tr></thead><tbody>{observations.map((row) => <tr key={row.id}><th scope="row">{row.specimen}</th><td>{row.feature}: {row.status}</td><td>{row.text}</td><td><button type="button" onClick={() => setObservations((current) => current.filter((item) => item.id !== row.id))} data-control-id={`MIC-TABLE-EDIT:${row.id}`}>Delete observation {row.id}</button></td></tr>)}</tbody></table></div>}
            {investigationErrors.length > 0 && <ErrorList title="Investigation needs revision" errors={investigationErrors} />}
            <div className="button-row"><button type="button" className="button button-primary" onClick={saveInvestigation} data-control-id="EVIDENCE-SAVE:investigation">Save investigation evidence</button><button type="button" className="button button-quiet" onClick={resetActivity} data-control-id="EVIDENCE-RESET-ACTIVITY">Reset this activity</button></div>
          </div>
        </section>

        <section id="check" className="learning-step" aria-labelledby="check-title">
          <StepHeading number="05" label="Check" title="Check the operation, not just the vocabulary." id="check-title" />
          <div className="question-grid">{microscopeQuestions.map((question, index) => <article className="question-card" key={question.id}><span className="question-index">Question {index + 1}</span><h3>{question.prompt}</h3>{"options" in question ? <fieldset><legend className="visually-hidden">Answer question {index + 1}</legend>{question.options.map((option, optionIndex) => <label key={option.label}><input type="radio" name={question.id} checked={answers[question.id] === option.label} onChange={() => setAnswers((current) => ({ ...current, [question.id]: option.label }))} data-control-id={`MIC-CHECK-ANSWER:${question.id}:${optionIndex + 1}`} /> {option.label}</label>)}</fieldset> : <label>Answer<input value={answers[question.id] ?? ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} data-control-id={`MIC-CHECK-ANSWER:${question.id}`} /></label>}<button type="button" className="button button-primary" onClick={() => checkAnswer(question.id)} data-control-id={`MIC-CHECK-SUBMIT:${question.id}`}>Check answer {index + 1}</button>{checkFeedback[question.id] && <p className="feedback" role="status">{checkFeedback[question.id]}</p>}{(attempts[question.id] ?? 0) < 2 && <p className="help-gate">{(attempts[question.id] ?? 0) < 1 ? "Try the question once to unlock the targeted hint." : "Make two attempts to unlock worked reasoning."}</p>}<div className="help-row"><button type="button" onClick={() => showHelp(question.id, "prompt")} data-control-id={`MIC-HELP-PROMPT:${question.id}`}>Show a prompt</button><button type="button" onClick={() => showHelp(question.id, "hint")} data-control-id={`MIC-HELP-HINT:${question.id}`} disabled={(attempts[question.id] ?? 0) < 1}>Show a targeted hint</button><button type="button" onClick={() => showHelp(question.id, "worked")} data-control-id={`MIC-HELP-WORKED:${question.id}`} disabled={(attempts[question.id] ?? 0) < 2}>Show worked reasoning</button></div>{help[question.id] && <p className="help-copy">{help[question.id]}</p>}</article>)}</div>
        </section>

        <section id="explain" className="learning-step" aria-labelledby="explain-title">
          <StepHeading number="06" label="Explain" title="Make a claim the evidence can carry." id="explain-title" />
          <div className="cer-grid"><label>Claim<textarea value={cer.claim} onChange={(event) => setCer((current) => ({ ...current, claim: event.target.value }))} data-control-id="MIC-EXPLAIN:claim" /></label><label>Evidence<textarea value={cer.evidence} onChange={(event) => setCer((current) => ({ ...current, evidence: event.target.value }))} data-control-id="MIC-EXPLAIN:evidence" placeholder="Include a recorded field of view with units and objective or total magnification." /></label><label>Reasoning<textarea value={cer.reasoning} onChange={(event) => setCer((current) => ({ ...current, reasoning: event.target.value }))} data-control-id="MIC-EXPLAIN:reasoning" /></label></div>{cerFeedback.length > 0 && <ErrorList title="Explanation needs revision" errors={cerFeedback} />}<button type="button" className="button button-primary" onClick={saveCer} data-control-id="EVIDENCE-SAVE:explanation">Save explanation evidence</button>
        </section>

        <section id="connect" className="learning-step" aria-labelledby="connect-title">
          <StepHeading number="07" label="Connect" title="Why is the bacterial reference different?" id="connect-title" />
          <p>The E. coli source is a scanning electron micrograph (SEM) at 4890×. Which explanation best connects this to the school light-microscope model?</p>
          <fieldset className="connect-options"><legend>Choose the strongest explanation</legend><label><input type="radio" name="connect" value="electron-resolution" checked={connectAnswer === "electron-resolution"} onChange={(event) => setConnectAnswer(event.target.value)} data-control-id="MIC-CONNECT:electron-resolution" /> SEM uses electrons and different preparation/resolution, so it is reference evidence rather than a school light-microscope view.</label><label><input type="radio" name="connect" value="bacteria-animal" checked={connectAnswer === "bacteria-animal"} onChange={(event) => setConnectAnswer(event.target.value)} data-control-id="MIC-CONNECT:bacteria-animal" /> The magnification proves bacteria are tiny animal cells.</label><label><input type="radio" name="connect" value="objective-created" checked={connectAnswer === "objective-created"} onChange={(event) => setConnectAnswer(event.target.value)} data-control-id="MIC-CONNECT:objective-created" /> Selecting 40× objective creates the same surface detail.</label></fieldset><button type="button" className="button button-primary" onClick={checkConnect} data-control-id="MIC-CONNECT-SUBMIT">Check connection</button>{connectFeedback && <p className="feedback" role="status">{connectFeedback}</p>}
        </section>

        <section className="evidence-summary" aria-labelledby="evidence-summary-title"><div><p className="eyebrow">Anonymous local evidence</p><h2 id="evidence-summary-title">{evidence.records.length} submitted record{evidence.records.length === 1 ? "" : "s"}</h2><p>Outcome 3.2.5 status: <strong>{status}</strong>. No name, login or analytics identifier is collected.</p></div><div className="button-row"><button type="button" className="button button-secondary" onClick={() => setActionStatus(evidence.exportJson() ? "Anonymous JSON export started." : "Export could not start; use the copyable summary.")} data-control-id="EVIDENCE-EXPORT">Export anonymous evidence</button><button type="button" className="button button-secondary" onClick={() => setActionStatus(evidence.print() ? "Print dialogue opened." : "Print did not open.")} data-control-id="EVIDENCE-PRINT">Print investigation</button></div>{evidence.warning && <p role="alert" className="calibration-warning">{evidence.warning}</p>}{actionStatus && <p role="status">{actionStatus}</p>}<label className="copy-summary">Copyable evidence summary<textarea readOnly value={copyableSummary || "No submitted evidence yet."} data-control-id="MIC-EVIDENCE-SUMMARY" /></label></section>

        <section className="source-register" aria-labelledby="source-register-title"><p className="eyebrow">Source register</p><h2 id="source-register-title">Authentic images, visible limits.</h2><div className="source-grid">{microscopeAssetRecords.map((record) => <article key={record.assetId}><h3>{record.specimenIdentity}</h3><p>{record.role} · {record.licence}</p><p>{record.calibrationBasis}</p><a href={record.sourcePage} target="_blank" rel="noreferrer">Open original source record</a><span>Science teacher review: {record.scienceTeacherReview}</span></article>)}</div></section>
      </div>
    </div>
  );
}

function StepHeading({ number, label, title, id }: { number: string; label: string; title: string; id: string }) {
  return <div className="step-heading"><span>{number}</span><div><p className="eyebrow">{label}</p><h2 id={id}>{title}</h2></div></div>;
}

function StateRow({ label, value }: { label: string; value: string }) {
  return <tr><th scope="row">{label}</th><td>{value}</td></tr>;
}

function evidenceRetentionMessage(mode: "persistent" | "session" | "memory", subject: string): string {
  if (mode === "memory") return `${subject} retained in this tab only and remains anonymous. Export it before closing LifeLens.`;
  if (mode === "session") return `${subject} retained for this browser session and remains anonymous. Export it before closing LifeLens.`;
  return `${subject} saved locally on this device and remains anonymous.`;
}

function ErrorList({ title, errors }: { title: string; errors: readonly string[] }) {
  return <div className="error-list" role="alert"><strong>{title}</strong><ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul></div>;
}

function slideForPreset(preset: string): string {
  if (preset === "scale") return "mic-nanoflagellate-scale";
  if (preset === "bacteria") return "mic-ecoli-sem";
  if (preset === "compare") return "mic-cheek-cells";
  return "mic-onion-epidermis";
}

function fieldLabel(field: keyof InvestigationDraft): string {
  return field.replace(/([A-Z])/g, " $1").replace(/^./, (letter) => letter.toUpperCase());
}
