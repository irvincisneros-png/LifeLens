"use client";

import { useState } from "react";
import { microscopeSlides } from "@/src/data/microscope-assets";
import {
  adjustFocus,
  centreSpecimen,
  changeObjective,
  evaluateFocus,
  initialMicroscopeState,
  isCentred,
  totalMagnification,
} from "@/src/science/microscope/engine";
import type { MicroscopeState } from "@/src/science/microscope/types";
import {
  PREPARED_SLIDES_CONFIG,
  preparedSlideCategories,
} from "@/src/science/cells/prepared-slides-engine";
import {
  DOSSIER,
  DOSSIER_SOURCES,
  type DossierSourceId,
} from "@/src/science/dossier/kangaroo-dossier-engine";
import {
  DOSSIER_GAME_NODES,
  MICROSCOPE_COMPARISON_PATTERNS,
  SKETCH_OUTLINE_ANCHORS,
  checkPassport,
  comparisonBridgeReady,
  comparisonPlacementAllowed,
  dossierLinkAllowed,
  dossierWebComplete,
  microscopeMissionSlides,
  sketchSprintComplete,
  slideRelayComplete,
} from "@/src/games/microscopy/game-engine";

export type MicroscopyGameCode = "3.2.5" | "3.2.7" | "3.2.11" | "3.3.1";

export function MicroscopyGame({ code }: Readonly<{ code: MicroscopyGameCode }>) {
  if (code === "3.2.5") return <MicroscopeMission />;
  if (code === "3.2.7") return <ScientificSketchSprint />;
  if (code === "3.2.11") return <RealSlideRelay />;
  return <KangarooEvidenceWeb />;
}

function MicroscopeMission() {
  const [missionIndex, setMissionIndex] = useState(0);
  const slide = microscopeMissionSlides[missionIndex]!;
  const [state, setState] = useState<MicroscopeState>(() =>
    initialMicroscopeState(slide),
  );
  const [featureId, setFeatureId] = useState("");
  const [passports, setPassports] = useState<readonly string[]>([]);
  const [comparisonPlacements, setComparisonPlacements] = useState<Readonly<Record<string, string>>>({});
  const [bridgeGroups, setBridgeGroups] = useState<readonly string[]>([]);
  const [feedback, setFeedback] = useState(
    "Centre, focus and inspect one feature supported by the source.",
  );
  const passportsComplete = passports.length === microscopeMissionSlides.length;
  const patternsComplete = MICROSCOPE_COMPARISON_PATTERNS.every(
    (pattern) => comparisonPlacements[pattern.id] === pattern.specimenGroup,
  );
  const complete = passportsComplete && patternsComplete && comparisonBridgeReady(bridgeGroups);
  const focus = evaluateFocus(slide, state);

  const moveToMission = (index: number) => {
    const nextSlide = microscopeMissionSlides[index]!;
    setMissionIndex(index);
    setState(initialMicroscopeState(nextSlide));
    setFeatureId("");
  };

  const adjustMissionFocus = (direction: -1 | 1) => {
    const before = evaluateFocus(slide, state);
    const transition = adjustFocus(state, slide, "coarse", direction);
    setState(transition.nextState);
    const after = evaluateFocus(slide, transition.nextState);
    if (after.absoluteError > before.absoluteError) {
      setFeedback(`That moved the image further from focus (${after.semantic}). Try the opposite direction.`);
      return;
    }
    setFeedback(after.semantic === "in focus" ? "Sharp focus found." : `Sharper, but still ${after.semantic}.`);
  };

  const capture = () => {
    const result = checkPassport(slide, state, featureId);
    setFeedback(result.message);
    if (!result.ready) return;
    const nextPassports = [...passports, slide.specimenGroup];
    setPassports(nextPassports);
    if (nextPassports.length < microscopeMissionSlides.length) {
      moveToMission(missionIndex + 1);
      setFeedback(`${result.message} Next authentic source loaded.`);
    }
  };

  const replay = () => {
    setPassports([]);
    setComparisonPlacements({});
    setBridgeGroups([]);
    moveToMission(0);
    setFeedback("New mission started. Centre, focus and inspect visible evidence.");
  };

  return (
    <div className="game-mechanic microscope-mission">
      <div className="game-status-row" aria-label="Specimen passport progress">
        {microscopeMissionSlides.map((item, index) => (
          <span key={item.id} data-complete={passports.includes(item.specimenGroup)} data-current={!passportsComplete && index === missionIndex}>
            {item.specimenGroup}
          </span>
        ))}
      </div>

      {!passportsComplete ? (
        <div className="game-play-grid">
          <figure className="game-evidence-view">
            {/* The reviewed offline asset must remain a direct, untransformed evidence file. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.assetPath}
              alt={`${slide.title}, authentic source microscope evidence`}
              style={{ filter: `blur(${focus.blurPixels}px)` }}
            />
            <figcaption>
              <strong>{slide.title}</strong>
              <span>{slide.preparation}</span>
              <span>{slide.resolutionLimit}</span>
            </figcaption>
          </figure>

          <div className="game-control-deck">
            <p className="eyebrow">Mission {missionIndex + 1} of 4 · authentic {slide.specimenGroup} source</p>
            <h2>Collect the {slide.specimenGroup} passport</h2>
            <div className="game-readout" aria-label="Current microscope state">
              <span>{isCentred(state, slide) ? "Centred" : "Off-centre"}</span>
              <span>{focus.semantic}</span>
              <span>{totalMagnification(state.objective)}× total</span>
            </div>

            <div className="game-action-row">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  const transition = centreSpecimen(state, slide);
                  setState(transition.nextState);
                  setFeedback(transition.notices[0]?.message ?? "Specimen centred.");
                }}
                data-control-id="GAME-ACTION:3.2.5:centre"
              >
                Centre specimen
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => adjustMissionFocus(-1)}
                data-control-id="GAME-ACTION:3.2.5:focus-lower"
              >
                Focus lower
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => adjustMissionFocus(1)}
                data-control-id="GAME-ACTION:3.2.5:focus-higher"
              >
                Focus higher
              </button>
              <button
                type="button"
                className="button button-secondary"
                aria-pressed={state.objective === 10}
                onClick={() => {
                  const transition = changeObjective(state, slide, 10);
                  setState(transition.nextState);
                  setFeedback(transition.notices[0]?.message ?? "Objective checked.");
                }}
                data-control-id="GAME-ACTION:3.2.5:objective-10"
              >
                Use 10× objective
              </button>
            </div>

            <fieldset className="game-token-field">
              <legend>Feature supported by this source</legend>
              {slide.visibleFeatures.map((feature) => (
                <button
                  type="button"
                  key={feature.id}
                  className="game-token"
                  aria-pressed={featureId === feature.id}
                  onClick={() => {
                    setFeatureId(feature.id);
                    setFeedback(`${feature.label} selected: ${feature.description}`);
                  }}
                  data-control-id={`GAME-ACTION:3.2.5:feature-${feature.id}`}
                >
                  {feature.label}
                </button>
              ))}
            </fieldset>

            <button
              type="button"
              className="button button-primary"
              onClick={capture}
              data-control-id="GAME-ACTION:3.2.5:capture"
            >
              Record specimen passport
            </button>
            {slide.specimenGroup === "bacterial" && (
              <p className="game-boundary-note">
                This bacterial source is an SEM reference, not a school light-microscope view. Its preparation label remains part of the passport.
              </p>
            )}
          </div>
        </div>
      ) : !complete ? (
        <div className="game-comparison-lab">
          <div className="game-mechanic-heading">
            <p className="eyebrow">Comparison lab · four authentic sources</p>
            <h2>Build the visible-pattern board</h2>
            <p>Match each recorded pattern to its specimen passport. A mismatch stays on the bench so you can compare the source evidence again.</p>
          </div>

          <div className="game-board game-board-two" aria-label="Microscope comparison board">
            {MICROSCOPE_COMPARISON_PATTERNS.map((pattern) => (
              <section className="game-zone" data-active={Boolean(comparisonPlacements[pattern.id])} key={pattern.id}>
                <h3>{pattern.label}</h3>
                <p>{comparisonPlacements[pattern.id] ? `${comparisonPlacements[pattern.id]} passport matched` : "Choose the source that showed this pattern."}</p>
                <div className="game-controls">
                  {microscopeMissionSlides.map((candidate) => (
                    <button
                      type="button"
                      key={candidate.specimenGroup}
                      disabled={Boolean(comparisonPlacements[pattern.id])}
                      onClick={() => {
                        const result = comparisonPlacementAllowed(pattern.id, candidate.specimenGroup);
                        setFeedback(result.message);
                        if (!result.allowed) return;
                        setComparisonPlacements((current) => ({ ...current, [pattern.id]: candidate.specimenGroup }));
                      }}
                      data-control-id={`GAME-ACTION:3.2.5:match-${pattern.id}-${candidate.specimenGroup}`}
                    >
                      {candidate.specimenGroup}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {patternsComplete && (
            <section className="game-challenge-card game-comparison-bridge">
              <p className="eyebrow">Final evidence bridge</p>
              <h3>Which two sources both showed visible cell edges, but in different arrangements?</h3>
              <p>Select two passports. The bridge activates only for the source-supported comparison.</p>
              <div className="game-controls">
                {microscopeMissionSlides.map((candidate) => (
                  <button
                    type="button"
                    key={candidate.specimenGroup}
                    aria-pressed={bridgeGroups.includes(candidate.specimenGroup)}
                    onClick={() => {
                      const next = bridgeGroups.includes(candidate.specimenGroup)
                        ? bridgeGroups.filter((group) => group !== candidate.specimenGroup)
                        : bridgeGroups.length < 2
                          ? [...bridgeGroups, candidate.specimenGroup]
                          : [bridgeGroups[1]!, candidate.specimenGroup];
                      setBridgeGroups(next);
                      if (next.length < 2) {
                        setFeedback(`${candidate.specimenGroup} passport placed on the bridge. Choose one more source.`);
                      } else if (comparisonBridgeReady(next)) {
                        setFeedback("Comparison bridge complete: both plant and animal sources showed cell edges, arranged differently.");
                      } else {
                        setFeedback("Those two sources do not support this particular comparison. Replace one passport using the recorded patterns.");
                      }
                    }}
                    data-control-id={`GAME-ACTION:3.2.5:bridge-${candidate.specimenGroup}`}
                  >
                    {candidate.specimenGroup}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <CompletionPanel
          title="Microscope comparison complete"
          message="You focused four authentic sources, matched their visible patterns, and compared a supported similarity and difference without inventing invisible detail."
          code="3.2.5"
          onReplay={replay}
        />
      )}
      <LiveFeedback message={feedback} complete={complete} />
    </div>
  );
}

const sketchSlide = microscopeSlides.find(
  (slide) => slide.id === "mic-nanoflagellate-scale",
) ?? missingSketchSlide();

function missingSketchSlide(): never {
  throw new Error("Missing released nanoflagellate sketch source.");
}

function ScientificSketchSprint() {
  const [points, setPoints] = useState<readonly number[]>([]);
  const [features, setFeatures] = useState<readonly string[]>([]);
  const [clearLine, setClearLine] = useState(false);
  const [feedback, setFeedback] = useState(
    "Use the single-line tool and place at least six outline nodes on the sketch pad.",
  );
  const [submitted, setSubmitted] = useState(false);
  const complete = submitted && sketchSprintComplete(points, features, clearLine);

  const placePoint = (point: number) => {
    if (points.includes(point)) return;
    const nextPoint = points.length + 1;
    if (point !== nextPoint) {
      setFeedback(`Continue the outline at node ${nextPoint}; a scientific outline is one connected line.`);
      return;
    }
    setPoints((current) => [...current, point]);
    setSubmitted(false);
    setFeedback(`Outline node ${point} placed. The connected line now has ${points.length + 1} nodes.`);
  };

  const toggleFeature = (id: string, label: string, supported: boolean) => {
    if (!supported) {
      setFeedback(`${label} is not supported by this reviewed source. It was not added.`);
      return;
    }
    setFeatures((current) =>
      current.includes(id)
        ? current.filter((candidate) => candidate !== id)
        : [...current, id],
    );
    setSubmitted(false);
    setFeedback(`${label} ${features.includes(id) ? "removed" : "added"}.`);
  };

  const submit = () => {
    setSubmitted(true);
    setFeedback(
      sketchSprintComplete(points, features, clearLine)
        ? "Scientific sketch complete: the visible line drawing, observable label and source scale are recorded."
        : "The sketch still needs six connected outline nodes, the single-line tool, the observed cell outline and the 5 µm scale bar.",
    );
  };

  const replay = () => {
    setPoints([]);
    setFeatures([]);
    setClearLine(false);
    setSubmitted(false);
    setFeedback("New sketch started from the authentic reviewed source.");
  };

  return (
    <div className="game-mechanic sketch-sprint">
      {!complete ? (
        <div className="game-play-grid">
          <figure className="game-evidence-view">
            {/* The calibrated source must remain a direct, untransformed offline evidence file. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={sketchSlide.assetPath} alt={`Authentic reviewed microscope source for ${sketchSlide.title}`} />
            <figcaption>
              <strong>{sketchSlide.title}</strong>
              <span>{sketchSlide.calibration.status === "calibrated" ? sketchSlide.calibration.basis : sketchSlide.calibration.reason}</span>
            </figcaption>
          </figure>

          <div className="game-control-deck">
            <p className="eyebrow">Build the observation record</p>
            <h2>Draw, label and scale</h2>

            <div className="game-sketch-pad" aria-label="Editable scientific outline drawing">
              <svg viewBox="0 0 240 180" role="img" aria-label={`Current drawing with ${points.length} connected outline nodes`}>
                <rect x="1" y="1" width="238" height="178" rx="14" className="game-sketch-paper" />
                {points.length > 1 && (
                  <polyline
                    className={clearLine ? "game-sketch-line is-clear" : "game-sketch-line"}
                    points={[
                      ...points.map((point) => {
                        const anchor = SKETCH_OUTLINE_ANCHORS.find((candidate) => candidate.id === point)!;
                        return `${anchor.x},${anchor.y}`;
                      }),
                      ...(points.length >= 6 && clearLine
                        ? [`${SKETCH_OUTLINE_ANCHORS[0].x},${SKETCH_OUTLINE_ANCHORS[0].y}`]
                        : []),
                    ].join(" ")}
                  />
                )}
                {points.map((point) => {
                  const anchor = SKETCH_OUTLINE_ANCHORS.find((candidate) => candidate.id === point)!;
                  return <circle key={point} cx={anchor.x} cy={anchor.y} r="3.5" className="game-sketch-node-mark" />;
                })}
                {features.includes("cell-outline") && <><path d="M167 32l-20 16" className="game-sketch-callout" /><text x="170" y="30">observed outline</text></>}
                {features.includes("scale-bar") && <><path d="M155 159h42" className="game-sketch-scale" /><text x="160" y="173">5 µm</text></>}
              </svg>
              {SKETCH_OUTLINE_ANCHORS.map((anchor) => (
                <button
                  type="button"
                  key={anchor.id}
                  className="game-sketch-anchor"
                  style={{ left: `${(anchor.x / 240) * 100}%`, top: `${(anchor.y / 180) * 100}%` }}
                  aria-label={`Place outline node ${anchor.id}`}
                  aria-pressed={points.includes(anchor.id)}
                  disabled={points.includes(anchor.id)}
                  onClick={() => placePoint(anchor.id)}
                  data-control-id={`GAME-ACTION:3.2.7:outline-${anchor.id}`}
                >
                  <span aria-hidden="true">{anchor.id}</span>
                </button>
              ))}
            </div>
            <div className="game-sketch-tools">
              <p><strong>{points.length}/6 minimum outline nodes placed</strong></p>
              <button
                type="button"
                className="button button-secondary"
                disabled={points.length === 0}
                onClick={() => {
                  setPoints((current) => current.slice(0, -1));
                  setSubmitted(false);
                  setFeedback("Last outline segment removed. Continue with one connected line.");
                }}
                data-control-id="GAME-ACTION:3.2.7:undo-line"
              >
                Undo last segment
              </button>
            </div>

            <button
              type="button"
              className="button button-secondary"
              aria-pressed={clearLine}
              onClick={() => {
                setClearLine((current) => !current);
                setSubmitted(false);
                setFeedback("Use a single clear line without decorative shading.");
              }}
              data-control-id="GAME-ACTION:3.2.7:clear-line"
            >
              Select single-line drawing tool
            </button>

            <fieldset className="game-token-field">
              <legend>Labels and reference</legend>
              {sketchSlide.visibleFeatures.map((feature) => (
                <button
                  type="button"
                  key={feature.id}
                  className="game-token"
                  aria-pressed={features.includes(feature.id)}
                  onClick={() => toggleFeature(feature.id, feature.label, feature.evidence === "observed")}
                  data-control-id={`GAME-ACTION:3.2.7:feature-${feature.id}`}
                >
                  {feature.label}
                </button>
              ))}
              {[
                ["nucleus", "Nucleus"],
                ["chloroplast", "Chloroplast"],
              ].map(([id, label]) => (
                <button
                  type="button"
                  key={id}
                  className="game-token"
                  aria-pressed="false"
                  onClick={() => toggleFeature(id!, label!, false)}
                  data-control-id={`GAME-ACTION:3.2.7:unsupported-${id}`}
                >
                  {label}
                </button>
              ))}
            </fieldset>

            <button type="button" className="button button-primary" onClick={submit} data-control-id="GAME-ACTION:3.2.7:submit">
              Check scientific sketch
            </button>
          </div>
        </div>
      ) : (
        <CompletionPanel
          title="Observation-based sketch complete"
          message="The sketch uses a clear outline, source-supported features and the visible 5 µm scale bar—without invented organelles."
          code="3.2.7"
          onReplay={replay}
        />
      )}
      <LiveFeedback message={feedback} complete={complete} />
    </div>
  );
}

function RealSlideRelay() {
  const [safetyIds, setSafetyIds] = useState<readonly number[]>([]);
  const [targets, setTargets] = useState<Readonly<Record<string, readonly string[]>>>(() =>
    Object.fromEntries(preparedSlideCategories.map((category) => [category.id, []])),
  );
  const [comparisonReady, setComparisonReady] = useState(false);
  const [uncertaintyReady, setUncertaintyReady] = useState(false);
  const [feedback, setFeedback] = useState(
    "Rehearse the safety boundary and choose features to look for during the real practical.",
  );
  const complete = slideRelayComplete(
    { safetyIds, targets, comparisonReady, uncertaintyReady },
    preparedSlideCategories.map((category) => category.id),
    PREPARED_SLIDES_CONFIG.safety.length,
  );

  const toggleSafety = (index: number) => {
    setSafetyIds((current) =>
      current.includes(index)
        ? current.filter((candidate) => candidate !== index)
        : [...current, index],
    );
    setFeedback("Safety rehearsal updated. Follow your teacher's actual instructions in class.");
  };

  const toggleTarget = (categoryId: string, feature: string) => {
    setTargets((current) => {
      const selected = current[categoryId] ?? [];
      return {
        ...current,
        [categoryId]: selected.includes(feature)
          ? selected.filter((candidate) => candidate !== feature)
          : [...selected, feature],
      };
    });
    setFeedback("Observation target updated. It is a feature to look for, not a claimed observation.");
  };

  const replay = () => {
    setSafetyIds([]);
    setTargets(Object.fromEntries(preparedSlideCategories.map((category) => [category.id, []])));
    setComparisonReady(false);
    setUncertaintyReady(false);
    setFeedback("New rehearsal started. No practical observation has been recorded.");
  };

  return (
    <div className="game-mechanic slide-relay">
      <aside className="game-boundary-banner" role="note">
        <strong>Rehearsal only · teacher-supervised practical required.</strong>
        This game does not show fake slides, record observations or prove that a practical occurred.
      </aside>

      {!complete ? (
        <div className="game-relay-track">
          <section aria-labelledby="relay-safety-title">
            <p className="eyebrow">Relay 1 of 3</p>
            <h2 id="relay-safety-title">Secure the safety boundary</h2>
            <div className="game-token-field">
              {PREPARED_SLIDES_CONFIG.safety.map((item, index) => (
                <button
                  type="button"
                  className="game-token"
                  key={item}
                  aria-pressed={safetyIds.includes(index)}
                  onClick={() => toggleSafety(index)}
                  data-control-id={`GAME-ACTION:3.2.11:safety-${index + 1}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          <section aria-labelledby="relay-targets-title">
            <p className="eyebrow">Relay 2 of 3</p>
            <h2 id="relay-targets-title">Choose two observation targets for each real slide</h2>
            <div className="game-slide-categories">
              {preparedSlideCategories.map((category) => (
                <fieldset key={category.id}>
                  <legend>{category.label}</legend>
                  <p>Targets only—do not mark these as observed until you use the physical slide.</p>
                  {category.visibleFeatures.map((feature, index) => (
                    <button
                      type="button"
                      className="game-token"
                      key={feature}
                      aria-pressed={(targets[category.id] ?? []).includes(feature)}
                      onClick={() => toggleTarget(category.id, feature)}
                      data-control-id={`GAME-ACTION:3.2.11:target-${category.id}-${index + 1}`}
                    >
                      {feature}
                    </button>
                  ))}
                </fieldset>
              ))}
            </div>
          </section>

          <section aria-labelledby="relay-compare-title">
            <p className="eyebrow">Relay 3 of 3</p>
            <h2 id="relay-compare-title">Prepare an honest comparison</h2>
            <div className="game-action-row">
              <button
                type="button"
                className="button button-secondary"
                aria-pressed={comparisonReady}
                onClick={() => {
                  setComparisonReady((current) => !current);
                  setFeedback("Comparison plan: use the same teacher-directed settings and compare visible features.");
                }}
                data-control-id="GAME-ACTION:3.2.11:comparison-plan"
              >
                Compare under teacher-directed conditions
              </button>
              <button
                type="button"
                className="button button-secondary"
                aria-pressed={uncertaintyReady}
                onClick={() => {
                  setUncertaintyReady((current) => !current);
                  setFeedback("Uncertainty stays visible: not seen in one field does not establish absence.");
                }}
                data-control-id="GAME-ACTION:3.2.11:uncertainty"
              >
                Keep “not visible” separate from “absent”
              </button>
            </div>
          </section>
        </div>
      ) : (
        <CompletionPanel
          title="Practical workflow rehearsed"
          message="You are ready to follow your teacher's procedure and compare two physical prepared-slide categories. No observation or practical completion has been claimed."
          code="3.2.11"
          onReplay={replay}
        />
      )}
      <LiveFeedback
        message={complete ? "Rehearsal complete—teacher supervision and real slides are still required." : feedback}
        complete={complete}
      />
    </div>
  );
}

function KangarooEvidenceWeb() {
  const [selectedSourceId, setSelectedSourceId] = useState<DossierSourceId>(
    "australian-museum-eastern-grey",
  );
  const [links, setLinks] = useState<Readonly<Record<string, DossierSourceId>>>({});
  const [scopeBoundary, setScopeBoundary] = useState(false);
  const [feedback, setFeedback] = useState(
    "Select a fixed source, then connect it only to a node that it supports.",
  );
  const complete = dossierWebComplete(Object.keys(links), scopeBoundary);

  const linkNode = (nodeId: string) => {
    const result = dossierLinkAllowed(nodeId, selectedSourceId);
    setFeedback(result.message);
    if (!result.allowed) return;
    setLinks((current) => ({ ...current, [nodeId]: selectedSourceId }));
  };

  const replay = () => {
    setSelectedSourceId("australian-museum-eastern-grey");
    setLinks({});
    setScopeBoundary(false);
    setFeedback("New fixed-source web started. No teacher-review claim is made.");
  };

  return (
    <div className="game-mechanic kangaroo-evidence-game">
      <aside className="game-boundary-banner" role="note">
        <strong>Fixed-source activity · teacher review required.</strong>
        The web uses the audited eastern grey kangaroo dossier. It is not independent research or a direct observation of an animal.
      </aside>

      {!complete ? (
        <div className="game-evidence-web-layout">
          <section aria-labelledby="dossier-sources-title">
            <p className="eyebrow">Fixed source deck</p>
            <h2 id="dossier-sources-title">Choose a registered source</h2>
            <div className="game-source-deck">
              {DOSSIER_SOURCES.map((source) => (
                <button
                  type="button"
                  key={source.id}
                  className="game-source-card"
                  aria-pressed={selectedSourceId === source.id}
                  onClick={() => {
                    setSelectedSourceId(source.id);
                    setFeedback(`${source.title} selected. Scope: ${source.scope}.`);
                  }}
                  data-control-id={`GAME-ACTION:3.3.1:source-${source.id}`}
                >
                  <strong>{source.title}</strong>
                  <span>{source.scope}</span>
                  <small>{source.use}</small>
                </button>
              ))}
            </div>
          </section>

          <section aria-labelledby="dossier-web-title">
            <p className="eyebrow">{Object.keys(links).length} of {DOSSIER_GAME_NODES.length} evidence nodes linked</p>
            <h2 id="dossier-web-title">Activate the evidence web</h2>
            <div className="game-web-nodes" role="group" aria-label="Kangaroo evidence nodes">
              <div className="game-web-centre">
                <strong>{DOSSIER.organism.commonName}</strong>
                <i>{DOSSIER.organism.scientificName}</i>
              </div>
              {DOSSIER_GAME_NODES.map((node) => {
                const linkedSource = DOSSIER_SOURCES.find((source) => source.id === links[node.id]);
                return (
                  <button
                    type="button"
                    key={node.id}
                    className="game-web-node"
                    data-linked={Boolean(linkedSource)}
                    onClick={() => linkNode(node.id)}
                    data-control-id={`GAME-ACTION:3.3.1:node-${node.id}`}
                  >
                    <strong>{node.label}</strong>
                    <span>{linkedSource ? linkedSource.title : `Needs ${node.scope} evidence`}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="button button-secondary"
              aria-pressed={scopeBoundary}
              disabled={DOSSIER_GAME_NODES.some((node) => !links[node.id])}
              onClick={() => {
                setScopeBoundary(true);
                setFeedback("Boundary added: general-biology and mammal-general sources are context, not direct observations of this species.");
              }}
              data-control-id="GAME-ACTION:3.3.1:scope-boundary"
            >
              Add the source-scope boundary
            </button>
          </section>
        </div>
      ) : (
        <CompletionPanel
          title="Kangaroo evidence web activated"
          message="The seven-rank identity and all seven living characteristics are supported without stretching general evidence into a direct species observation."
          code="3.3.1"
          onReplay={replay}
        />
      )}
      <LiveFeedback
        message={complete ? "Fixed-source web complete—external teacher review remains required." : feedback}
        complete={complete}
      />
    </div>
  );
}

function LiveFeedback({ message, complete }: Readonly<{ message: string; complete: boolean }>) {
  return (
    <p className="game-live-feedback" role="status" aria-live="polite" data-complete={complete}>
      {message}
    </p>
  );
}

function CompletionPanel({
  title,
  message,
  code,
  onReplay,
}: Readonly<{
  title: string;
  message: string;
  code: MicroscopyGameCode;
  onReplay: () => void;
}>) {
  return (
    <section className="game-completion" aria-label="Round complete" aria-live="polite">
      <p className="eyebrow">Mission complete</p>
      <h2>{title}</h2>
      <p>{message}</p>
      <button type="button" className="button button-primary" onClick={onReplay} data-control-id={`GAME-REPLAY:${code}`}>
        Replay mission
      </button>
    </section>
  );
}
