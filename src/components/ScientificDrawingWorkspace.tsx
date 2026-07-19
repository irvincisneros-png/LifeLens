"use client";

/* eslint-disable @next/next/no-img-element -- Native image load errors drive the reviewed-comparison fallback. */

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { microscopeAssetRecords, microscopeSlideById, microscopeSlides } from "@/src/data/microscope-assets";
import {
  createEvidenceRecord,
  outcomeStatus,
  validateDrawing,
  type DrawingDraft,
} from "@/src/investigations/microscope-evidence";
import { useMicroscopeEvidence } from "@/src/investigations/useMicroscopeEvidence";
import {
  addLabelLine,
  addOutlinePoint,
  addStructuredFeature,
  eraseNearestPoint,
  moveDrawingCursor,
  pointerToDrawingPoint,
} from "@/src/science/drawing/engine";
import type { DrawingLabelLine, DrawingPoint, DrawingTool } from "@/src/science/drawing/types";

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 520;
const initialCursor: DrawingPoint = { x: 0.5, y: 0.5 };
const drawingSlides = microscopeSlides.filter((candidate) => candidate.specimenGroup === "single-celled eukaryote");

export function ScientificDrawingWorkspace({
  initialSlideId = "mic-paramecium",
  initialCanvasUnavailable = false,
  initialOverlayAssetFailed = false,
  initialReferenceAssetFailed = false,
}: {
  initialSlideId?: string;
  initialCanvasUnavailable?: boolean;
  initialOverlayAssetFailed?: boolean;
  initialReferenceAssetFailed?: boolean;
}) {
  const initialSlide = drawingSlideById(initialSlideId);
  const [slide, setSlide] = useState(initialSlide);
  const [draft, setDraft] = useState<DrawingDraft>(() => emptyDrawing(initialSlide.id));
  const [tool, setTool] = useState<DrawingTool>("outline");
  const [cursor, setCursor] = useState<DrawingPoint>(initialCursor);
  const [labelAnchor, setLabelAnchor] = useState<DrawingPoint>(initialCursor);
  const [selectedFeature, setSelectedFeature] = useState(initialSlide.visibleFeatures[0]?.label ?? "");
  const [labelY, setLabelY] = useState("50");
  const [canvasAvailable, setCanvasAvailable] = useState(!initialCanvasUnavailable);
  const [showOverlay, setShowOverlay] = useState(false);
  const [overlayAssetFailed, setOverlayAssetFailed] = useState(initialOverlayAssetFailed);
  const [referenceAssetFailed, setReferenceAssetFailed] = useState(initialReferenceAssetFailed);
  const [submittedFingerprint, setSubmittedFingerprint] = useState<string | null>(null);
  const [errors, setErrors] = useState<readonly string[]>([]);
  const [status, setStatus] = useState(
    initialCanvasUnavailable
      ? "Visual drawing is unavailable. Use the equivalent structured feature path."
      : "Choose a tool. Pointer and keyboard actions update the same scientific drawing state.",
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const evidence = useMicroscopeEvidence();

  const observableFeatures = useMemo(
    () => slide.visibleFeatures.filter((feature) => feature.evidence === "observed").map((feature) => feature.label),
    [slide],
  );
  const canOverlay = submittedFingerprint !== null && submittedFingerprint === drawingFingerprint(draft);
  const currentOutcome = outcomeStatus(evidence.records, "3.2.7");
  const assetRecord = microscopeAssetRecords.find((record) => record.assetId === slide.id);

  useEffect(() => {
    if (!canvasAvailable) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let context: CanvasRenderingContext2D | null = null;
    try {
      context = canvas.getContext("2d");
    } catch {
      context = null;
    }
    if (!context) {
      setCanvasAvailable(false);
      setStatus("Visual drawing is unavailable. The structured feature path uses the same validator and evidence schema.");
      return;
    }
    renderDrawing(context, draft.outlinePoints, draft.labelLines, cursor, showOverlay);
  }, [canvasAvailable, cursor, draft.labelLines, draft.outlinePoints, showOverlay]);

  const chooseSlide = (id: string) => {
    if (hasDraftWork(draft) && !window.confirm("Change specimen and clear this unsaved drawing? Submitted evidence will be preserved.")) return;
    const next = drawingSlideById(id);
    setSlide(next);
    setDraft(emptyDrawing(next.id));
    setSelectedFeature(next.visibleFeatures[0]?.label ?? "");
    setCursor(initialCursor);
    setLabelAnchor(initialCursor);
    setLabelY("50");
    setShowOverlay(false);
    setOverlayAssetFailed(false);
    setReferenceAssetFailed(false);
    setSubmittedFingerprint(null);
    setErrors([]);
    setStatus(`${next.title} selected. Add only features visible in its reviewed source.`);
  };

  const handleSlideKeys = (event: KeyboardEvent<HTMLSelectElement>) => {
    if (!["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const currentIndex = drawingSlides.findIndex((item) => item.id === slide.id);
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? drawingSlides.length - 1
        : Math.min(drawingSlides.length - 1, Math.max(0, currentIndex + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : -1)));
    const next = drawingSlides[nextIndex];
    if (next && next.id !== slide.id) chooseSlide(next.id);
  };

  const applyTool = (point: DrawingPoint) => {
    setCursor(point);
    if (tool === "outline") {
      const transition = addOutlinePoint(draft.outlinePoints, point);
      if (transition.changed) setDraft((current) => ({ ...current, outlinePoints: transition.value }));
      setStatus(transition.message);
      return;
    }
    if (tool === "erase") {
      const transition = eraseNearestPoint(draft.outlinePoints, point);
      if (transition.changed) setDraft((current) => ({ ...current, outlinePoints: transition.value }));
      setStatus(transition.message);
      return;
    }
    setLabelAnchor(point);
    setLabelY(String(Math.round(point.y * 100)));
    setStatus(`Label anchor set at ${Math.round(point.x * 100)}% across and ${Math.round(point.y * 100)}% down.`);
  };

  const handleCanvasPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const point = pointerToDrawingPoint(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect());
    if (!point) {
      setStatus("The pointer position could not be converted to drawing coordinates.");
      return;
    }
    applyTool(point);
  };

  const handleCanvasKeys = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home"].includes(event.key)) {
      event.preventDefault();
      const transition = moveDrawingCursor(cursor, event.key);
      setCursor(transition.value);
      setStatus(transition.message);
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      applyTool(cursor);
    }
  };

  const addVisualLabel = () => {
    const line: DrawingLabelLine = { feature: selectedFeature, anchor: labelAnchor, labelY: Number(labelY) / 100 };
    const transition = addLabelLine(draft.labelLines, line, observableFeatures);
    if (transition.changed) {
      setDraft((current) => ({
        ...current,
        labelLines: transition.value,
        labels: transition.value.map((item) => item.feature),
      }));
    }
    setStatus(transition.message);
  };

  const addNonVisualLabel = () => {
    if (!observableFeatures.includes(selectedFeature)) {
      setStatus("Choose a feature that is observable in the reviewed source.");
      return;
    }
    if (draft.labels.includes(selectedFeature)) {
      setStatus(`${selectedFeature} is already labelled.`);
      return;
    }
    setDraft((current) => ({ ...current, labels: [...current.labels, selectedFeature] }));
    setStatus(`${selectedFeature} added as an observable label.`);
  };

  const addFeature = () => {
    const transition = addStructuredFeature(draft.structuredFeatures, selectedFeature, observableFeatures);
    if (transition.changed) setDraft((current) => ({ ...current, structuredFeatures: transition.value }));
    setStatus(transition.message);
  };

  const submit = () => {
    const validation = validateDrawing(draft, slide);
    setErrors(validation);
    if (validation.length > 0) {
      setStatus("Drawing evidence was not submitted. Review the specific validation messages.");
      return;
    }
    const fingerprint = drawingFingerprint(draft);
    const duplicate = evidence.records.some((record) =>
      record.kind === "drawing"
      && record.slideId === slide.id
      && record.validator.valid
      && drawingFingerprint(record.response) === fingerprint,
    );
    if (duplicate) {
      setStatus("This unchanged scientific drawing is already submitted. Revise the evidence or draw the other reviewed single-celled organism.");
      return;
    }
    const record = createEvidenceRecord({
      outcome: "3.2.7",
      kind: "drawing",
      slideId: slide.id,
      sourceAssetIds: [slide.id],
      response: { ...draft },
    });
    if (!evidence.saveMany([record])) {
      setStatus("Drawing evidence was not retained. Review the storage or validation warning.");
      return;
    }
    setSubmittedFingerprint(fingerprint);
    setShowOverlay(false);
    setStatus(`${evidenceRetentionMessage(evidence.currentStorageMode(), "Valid anonymous drawing evidence")} The reviewed comparison is now available.`);
  };

  const resetView = () => {
    setTool("outline");
    setCursor(initialCursor);
    setLabelAnchor(initialCursor);
    setShowOverlay(false);
    setStatus("Drawing view reset. Draft work and submitted evidence were preserved.");
  };

  const resetActivity = () => {
    if (!window.confirm("Clear this unsaved scientific drawing? Submitted evidence will be preserved.")) return;
    setDraft(emptyDrawing(slide.id));
    setTool("outline");
    setCursor(initialCursor);
    setLabelAnchor(initialCursor);
    setLabelY("50");
    setShowOverlay(false);
    setSubmittedFingerprint(null);
    setErrors([]);
    setStatus("Unsaved drawing activity cleared. Submitted evidence was preserved.");
  };

  const resetEvidence = () => {
    const policy = evidence.resetPolicy("evidence");
    if (!window.confirm(policy.message)) return;
    const result = evidence.reset("evidence", true);
    if (result.ok) {
      setSubmittedFingerprint(null);
      setShowOverlay(false);
    }
    setStatus(result.message);
  };

  return (
    <div className="drawing-page">
      <header className="drawing-hero page-shell">
        <div>
          <p className="eyebrow">Stage 2 · scientific drawing · outcome 3.2.7</p>
          <h1 tabIndex={-1} data-route-heading>Draw what the evidence supports.</h1>
          <p className="hero-lede">Build a clear scientific record from a reviewed specimen. A structured feature description is an equivalent non-visual drawing.</p>
          <div className="button-row"><a className="button button-quiet" href="/microscope" data-control-id="MIC-DRAW-RETURN">Return to microscope investigation</a></div>
        </div>
        <aside className="outcome-card" aria-label="Scientific drawing outcome status"><span>Outcome 3.2.7</span><strong>{currentOutcome}</strong><p>Two valid drawing records are needed for secure evidence.</p></aside>
      </header>

      <div className="page-shell drawing-flow">
        <section className="drawing-guidance" aria-labelledby="drawing-guidance-title">
          <div><p className="eyebrow">Before drawing</p><h2 id="drawing-guidance-title">Clear lines. Observable labels. Honest limits.</h2></div>
          <ul><li>Use a specific title and selected specimen.</li><li>Record total magnification or a source-supported calibrated scale.</li><li>Keep visual label lines separate and label only reviewed visible features.</li><li>State an observation and a limitation; this source-image task does not replace practical drawing conventions selected by your teacher.</li></ul>
        </section>

        <section className="drawing-metadata" aria-labelledby="drawing-meta-title">
          <h2 id="drawing-meta-title">Drawing record</h2>
          <div className="drawing-meta-grid">
            <label>Scientific drawing title<input value={draft.title} maxLength={200} onChange={(event) => setDraft((current) => ({ ...current, title: event.target.value }))} data-control-id="MIC-DRAW-META:title" /></label>
            <label>Reviewed single-celled specimen<select value={slide.id} onChange={(event) => chooseSlide(event.target.value)} onKeyDown={handleSlideKeys} data-control-id="MIC-DRAW-META:specimen">{drawingSlides.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
            <label>Total magnification<select value={draft.magnification} disabled={draft.scaleMicrometres !== ""} onChange={(event) => setDraft((current) => ({ ...current, magnification: event.target.value }))} data-control-id="MIC-DRAW-META:magnification"><option value="40×">40×</option><option value="100×">100×</option><option value="400×">400×</option></select></label>
            {slide.calibration.status === "calibrated" ? <label className="check-row"><input type="checkbox" checked={draft.scaleMicrometres !== ""} onChange={(event) => setDraft((current) => ({ ...current, magnification: event.target.checked ? "" : "40×", scaleMicrometres: event.target.checked ? "5 µm" : "" }))} data-control-id="MIC-DRAW-META:scale" /> Use source-supported 5 µm scale instead</label> : <p className="calibration-warning">No calibrated scale is available for this source. Record total magnification without inferring specimen size.</p>}
          </div>
        </section>

        <section className="drawing-reference" aria-labelledby="drawing-reference-title">
          <div><p className="eyebrow">Observation reference · authentic reviewed source</p><h2 id="drawing-reference-title">Observe {slide.title} before drawing.</h2><p>Use this source only for features listed as visible. Do not infer organelles or size that the source does not support.</p></div>
          <figure>{!referenceAssetFailed ? <img src={slide.assetPath} alt={`Authentic reviewed microscope source for ${slide.title}`} onError={() => setReferenceAssetFailed(true)} /> : <div className="asset-fallback" role="alert"><strong>Selected reviewed source image unavailable</strong><p>No decorative substitute is shown. Choose the other reviewed single-celled specimen or use the source-backed semantic feature descriptions.</p></div>}<figcaption><strong>{assetRecord?.attribution}</strong><span>{slide.preparation}. {slide.resolutionLimit}</span><span>{slide.calibration.status === "calibrated" ? slide.calibration.basis : slide.calibration.reason}</span></figcaption></figure>
        </section>

        <section className="drawing-builder" aria-labelledby="drawing-builder-title">
          <div className="section-heading compact-heading"><div><p className="eyebrow">Drawing builder</p><h2 id="drawing-builder-title">Outline or describe the observable structure.</h2></div><span className="count-badge">{draft.outlinePoints.length} points</span></div>

          {canvasAvailable ? <div className="visual-drawing-layout">
            <div>
              <fieldset className="drawing-tools"><legend>Drawing tool</legend>{(["outline", "label", "erase"] as const).map((item) => <label key={item}><input type="radio" name="drawing-tool" checked={tool === item} onChange={() => setTool(item)} data-control-id={`MIC-DRAW-TOOL:${item}`} /> {item}</label>)}</fieldset>
              <div className="drawing-stage" data-overlay={showOverlay}>
                <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} tabIndex={0} role="img" aria-label="Scientific drawing canvas; use arrow keys to move the cursor and Enter to apply the selected tool" onPointerDown={handleCanvasPointer} onKeyDown={handleCanvasKeys} data-control-id="MIC-DRAW-POINT:canvas" />
                {showOverlay && !overlayAssetFailed && <img src={slide.assetPath} alt={`Reviewed comparison overlay for ${slide.title}`} onError={() => setOverlayAssetFailed(true)} />}
              </div>
              <p className="drawing-coordinates">Cursor X {Math.round(cursor.x * 100)}%, Y {Math.round(cursor.y * 100)}%. Arrow keys move; Home centres; Enter or Space applies {tool}.</p>
            </div>
            <div className="label-builder"><h3>Observable label</h3><label>Feature<select value={selectedFeature} onChange={(event) => setSelectedFeature(event.target.value)} data-control-id="MIC-DRAW-POINT:feature">{observableFeatures.map((feature) => <option key={feature}>{feature}</option>)}</select></label><p>Anchor X {Math.round(labelAnchor.x * 100)}%, Y {Math.round(labelAnchor.y * 100)}%. Select the label tool, then choose the feature point.</p><label>Label-line end height, percent<input type="number" min="0" max="100" value={labelY} onChange={(event) => setLabelY(event.target.value)} data-control-id="MIC-DRAW-POINT:label-height" /></label><button type="button" className="button button-secondary" onClick={addVisualLabel} data-control-id="MIC-DRAW-POINT:add-label">Add non-crossing label</button></div>
          </div> : <div className="canvas-fallback" role="status"><strong>Visual canvas unavailable</strong><p>Use the structured feature drawing below. It has the same title, scale/magnification, observable-label, annotation, uncertainty and evidence rules.</p></div>}

          <details className="structured-drawing" open={!canvasAvailable}><summary>Structured non-visual drawing equivalent</summary><p>Choose only a feature listed as observed in the reviewed source. The feature list replaces the visual outline; labels are assessed by the same observable-only rule.</p><div className="structured-actions"><label>Observable feature<select value={selectedFeature} onChange={(event) => setSelectedFeature(event.target.value)} data-control-id="MIC-DRAW-POINT:structured-feature">{observableFeatures.map((feature) => <option key={feature}>{feature}</option>)}</select></label><button type="button" className="button button-secondary" onClick={addFeature} data-control-id="MIC-DRAW-POINT:add-feature">Add structured feature</button><button type="button" className="button button-secondary" onClick={addNonVisualLabel} data-control-id="MIC-DRAW-POINT:add-structured-label">Add observable label</button></div><FeatureList title="Structured features" items={draft.structuredFeatures} onRemove={(feature) => setDraft((current) => ({ ...current, structuredFeatures: current.structuredFeatures.filter((item) => item !== feature) }))} /><FeatureList title="Labels" items={draft.labels} onRemove={(feature) => setDraft((current) => ({ ...current, labels: current.labels.filter((item) => item !== feature), labelLines: current.labelLines.filter((item) => item.feature !== feature) }))} /></details>

          <details className="semantic-state" open><summary>Current drawing state — semantic alternative</summary><div className="table-scroll" tabIndex={0} aria-label="Scientific drawing state table"><table><tbody><StateRow label="Specimen" value={slide.title} /><StateRow label="Reference" value={draft.scaleMicrometres || draft.magnification} /><StateRow label="Outline" value={`${draft.outlinePoints.length} ordered point${draft.outlinePoints.length === 1 ? "" : "s"}`} /><StateRow label="Structured features" value={draft.structuredFeatures.join(", ") || "none"} /><StateRow label="Observable labels" value={draft.labels.join(", ") || "none"} /><StateRow label="Source limit" value={slide.resolutionLimit} /></tbody></table></div></details>
        </section>

        <section className="drawing-notes" aria-labelledby="drawing-notes-title"><h2 id="drawing-notes-title">Observation and uncertainty</h2><div className="two-column-copy"><label>Observation annotation<textarea value={draft.annotation} maxLength={2000} onChange={(event) => setDraft((current) => ({ ...current, annotation: event.target.value }))} data-control-id="MIC-DRAW-META:annotation" /></label><label>Uncertainty or source limitation<textarea value={draft.uncertainty} maxLength={2000} onChange={(event) => setDraft((current) => ({ ...current, uncertainty: event.target.value }))} data-control-id="MIC-DRAW-META:uncertainty" /></label></div>{errors.length > 0 && <ErrorList errors={errors} />}<p className="scope-notice" role="status" aria-live="polite">{status}</p><div className="button-row"><button type="button" className="button button-primary" onClick={submit} data-control-id="MIC-DRAW-SUBMIT">Submit scientific drawing</button><button type="button" className="button button-quiet" onClick={resetView} data-control-id="MIC-DRAW-RESET-VIEW">Reset drawing view</button><button type="button" className="button button-quiet" onClick={resetActivity} data-control-id="EVIDENCE-RESET-ACTIVITY:drawing">Reset drawing activity</button></div></section>

        {canOverlay && <section className="drawing-comparison" aria-labelledby="drawing-comparison-title"><div><p className="eyebrow">Available after valid submission</p><h2 id="drawing-comparison-title">Reviewed comparison</h2></div><label className="check-row"><input type="checkbox" checked={showOverlay} onChange={(event) => setShowOverlay(event.target.checked)} data-control-id="MIC-DRAW-OVERLAY" /> Show reviewed comparison overlay</label>{showOverlay && <div className="comparison-copy">{overlayAssetFailed ? <div role="alert" className="asset-fallback"><strong>Reviewed comparison image unavailable</strong><p>No decorative substitute is shown. The source-backed text comparison remains available.</p></div> : !canvasAvailable ? <p>Canvas is unavailable, so the reviewed comparison is provided as text rather than a visual overlay.</p> : <p>The authentic source is shown translucently over the submitted drawing presentation. It does not change or rescore evidence.</p>}<h3>Source-backed text comparison</h3><ul>{slide.visibleFeatures.filter((feature) => feature.evidence === "observed").map((feature) => <li key={feature.id}><strong>{feature.label}:</strong> {feature.description}</li>)}</ul><p><strong>Limit:</strong> {slide.resolutionLimit}</p></div>}</section>}

        <section className="drawing-evidence" aria-labelledby="drawing-evidence-title"><div><p className="eyebrow">Anonymous local evidence</p><h2 id="drawing-evidence-title">{evidence.records.filter((record) => record.kind === "drawing").length} submitted drawing record{evidence.records.filter((record) => record.kind === "drawing").length === 1 ? "" : "s"}</h2><p>No name, login, analytics identifier or canvas pixels are stored. Only the validated semantic drawing record is retained.</p></div><div className="button-row"><button type="button" className="button button-secondary" onClick={() => setStatus(evidence.exportJson() ? "Anonymous evidence export started." : "Export did not start; evidence remains available.")} data-control-id="EVIDENCE-EXPORT:drawing">Export anonymous evidence</button><button type="button" className="button button-secondary" onClick={() => setStatus(evidence.print() ? "Print dialogue opened." : "Print did not open; evidence remains available.")} data-control-id="EVIDENCE-PRINT:drawing">Print scientific drawing</button><button type="button" className="button button-danger" onClick={resetEvidence} data-control-id="EVIDENCE-RESET-ALL:drawing">Delete submitted microscope evidence</button></div>{evidence.warning && <p role="alert" className="calibration-warning">{evidence.warning}</p>}</section>

        <section className="drawing-source" aria-labelledby="drawing-source-title"><p className="eyebrow">Reviewed source and limitations</p><h2 id="drawing-source-title">{slide.title}</h2><p>{assetRecord?.attribution}</p><p>{slide.preparation}. {slide.resolutionLimit}</p><p>{slide.calibration.status === "calibrated" ? slide.calibration.basis : slide.calibration.reason}</p><p>Science teacher review: {assetRecord?.scienceTeacherReview ?? "pending"}. The app does not claim this activity replaces a practical microscope drawing.</p>{assetRecord && <a href={assetRecord.sourcePage} target="_blank" rel="noreferrer">Open original source record</a>}</section>
      </div>
    </div>
  );
}

function emptyDrawing(slideId: string): DrawingDraft {
  return { title: "", slideId, magnification: "40×", scaleMicrometres: "", labels: [], labelLines: [], annotation: "", uncertainty: "", outlinePoints: [], structuredFeatures: [] };
}

function drawingSlideById(id: string) {
  return drawingSlides.find((candidate) => candidate.id === id) ?? drawingSlides[0] ?? microscopeSlideById("mic-paramecium");
}

function drawingFingerprint(value: unknown): string {
  return JSON.stringify(canonicalise(value));
}

function canonicalise(value: unknown): unknown {
  if (typeof value === "string") return value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
  if (typeof value === "number") return Number.isFinite(value) ? Number(value.toFixed(4)) : null;
  if (Array.isArray(value)) return value.map(canonicalise);
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)).map(([key, entry]) => [key, canonicalise(entry)]));
  }
  return value;
}

function hasDraftWork(draft: DrawingDraft): boolean {
  return Boolean(draft.title || draft.annotation || draft.uncertainty || draft.labels.length || draft.outlinePoints.length || draft.structuredFeatures.length);
}

function renderDrawing(
  context: CanvasRenderingContext2D,
  points: readonly DrawingPoint[],
  lines: readonly DrawingLabelLine[],
  cursor: DrawingPoint,
  overlay: boolean,
) {
  context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  context.fillStyle = overlay ? "rgba(252, 251, 246, 0.76)" : "#fcfbf6";
  context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  context.strokeStyle = "#183a3a";
  context.lineWidth = 3;
  context.lineJoin = "round";
  if (points.length > 0) {
    context.beginPath();
    points.forEach((point, index) => {
      const x = point.x * CANVAS_WIDTH;
      const y = point.y * CANVAS_HEIGHT;
      if (index === 0) context.moveTo(x, y); else context.lineTo(x, y);
    });
    context.stroke();
  }
  context.font = "600 16px system-ui";
  lines.forEach((line) => {
    context.beginPath();
    context.moveTo(line.anchor.x * CANVAS_WIDTH, line.anchor.y * CANVAS_HEIGHT);
    context.lineTo(CANVAS_WIDTH * 0.82, line.labelY * CANVAS_HEIGHT);
    context.stroke();
    context.fillStyle = "#102f2f";
    context.fillText(line.feature, CANVAS_WIDTH * 0.83, line.labelY * CANVAS_HEIGHT + 5);
  });
  context.strokeStyle = "#b64d2f";
  context.lineWidth = 2;
  const cursorX = cursor.x * CANVAS_WIDTH;
  const cursorY = cursor.y * CANVAS_HEIGHT;
  context.beginPath();
  context.moveTo(cursorX - 8, cursorY);
  context.lineTo(cursorX + 8, cursorY);
  context.moveTo(cursorX, cursorY - 8);
  context.lineTo(cursorX, cursorY + 8);
  context.stroke();
}

function FeatureList({ title, items, onRemove }: { title: string; items: readonly string[]; onRemove: (item: string) => void }) {
  return <div className="feature-list"><h3>{title}</h3>{items.length === 0 ? <p>None recorded.</p> : <ul>{items.map((item) => <li key={item}><span>{item}</span><button type="button" onClick={() => onRemove(item)} data-control-id={`MIC-DRAW-POINT:remove:${item}`}>Remove {item}</button></li>)}</ul>}</div>;
}

function StateRow({ label, value }: { label: string; value: string }) {
  return <tr><th scope="row">{label}</th><td>{value}</td></tr>;
}

function ErrorList({ errors }: { errors: readonly string[] }) {
  return <div className="validation-errors" role="alert"><strong>Drawing needs revision</strong><ul>{errors.map((error) => <li key={error}>{error}</li>)}</ul></div>;
}

function evidenceRetentionMessage(mode: "persistent" | "session" | "memory", subject: string): string {
  if (mode === "memory") return `${subject} retained in this tab only; export it before closing LifeLens.`;
  if (mode === "session") return `${subject} retained for this browser session; export it before closing LifeLens.`;
  return `${subject} retained and saved locally on this device.`;
}
