"use client";

import { useState } from "react";
import { useGameAudio } from "@/src/audio/useGameAudio";
import {
  BUTTON_ASSORTMENT,
  BUTTON_SORT_CRITERIA,
  CANDY_ASSORTMENT,
  CANDY_SORT_ROUNDS,
  CLASSIFICATION_GAME_BENEFITS,
  LIVING_SORT_ROUNDS,
  LIVING_SORT_SPECIMENS,
  buttonCriteriaAreUseful,
  candySortChoiceIsCorrect,
  classificationBenefitsAreCorrect,
  livingSortChoiceIsCorrect,
  type ButtonCriterionId,
  type CandyId,
  type CandySortGroupId,
  type ClassificationGameBenefitId,
  type LivingSortGroupId,
  type LivingSortRoundId,
  type LivingSortSpecimenId,
} from "@/src/games/living/outcome-games-living";

const classificationPhases = ["candy", "buttons", "living", "why"] as const;
type ClassificationPhase = (typeof classificationPhases)[number] | "complete";

function ClassificationStageRail({ phase }: Readonly<{ phase: ClassificationPhase }>) {
  const activeIndex = phase === "complete" ? classificationPhases.length : classificationPhases.indexOf(phase);
  const stages = [
    { label: "1 · Follow a rule", detail: "Candy" },
    { label: "2 · Choose rules", detail: "Buttons" },
    { label: "3 · Apply rules", detail: "Living things" },
    { label: "Why classify?", detail: "Big idea" },
  ] as const;

  return (
    <ol className="sort-stage-rail" aria-label="Classification challenge stages">
      {stages.map((stage, index) => (
        <li key={stage.label} data-current={index === activeIndex} data-complete={index < activeIndex}>
          <span aria-hidden="true">{index < activeIndex ? "✓" : index + 1}</span>
          <strong>{stage.label}</strong>
          <small>{stage.detail}</small>
        </li>
      ))}
    </ol>
  );
}

function SoundToggle({ muted, onToggle }: Readonly<{ muted: boolean; onToggle: () => void }>) {
  return (
    <button
      className="mrs-sound-toggle"
      type="button"
      aria-pressed={muted}
      onClick={onToggle}
      data-control-id="GAME-AUDIO:3.1.2"
    >
      <span aria-hidden="true">{muted ? "×" : "♫"}</span>
      {muted ? "Sound off" : "Sound on"}
    </button>
  );
}

function CandyVisual({ id }: Readonly<{ id: CandyId }>) {
  const candy = CANDY_ASSORTMENT.find((item) => item.id === id)!;
  return (
    <span
      className="candy-visual"
      data-colour={candy.colour}
      data-size={candy.size}
      data-shape={candy.shape}
      aria-hidden="true"
    >
      <i>{candy.symbol}</i>
    </span>
  );
}

export function ClassificationSortingGame() {
  const [phase, setPhase] = useState<ClassificationPhase>("candy");
  const [candyRoundIndex, setCandyRoundIndex] = useState(0);
  const [candyAssignments, setCandyAssignments] = useState<Partial<Record<CandyId, CandySortGroupId>>>({});
  const [wrongCandy, setWrongCandy] = useState<CandyId | null>(null);
  const [buttonCriteria, setButtonCriteria] = useState<readonly ButtonCriterionId[]>([]);
  const [buttonChecked, setButtonChecked] = useState(false);
  const [activeLivingRound, setActiveLivingRound] = useState<LivingSortRoundId>("size");
  const [livingCompleted, setLivingCompleted] = useState<readonly LivingSortRoundId[]>([]);
  const [livingAssignments, setLivingAssignments] = useState<Partial<Record<LivingSortSpecimenId, LivingSortGroupId>>>({});
  const [wrongLiving, setWrongLiving] = useState<LivingSortSpecimenId | null>(null);
  const [benefits, setBenefits] = useState<readonly ClassificationGameBenefitId[]>([]);
  const [benefitsChecked, setBenefitsChecked] = useState(false);
  const [feedback, setFeedback] = useState("Start with size. The rule is stated for you.");
  const audio = useGameAudio();

  const candyRound = CANDY_SORT_ROUNDS[candyRoundIndex]!;
  const candyComplete = candyRound.itemIds.every((id) => candyAssignments[id]);
  const livingRound = LIVING_SORT_ROUNDS.find((round) => round.id === activeLivingRound)!;
  const livingComplete = livingRound.items.every((item) => livingAssignments[item.id]);

  const replay = () => {
    audio.play("reset");
    setPhase("candy");
    setCandyRoundIndex(0);
    setCandyAssignments({});
    setWrongCandy(null);
    setButtonCriteria([]);
    setButtonChecked(false);
    setActiveLivingRound("size");
    setLivingCompleted([]);
    setLivingAssignments({});
    setWrongLiving(null);
    setBenefits([]);
    setBenefitsChecked(false);
    setFeedback("Start with size. The rule is stated for you.");
  };

  const sortCandy = (candyId: CandyId, groupId: CandySortGroupId) => {
    const candy = CANDY_ASSORTMENT.find((item) => item.id === candyId)!;
    if (!candySortChoiceIsCorrect(candyRound.id, candyId, groupId)) {
      audio.play("wrong");
      setWrongCandy(candyId);
      setFeedback(`Check the ${candyRound.label.toLowerCase()} clue on ${candy.name}. The object did not change—the sorting rule did.`);
      return;
    }

    const next = { ...candyAssignments, [candyId]: groupId };
    setCandyAssignments(next);
    setWrongCandy(null);
    audio.play("success");
    if (candyRound.itemIds.every((id) => next[id])) {
      audio.play("unlock");
      setFeedback(`${candyRound.label} sort complete. The same assortment can be reorganised with a different rule.`);
    } else {
      setFeedback(`${candy.name} matches the ${groupId} group. Keep using the same rule.`);
    }
  };

  const nextCandyRule = () => {
    if (!candyComplete) return;
    if (candyRoundIndex < CANDY_SORT_ROUNDS.length - 1) {
      const nextIndex = candyRoundIndex + 1;
      setCandyRoundIndex(nextIndex);
      setCandyAssignments({});
      setWrongCandy(null);
      setFeedback(`${CANDY_SORT_ROUNDS[nextIndex]!.directive} The candies stay the same; the rule changes.`);
      audio.play("unlock");
      return;
    }

    setPhase("buttons");
    setFeedback("Now you choose the rules. Find at least three observable ways to sort the buttons.");
    audio.play("unlock");
  };

  const toggleButtonCriterion = (id: ButtonCriterionId) => {
    setButtonCriteria((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setButtonChecked(false);
  };

  const checkButtonRules = () => {
    setButtonChecked(true);
    if (!buttonCriteriaAreUseful(buttonCriteria)) {
      audio.play("wrong");
      setFeedback("Choose at least three characteristics that can be observed or measured on these buttons. Remove rules based on missing information or guesses.");
      return;
    }

    audio.play("unlock");
    setPhase("living");
    setActiveLivingRound("size");
    setLivingAssignments({});
    setFeedback("Good classifiers state a useful rule and apply it consistently. Start the living-things stage with size.");
  };

  const sortLiving = (specimenId: LivingSortSpecimenId, groupId: LivingSortGroupId) => {
    const specimen = LIVING_SORT_SPECIMENS.find((item) => item.id === specimenId)!;
    if (!livingSortChoiceIsCorrect(activeLivingRound, specimenId, groupId)) {
      audio.play("wrong");
      setWrongLiving(specimenId);
      setFeedback(`Use the supplied ${livingRound.label.toLowerCase()} fact for ${specimen.name}. This task tests the rule, not what you already know.`);
      return;
    }

    const next = { ...livingAssignments, [specimenId]: groupId };
    setLivingAssignments(next);
    setWrongLiving(null);
    audio.play("success");
    if (livingRound.items.every((item) => next[item.id])) {
      audio.play("unlock");
      setFeedback(`${livingRound.label} sort complete. A different criterion would reorganise these living things again.`);
    } else {
      setFeedback(`${specimen.name} placed using the stated ${livingRound.label.toLowerCase()} fact.`);
    }
  };

  const finishLivingRule = () => {
    if (!livingComplete) return;
    const nextCompleted = [...livingCompleted, activeLivingRound];
    setLivingCompleted(nextCompleted);
    setLivingAssignments({});
    setWrongLiving(null);
    if (nextCompleted.length === LIVING_SORT_ROUNDS.length) {
      setPhase("why");
      setFeedback("You used four different criteria without needing formal biological group names. Now connect the activity to why classification matters.");
      audio.play("unlock");
      return;
    }

    const nextRound = LIVING_SORT_ROUNDS.find((round) => !nextCompleted.includes(round.id))!;
    setActiveLivingRound(nextRound.id);
    setFeedback(`Choose the next lens. Use only the fact printed on each card.`);
    audio.play("unlock");
  };

  const chooseLivingRound = (roundId: LivingSortRoundId) => {
    if (livingCompleted.includes(roundId)) return;
    setActiveLivingRound(roundId);
    setLivingAssignments({});
    setWrongLiving(null);
    const round = LIVING_SORT_ROUNDS.find((item) => item.id === roundId)!;
    setFeedback(`${round.label} selected. One collection can be organised in multiple valid ways when the rule is clear.`);
  };

  const toggleBenefit = (id: ClassificationGameBenefitId) => {
    setBenefits((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
    setBenefitsChecked(false);
  };

  const checkBenefits = () => {
    setBenefitsChecked(true);
    if (!classificationBenefitsAreCorrect(benefits)) {
      audio.play("wrong");
      setFeedback("Look back at all three stages. Classification is useful for organisation, identification, comparison and communication—but useful groupings are not limited to one permanently fixed rule.");
      return;
    }

    audio.play("completion");
    setPhase("complete");
    setFeedback("Classification challenge complete.");
  };

  if (phase === "complete") {
    return (
      <section className="sorting-completion" role="status">
        <SoundToggle muted={audio.muted} onToggle={audio.toggleMuted} />
        <div>
          <p className="eyebrow">Classification challenge complete</p>
          <h2>One collection. Many useful lenses.</h2>
          <p>Classification helps us order and organise the diversity of life, identify living things, compare similarities and differences, and communicate using shared criteria.</p>
        </div>
        <div className="sorting-completion-path" aria-label="Completed classification learning path">
          <span><strong>🍬 Candy</strong><small>followed a stated rule</small></span>
          <i aria-hidden="true">→</i>
          <span><strong>◉ Buttons</strong><small>found several useful rules</small></span>
          <i aria-hidden="true">→</i>
          <span><strong>🌱 Living things</strong><small>applied observable criteria</small></span>
        </div>
        <aside>
          <strong>The big idea</strong>
          <p>The object or organism does not change when the sorting rule changes. A useful classification system states its criteria, applies them consistently and can be shared with other people. Scientific classifications can also be revised when evidence changes.</p>
        </aside>
        <button className="button button-primary" type="button" onClick={replay} data-control-id="GAME-REPLAY:3.1.2">Sort it all again</button>
      </section>
    );
  }

  return (
    <section className="biodiversity-game sorting-game" data-phase={phase} aria-labelledby="sorting-game-title">
      <header className="sorting-console">
        <div>
          <p className="eyebrow">Sort It Out · classification challenge</p>
          <h2 id="sorting-game-title">Learn the rule. Choose the rule. Apply the rule.</h2>
          <p>No formal group knowledge needed—every clue you need is on the screen.</p>
        </div>
        <div className="sorting-console-tools">
          <SoundToggle muted={audio.muted} onToggle={audio.toggleMuted} />
          <strong>
            {phase === "candy" ? `${candyRoundIndex + 1}/4` : phase === "living" ? `${livingCompleted.length}/4` : phase === "why" ? "Final" : "Stage 2"}
            <small>{phase === "candy" ? "candy rules" : phase === "living" ? "living rules complete" : "classification"}</small>
          </strong>
        </div>
      </header>

      <ClassificationStageRail phase={phase} />

      {phase === "candy" && (
        <section className="sorting-stage candy-stage" aria-labelledby="candy-stage-title">
          <div className="sorting-stage-heading">
            <div>
              <p className="eyebrow">Stage 1 · Follow the rule</p>
              <h3 id="candy-stage-title">{candyRound.directive}</h3>
              <p>{candyRound.question}</p>
            </div>
            <span className="sorting-rule-badge">Current rule: <strong>{candyRound.label}</strong></span>
          </div>
          <div className="candy-conveyor" role="region" tabIndex={0} aria-label="Large candy assortment">
            {CANDY_ASSORTMENT.map((candy) => <CandyVisual key={candy.id} id={candy.id} />)}
          </div>
          <div className="sorting-card-grid">
            {candyRound.itemIds.map((id) => {
              const candy = CANDY_ASSORTMENT.find((item) => item.id === id)!;
              const assigned = candyAssignments[id];
              return (
                <article className="sorting-card candy-card" data-wrong={wrongCandy === id} data-complete={Boolean(assigned)} key={id}>
                  <CandyVisual id={id} />
                  <div>
                    <strong>{candy.name}</strong>
                    <small>{candy.size} · {candy.colour} · {candy.shape} · {candy.taste}</small>
                  </div>
                  {assigned
                    ? <p className="sorting-card-success">✓ {candyRound.groups.find((group) => group.id === assigned)?.label}</p>
                    : (
                      <div className="sorting-card-actions" role="group" aria-label={`Sort ${candy.name} by ${candyRound.label}`}>
                        {candyRound.groups.map((group) => (
                          <button type="button" key={group.id} onClick={() => sortCandy(id, group.id)} data-control-id={`GAME-ACTION:3.1.2:candy-${candyRound.id}-${id}-${group.id}`}>{group.label}</button>
                        ))}
                      </div>
                    )}
                </article>
              );
            })}
          </div>
          {candyComplete && (
            <button className="button button-primary sorting-next" type="button" onClick={nextCandyRule} data-control-id={`GAME-ACTION:3.1.2:candy-next-${candyRound.id}`}>
              {candyRoundIndex === CANDY_SORT_ROUNDS.length - 1 ? "Move to the button challenge" : "Change the sorting rule"}
            </button>
          )}
        </section>
      )}

      {phase === "buttons" && (
        <section className="sorting-stage button-stage" aria-labelledby="button-stage-title">
          <div className="sorting-stage-heading">
            <div>
              <p className="eyebrow">Stage 2 · You choose the rules</p>
              <h3 id="button-stage-title">How many useful ways could you sort these buttons?</h3>
              <p>Select at least three characteristics that are visible or measurable. There is more than one good answer.</p>
            </div>
            <span className="sorting-rule-badge"><strong>{buttonCriteria.length}</strong> rules selected</span>
          </div>
          <div className="button-assortment" role="region" tabIndex={0} aria-label="Assortment of buttons">
            {BUTTON_ASSORTMENT.map((button) => (
              <span
                className="button-piece"
                data-colour={button.colour}
                data-size={button.size}
                data-shape={button.shape}
                data-holes={button.holes}
                data-material={button.material}
                key={button.id}
                title={`${button.colour}, ${button.size}, ${button.shape}, ${button.holes} holes, ${button.material}`}
              >
                <i /><i /><i /><i />
                <span className="visually-hidden">{button.colour}, {button.size}, {button.shape}, {button.holes} holes, {button.material}</span>
              </span>
            ))}
          </div>
          <fieldset className="rule-choice-grid" data-checked={buttonChecked}>
            <legend>Which rules could another person use consistently?</legend>
            {BUTTON_SORT_CRITERIA.map((criterion) => (
              <label key={criterion.id} data-selected={buttonCriteria.includes(criterion.id)}>
                <input type="checkbox" checked={buttonCriteria.includes(criterion.id)} onChange={() => toggleButtonCriterion(criterion.id)} data-control-id={`GAME-ACTION:3.1.2:button-rule-${criterion.id}`} />
                <span><strong>{criterion.label}</strong><small>{criterion.example}</small></span>
              </label>
            ))}
          </fieldset>
          <button className="button button-primary sorting-next" type="button" onClick={checkButtonRules} data-control-id="GAME-ACTION:3.1.2:button-check">Use these sorting rules</button>
        </section>
      )}

      {phase === "living" && (
        <section className="sorting-stage living-sort-stage" aria-labelledby="living-stage-title">
          <div className="sorting-stage-heading">
            <div>
              <p className="eyebrow">Stage 3 · Apply the idea to living things</p>
              <h3 id="living-stage-title">{livingRound.prompt}</h3>
              <p>Use the supplied card fact. You are sorting familiar living things—not naming formal biological groups.</p>
            </div>
            <span className="sorting-rule-badge">Current rule: <strong>{livingRound.label}</strong></span>
          </div>
          <div className="living-rule-picker" role="group" aria-label="Choose a living-things sorting rule">
            {LIVING_SORT_ROUNDS.map((round, index) => (
              <button
                type="button"
                key={round.id}
                disabled={livingCompleted.includes(round.id) || (livingCompleted.length === 0 && index !== 0)}
                aria-pressed={activeLivingRound === round.id && !livingCompleted.includes(round.id)}
                onClick={() => chooseLivingRound(round.id)}
                data-control-id={`GAME-ACTION:3.1.2:living-rule-${round.id}`}
              >
                <span>{livingCompleted.includes(round.id) ? "✓" : index + 1}</span>
                <strong>{round.label}</strong>
              </button>
            ))}
          </div>
          <div className="sorting-card-grid living-card-grid">
            {livingRound.items.map((roundItem) => {
              const specimen = LIVING_SORT_SPECIMENS.find((item) => item.id === roundItem.id)!;
              const assigned = livingAssignments[specimen.id];
              return (
                <article className="sorting-card living-sort-card" data-wrong={wrongLiving === specimen.id} data-complete={Boolean(assigned)} key={specimen.id}>
                  <span className="living-symbol" aria-hidden="true">{specimen.symbol}</span>
                  <div><strong>{specimen.name}</strong><small>{roundItem.fact}</small></div>
                  {assigned
                    ? <p className="sorting-card-success">✓ {livingRound.groups.find((group) => group.id === assigned)?.label}</p>
                    : (
                      <div className="sorting-card-actions" role="group" aria-label={`Sort ${specimen.name} by ${livingRound.label}`}>
                        {livingRound.groups.map((group) => (
                          <button type="button" key={group.id} onClick={() => sortLiving(specimen.id, group.id)} data-control-id={`GAME-ACTION:3.1.2:living-${livingRound.id}-${specimen.id}-${group.id}`}>{group.label}</button>
                        ))}
                      </div>
                    )}
                </article>
              );
            })}
          </div>
          {livingComplete && (
            <button className="button button-primary sorting-next" type="button" onClick={finishLivingRule} data-control-id={`GAME-ACTION:3.1.2:living-next-${livingRound.id}`}>
              {livingCompleted.length === LIVING_SORT_ROUNDS.length - 1 ? "Explain why classification matters" : "Choose another sorting rule"}
            </button>
          )}
        </section>
      )}

      {phase === "why" && (
        <section className="sorting-stage why-stage" aria-labelledby="why-stage-title">
          <div className="sorting-stage-heading">
            <div>
              <p className="eyebrow">Final challenge · Discuss the importance</p>
              <h3 id="why-stage-title">What did classification help you do?</h3>
              <p>Select every conclusion supported by the candy, button and living-things stages.</p>
            </div>
          </div>
          <div className="classification-benefit-grid" data-checked={benefitsChecked}>
            {CLASSIFICATION_GAME_BENEFITS.map((benefit) => (
              <label key={benefit.id} data-selected={benefits.includes(benefit.id)}>
                <input type="checkbox" checked={benefits.includes(benefit.id)} onChange={() => toggleBenefit(benefit.id)} data-control-id={`GAME-ACTION:3.1.2:benefit-${benefit.id}`} />
                <span>{benefit.label}</span>
              </label>
            ))}
          </div>
          <button className="button button-primary sorting-next" type="button" onClick={checkBenefits} data-control-id="GAME-ACTION:3.1.2:benefits-check">Check the big idea</button>
        </section>
      )}

      <p className="sorting-feedback" role="status" aria-live="polite" aria-atomic="true">{feedback}</p>
      <button className="sorting-reset" type="button" onClick={replay} data-control-id="GAME-REPLAY:3.1.2">Reset classification challenge</button>
    </section>
  );
}
