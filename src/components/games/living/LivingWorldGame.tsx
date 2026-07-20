"use client";

import { useMemo, useState } from "react";
import {
  CURATOR_HANDOVER_OPTIONS,
  CURATOR_IDENTIFICATION_TARGET,
  CURATOR_SORT_CRITERION,
  HABITAT_ROUTE_MISSIONS,
  LIFE_SIGNAL_CASES,
  STRUCTURAL_COMPARISON_MISSIONS,
  TAXONOMY_RANKS,
  TAXONOMY_TARGET,
  curatorHandoverIsClear,
  curatorChoiceIsCorrect,
  habitatRouteChoiceIsCorrect,
  lifeSignalChoiceIsCorrect,
  nextTaxonomyRank,
  structuralComparisonChoiceIsCorrect,
  type CuratorHandoverId,
  type HabitatRouteMission,
  type LivingGameCode,
  type StructuralComparisonChoice,
} from "@/src/games/living/outcome-games-living";
import { COMPARE_GROUPS, COMPARE_SPECIMENS } from "@/src/science/classification/compare-engine";
import {
  PURPOSE_CRITERIA,
  PURPOSE_SPECIMENS,
} from "@/src/science/classification/purpose-engine";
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
  const [round, setRound] = useState(0);
  const [scannedIds, setScannedIds] = useState<readonly string[]>([]);
  const [docked, setDocked] = useState<readonly string[]>([]);
  const [feedback, setFeedback] = useState("Activate at least two evidence signals, then dock the complete case.");
  const current = LIFE_SIGNAL_CASES[round];

  const replay = () => { setRound(0); setScannedIds([]); setDocked([]); setFeedback("Activate at least two evidence signals, then dock the complete case."); };
  if (!current) return <Completion code="3.1.1" message="You scanned evidence patterns and docked four very different cases—not by movement alone." onReplay={replay} />;

  const toggleSignal = (id: string) => {
    setScannedIds((value) => value.includes(id) ? value.filter((candidate) => candidate !== id) : [...value, id]);
    setFeedback("Signal state changed. Build a pattern from more than one kind of evidence before docking.");
  };

  const dock = (choice: LifeClassification) => {
    if (scannedIds.length < Math.min(2, current.claims.length)) {
      setFeedback("The scanner needs at least two evidence signals before it will release this case.");
      return;
    }
    if (!lifeSignalChoiceIsCorrect(current.id, choice)) {
      setFeedback(`That bay rejects this evidence pattern. ${current.qualifier}`);
      return;
    }
    setDocked((value) => [...value, `${current.shortLabel} → ${classificationLabels[choice]}`]);
    setScannedIds([]);
    setFeedback(`${current.shortLabel} docked in ${classificationLabels[choice]}. ${current.qualifier}`);
    setRound((value) => value + 1);
  };

  return (
    <div className="living-game life-signals-game">
      <RoundHeader current={round} total={LIFE_SIGNAL_CASES.length} completed={docked.length} />
      <article className="game-case-card life-signal-scanner">
        <p className="eyebrow">Evidence scanner</p>
        <h2>{current.shortLabel}</h2>
        <p>Activate signals from the complete source record. The scanner lights the pattern; it does not treat one behaviour as proof of life.</p>
        <div className="life-signal-console" role="group" aria-label={`Evidence signals for ${current.shortLabel}`}>
          {current.claims.map((claim) => <button type="button" key={claim.id} aria-pressed={scannedIds.includes(claim.id)} onClick={() => toggleSignal(claim.id)} data-control-id={`GAME-ACTION:3.1.1:${current.id}:scan-${claim.id}`}><strong>{claim.category.replaceAll("-", " ")}</strong><span>{claim.text}</span><small>{claim.state}</small></button>)}
        </div>
      </article>
      <fieldset className="life-classification-bays">
        <legend>Dock the scanned evidence case</legend>
        {(Object.keys(classificationLabels) as LifeClassification[]).map((choice) => (
          <button key={choice} type="button" onClick={() => dock(choice)} data-control-id={`GAME-ACTION:3.1.1:${current.id}-dock-${choice}`}><span>{classificationLabels[choice]}</span><small>evidence bay</small></button>
        ))}
      </fieldset>
      {docked.length > 0 && <ol className="life-docking-log" aria-label="Docked evidence cases">{docked.map((item) => <li key={item}>{item}</li>)}</ol>}
      <Feedback message={feedback} />
    </div>
  );
}

function CuratorChaos() {
  type Phase = "sort" | "identify" | "handover";
  type Assignment = "matches" | "does-not-match";
  const [phase, setPhase] = useState<Phase>("sort");
  const [selectedId, setSelectedId] = useState<typeof PURPOSE_SPECIMENS[number]["id"] | null>(null);
  const [assignments, setAssignments] = useState<Partial<Record<typeof PURPOSE_SPECIMENS[number]["id"], Assignment>>>({});
  const [feedback, setFeedback] = useState("Pick a collection card, then place it using the declared evidence rule.");
  const criterion = CURATOR_SORT_CRITERION;
  const placedCount = Object.keys(assignments).length;

  const replay = () => {
    setPhase("sort");
    setSelectedId(null);
    setAssignments({});
    setFeedback("Pick a collection card, then place it using the declared evidence rule.");
  };
  if (phase === "handover" && feedback.startsWith("Shared record sent")) {
    return <Completion code="3.1.2" message="You sorted, identified and communicated one collection record clearly." onReplay={replay} />;
  }

  const select = (id: typeof PURPOSE_SPECIMENS[number]["id"]) => {
    if (assignments[id]) return;
    setSelectedId(id);
    const specimen = PURPOSE_SPECIMENS.find((item) => item.id === id)!;
    setFeedback(`${specimen.name} selected. Read the recorded observation before choosing a zone.`);
  };

  const place = (assignment: Assignment) => {
    if (!selectedId) { setFeedback("Choose an unplaced collection card before choosing a zone."); return; }
    const specimen = PURPOSE_SPECIMENS.find((item) => item.id === selectedId)!;
    const matches = assignment === "matches";
    if (!curatorChoiceIsCorrect(selectedId, criterion, matches)) {
      setFeedback(`That zone does not match this card. ${specimen.observation}`);
      return;
    }
    const next = { ...assignments, [selectedId]: assignment };
    setAssignments(next);
    setSelectedId(null);
    if (Object.keys(next).length === PURPOSE_SPECIMENS.length) {
      setPhase("identify");
      setFeedback("Collection sorted. Now use the recorded features to identify the mystery card.");
    } else setFeedback(`${specimen.name} placed using the declared rule. Choose another card.`);
  };

  const identify = (id: typeof PURPOSE_SPECIMENS[number]["id"]) => {
    if (id !== CURATOR_IDENTIFICATION_TARGET.specimenId) {
      setFeedback("Not that record. Use both parts of the mystery clue, not a broad animal group.");
      return;
    }
    setPhase("handover");
    setFeedback("Correct: the clue identifies the laughing kookaburra card. Send a clear handover record next.");
  };

  const handover = (choice: CuratorHandoverId) => {
    const option = CURATOR_HANDOVER_OPTIONS.find((item) => item.id === choice)!;
    if (!curatorHandoverIsClear(choice)) {
      setFeedback(`Not reliable enough. ${option.reason}`);
      return;
    }
    setFeedback(`Shared record sent. ${option.reason}`);
  };

  return (
    <div className="living-game curator-chaos-game">
      <div className="game-status-row" aria-label="Classification mission progress">
        <span data-complete={phase !== "sort"}>{placedCount} of {PURPOSE_SPECIMENS.length} cards sorted</span>
        <span data-current={phase === "identify"} data-complete={phase === "handover"}>Identify from evidence</span>
        <span data-current={phase === "handover"}>Send a shared record</span>
      </div>
      {phase === "sort" && <>
        <div className="game-rule-banner"><span>Declared sorting rule</span><strong>{PURPOSE_CRITERIA[criterion].label}</strong></div>
        <div className="game-board game-board-two">
          <section className="game-zone" aria-label="Unplaced collection cards">
            <h3>Collection cards</h3>
            <div className="game-choice-list">
              {PURPOSE_SPECIMENS.filter((specimen) => !assignments[specimen.id]).map((specimen) => (
                <button key={specimen.id} type="button" aria-pressed={selectedId === specimen.id} onClick={() => select(specimen.id)} data-control-id={`GAME-ACTION:3.1.2:select-${specimen.id}`}>
                  <span><strong>{specimen.name}</strong><br />{specimen.observation}</span>
                </button>
              ))}
            </div>
          </section>
          <section className="game-zone" data-active={Boolean(selectedId)} aria-label="Sorting zones">
            <h3>Place the selected card</h3>
            <div className="game-choice-list">
              <button type="button" onClick={() => place("matches")} data-control-id="GAME-ACTION:3.1.2:place-wings">{PURPOSE_CRITERIA[criterion].matchesLabel}</button>
              <button type="button" onClick={() => place("does-not-match")} data-control-id="GAME-ACTION:3.1.2:place-no-wings">{PURPOSE_CRITERIA[criterion].otherLabel}</button>
            </div>
          </section>
        </div>
        <div className="game-board game-board-two" aria-label="Current provisional grouping">
          {(["matches", "does-not-match"] as const).map((assignment) => <section className="game-zone" key={assignment}>
            <h3>{assignment === "matches" ? PURPOSE_CRITERIA[criterion].matchesLabel : PURPOSE_CRITERIA[criterion].otherLabel}</h3>
            <ul className="game-stack">{PURPOSE_SPECIMENS.filter((item) => assignments[item.id] === assignment).map((item) => <li key={item.id}>{item.name}</li>)}</ul>
          </section>)}
        </div>
      </>}
      {phase === "identify" && <>
        <article className="game-case-card"><p className="eyebrow">Mystery card</p><h2>{CURATOR_IDENTIFICATION_TARGET.clue}</h2><p>Tap the collection record that the evidence identifies.</p></article>
        <div className="game-choice-grid" role="group" aria-label="Identify the mystery collection card">
          {PURPOSE_SPECIMENS.map((specimen) => <button type="button" key={specimen.id} onClick={() => identify(specimen.id)} data-control-id={`GAME-ACTION:3.1.2:identify-${specimen.id}`}>{specimen.name}</button>)}
        </div>
      </>}
      {phase === "handover" && <>
        <article className="game-case-card"><p className="eyebrow">Handover desk</p><h2>Another curator must identify the same record.</h2><p>Choose the label that carries a shared identity and evidence, not only a local nickname.</p></article>
        <div className="game-choice-list" role="group" aria-label="Send a clear collection handover">
          {CURATOR_HANDOVER_OPTIONS.map((option) => <button type="button" key={option.id} onClick={() => handover(option.id)} data-control-id={`GAME-ACTION:3.1.2:handover-${option.id}`}>{option.label}</button>)}
        </div>
      </>}
      <Feedback message={feedback} />
    </div>
  );
}

function TaxonomyTower() {
  const [built, setBuilt] = useState<readonly TaxonomicRank[]>([]);
  const [nameUnlocked, setNameUnlocked] = useState(false);
  const [feedback, setFeedback] = useState("Start with the broadest rank.");
  const next = nextTaxonomyRank(built);

  const replay = () => { setBuilt([]); setNameUnlocked(false); setFeedback("Start with the broadest rank."); };
  if (nameUnlocked) return <Completion code="3.1.3" message={`Tower complete: ${TAXONOMY_TARGET.acceptedScientificName}.`} onReplay={replay} />;

  const chooseRank = (rank: TaxonomicRank) => {
    if (rank !== next) { setFeedback(`That rank does not come next. The tower currently needs ${next}.`); return; }
    setBuilt((value) => [...value, rank]);
    setFeedback(`${rank}: ${TAXONOMY_TARGET.rankPath[rank]}. Keep moving from broad groups to the species.`);
  };
  const chooseName = (name: string) => {
    if (name !== TAXONOMY_TARGET.acceptedScientificName) { setFeedback("A binomial needs the genus followed by the specific epithet; the epithet alone is incomplete."); return; }
    setFeedback(`Correct: ${name} is the accepted two-word name in this dated snapshot.`);
    setNameUnlocked(true);
  };

  return (
    <div className="living-game taxonomy-tower-game">
      <RoundHeader current={built.length} total={TAXONOMY_RANKS.length + 1} completed={built.length} />
      <article className="game-case-card"><p className="eyebrow">Target animal</p><h2>{TAXONOMY_TARGET.commonName}</h2></article>
      <ol className="taxonomy-tower" aria-label="Built taxonomy ranks">
        {built.map((rank) => <li key={rank}><strong>{rank}</strong><span>{TAXONOMY_TARGET.rankPath[rank]}</span></li>)}
      </ol>
      {built.length < TAXONOMY_RANKS.length ? (
        <div className="game-choice-grid" role="group" aria-label="Choose the next rank">
          {TAXONOMY_RANKS.filter((rank) => !built.includes(rank)).map((rank) => <button type="button" key={rank} onClick={() => chooseRank(rank)} data-control-id={`GAME-ACTION:3.1.3:rank-${rank}`}>{rank}</button>)}
        </div>
      ) : (
        <div className="game-choice-grid" role="group" aria-label="Unlock the binomial name">
          {[TAXONOMY_TARGET.specificEpithet, TAXONOMY_TARGET.acceptedScientificName, TAXONOMY_TARGET.commonName].map((name) => <button type="button" key={name} onClick={() => chooseName(name)} data-control-id={`GAME-ACTION:3.1.3:name-${name.toLowerCase().replaceAll(" ", "-")}`}>{name}</button>)}
        </div>
      )}
      <Feedback message={feedback} />
    </div>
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
