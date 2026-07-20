"use client";

import { useMemo, useState } from "react";
import {
  CURATOR_CRITERIA,
  FEATURE_DETECTIVE_ROUNDS,
  HABITAT_GAME_ROUNDS,
  LIFE_SIGNAL_CASES,
  TAXONOMY_RANKS,
  TAXONOMY_TARGET,
  curatorChoiceIsCorrect,
  featureDetectiveChoiceIsCorrect,
  habitatDecisionIsCorrect,
  lifeSignalChoiceIsCorrect,
  nextTaxonomyRank,
  type HabitatDecisionId,
  type LivingGameCode,
} from "@/src/games/living/outcome-games-living";
import {
  MATRIX_STATES,
  COMPARE_FEATURES,
  COMPARE_SPECIMENS,
  type MatrixState,
} from "@/src/science/classification/compare-engine";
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
import { HABITAT_ORGANISM_DATASET } from "@/src/science/habitat/illawarra-engine";

const classificationLabels: Readonly<Record<LifeClassification, string>> = {
  living: "Living",
  "once-living": "Once-living",
  "never-living": "Never-living",
  boundary: "Boundary case",
};

const evidenceStateLabels: Readonly<Record<MatrixState, string>> = {
  observed: "Observed",
  inferred: "Inferred from the supplied description",
  "classification decision": "Classification decision",
  "unknown/not visible": "Unknown / not visible",
  uncertain: "Uncertain",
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

function RoundHeader({ current, total, score }: Readonly<{ current: number; total: number; score: number }>) {
  return (
    <div className="game-round-header">
      <p><strong>Round {Math.min(current + 1, total)} of {total}</strong></p>
      <p aria-label={`${score} correct decisions`}>{score} correct</p>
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
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("Inspect more than one life signal before deciding.");
  const current = LIFE_SIGNAL_CASES[round];

  const replay = () => { setRound(0); setScore(0); setFeedback("Inspect more than one life signal before deciding."); };
  if (!current) return <Completion code="3.1.1" message="You used patterns of evidence—not movement alone—to decide." onReplay={replay} />;

  const choose = (choice: LifeClassification) => {
    if (!lifeSignalChoiceIsCorrect(current.id, choice)) {
      setFeedback(`Not yet. ${current.qualifier}`);
      return;
    }
    setScore((value) => value + 1);
    setFeedback(`${classificationLabels[choice]} is supported. ${current.qualifier}`);
    setRound((value) => value + 1);
  };

  return (
    <div className="living-game life-signals-game">
      <RoundHeader current={round} total={LIFE_SIGNAL_CASES.length} score={score} />
      <article className="game-case-card">
        <p className="eyebrow">Evidence file</p>
        <h2>{current.shortLabel}</h2>
        <ul className="game-signal-list">
          {current.claims.map((claim) => <li key={claim.id}><strong>{claim.category.replaceAll("-", " ")}:</strong> {claim.text} <span>({claim.state})</span></li>)}
        </ul>
      </article>
      <fieldset className="game-choice-grid">
        <legend>What does this complete case support?</legend>
        {(Object.keys(classificationLabels) as LifeClassification[]).map((choice) => (
          <button key={choice} type="button" onClick={() => choose(choice)} data-control-id={`GAME-ACTION:3.1.1:${current.id}-${choice}`}>{classificationLabels[choice]}</button>
        ))}
      </fieldset>
      <Feedback message={feedback} />
    </div>
  );
}

function CuratorChaos() {
  const [criterionIndex, setCriterionIndex] = useState(0);
  const [specimenIndex, setSpecimenIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("Use only what each teaching card records.");
  const criterion = CURATOR_CRITERIA[criterionIndex];
  const specimen = PURPOSE_SPECIMENS[specimenIndex];
  const total = CURATOR_CRITERIA.length * PURPOSE_SPECIMENS.length;
  const completed = criterionIndex >= CURATOR_CRITERIA.length;

  const replay = () => { setCriterionIndex(0); setSpecimenIndex(0); setScore(0); setFeedback("Use only what each teaching card records."); };
  if (completed || !criterion || !specimen) return <Completion code="3.1.2" message="You reorganised one collection with two transparent criteria." onReplay={replay} />;

  const choose = (matches: boolean) => {
    if (!curatorChoiceIsCorrect(specimen.id, criterion, matches)) {
      setFeedback(`Check the card wording. ${specimen.observation}`);
      return;
    }
    setScore((value) => value + 1);
    setFeedback(`Correct for “${PURPOSE_CRITERIA[criterion].label}”. A new rule can make a different useful grouping.`);
    if (specimenIndex === PURPOSE_SPECIMENS.length - 1) {
      setSpecimenIndex(0);
      setCriterionIndex((value) => value + 1);
    } else setSpecimenIndex((value) => value + 1);
  };

  const completedRounds = criterionIndex * PURPOSE_SPECIMENS.length + specimenIndex;
  return (
    <div className="living-game curator-chaos-game">
      <RoundHeader current={completedRounds} total={total} score={score} />
      <div className="game-rule-banner"><span>Curator rule</span><strong>{PURPOSE_CRITERIA[criterion].label}</strong></div>
      <article className="game-case-card"><h2>{specimen.name}</h2><p>{specimen.observation}</p></article>
      <div className="game-choice-grid" role="group" aria-label={`Sort ${specimen.name}`}>
        <button type="button" onClick={() => choose(true)} data-control-id={`GAME-ACTION:3.1.2:${criterion}-${specimen.id}-yes`}>{PURPOSE_CRITERIA[criterion].matchesLabel}</button>
        <button type="button" onClick={() => choose(false)} data-control-id={`GAME-ACTION:3.1.2:${criterion}-${specimen.id}-no`}>{PURPOSE_CRITERIA[criterion].otherLabel}</button>
      </div>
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
      <RoundHeader current={built.length} total={TAXONOMY_RANKS.length + 1} score={built.length} />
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
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("Choose the evidence state—not what you expect the organism to have.");
  const current = FEATURE_DETECTIVE_ROUNDS[round];
  const replay = () => { setRound(0); setScore(0); setFeedback("Choose the evidence state—not what you expect the organism to have."); };
  if (!current) return <Completion code="3.1.4" message="You kept observation, inference and uncertainty separate." onReplay={replay} />;
  const specimen = COMPARE_SPECIMENS.find((item) => item.id === current.specimenId)!;

  const choose = (choice: MatrixState) => {
    if (!featureDetectiveChoiceIsCorrect(current.specimenId, current.featureId, choice)) {
      setFeedback("That state overreaches the supplied evidence. Not visible never proves absent.");
      return;
    }
    setScore((value) => value + 1);
    setRound((value) => value + 1);
    setFeedback(`${evidenceStateLabels[choice]} is the careful record for this feature.`);
  };

  return (
    <div className="living-game feature-detective-game">
      <RoundHeader current={round} total={FEATURE_DETECTIVE_ROUNDS.length} score={score} />
      <article className="game-case-card"><p className="eyebrow">Structural evidence</p><h2>{specimen.name}</h2><p><strong>Feature:</strong> {COMPARE_FEATURES[current.featureId]}</p><ul>{specimen.evidence.map((line) => <li key={line}>{line}</li>)}</ul></article>
      <div className="game-choice-grid" role="group" aria-label={`Evidence state for ${specimen.name}`}>
        {MATRIX_STATES.map((choice) => <button type="button" key={choice} onClick={() => choose(choice)} data-control-id={`GAME-ACTION:3.1.4:${current.specimenId}-${current.featureId}-${choice.replaceAll(" ", "-")}`}>{evidenceStateLabels[choice]}</button>)}
      </div>
      <Feedback message={feedback} />
    </div>
  );
}

function EstuaryAdaptationRescue() {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("Select the conclusion the source can actually support.");
  const current = HABITAT_GAME_ROUNDS[round];
  const replay = () => { setRound(0); setScore(0); setFeedback("Select the conclusion the source can actually support."); };
  if (!current) return <Completion code="3.1.5" message="You restored the evidence boundary around Lake Illawarra." onReplay={replay} />;
  const organism = HABITAT_ORGANISM_DATASET.find((item) => item.id === current.organismId)!;

  const choose = (choice: HabitatDecisionId) => {
    if (!habitatDecisionIsCorrect(round, choice)) {
      setFeedback(`Not supported. ${organism.uncertainty}`);
      return;
    }
    setScore((value) => value + 1);
    setRound((value) => value + 1);
    setFeedback(choice === "supported-mechanism" ? organism.adaptationEvidence : `Careful: ${organism.uncertainty}`);
  };

  return (
    <div className="living-game estuary-rescue-game">
      <RoundHeader current={round} total={HABITAT_GAME_ROUNDS.length} score={score} />
      <article className="game-case-card"><p className="eyebrow">Lake Illawarra source card</p><h2>{organism.commonName}</h2><p><strong>Structures:</strong> {organism.structuralFeatures}</p><p><strong>Conditions:</strong> {organism.conditions}</p></article>
      <fieldset className="game-choice-list"><legend>{current.prompt}</legend>{current.choices.map((choice) => <button type="button" key={choice.id} onClick={() => choose(choice.id)} data-control-id={`GAME-ACTION:3.1.5:${current.organismId}-${choice.id}`}>{choice.label}</button>)}</fieldset>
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
      <RoundHeader current={fixtureIndex} total={KEY_GAME_FIXTURES.length} score={score} />
      <article className="game-case-card"><p className="eyebrow">Mystery evidence</p><h2>Mystery specimen {fixtureIndex + 1}</h2><p>{fixture.observation}</p></article>
      {node ? <fieldset className="game-choice-list"><legend>{KEY_FEATURES[node.feature as keyof typeof KEY_FEATURES].label}</legend>{node.alternatives.map((choice) => <button type="button" key={choice.id} onClick={() => choose(choice.id)} data-control-id={`GAME-ACTION:3.1.6:${choice.id}`}>{choice.statement}</button>)}</fieldset> : null}
      {state.path.at(-1)?.correct === false && <button className="button button-secondary" type="button" onClick={repair} data-control-id="GAME-ACTION:3.1.6:backtrack">Backtrack and repair</button>}
      <Feedback message={feedback} />
    </div>
  );
}
