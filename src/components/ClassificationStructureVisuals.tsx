"use client";

import { useState, type CSSProperties } from "react";
import { KEY_SPECIMENS, type KeySpecimenId } from "@/src/science/classification/key-engine";

type BreadthRecord = Readonly<{ group: string; example: string; markers: readonly string[]; kind: "animal" | "plant"; shape: "mammal" | "bird" | "fish" | "frog" | "arthropod" | "mollusc" | "flower" | "fern" | "conifer" | "moss" }>;

const BREADTH: readonly BreadthRecord[] = [
  { group: "Mammals · vertebrates", example: "wombat form", markers: ["internal backbone", "four limbs in this example", "external hair"], kind: "animal", shape: "mammal" },
  { group: "Birds · vertebrates", example: "bird form", markers: ["internal backbone", "two wings and two legs", "feathers"], kind: "animal", shape: "bird" },
  { group: "Ray-finned fishes · vertebrates", example: "fish form", markers: ["internal backbone", "fins", "gill cover in this example"], kind: "animal", shape: "fish" },
  { group: "Amphibians · vertebrates", example: "frog form", markers: ["internal backbone", "four limbs in the adult example", "no hair or feathers shown"], kind: "animal", shape: "frog" },
  { group: "Arthropods · invertebrates", example: "insect form", markers: ["no backbone", "jointed appendages", "segmented external skeleton"], kind: "animal", shape: "arthropod" },
  { group: "Molluscs · invertebrates", example: "snail form", markers: ["no backbone", "muscular foot", "shell in this example"], kind: "animal", shape: "mollusc" },
  { group: "Flowering plants", example: "flowering herb form", markers: ["roots, stem and leaves", "flower", "seeds enclosed by fruit when mature"], kind: "plant", shape: "flower" },
  { group: "Ferns", example: "fern form", markers: ["roots and fronds", "vascular tissue", "spores rather than seeds"], kind: "plant", shape: "fern" },
  { group: "Conifers", example: "conifer branch form", markers: ["woody stem", "needle-like leaves in this example", "seeds borne in cones"], kind: "plant", shape: "conifer" },
  { group: "Mosses", example: "moss form", markers: ["small leafy shoots", "no true vascular tissue", "spore capsule in this example"], kind: "plant", shape: "moss" },
] as const;

export function StructuralBreadthVisual() {
  return <section className="classification-visual-panel" aria-labelledby="breadth-visual-title">
    <h3 id="breadth-visual-title">Structural breadth: selected animal and plant forms</h3>
    <p>Compare visible structures across selected examples. Each diagram is a simplified teaching schematic, not a scale drawing or a complete definition of its group.</p>
    <div className="structure-breadth-grid" aria-hidden="true">{BREADTH.map((item) => <figure key={item.group}><StructureDiagram shape={item.shape} /><figcaption><strong>{item.group}</strong><span>{item.example}</span></figcaption></figure>)}</div>
    <div className="matrix-scroll"><table><caption>Semantic equivalent of the structural-breadth diagrams</caption><thead><tr><th scope="col">Broad group</th><th scope="col">Example form</th><th scope="col">Structures represented</th><th scope="col">Boundary</th></tr></thead><tbody>{BREADTH.map((item) => <tr key={item.group}><th scope="row">{item.group}</th><td>{item.example}</td><td>{item.markers.join("; ")}</td><td>{item.kind === "animal" ? "One animal example; do not infer that every member has this exact body form." : "One plant example; reproductive structures can be seasonal or not visible."}</td></tr>)}</tbody></table></div>
    <details className="source-register"><summary>Diagram basis, sources and provenance</summary><p>The SVG line work was authored locally for LifeLens from the semantic records above; it is not copied from, or evidence extracted from, a photograph. Group-level terminology was checked against the sources below. Human science review remains pending.</p><ul><li><a href="https://australian.museum/learn/animals/" target="_blank" rel="noreferrer">Australian Museum: Animals</a> — broad animal-group and body-structure context (accessed 18 July 2026).</li><li><a href="https://www.anbg.gov.au/education/what-is-a-plant.html" target="_blank" rel="noreferrer">Australian National Botanic Gardens: What is a plant?</a> — broad plant diversity and structure context (accessed 18 July 2026).</li><li><a href="https://openstax.org/books/biology-2e/pages/28-1-invertebrates" target="_blank" rel="noreferrer">OpenStax Biology 2e: Invertebrates</a> and <a href="https://openstax.org/books/biology-2e/pages/29-1-chordates" target="_blank" rel="noreferrer">Chordates</a> — openly licensed comparison context (CC BY 4.0; accessed 18 July 2026).</li></ul></details>
  </section>;
}

export function KeyFeatureViewer({ selectedId, onSelect }: Readonly<{ selectedId: KeySpecimenId; onSelect: (id: KeySpecimenId) => void }>) {
  const [zoom, setZoom] = useState(1);
  const [comparisonId, setComparisonId] = useState<KeySpecimenId>("brown-snake");
  const selected = KEY_SPECIMENS.find((item) => item.id === selectedId)!;
  const compared = KEY_SPECIMENS.find((item) => item.id === comparisonId)!;
  return <section className="key-feature-viewer" aria-labelledby="key-viewer-title">
    <h3 id="key-viewer-title">Zoom and compare observable features</h3>
    <p>Zoom changes only the schematic display. The key continues to use the supplied semantic feature record, not apparent size or artistic detail.</p>
    <div className="key-viewer-controls">
      <label>Focus specimen<select value={selectedId} data-control-id="KEY-VIEWER:focus" onChange={(event) => onSelect(event.target.value as KeySpecimenId)}>{KEY_SPECIMENS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label>Comparison specimen<select value={comparisonId} data-control-id="KEY-VIEWER:compare" onChange={(event) => setComparisonId(event.target.value as KeySpecimenId)}>{KEY_SPECIMENS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <div className="button-row" aria-label="Schematic zoom controls"><button type="button" className="button button-secondary" data-control-id="KEY-VIEWER:zoom-out" disabled={zoom <= 1} onClick={() => setZoom((value) => Math.max(1, value - 0.5))}>Zoom out</button><output aria-live="polite">{zoom === 1 ? "1×" : `${zoom}×`} schematic zoom</output><button type="button" className="button button-secondary" data-control-id="KEY-VIEWER:zoom-in" disabled={zoom >= 2} onClick={() => setZoom((value) => Math.min(2, value + 0.5))}>Zoom in</button></div>
    </div>
    <div className="key-visual-pair" style={{ "--key-zoom": zoom } as CSSProperties} aria-hidden="true"><figure><KeySpecimenDiagram id={selected.id} /><figcaption>{selected.name}</figcaption></figure><figure><KeySpecimenDiagram id={compared.id} /><figcaption>{compared.name}</figcaption></figure></div>
    <div className="matrix-scroll"><table><caption>Semantic equivalent of the zoomed comparison</caption><thead><tr><th scope="col">Specimen</th><th scope="col">Body covering</th><th scope="col">Mammal leg form</th><th scope="col">Reptile limb record</th></tr></thead><tbody>{[selected, compared].map((item) => <tr key={item.id}><th scope="row">{item.name}</th><td>{item.features["body-covering"] === "hair-fur" ? "hair or fur" : "scales"}</td><td>{item.features["mammal-leg-form"] === "hind-larger" ? "hind legs larger than forelimbs" : item.features["mammal-leg-form"] === "short-stubby" ? "short, stubby powerful legs" : "not applicable to this supplied reptile record"}</td><td>{item.features["reptile-limbs"] === "four" ? "four side limbs in the supplied record" : item.features["reptile-limbs"] === "none" ? "no limbs in the supplied record" : "not applicable to this supplied mammal record"}</td></tr>)}</tbody></table></div>
  </section>;
}

function StructureDiagram({ shape }: Readonly<{ shape: BreadthRecord["shape"] }>) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg viewBox="0 0 180 110" role="img" aria-label={`Simplified ${shape} example schematic`}><g {...common}>
    {shape === "mammal" && <><ellipse cx="88" cy="58" rx="48" ry="25"/><circle cx="142" cy="49" r="16"/><path d="M55 76v23m25-20v20m34-20v20m20-24v24M151 33l8-12M130 34l-2-13"/></>}
    {shape === "bird" && <><ellipse cx="90" cy="57" rx="43" ry="25"/><circle cx="137" cy="42" r="13"/><path d="M150 42l18 7-18 5M81 80l-4 21m24-20 5 20M65 58q25-35 50 2M47 57L20 39"/></>}
    {shape === "fish" && <><path d="M30 55q45-45 105 0Q75 100 30 55Zm105 0 31-27v54Z M78 34 91 15l18 24M81 78l13 18 15-23"/><circle cx="119" cy="49" r="3"/></>}
    {shape === "frog" && <><ellipse cx="91" cy="57" rx="33" ry="25"/><circle cx="71" cy="37" r="6"/><circle cx="108" cy="37" r="6"/><path d="M67 72 35 95H14m101-23 31 23h20M62 58 33 45 18 59m101 0 30-15 15 15"/></>}
    {shape === "arthropod" && <><ellipse cx="90" cy="57" rx="20" ry="25"/><circle cx="90" cy="27" r="13"/><ellipse cx="90" cy="91" rx="18" ry="13"/><path d="M74 46 43 29m31 27-38 1m38 10-31 20m63-41 31-17m-31 28h38m-38 10 31 20M84 16 70 3m26 13 14-13"/></>}
    {shape === "mollusc" && <><path d="M28 83q50 11 123 0M58 82q-9-37 25-49 46-16 61 25 5 14-6 24"/><circle cx="104" cy="55" r="21"/><path d="M104 55q18-16 20 5 1 14-15 15-20 1-25-18-6-24 19-35M45 76 33 50m18 26 5-28"/></>}
    {shape === "flower" && <><path d="M90 101V42M90 78q-25-20-41 0 22 15 41 5m0-18q25-20 41 0-22 15-41 5"/><circle cx="90" cy="28" r="10"/><circle cx="90" cy="12" r="10"/><circle cx="106" cy="28" r="10"/><circle cx="90" cy="44" r="10"/><circle cx="74" cy="28" r="10"/><path d="M69 101h42"/></>}
    {shape === "fern" && <><path d="M88 102Q89 48 113 13M90 84 60 68m35 2 31-17M99 55 70 42m36 0 29-18M108 30 87 18M70 102h42"/></>}
    {shape === "conifer" && <><path d="M90 101V17M90 30 52 58h28L39 81h42m9-51 38 28h-28l41 23H99M72 101h36"/><ellipse cx="121" cy="70" rx="8" ry="13"/></>}
    {shape === "moss" && <><path d="M25 96h130M40 94V51m0 14-13-12m13 25 15-14M70 94V44m0 18-13-12m13 26 15-15M105 94V52m0 17-13-11m13 25 14-15M135 94V38m0 0q0-20 12-20 12 0 12 12 0 10-24 8"/></>}
  </g></svg>;
}

function KeySpecimenDiagram({ id }: Readonly<{ id: KeySpecimenId }>) {
  const shape: BreadthRecord["shape"] = id === "kangaroo" || id === "wombat" ? "mammal" : id === "brown-snake" ? "fish" : "frog";
  return <StructureDiagram shape={shape} />;
}
