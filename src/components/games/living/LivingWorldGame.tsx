"use client";

import { useMemo, useState, type CSSProperties } from "react";
import "../../../../app/gameplay-311.css";
import "../../../../app/gameplay-312.css";
import "../../../../app/gameplay-313.css";
import { useGameAudio } from "@/src/audio/useGameAudio";
import {
  BIODIVERSITY_ARCHIVE_GROUPS,
  BIODIVERSITY_ARCHIVE_SPECIMENS,
  BIODIVERSITY_COMPARE_CHOICES,
  BIODIVERSITY_HANDOVER_CHOICES,
  BIODIVERSITY_IDENTIFICATION_MISSION,
  HABITAT_ROUTE_MISSIONS,
  LIFE_SIGNAL_CASES,
  LIFE_SIGNAL_VISUALS,
  MRS_GREN_STATIONS,
  STRUCTURAL_COMPARISON_MISSIONS,
  TAXONOMY_NAME_TOKENS,
  TAXONOMY_PATH_STEPS,
  TAXONOMY_RANK_BANK,
  TAXONOMY_RANKS,
  TAXONOMY_SPECIMENS,
  TAXONOMY_TARGET,
  biodiversityArchiveChoiceIsCorrect,
  biodiversityCompareChoiceIsCorrect,
  biodiversityHandoverIsClear,
  habitatRouteChoiceIsCorrect,
  lifeSignalChoiceIsCorrect,
  lifeSignalEvidenceReady,
  mrsGrenChoiceIsCorrect,
  structuralComparisonChoiceIsCorrect,
  taxonomyNameTokenIsCorrect,
  taxonomyPathChoiceIsCorrect,
  type BiodiversityArchiveGroupId,
  type BiodiversityArchiveSpecimen,
  type BiodiversityArchiveSpecimenId,
  type BiodiversityCompareChoiceId,
  type BiodiversityHandoverSelection,
  type HabitatRouteMission,
  type LivingGameCode,
  type MrsGrenStationId,
  type StructuralComparisonChoice,
  type TaxonomyNameTokenId,
} from "@/src/games/living/outcome-games-living";
import { COMPARE_GROUPS, COMPARE_SPECIMENS } from "@/src/science/classification/compare-engine";
import {
  INTERPRETER_KEY,
  KEY_FEATURES,
  KEY_SPECIMENS,
  backtrack,
  chooseAlternative,
  startTraversal,
  type KeySpecimenId,
} from "@/src/science/classification/key-engine";
import type { LifeClassification } from "@/src/science/living/evidence-engine";
import type { TaxonomicRank } from "@/src/science/classification/taxonomy-engine";

const classificationLabels: Readonly<Record<LifeClassification, string>> = {
  living: "Living",
  "once-living": "Once-living",
  "never-living": "Never-living",
  boundary: "Boundary case",
};

function visualControl(
  visual: (typeof LIFE_SIGNAL_VISUALS)[keyof typeof LIFE_SIGNAL_VISUALS],
  claimId: string,
): Readonly<{ icon: string; label: string; cue: string }> | undefined {
  return (visual.controls as Readonly<Record<string, Readonly<{ icon: string; label: string; cue: string }>>>)[claimId];
}

export function LivingWorldGame({ code }: Readonly<{ code: LivingGameCode }>) {
  return (
    <>
      {code === "3.1.1" && <LifeSignalsLab />}
      {code === "3.1.2" && <CuratorChaos />}
      {code === "3.1.3" && <TaxonomyTower />}
      {code === "3.1.4" && <FeatureDetective />}
      {code === "3.1.5" && <EstuaryAdaptationRescue />}
      {code === "3.1.6" && <BranchingTrail />}
    </>
  );
}

function RoundHeader({ current, total, completed }: Readonly<{ current: number; total: number; completed: number }>) {
  return (
    <div className="game-round-header">
      <p><strong>Round {Math.min(current + 1, total)} of {total}</strong></p>
      <p aria-label={`${completed} mission steps complete`}>{completed} complete</p>
      <progress value={Math.min(current, total)} max={total}>Round {current} of {total}</progress>
    </div>
  );
}

function Completion({ code, message, onReplay }: Readonly<{ code: LivingGameCode; message: string; onReplay: () => void }>) {
  return (
    <div className="game-completion" role="status">
      <p className="eyebrow">Mission complete</p>
      <h2>{message}</h2>
      <p>You can replay this round without saving a score or changing your evidence.</p>
      <button className="button" type="button" onClick={onReplay} data-control-id={`GAME-REPLAY:${code}`}>Play again</button>
    </div>
  );
}

function Feedback({ message }: Readonly<{ message: string }>) {
  return <p className="game-feedback" aria-live="polite" aria-atomic="true">{message}</p>;
}

function LifeSignalsLab() {
  const [frontier, setFrontier] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [solvedIds, setSolvedIds] = useState<readonly MrsGrenStationId[]>([]);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [animationPulse, setAnimationPulse] = useState(0);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState("Power Movement to begin the MRS GREN chain.");
  const audio = useGameAudio();
  const station = MRS_GREN_STATIONS[activeIndex]!;
  const stationSolved = solvedIds.includes(station.id);

  const replay = () => {
    audio.play("reset");
    setFrontier(0); setActiveIndex(0); setSolvedIds([]); setWrongChoice(null);
    setAnimationPulse(0); setFinished(false); setFeedback("Power Movement to begin the MRS GREN chain.");
  };

  const choose = (choiceId: string) => {
    setAnimationPulse((value) => value + 1);
    if (!mrsGrenChoiceIsCorrect(station.id, choiceId)) {
      audio.play("wrong");
      setWrongChoice(choiceId);
      setFeedback(station.wrong);
      return;
    }
    audio.play("success");
    setWrongChoice(null);
    if (!stationSolved) setSolvedIds((value) => [...value, station.id]);
    setFeedback(station.success);
  };

  const advance = () => {
    if (activeIndex < frontier) {
      audio.play("unlock");
      setActiveIndex(frontier); setWrongChoice(null);
      setFeedback(`Back at ${MRS_GREN_STATIONS[frontier]!.name}. Power the next letter.`);
      return;
    }
    const next = frontier + 1;
    if (next >= MRS_GREN_STATIONS.length) { audio.play("completion"); setFinished(true); return; }
    audio.play("unlock");
    setFrontier(next); setActiveIndex(next); setWrongChoice(null);
    setFeedback(`${MRS_GREN_STATIONS[next]!.name} unlocked. Manipulate the model to power it.`);
  };

  if (finished) {
    return <section className="mrs-completion" role="status">
      <GameSoundToggle muted={audio.muted} onToggle={audio.toggleMuted} />
      <p className="eyebrow">Seven-signal combo</p>
      <h2>MRS GREN fully powered!</h2>
      <div className="mrs-completion-word" aria-label="Movement, Respiration, Sensitivity, Growth, Reproduction, Excretion, Nutrition">
        {MRS_GREN_STATIONS.map((item) => <span key={item.id}><strong>{item.letter}</strong><small>{item.name}</small></span>)}
      </div>
      <p>Living things show all seven characteristics across their life processes—not always at the same moment.</p>
      <button className="button button-primary" type="button" onClick={replay} data-control-id="GAME-REPLAY:3.1.1">Play again</button>
    </section>;
  }

  return (
    <section className="mrs-game" aria-labelledby="mrs-game-title">
      <header className="mrs-hook">
        <div><p className="eyebrow">Life-signal power run</p><h2 id="mrs-game-title">Build the MRS GREN combo.</h2><p>Seven stations. Seven visible life processes. No single clue wins.</p></div>
        <div className="mrs-hook-tools"><GameSoundToggle muted={audio.muted} onToggle={audio.toggleMuted} /><div className="mrs-combo" aria-label={`${solvedIds.length} of 7 life signals powered`}><strong>{solvedIds.length}<span>/7</span></strong><small>combo power</small><i style={{ "--mrs-power": `${(solvedIds.length / 7) * 100}%` } as CSSProperties} /></div></div>
      </header>

      <nav className="mrs-power-rail" aria-label="MRS GREN station progress">
        {MRS_GREN_STATIONS.map((item, index) => {
          const powered = solvedIds.includes(item.id);
          const locked = index > frontier;
          return <button type="button" key={item.id} disabled={locked} data-powered={powered} data-current={index === activeIndex} onClick={() => { setActiveIndex(index); setWrongChoice(null); setFeedback(powered ? `${item.name} replay ready.` : `${item.name} is the active station.`); }} aria-label={`${item.name}${powered ? ", powered — replay station" : locked ? ", locked" : ", current station"}`}><strong>{item.letter}</strong><span>{item.name}</span><i aria-hidden="true" /></button>;
        })}
      </nav>

      <div className="mrs-station" data-station={station.id} data-powered={stationSolved} data-error={Boolean(wrongChoice)}>
        <div className="mrs-visual-stage">
          <div className="mrs-atlas-panel" data-panel={station.id} aria-hidden="true" />
          <MrsGrenModel stationId={station.id} powered={stationSolved} pulse={animationPulse} />
          <div className="mrs-station-badge"><span>{station.letter}</span><div><strong>{station.name}</strong><small>{station.organism}</small></div></div>
          <div className="mrs-example-strip" aria-label={`Other organism examples for ${station.name}`}>
            {station.examples.map((example) => <span key={example}>{example}</span>)}
          </div>
        </div>

        <section className="mrs-controls" aria-labelledby="mrs-control-title">
          <p className="eyebrow">Station {activeIndex + 1} · {station.letter}</p>
          <h3 id="mrs-control-title">{station.instruction}</h3>
          <div className="mrs-control-bank" role="group" aria-label={`${station.name} controls`}>
            {station.choices.map((choice, index) => <button type="button" key={choice.id} data-wrong={wrongChoice === choice.id} data-control-id={`GAME-ACTION:3.1.1:${station.id}:${choice.id}`} onClick={() => choose(choice.id)}><span className="mrs-control-symbol" data-symbol={index} aria-hidden="true"><i /><i /></span><strong>{choice.label}</strong></button>)}
          </div>
          <p className="mrs-live-feedback" role="status" aria-live="polite" data-success={stationSolved} data-error={Boolean(wrongChoice)}>{feedback}</p>
          {stationSolved && <button className="button button-primary mrs-next" type="button" onClick={advance} data-control-id={`GAME-ACTION:3.1.1:${station.id}:advance`}>{activeIndex < frontier ? `Return to ${MRS_GREN_STATIONS[frontier]!.name}` : activeIndex === MRS_GREN_STATIONS.length - 1 ? "Complete MRS GREN" : `Charge ${MRS_GREN_STATIONS[activeIndex + 1]!.letter} · ${MRS_GREN_STATIONS[activeIndex + 1]!.name}`}</button>}
        </section>
      </div>
      <button className="mrs-reset" type="button" onClick={replay} data-control-id="GAME-REPLAY:3.1.1">Reset power run</button>
    </section>
  );
}

function GameSoundToggle({ code = "3.1.1", muted, onToggle }: Readonly<{ code?: "3.1.1" | "3.1.2" | "3.1.3"; muted: boolean; onToggle: () => void }>) {
  return <button className="mrs-sound-toggle" type="button" aria-label={muted ? "Turn game sound on" : "Mute game sound"} aria-pressed={muted} onClick={onToggle} data-control-id={`GAME-AUDIO:${code}`}><span aria-hidden="true">{muted ? "×" : "♪"}</span><strong>{muted ? "Sound off" : "Sound on"}</strong></button>;
}

function MrsGrenModel({ stationId, powered, pulse }: Readonly<{ stationId: MrsGrenStationId; powered: boolean; pulse: number }>) {
  return <div className="mrs-model" data-model={stationId} data-powered={powered} key={`${stationId}-${pulse}`} aria-hidden="true">
    {stationId === "movement" && <><span className="mrs-move-sunflower"><i /><i /><i /></span><span className="mrs-snail"><i /><i /></span><span className="mrs-ground" /></>}
    {stationId === "respiration" && <><span className="mrs-seed"><i /></span><span className="mrs-molecules"><i>O₂</i><i>G</i></span><span className="mrs-energy">energy</span></>}
    {stationId === "sensitivity" && <><span className="mrs-touch-pad" /><span className="mrs-mimosa"><i /><i /><i /><i /></span><span className="mrs-sens-snail"><i /><i /></span></>}
    {stationId === "growth" && <><span className="mrs-growth-ruler" /><span className="mrs-bean"><i /><i /><i /><i /></span><span className="mrs-hyphae"><i /><i /><i /><i /></span><span className="mrs-new-cells"><i /><i /><i /></span></>}
    {stationId === "reproduction" && <><span className="mrs-yeast"><i /><i /><i /></span><span className="mrs-runner-plant"><i /><i /></span><span className="mrs-daughter-plant"><i /><i /></span></>}
    {stationId === "excretion" && <><span className="mrs-kidneys"><i /><i /></span><span className="mrs-urea"><i>urea</i><i>urea</i><i>urea</i></span><span className="mrs-fish"><i /><i /></span><span className="mrs-waste-out">waste out</span></>}
    {stationId === "nutrition" && <><span className="mrs-nutrition-plant"><i /><i /></span><span className="mrs-fungus"><i /><i /><i /></span><span className="mrs-rabbit"><i /><i /></span><span className="mrs-supply"><i>light + H₂O + CO₂</i><i>dissolved nutrients</i><i>food</i></span></>}
  </div>;
}

export function LegacyLifeSignalsLab() {
  const [round, setRound] = useState(0);
  const [scannedIds, setScannedIds] = useState<readonly string[]>([]);
  const [docked, setDocked] = useState<readonly { id: string; label: string; classification: LifeClassification }[]>([]);
  const [rejectedBay, setRejectedBay] = useState<LifeClassification | null>(null);
  const [feedback, setFeedback] = useState("Choose a chamber control and watch the specimen model change.");
  const current = LIFE_SIGNAL_CASES[round];

  const replay = () => { setRound(0); setScannedIds([]); setDocked([]); setRejectedBay(null); setFeedback("Choose a chamber control and watch the specimen model change."); };
  if (!current) return <LifeSignalsCompletion docked={docked} onReplay={replay} />;
  const visual = LIFE_SIGNAL_VISUALS[current.id as keyof typeof LIFE_SIGNAL_VISUALS];
  const evidenceReady = lifeSignalEvidenceReady(current.id, scannedIds);

  const activateSignal = (id: string) => {
    const control = visualControl(visual, id);
    if (scannedIds.includes(id)) {
      setFeedback(`${control?.label ?? "That control"} is already active. Try another control to build a pattern.`);
      return;
    }
    setRejectedBay(null);
    setScannedIds((value) => [...value, id]);
    setFeedback(control?.cue ?? "A second evidence channel is now visible in the chamber.");
  };

  const dock = (choice: LifeClassification) => {
    if (!evidenceReady) {
      setRejectedBay(choice);
      setFeedback(scannedIds.length < 2
        ? "The scanner needs at least two different evidence signals before it will release this case."
        : "That pattern is not decisive yet. Test another evidence channel; the evidence you found is preserved.");
      return;
    }
    if (!lifeSignalChoiceIsCorrect(current.id, choice)) {
      setRejectedBay(choice);
      setFeedback(`That bay rejects this evidence pattern. ${current.qualifier}`);
      return;
    }
    setRejectedBay(null);
    setDocked((value) => [...value, { id: current.id, label: current.shortLabel, classification: choice }]);
    setScannedIds([]);
    setFeedback(`${current.shortLabel} docked in ${classificationLabels[choice]}. ${current.qualifier}`);
    setRound((value) => value + 1);
  };

  return (
    <div className="living-game life-signals-game life-311" data-case={current.id}>
      <RoundHeader current={round} total={LIFE_SIGNAL_CASES.length} completed={docked.length} />
      <header className="life-311-hook">
        <div><p className="eyebrow">Life-detection chamber · case {round + 1} of {LIFE_SIGNAL_CASES.length}</p><h2>Don&apos;t let one clue fool you.</h2></div>
        <p>{visual.hook}</p>
      </header>

      <div className="life-311-lab">
        <section className="life-311-chamber" aria-label={`Visible teaching model of ${current.shortLabel}`}>
          <div className="life-311-chamber-top"><span>Specimen</span><strong>{current.shortLabel}</strong><span>{scannedIds.length}/{current.claims.length} channels</span></div>
          <div className="life-311-scene" data-signal-count={scannedIds.length}>
            <div className="life-311-grid" aria-hidden="true" />
            <SpecimenModel caseId={current.id} activeSignals={scannedIds} />
          </div>
          <div className="life-311-readouts" aria-label="Active evidence readouts">
            {current.claims.map((claim) => {
              const active = scannedIds.includes(claim.id);
              const control = visualControl(visual, claim.id);
              return <div key={claim.id} data-active={active} data-state={claim.state}><span className="life-311-readout-lamp" aria-hidden="true" /><span><strong>{claim.category.replaceAll("-", " ")}</strong><small>{active ? control?.cue : "channel offline"}</small></span><em>{active ? claim.state : "offline"}</em></div>;
            })}
          </div>
        </section>

        <section className="life-311-console" aria-labelledby="life-311-controls-title">
          <div><p className="eyebrow">Chamber controls</p><h3 id="life-311-controls-title">Reveal another kind of evidence</h3><p>Each control reveals a recorded feature in this teaching model. Use a pattern, not movement alone.</p></div>
          <div className="life-311-control-grid" role="group" aria-label={`Evidence controls for ${current.shortLabel}`}>
            {current.claims.map((claim, index) => {
              const active = scannedIds.includes(claim.id);
              const control = visualControl(visual, claim.id);
              return <button type="button" key={claim.id} aria-pressed={active} onClick={() => activateSignal(claim.id)} data-control-id={`GAME-ACTION:3.1.1:${current.id}:scan-${claim.id}`}><span className="life-311-control-icon" data-icon={index + 1} aria-hidden="true">{control?.icon ?? "✦"}</span><span><strong>{control?.label ?? "Reveal record"}</strong><small>{active ? "visible in chamber" : claim.category.replaceAll("-", " ")}</small></span></button>;
            })}
          </div>
        </section>
      </div>

      <section className="life-311-classifier" aria-labelledby="life-311-classify-title" data-ready={evidenceReady}>
        <div><p className="eyebrow">Classification dock</p><h3 id="life-311-classify-title">Where does the whole evidence pattern belong?</h3><p>{evidenceReady ? "The dock is unlocked. Choose a bay." : scannedIds.length < 2 ? "Activate at least two different evidence channels first." : "The pattern is still incomplete. Test another channel."}</p></div>
        <div className="life-311-bays" role="group" aria-label="Classification evidence bays">
          {(Object.keys(classificationLabels) as LifeClassification[]).map((choice) => (
            <button key={choice} type="button" onClick={() => dock(choice)} data-kind={choice} data-rejected={rejectedBay === choice} data-control-id={`GAME-ACTION:3.1.1:${current.id}-dock-${choice}`} aria-label={`${classificationLabels[choice]} evidence bay`}><span className="life-311-bay-door" aria-hidden="true"><i /><i /></span><strong>{classificationLabels[choice]}</strong><small>{rejectedBay === choice ? "rejected — evidence preserved" : "evidence bay"}</small></button>
          ))}
        </div>
      </section>

      {docked.length > 0 && <div className="life-311-docked" aria-label="Docked evidence cases">{docked.map((item) => <div key={item.id} data-kind={item.classification}><span className="life-311-mini-specimen" data-case={item.id} aria-hidden="true" /><span><strong>{item.label}</strong><small>{classificationLabels[item.classification]}</small></span></div>)}</div>}
      <button className="life-311-reset" type="button" onClick={replay} data-control-id="GAME-REPLAY:3.1.1">Reset all cases</button>
      <Feedback message={feedback} />
    </div>
  );
}

function LifeSignalsCompletion({ docked, onReplay }: Readonly<{ docked: readonly { id: string; label: string; classification: LifeClassification }[]; onReplay: () => void }>) {
  return (
    <section className="life-311-completion" role="status">
      <div><p className="eyebrow">Chamber cleared</p><h2>You scanned evidence patterns and docked four very different cases—not by movement alone.</h2><p>Quiet, moving, damaged and host-dependent specimens needed different evidence patterns.</p></div>
      <div className="life-311-recap" aria-label="Four classified specimen models">
        {docked.map((item) => <article key={item.id} data-kind={item.classification}><span className="life-311-recap-model" data-case={item.id} aria-hidden="true"><i /><i /><i /></span><strong>{item.label}</strong><small>{classificationLabels[item.classification]}</small></article>)}
      </div>
      <button className="button button-primary" type="button" onClick={onReplay} data-control-id="GAME-REPLAY:3.1.1">Play again</button>
    </section>
  );
}

function SpecimenModel({ caseId, activeSignals }: Readonly<{ caseId: string; activeSignals: readonly string[] }>) {
  const on = (id: string) => activeSignals.includes(id);
  return (
    <div className="life-311-model" data-case={caseId} aria-hidden="true">
      {caseId === "viable-dormant-seed" && <>
        <div className="life-311-seed"><span className="life-311-embryo" data-visible={on("seed-cells")}><i /><i /></span></div>
        <div className="life-311-oxygen" data-visible={on("seed-metabolism")}><i /><i /><i /></div>
        <div className="life-311-cycle" data-visible={on("seed-reproduction")}><span>seed</span><i /><span>plant</span></div>
      </>}
      {caseId === "robot" && <>
        <div className="life-311-rail" />
        <div className="life-311-robot" data-moving={on("robot-motion")}><span className="life-311-robot-head"><i /><i /></span><span className="life-311-robot-body" /><span className="life-311-robot-wheel" /><span className="life-311-robot-wheel" /></div>
        <div className="life-311-circuit" data-visible={on("robot-control")}><i /><i /><i /><span>sensor → code → motor</span></div>
        <div className="life-311-cell-scan" data-visible={on("robot-cells")}><span>no cells detected</span></div>
      </>}
      {caseId === "verified-deceased-leaf" && <>
        <div className="life-311-tree-history" data-visible={on("leaf-provenance")}><i /><i /><i /></div>
        <div className="life-311-leaf" data-ended={on("leaf-senescence")}><i /><i /><i /></div>
        <div className="life-311-membrane" data-visible={on("leaf-membrane-damage")}><i /><i /><i /><i /></div>
        <div className="life-311-unknown" data-visible={on("leaf-appearance")}>appearance ≠ life status</div>
      </>}
      {caseId === "virus" && <>
        <div className="life-311-host" data-docked={on("virus-host")}><span /><i /><i /><i /></div>
        <div className="life-311-virus" data-docked={on("virus-host")}><i /><i /><i /><i /><i /><i /></div>
        <div className="life-311-not-cell" data-visible={on("virus-acellular")}>acellular</div>
        <div className="life-311-energy-unknown" data-visible={on("virus-metabolism")}>independent metabolism: not assigned</div>
      </>}
    </div>
  );
}

const archivePhases = ["sort", "identify", "compare", "communicate"] as const;
type ArchivePhase = (typeof archivePhases)[number] | "complete";

function archivePortraitStyle(atlasIndex: number): CSSProperties {
  const column = atlasIndex % 4;
  const row = Math.floor(atlasIndex / 4);
  return { backgroundPosition: `${(column / 3) * 100}% ${(row / 2) * 100}%` };
}

function ArchivePortrait({ specimen, compact = false }: Readonly<{ specimen: BiodiversityArchiveSpecimen; compact?: boolean }>) {
  return <span className="archive-portrait" data-compact={compact || undefined} style={archivePortraitStyle(specimen.atlasIndex)} aria-hidden="true"><i /></span>;
}

function ArchiveBenefitRail({ phase }: Readonly<{ phase: ArchivePhase }>) {
  const phaseIndex = phase === "complete" ? archivePhases.length : archivePhases.indexOf(phase);
  const benefits = [
    { label: "Order", symbol: "grid" },
    { label: "Identify", symbol: "scan" },
    { label: "Compare", symbol: "split" },
    { label: "Communicate", symbol: "signal" },
  ] as const;
  return <ol className="archive-benefit-rail" aria-label="Why classification matters">
    {benefits.map((benefit, index) => <li key={benefit.label} data-current={index === phaseIndex} data-complete={index < phaseIndex}><span data-symbol={benefit.symbol} aria-hidden="true"><i /></span><strong>{benefit.label}</strong><small>{index < phaseIndex ? "online" : index === phaseIndex ? "active" : "locked"}</small></li>)}
  </ol>;
}

function CuratorChaos() {
  const [phase, setPhase] = useState<ArchivePhase>("sort");
  const [selectedId, setSelectedId] = useState<BiodiversityArchiveSpecimenId | null>(null);
  const [assignments, setAssignments] = useState<Partial<Record<BiodiversityArchiveSpecimenId, BiodiversityArchiveGroupId>>>({});
  const [wrongGroup, setWrongGroup] = useState<BiodiversityArchiveGroupId | null>(null);
  const [wrongSpecimen, setWrongSpecimen] = useState<BiodiversityArchiveSpecimenId | null>(null);
  const [wrongCompare, setWrongCompare] = useState<BiodiversityCompareChoiceId | null>(null);
  const [handover, setHandover] = useState<BiodiversityHandoverSelection>({});
  const [handoverChecked, setHandoverChecked] = useState(false);
  const [feedback, setFeedback] = useState("Select a specimen, then file it in one shared archive section.");
  const audio = useGameAudio();
  const placedCount = Object.keys(assignments).length;
  const selected = BIODIVERSITY_ARCHIVE_SPECIMENS.find((item) => item.id === selectedId);
  const allSorted = placedCount === BIODIVERSITY_ARCHIVE_SPECIMENS.length;

  const replay = () => {
    audio.play("reset");
    setPhase("sort"); setSelectedId(null); setAssignments({}); setWrongGroup(null);
    setWrongSpecimen(null); setWrongCompare(null); setHandover({}); setHandoverChecked(false);
    setFeedback("Select a specimen, then file it in one shared archive section.");
  };

  const select = (id: BiodiversityArchiveSpecimenId) => {
    const specimen = BIODIVERSITY_ARCHIVE_SPECIMENS.find((item) => item.id === id)!;
    setSelectedId(id); setWrongGroup(null);
    setFeedback(`${specimen.name} selected. Use the verified feature strip to choose its archive section.`);
  };

  const place = (groupId: BiodiversityArchiveGroupId) => {
    if (!selectedId || !selected) return;
    if (!biodiversityArchiveChoiceIsCorrect(selectedId, groupId)) {
      audio.play("wrong"); setWrongGroup(groupId);
      setFeedback(`That section conflicts with the record: ${selected.evidence}. Try another section.`);
      return;
    }
    const next = { ...assignments, [selectedId]: groupId };
    setAssignments(next); setSelectedId(null); setWrongGroup(null); audio.play("success");
    if (Object.keys(next).length === BIODIVERSITY_ARCHIVE_SPECIMENS.length) {
      audio.play("unlock");
      setFeedback("Order restored. Twelve records can now be searched as one shared system.");
    } else {
      setFeedback(`${selected.name} filed. ${BIODIVERSITY_ARCHIVE_SPECIMENS.length - Object.keys(next).length} records remain in the intake tray.`);
    }
  };

  const startIdentify = () => {
    audio.play("unlock"); setPhase("identify"); setWrongSpecimen(null);
    setFeedback("The ordered archive narrows the search. Match every clue to one record.");
  };

  const identify = (id: BiodiversityArchiveSpecimenId) => {
    if (id !== BIODIVERSITY_IDENTIFICATION_MISSION.targetId) {
      audio.play("wrong"); setWrongSpecimen(id);
      setFeedback("That record misses at least one scanner clue. Check cell number, cilia and scale.");
      return;
    }
    audio.play("unlock"); setWrongSpecimen(null); setPhase("compare");
    setFeedback("Identification online: shared sections and feature records turned twelve possibilities into one.");
  };

  const compare = (choiceId: BiodiversityCompareChoiceId) => {
    if (!biodiversityCompareChoiceIsCorrect(choiceId)) {
      audio.play("wrong"); setWrongCompare(choiceId);
      setFeedback("That similarity is superficial. Compare a biological process recorded for both specimens.");
      return;
    }
    audio.play("unlock"); setWrongCompare(null); setPhase("communicate");
    setFeedback("Comparison online: the shared records expose a meaningful difference in nutrition.");
  };

  const chooseHandover = (field: keyof BiodiversityHandoverSelection, id: string) => {
    setHandover((current) => ({ ...current, [field]: id }) as BiodiversityHandoverSelection);
    setHandoverChecked(false);
  };

  const transmit = () => {
    setHandoverChecked(true);
    if (!biodiversityHandoverIsClear(handover)) {
      audio.play("wrong");
      setFeedback("The receiving museum needs a shared name, the correct archive section and recorded biological features.");
      return;
    }
    audio.play("completion"); setPhase("complete");
    setFeedback("Shared record received. Another curator can find the same organism without guessing.");
  };

  if (phase === "complete") {
    return <section className="archive-completion" role="status">
      <GameSoundToggle code="3.1.2" muted={audio.muted} onToggle={audio.toggleMuted} />
      <div className="archive-completion-copy"><p className="eyebrow">Archive restored</p><h2>Chaos became a shared system.</h2><p>Classification helps people order diversity, identify organisms, compare evidence and communicate precisely.</p></div>
      <div className="archive-completion-wall" aria-label="Twelve organised biodiversity records">
        {BIODIVERSITY_ARCHIVE_GROUPS.map((group) => <section key={group.id}><strong>{group.label}</strong><div>{BIODIVERSITY_ARCHIVE_SPECIMENS.filter((item) => item.group === group.id).map((item) => <ArchivePortrait key={item.id} specimen={item} compact />)}</div></section>)}
      </div>
      <ArchiveBenefitRail phase="complete" />
      <button className="button button-primary" type="button" onClick={replay} data-control-id="GAME-REPLAY:3.1.2">Rebuild the archive</button>
    </section>;
  }

  return (
    <section className="biodiversity-game" data-phase={phase} aria-labelledby="archive-game-title">
      <header className="archive-console">
        <div><p className="eyebrow">Biodiversity archive · system recovery</p><h2 id="archive-game-title">Turn twelve mixed records into one shared system.</h2><p>Use the same evidence rules so anyone can find, compare and name the same organism.</p></div>
        <div className="archive-console-tools"><GameSoundToggle code="3.1.2" muted={audio.muted} onToggle={audio.toggleMuted} /><div className="archive-system-meter" aria-label={`${phase === "sort" ? 0 : archivePhases.indexOf(phase)} of 4 classification benefits online`}><strong>{phase === "sort" ? placedCount : archivePhases.indexOf(phase)}<span>{phase === "sort" ? "/12" : "/4"}</span></strong><small>{phase === "sort" ? "records filed" : "systems online"}</small><i style={{ "--archive-progress": `${phase === "sort" ? (placedCount / 12) * 100 : (archivePhases.indexOf(phase) / 4) * 100}%` } as CSSProperties} /></div></div>
      </header>

      <ArchiveBenefitRail phase={phase} />

      {phase === "sort" && <div className="archive-sort-layout">
        <section className="archive-intake" aria-labelledby="archive-intake-title">
          <div className="archive-section-heading"><div><p className="eyebrow">Intake tray</p><h3 id="archive-intake-title">Select a specimen</h3></div><span>{BIODIVERSITY_ARCHIVE_SPECIMENS.length - placedCount} unfiled</span></div>
          <div className="archive-specimen-grid">
            {BIODIVERSITY_ARCHIVE_SPECIMENS.filter((specimen) => !assignments[specimen.id]).map((specimen) => <button key={specimen.id} type="button" aria-pressed={selectedId === specimen.id} onClick={() => select(specimen.id)} data-control-id={`GAME-ACTION:3.1.2:select-${specimen.id}`}><ArchivePortrait specimen={specimen} /><span><strong>{specimen.name}</strong><small>{specimen.evidence}</small></span></button>)}
          </div>
          {allSorted && <div className="archive-sort-complete"><span aria-hidden="true">✓</span><div><strong>Twelve records ordered</strong><small>The archive can now answer a precise search.</small></div><button className="button button-primary" type="button" onClick={startIdentify} data-control-id="GAME-ACTION:3.1.2:start-identify">Open identification scanner</button></div>}
        </section>

        <aside className="archive-cabinets" aria-labelledby="archive-cabinets-title">
          <div className="archive-section-heading"><div><p className="eyebrow">Shared sections</p><h3 id="archive-cabinets-title">File the selected record</h3></div></div>
          <div className="archive-selected-preview" data-empty={!selected}><span>{selected ? <ArchivePortrait specimen={selected} compact /> : <i aria-hidden="true" />}</span><div><strong>{selected?.name ?? "No specimen selected"}</strong><small>{selected?.evidence ?? "Choose a record from the intake tray."}</small></div></div>
          <div className="archive-cabinet-grid">
            {BIODIVERSITY_ARCHIVE_GROUPS.map((group) => {
              const filed = BIODIVERSITY_ARCHIVE_SPECIMENS.filter((item) => assignments[item.id] === group.id);
              return <button type="button" key={group.id} disabled={!selected} data-wrong={wrongGroup === group.id} onClick={() => place(group.id)} aria-label={`Place selected specimen in ${group.label}`} data-control-id={`GAME-ACTION:3.1.2:place-${group.id}`}><span className="archive-cabinet-icon" data-icon={group.icon} aria-hidden="true"><i /></span><span><strong>{group.label}</strong><small>{group.cue}</small></span><span className="archive-cabinet-count">{filed.length}/3</span><span className="archive-cabinet-shelf" aria-hidden="true">{filed.map((item) => <ArchivePortrait key={item.id} specimen={item} compact />)}</span></button>;
            })}
          </div>
        </aside>
      </div>}

      {phase === "identify" && <section className="archive-mission archive-identify" aria-labelledby="archive-identify-title">
        <div className="archive-mission-brief"><span className="archive-scanner-icon" aria-hidden="true"><i /></span><div><p className="eyebrow">Identification request</p><h3 id="archive-identify-title">{BIODIVERSITY_IDENTIFICATION_MISSION.title}</h3><div className="archive-clue-strip">{BIODIVERSITY_IDENTIFICATION_MISSION.clue.split(" · ").map((clue) => <span key={clue}>{clue}</span>)}</div></div></div>
        <div className="archive-search-grid" role="group" aria-label="Choose the record identified by the scanner clues">{BIODIVERSITY_ARCHIVE_SPECIMENS.map((specimen) => <button type="button" key={specimen.id} data-wrong={wrongSpecimen === specimen.id} onClick={() => identify(specimen.id)} data-control-id={`GAME-ACTION:3.1.2:identify-${specimen.id}`}><ArchivePortrait specimen={specimen} /><strong>{specimen.name}</strong></button>)}</div>
      </section>}

      {phase === "compare" && <section className="archive-mission archive-compare" aria-labelledby="archive-compare-title">
        <div className="archive-compare-stage"><article><ArchivePortrait specimen={BIODIVERSITY_ARCHIVE_SPECIMENS[3]} /><span><strong>Sunflower</strong><small>Plants section</small></span></article><div className="archive-compare-beam" aria-hidden="true"><span>VS</span><i /></div><article><ArchivePortrait specimen={BIODIVERSITY_ARCHIVE_SPECIMENS[7]} /><span><strong>Bracket fungus</strong><small>Fungi section</small></span></article></div>
        <div className="archive-mission-copy"><p className="eyebrow">Comparison scanner</p><h3 id="archive-compare-title">Which recorded difference explains the two sections?</h3><div className="archive-compare-choices">{BIODIVERSITY_COMPARE_CHOICES.map((choice) => <button type="button" key={choice.id} data-wrong={wrongCompare === choice.id} onClick={() => compare(choice.id)} data-control-id={`GAME-ACTION:3.1.2:compare-${choice.id}`}><span data-icon={choice.icon} aria-hidden="true"><i /></span><strong>{choice.label}</strong></button>)}</div></div>
      </section>}

      {phase === "communicate" && <section className="archive-mission archive-handover" aria-labelledby="archive-handover-title">
        <div className="archive-handover-specimen"><ArchivePortrait specimen={BIODIVERSITY_ARCHIVE_SPECIMENS[2]} /><span className="archive-transmit-ring" aria-hidden="true"><i /><i /><i /></span></div>
        <div className="archive-mission-copy"><p className="eyebrow">Inter-museum handover</p><h3 id="archive-handover-title">Build a record another curator can use.</h3><p>Select one shared identity, section and evidence strip.</p>
          <div className="archive-record-builder">
            {(["name", "section", "evidence"] as const).map((field) => <fieldset key={field} data-error={handoverChecked && ({ name: handover.name === "shared-name", section: handover.section === "animals", evidence: handover.evidence === "recorded-features" })[field] === false}><legend>{field === "name" ? "1 · Shared name" : field === "section" ? "2 · Archive section" : "3 · Recorded evidence"}</legend><div>{BIODIVERSITY_HANDOVER_CHOICES[field].map((choice) => <button type="button" key={choice.id} aria-pressed={handover[field] === choice.id} onClick={() => chooseHandover(field, choice.id)} data-control-id={`GAME-ACTION:3.1.2:handover-${field}-${choice.id}`}>{choice.label}</button>)}</div></fieldset>)}
          </div>
          <button className="button button-primary archive-transmit" type="button" onClick={transmit} data-control-id="GAME-ACTION:3.1.2:transmit">Transmit shared record</button>
        </div>
      </section>}

      <p className="archive-feedback" role="status" aria-live="polite" aria-atomic="true">{feedback}</p>
      <button className="archive-reset" type="button" onClick={replay} data-control-id="GAME-REPLAY:3.1.2">Reset archive</button>
    </section>
  );
}

type TaxonomyGamePhase = "ranks" | "path" | "name" | "complete";

function TaxonomyPortrait({ specimen, compact = false, branched = false }: Readonly<{
  specimen: (typeof TAXONOMY_SPECIMENS)[number];
  compact?: boolean;
  branched?: boolean;
}>) {
  return <span className="taxonomy-portrait" data-compact={compact || undefined} data-branched={branched || undefined} style={{ "--taxonomy-atlas-x": `${specimen.atlasColumn * 100}%`, "--taxonomy-atlas-y": `${specimen.atlasRow * 100}%` } as CSSProperties} aria-hidden="true" />;
}

function TaxonomyTower() {
  const [phase, setPhase] = useState<TaxonomyGamePhase>("ranks");
  const [builtRanks, setBuiltRanks] = useState<readonly TaxonomicRank[]>([]);
  const [builtPath, setBuiltPath] = useState<readonly TaxonomicRank[]>([]);
  const [nameParts, setNameParts] = useState<readonly TaxonomyNameTokenId[]>([]);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("Build from the broadest rank towards one species.");
  const audio = useGameAudio();
  const target = TAXONOMY_SPECIMENS[0];
  const nextRank = TAXONOMY_RANKS[builtRanks.length];
  const pathStep = TAXONOMY_PATH_STEPS[builtPath.length];

  const replay = () => {
    audio.play("reset");
    setPhase("ranks"); setBuiltRanks([]); setBuiltPath([]); setNameParts([]); setWrongChoice(null);
    setFeedback("Build from the broadest rank towards one species.");
  };

  const chooseRank = (rank: TaxonomicRank) => {
    if (rank !== nextRank) {
      audio.play("wrong"); setWrongChoice(`rank-${rank}`);
      setFeedback(`${rank} cannot fit there. The next lens must be ${nextRank}: classification moves from broad groups to more specific groups.`);
      return;
    }
    audio.play("success"); setWrongChoice(null); setBuiltRanks((value) => [...value, rank]);
    setFeedback(rank === "species" ? "All seven ranks are nested. Now trace the kangaroo through the actual groups." : `${rank} locked. The next lens narrows the group further.`);
  };

  const choosePath = (rank: TaxonomicRank, choice: string) => {
    if (!taxonomyPathChoiceIsCorrect(rank, choice)) {
      audio.play("wrong"); setWrongChoice(`path-${choice}`);
      const cue = pathStep?.choices.find((item) => item.value === choice)?.cue;
      setFeedback(`${choice} closes the target route. ${cue ?? "Choose the sourced value for this rank."}`);
      return;
    }
    audio.play(rank === "species" ? "unlock" : "success"); setWrongChoice(null); setBuiltPath((value) => [...value, rank]);
    const cue = pathStep?.choices.find((item) => item.value === choice)?.cue;
    setFeedback(rank === "species" ? "The seven-rank path is complete. One naming convention remains." : `${choice} opened. ${cue ?? "The target stays on the sourced path."}`);
  };

  const chooseNameToken = (tokenId: TaxonomyNameTokenId) => {
    const slot = nameParts.length === 0 ? "genus" : "epithet";
    if (!taxonomyNameTokenIsCorrect(slot, tokenId)) {
      audio.play("wrong"); setWrongChoice(`name-${tokenId}`);
      const message = tokenId === "common-name"
        ? "A common name is not a binomial. Use the genus and specific epithet."
        : tokenId === "lowercase-genus"
          ? "The genus starts with an uppercase letter."
          : tokenId === "uppercase-epithet"
            ? "The specific epithet stays lowercase."
            : slot === "genus"
              ? "The genus is the first word of a binomial."
              : "The specific epithet is the second word of this binomial.";
      setFeedback(message);
      return;
    }
    audio.play("success"); setWrongChoice(null); setNameParts((value) => [...value, tokenId]);
    setFeedback(slot === "genus" ? "Genus locked: Macropus. Add the lowercase specific epithet." : "Both words are correctly ordered and cased. Stamp the accepted name.");
  };

  const complete = () => { audio.play("completion"); setPhase("complete"); setFeedback("Accepted identity stamped."); };
  const phaseNumber = phase === "ranks" ? 1 : phase === "path" ? 2 : 3;
  const pathRankIndex = builtPath.length;

  return (
    <section className="taxonomy-game" data-phase={phase}>
      <header className="taxonomy-console-header">
        <div><p className="eyebrow">Taxonomy lens online</p><h2>Classify the eastern grey kangaroo</h2></div>
        <div className="taxonomy-console-tools"><GameSoundToggle code="3.1.3" muted={audio.muted} onToggle={audio.toggleMuted} /><div className="taxonomy-system-meter" aria-label={`Phase ${phaseNumber} of 3`}><strong>{phaseNumber}<span>/3</span></strong><small>{phase === "ranks" ? "rank lens" : phase === "path" ? "taxon path" : "binomial"}</small></div></div>
      </header>

      <ol className="taxonomy-phase-track" aria-label="Taxonomy game phases">
        {["Rank lens", "Classification path", "Binomial forge"].map((label, index) => <li key={label} data-current={index + 1 === phaseNumber} data-complete={index + 1 < phaseNumber}><span>{index + 1}</span>{label}</li>)}
      </ol>

      {phase === "ranks" && <section className="taxonomy-rank-phase" aria-labelledby="taxonomy-rank-title">
        <div className="taxonomy-specimen-deck" aria-label="Four sourced teaching specimens">
          {TAXONOMY_SPECIMENS.map((specimen) => <article key={specimen.id} data-target={specimen.id === target.id || undefined}><TaxonomyPortrait specimen={specimen} /><span><strong>{specimen.name}</strong><small>{specimen.id === target.id ? "Target" : "Reference branch"}</small></span></article>)}
        </div>
        <div className="taxonomy-rank-workbench">
          <div><p className="eyebrow">Nested rank lens</p><h3 id="taxonomy-rank-title">Fit broad → specific</h3><p>Each rank must sit inside the broader group before it.</p></div>
          <ol className="taxonomy-nest" aria-label="Nested taxonomy rank lens">
            {TAXONOMY_RANKS.map((rank, index) => <li key={rank} data-built={builtRanks.includes(rank)} data-next={index === builtRanks.length} style={{ "--taxonomy-depth": index } as CSSProperties}><span>{index + 1}</span><strong>{builtRanks.includes(rank) ? rank : index === builtRanks.length ? "next rank" : "locked"}</strong></li>)}
          </ol>
          {builtRanks.length < TAXONOMY_RANKS.length ? <fieldset className="taxonomy-token-bank"><legend>Choose the next rank</legend>{TAXONOMY_RANK_BANK.filter((rank) => !builtRanks.includes(rank)).map((rank) => <button type="button" key={rank} data-wrong={wrongChoice === `rank-${rank}`} onClick={() => chooseRank(rank)} data-control-id={`GAME-ACTION:3.1.3:rank-${rank}`}><span aria-hidden="true">{TAXONOMY_RANKS.indexOf(rank) + 1}</span><strong>{rank}</strong></button>)}</fieldset> : <button className="button button-primary taxonomy-advance" type="button" onClick={() => { audio.play("unlock"); setPhase("path"); setFeedback("Trace the target through the sourced taxon values."); }} data-control-id="GAME-ACTION:3.1.3:start-path">Trace the kangaroo path</button>}
        </div>
      </section>}

      {phase === "path" && <section className="taxonomy-path-phase" aria-labelledby="taxonomy-path-title">
        <div className="taxonomy-branch-board">
          <div><p className="eyebrow">Grouping consequence</p><h3 id="taxonomy-path-title">Watch nearby animals branch away</h3></div>
          <div className="taxonomy-branch-strip">
            {TAXONOMY_SPECIMENS.map((specimen) => {
              const branched = specimen.branchesAfter === "class" ? pathRankIndex >= 3 : specimen.branchesAfter === "family" ? pathRankIndex >= 5 : false;
              return <article key={specimen.id} data-target={specimen.id === target.id || undefined} data-branched={branched || undefined}><TaxonomyPortrait specimen={specimen} compact branched={branched} /><span><strong>{specimen.name}</strong><small>{branched ? `branched at ${specimen.branchesAfter}` : specimen.id === target.id ? "target path" : "still grouped"}</small></span></article>;
            })}
          </div>
        </div>
        <div className="taxonomy-route-layout">
          <ol className="taxonomy-route" aria-label="Eastern grey kangaroo classification path">
            {TAXONOMY_PATH_STEPS.map((step, index) => <li key={step.rank} data-complete={index < builtPath.length} data-current={index === builtPath.length}><span>{index + 1}</span><div><strong>{step.rank}</strong><small>{index < builtPath.length ? step.correctValue : index === builtPath.length ? "open gate" : "locked"}</small></div></li>)}
          </ol>
          <div className="taxonomy-gate-console">
            <div className="taxonomy-target-card"><TaxonomyPortrait specimen={target} /><span><small>Target specimen</small><strong>{target.name}</strong></span></div>
            {pathStep ? <><p className="eyebrow">{pathStep.rank} gate</p><h3>{pathStep.prompt}</h3><div className="taxonomy-path-choices" role="group" aria-label={`Choose the ${pathStep.rank} value`}>{pathStep.choices.map((choice) => <button type="button" key={choice.value} data-wrong={wrongChoice === `path-${choice.value}`} onClick={() => choosePath(pathStep.rank, choice.value)} data-control-id={`GAME-ACTION:3.1.3:path-${pathStep.rank}-${choice.value.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}`}><span aria-hidden="true"><i /></span><strong className={pathStep.rank === "species" ? "scientific-name" : undefined}>{choice.value}</strong></button>)}</div></> : <div className="taxonomy-path-ready"><span aria-hidden="true">✓</span><div><strong>Seven-rank path complete</strong><small>Now apply the binomial naming convention.</small></div><button className="button button-primary" type="button" onClick={() => { audio.play("unlock"); setPhase("name"); setFeedback("Forge the name: genus first, specific epithet second."); }} data-control-id="GAME-ACTION:3.1.3:start-name">Open binomial forge</button></div>}
          </div>
        </div>
      </section>}

      {phase === "name" && <section className="taxonomy-name-phase" aria-labelledby="taxonomy-name-title">
        <div className="taxonomy-name-specimen"><TaxonomyPortrait specimen={target} /><span className="taxonomy-name-orbits" aria-hidden="true"><i /><i /><i /></span></div>
        <div className="taxonomy-name-console"><p className="eyebrow">Binomial forge</p><h3 id="taxonomy-name-title">Build the accepted two-word name</h3><p>Genus first with an uppercase initial. Specific epithet second and lowercase. Scientific names are shown in italics.</p>
          <div className="taxonomy-name-slots" aria-label="Scientific name slots"><span data-filled={nameParts.includes("genus")}><small>Genus</small><strong>{nameParts.includes("genus") ? "Macropus" : "?"}</strong></span><i aria-hidden="true">+</i><span data-filled={nameParts.includes("epithet")}><small>specific epithet</small><strong>{nameParts.includes("epithet") ? "giganteus" : "?"}</strong></span></div>
          <div className="taxonomy-name-bank" role="group" aria-label={`Choose the ${nameParts.length === 0 ? "genus" : "specific epithet"}`}>{TAXONOMY_NAME_TOKENS.filter((token) => !nameParts.includes(token.id)).map((token) => <button type="button" key={token.id} data-wrong={wrongChoice === `name-${token.id}`} onClick={() => chooseNameToken(token.id)} data-control-id={`GAME-ACTION:3.1.3:name-${token.id}`}><strong>{token.label}</strong></button>)}</div>
          {nameParts.length === 2 && <button className="button button-primary taxonomy-stamp" type="button" onClick={complete} data-control-id="GAME-ACTION:3.1.3:stamp-name">Stamp <i>{TAXONOMY_TARGET.acceptedScientificName}</i></button>}
        </div>
      </section>}

      {phase === "complete" && <section className="taxonomy-completion" role="status">
        <div className="taxonomy-completion-identity"><TaxonomyPortrait specimen={target} /><span><small>Accepted identity</small><strong>{target.name}</strong><i>{TAXONOMY_TARGET.acceptedScientificName}</i></span></div>
        <div className="taxonomy-completion-copy"><p className="eyebrow">Classification path complete</p><h3>Seven nested ranks. One precise species name.</h3><ol aria-label="Completed seven-rank classification">{TAXONOMY_PATH_STEPS.map((step) => <li key={step.rank}><span>{step.rank}</span><strong className={step.rank === "species" ? "scientific-name" : undefined}>{step.correctValue}</strong></li>)}</ol><p className="taxonomy-snapshot-note">This is a dated teaching snapshot. Intermediate ranks are omitted and taxonomy can be revised.</p><button className="button button-primary" type="button" onClick={replay} data-control-id="GAME-REPLAY:3.1.3">Rebuild the taxonomy lens</button></div>
      </section>}

      <p className="taxonomy-feedback" role="status" aria-live="polite" aria-atomic="true" data-error={Boolean(wrongChoice)} data-success={phase === "complete"}>{feedback}</p>
      {phase !== "complete" && <button className="taxonomy-reset" type="button" onClick={replay} data-control-id="GAME-REPLAY:3.1.3">Reset taxonomy lens</button>}
    </section>
  );
}

function FeatureDetective() {
  const [missionIndex, setMissionIndex] = useState(0);
  const [findings, setFindings] = useState<readonly string[]>([]);
  const [feedback, setFeedback] = useState("Build two within-group similarities, then connect the groups with one evidence-limited difference.");
  const mission = STRUCTURAL_COMPARISON_MISSIONS[missionIndex];
  const replay = () => { setMissionIndex(0); setFindings([]); setFeedback("Build two within-group similarities, then connect the groups with one evidence-limited difference."); };
  if (!mission) return <Completion code="3.1.4" message="You compared a shared feature within each group and a careful difference between groups." onReplay={replay} />;

  const choices: readonly { id: StructuralComparisonChoice; label: string }[] = mission.kind === "within"
    ? [
      { id: "hair-fur", label: "External hair or fur" },
      { id: "body-scales", label: "Body scales" },
      { id: "visible-limbs", label: "Limbs visible in this evidence" },
      { id: "comparison-criterion", label: "A chosen comparison criterion" },
    ]
    : [
      { id: "body-covering-difference", label: "The body-covering evidence differs between the groups" },
      { id: "same-group-only", label: "Only compare within each group" },
      { id: "relatedness", label: "The cards prove the groups are closely related" },
    ];

  const choose = (choice: StructuralComparisonChoice) => {
    if (!structuralComparisonChoiceIsCorrect(mission, choice)) {
      const detail = mission.kind === "within"
        ? "Check both teaching cards in this group. A feature needs support for both, and a chosen criterion is not a structural observation."
        : choice === "relatedness"
          ? "These few structural records do not establish evolutionary relatedness."
          : "This mission needs a between-group comparison as well as the two within-group similarities you already built.";
      setFeedback(`Not that link. ${detail}`);
      return;
    }
    setFindings((value) => [...value, mission.feedback]);
    setMissionIndex((value) => value + 1);
    setFeedback(mission.feedback);
  };

  return (
    <div className="living-game feature-detective-game">
      <div className="game-status-row" aria-label="Structural comparison progress">
        {STRUCTURAL_COMPARISON_MISSIONS.map((item, index) => <span key={item.id} data-current={index === missionIndex} data-complete={index < missionIndex}>{item.kind === "within" ? `Within ${item.group}` : "Between groups"}</span>)}
      </div>
      <div className="game-board game-board-two" aria-label="Teaching specimen groups">
        {(Object.entries(COMPARE_GROUPS) as readonly [keyof typeof COMPARE_GROUPS, typeof COMPARE_GROUPS[keyof typeof COMPARE_GROUPS]][]).map(([groupId, group]) => (
          <section className="game-zone" key={groupId} data-active={mission.group === groupId}>
            <h3>{group.label}</h3>
            <ul className="game-stack">{group.members.map((id) => {
              const specimen = COMPARE_SPECIMENS.find((item) => item.id === id)!;
              return <li key={id}><span><strong>{specimen.name}</strong><br />{specimen.evidence[0]}</span></li>;
            })}</ul>
          </section>
        ))}
      </div>
      <article className="game-case-card"><p className="eyebrow">Comparison mission</p><h2>{mission.prompt}</h2><p>Use only the supplied structural evidence. A feature that is not visible is not automatically absent.</p></article>
      <div className="game-choice-grid" role="group" aria-label="Choose the next structural comparison link">
        {choices.map((choice) => <button type="button" key={choice.id} onClick={() => choose(choice.id)} data-control-id={`GAME-ACTION:3.1.4:${mission.id}-${choice.id}`}>{choice.label}</button>)}
      </div>
      {findings.length > 0 && <ol className="game-stack" aria-label="Completed structural comparison links">{findings.map((finding) => <li key={finding}>{finding}</li>)}</ol>}
      <Feedback message={feedback} />
    </div>
  );
}

function EstuaryAdaptationRescue() {
  const [missionIndex, setMissionIndex] = useState(0);
  const [stage, setStage] = useState<"condition" | "consequence">("condition");
  const [completed, setCompleted] = useState<readonly { id: string; label: string }[]>([]);
  const [feedback, setFeedback] = useState("Build an evidence-limited feature → condition → consequence route. Some records correctly stop at a boundary.");
  const mission = HABITAT_ROUTE_MISSIONS[missionIndex];
  const replay = () => { setMissionIndex(0); setStage("condition"); setCompleted([]); setFeedback("Build an evidence-limited feature → condition → consequence route. Some records correctly stop at a boundary."); };
  if (!mission) return <Completion code="3.1.5" message="You built two supported adaptation routes and kept a habitat-only record at its evidence boundary." onReplay={replay} />;

  const finishMission = (current: HabitatRouteMission, label: string) => {
    setCompleted((value) => [...value, { id: current.id, label }]);
    setMissionIndex((value) => value + 1);
    setStage("condition");
  };

  const chooseCondition = (choice: string) => {
    if (!habitatRouteChoiceIsCorrect(mission, choice, "condition")) {
      setFeedback(`That condition is not supported for this source card. ${mission.boundary}`);
      return;
    }
    if (mission.correctConsequence === null) {
      finishMission(mission, `${mission.organism}: evidence boundary retained — no causal route added.`);
      setFeedback(`Correct boundary. ${mission.boundary}`);
      return;
    }
    setStage("consequence");
    setFeedback(`Condition locked: ${choice}. Now connect the source-supported consequence.`);
  };

  const chooseConsequence = (choice: string) => {
    if (!habitatRouteChoiceIsCorrect(mission, choice, "consequence")) {
      setFeedback(`That consequence goes beyond the source. ${mission.boundary}`);
      return;
    }
    finishMission(mission, `${mission.organism}: ${mission.feature} → ${mission.correctCondition} → ${choice}.`);
    setFeedback(`Route added. ${mission.boundary}`);
  };

  return (
    <div className="living-game estuary-rescue-game">
      <div className="game-status-row" aria-label="Feature route progress">
        <span>{completed.length} of {HABITAT_ROUTE_MISSIONS.length} source cards resolved</span>
        <span data-current={stage === "condition"}>Condition link</span>
        <span data-current={stage === "consequence"}>Consequence link</span>
      </div>
      <div className="game-board game-board-three">
        <section className="game-zone" data-active="true"><h3>Feature card</h3><p className="eyebrow">{mission.scope}</p><strong>{mission.organism}</strong><p>{mission.feature}</p></section>
        <section className="game-zone" data-active={stage === "condition"}><h3>Condition</h3><p>{stage === "condition" ? "Choose the supported condition." : mission.correctCondition}</p></section>
        <section className="game-zone" data-active={stage === "consequence"}><h3>{mission.correctConsequence === null ? "Evidence boundary" : "Consequence"}</h3><p>{stage === "consequence" ? "Choose the source-supported consequence." : "Locked after the condition link."}</p></section>
      </div>
      {stage === "condition" ? <fieldset className="game-choice-list"><legend>Which condition can this source card support?</legend>{mission.conditionChoices.map((choice) => <button type="button" key={choice} onClick={() => chooseCondition(choice)} data-control-id={`GAME-ACTION:3.1.5:${mission.id}:condition-${choice.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}`}>{choice}</button>)}</fieldset> : <fieldset className="game-choice-list"><legend>What is the supported consequence?</legend>{mission.consequenceChoices.map((choice) => <button type="button" key={choice} onClick={() => chooseConsequence(choice)} data-control-id={`GAME-ACTION:3.1.5:${mission.id}:consequence-${choice.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}`}>{choice}</button>)}</fieldset>}
      {completed.length > 0 && <ol className="game-stack" aria-label="Resolved feature routes">{completed.map((item) => <li key={item.id}>{item.label}</li>)}</ol>}
      <Feedback message={feedback} />
    </div>
  );
}

const KEY_GAME_FIXTURES = ["brown-snake", "kangaroo"] as const satisfies readonly KeySpecimenId[];

function BranchingTrail() {
  const [fixtureIndex, setFixtureIndex] = useState(0);
  const fixtureId = KEY_GAME_FIXTURES[fixtureIndex] ?? KEY_GAME_FIXTURES[0];
  const [state, setState] = useState(() => startTraversal(fixtureId));
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("Follow one observable couplet at a time.");
  const completed = fixtureIndex >= KEY_GAME_FIXTURES.length;
  const node = useMemo(() => INTERPRETER_KEY.nodes.find((item) => item.id === state.currentNodeId), [state.currentNodeId]);
  const fixture = KEY_SPECIMENS.find((item) => item.id === fixtureId)!;

  const replay = () => { setFixtureIndex(0); setState(startTraversal(KEY_GAME_FIXTURES[0])); setScore(0); setFeedback("Follow one observable couplet at a time."); };
  if (completed) return <Completion code="3.1.6" message="You identified both specimens through observable two-choice paths." onReplay={replay} />;

  const choose = (alternativeId: string) => {
    const result = chooseAlternative(state, alternativeId);
    setState(result.state);
    if (result.diagnosis) { setFeedback(result.diagnosis); return; }
    if (result.state.resolvedId === fixtureId) {
      setScore((value) => value + 1);
      const nextIndex = fixtureIndex + 1;
      setFeedback(`Identified: ${fixture.name}. The key works only within this declared set.`);
      setFixtureIndex(nextIndex);
      if (nextIndex < KEY_GAME_FIXTURES.length) setState(startTraversal(KEY_GAME_FIXTURES[nextIndex]!));
    } else setFeedback("Good observation. Continue to the next couplet.");
  };
  const repair = () => { setState((value) => backtrack(value)); setFeedback("Wrong turn removed. Re-read the supplied observation and choose again."); };

  return (
    <div className="living-game branching-trail-game">
      <RoundHeader current={fixtureIndex} total={KEY_GAME_FIXTURES.length} completed={score} />
      <article className="game-case-card"><p className="eyebrow">Mystery evidence</p><h2>Mystery specimen {fixtureIndex + 1}</h2><p>{fixture.observation}</p></article>
      {node ? <fieldset className="game-choice-list"><legend>{KEY_FEATURES[node.feature as keyof typeof KEY_FEATURES].label}</legend>{node.alternatives.map((choice) => <button type="button" key={choice.id} onClick={() => choose(choice.id)} data-control-id={`GAME-ACTION:3.1.6:${choice.id}`}>{choice.statement}</button>)}</fieldset> : null}
      {state.path.at(-1)?.correct === false && <button className="button button-secondary" type="button" onClick={repair} data-control-id="GAME-ACTION:3.1.6:backtrack">Backtrack and repair</button>}
      <Feedback message={feedback} />
    </div>
  );
}
