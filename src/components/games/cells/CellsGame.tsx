"use client";

import { useState, type ReactNode } from "react";
import { assessScaleOrder } from "@/src/science/cells/theory-scale-engine";
import { ORGANELLES } from "@/src/science/cells/organelles-engine";
import { CELL_HIERARCHIES } from "@/src/science/cells/organisation-engine";
import { SPECIALISED_CELLS } from "@/src/science/cells/specialisation-engine";
import {
  CELL_COMPARISON_STRUCTURES,
  CELL_COMPARISON_SORT_TOKENS,
  CELL_PROCESS_DECISIONS,
  CELLS_GAME_CODES,
  COMMON_CELL_STRUCTURES,
  INITIAL_SCALE_ORDER,
  SCALE_LABELS,
  SPECIALIST_FEATURE_OPTIONS,
  SPECIALIST_JOB_OPTIONS,
  featureLabel,
  isCellsGameCode,
  moveItem,
  type CellsGameCode,
} from "@/src/games/cells/outcome-games";

export type { CellsGameCode } from "@/src/games/cells/outcome-games";

export function CellsGame({ code }: Readonly<{ code: CellsGameCode }>) {
  if (!isCellsGameCode(code)) return null;

  switch (code) {
    case "3.2.1": return <ScaleDiveGame />;
    case "3.2.2": return <CellDockingBay />;
    case "3.2.3": return <OrganelleOperations />;
    case "3.2.4": return <DifferenceScanner />;
    case "3.2.6": return <EnergyExchange />;
    case "3.2.8": return <CellTeamRescue />;
    case "3.2.9": return <OrganisationStackGame />;
    case "3.2.10": return <ShapeLab />;
  }
}

function ScaleDiveGame() {
  const code = "3.2.1" as const;
  const [order, setOrder] = useState(INITIAL_SCALE_ORDER);
  const [scaleReady, setScaleReady] = useState(false);
  const [repaired, setRepaired] = useState(false);
  const [feedback, setFeedback] = useState("Arrange the selected model from the whole organism down to a structure inside a cell.");
  const complete = scaleReady && repaired;

  const replay = () => {
    setOrder(INITIAL_SCALE_ORDER);
    setScaleReady(false);
    setRepaired(false);
    setFeedback("Scale dive reset. Arrange all four levels again.");
  };

  return (
    <section className="game-mechanic cells-game cells-game-scale" aria-labelledby="game-3-2-1-title">
      <GameHeading id="game-3-2-1-title" title="Cell theory voyage" instructions="First make the containment journey. Then repair a tissue with a new cell that comes from an existing cell." />
      <ol className="game-stack" aria-label="Current scale order">
        {order.map((item, index) => (
          <li className={`game-token game-token-${item}`} key={item}>
            <strong>{SCALE_LABELS[item]}</strong>
            <span className="game-token-note">
              {item === "organism" && "whole living example"}
              {item === "tissue" && "group of cells"}
              {item === "cell" && "basic unit of living things"}
              {item === "mitochondrion" && "structure inside many cells"}
            </span>
            <span className="game-token-actions">
              <button type="button" disabled={index === 0 || scaleReady} aria-label={`Move ${SCALE_LABELS[item]} earlier`} data-control-id={`GAME-ACTION:${code}:move-${item}-earlier`} onClick={() => setOrder(moveItem(order, index, -1) as typeof order)}>Earlier</button>
              <button type="button" disabled={index === order.length - 1 || scaleReady} aria-label={`Move ${SCALE_LABELS[item]} later`} data-control-id={`GAME-ACTION:${code}:move-${item}-later`} onClick={() => setOrder(moveItem(order, index, 1) as typeof order)}>Later</button>
            </span>
          </li>
        ))}
      </ol>
      {!scaleReady && <button type="button" data-control-id={`GAME-ACTION:${code}:check-scale`} onClick={() => {
        const result = assessScaleOrder({ order });
        setScaleReady(result.ok);
        setFeedback(result.ok ? "Containment mapped. Now use an existing cell to repair the tissue." : result.messages[0] ?? "The scale order needs another look.");
      }}>Map the scale journey</button>}

      {scaleReady && <div className="cell-theory-repair" aria-label="Tissue repair model">
        <div className="cell-theory-tissue" data-repaired={repaired}>
          <span className="theory-cell">existing cell</span>
          <span className="theory-cell">existing cell</span>
          {repaired ? <span className="theory-cell theory-cell-new">new cell</span> : <span className="theory-gap">repair gap</span>}
          <span className="theory-cell">existing cell</span>
        </div>
        {!repaired && <button type="button" className="button button-primary" data-control-id={`GAME-ACTION:${code}:divide-existing-cell`} onClick={() => { setRepaired(true); setFeedback("Repair complete: an existing cell divided, producing a new cell that joins the tissue."); }}>Divide an existing cell to repair the tissue</button>}
        <ul className="cell-theory-checklist" aria-label="Cell theory ideas shown">
          <li data-complete={scaleReady}>Living things are cellular.</li>
          <li data-complete={scaleReady}>Cells are the basic unit of living things.</li>
          <li data-complete={repaired}>New cells arise from existing cells.</li>
        </ul>
      </div>}
      <ReplayButton code={code} onReplay={replay} />
      <GameStatus complete={complete}>{complete ? "Cell theory voyage complete: cellular organisation, basic units and new cells from existing cells are all visible in the model." : feedback}</GameStatus>
    </section>
  );
}

function CellDockingBay() {
  const code = "3.2.2" as const;
  const [dockedIds, setDockedIds] = useState<readonly string[]>([]);
  const [feedback, setFeedback] = useState("Choose where the first structure belongs in these selected models.");
  const next = CELL_COMPARISON_STRUCTURES.find((structure) => !dockedIds.includes(structure.id));
  const complete = dockedIds.length === CELL_COMPARISON_STRUCTURES.length;
  const place = (destination: "both" | "plant-model") => {
    if (!next) return;
    const correct = next.occurrence === (destination === "both" ? "both" : "plant-model");
    if (!correct) {
      setFeedback(`${next.label} does not go ${destination === "both" ? "in both selected models" : "only in the plant model"}. Keep the token on the dock and use the comparison evidence.`);
      return;
    }
    setDockedIds((current) => [...current, next.id]);
    setFeedback(`${next.label} docked. The cell-model board has changed.`);
  };
  const replay = () => { setDockedIds([]); setFeedback("Dock reset. Choose a destination for each structure again."); };
  const animalIds = dockedIds.filter((id) => COMMON_CELL_STRUCTURES.some((structure) => structure.id === id));

  return <VisualGameFrame code={code} title="Cell docking bay" instructions="Place each token into both selected models or the selected plant model only. A misplaced token stays on the dock." complete={complete} replay={replay} status={complete ? "Comparison complete: shared tokens appear in both selected models and plant-model tokens appear only in the plant model." : feedback}>
    <div className="cell-model-pair" aria-label="Plant and animal cell docking models">
      <CellModel title="Plant model" structures={dockedIds} />
      <CellModel title="Animal model" structures={animalIds} />
    </div>
    {!complete && next && <div className="game-dock-control" aria-label={`Structure token ${next.label}`}>
      <span>Structure token waiting</span><strong>{next.label}</strong><small>Choose its destination below</small>
    </div>}
    {!complete && next && <div className="cell-destination-controls" aria-label={`Destinations for ${next.label}`}>
      <button type="button" data-control-id={`GAME-ACTION:${code}:place-${next.id}-both`} onClick={() => place("both")}>Place in both selected models</button>
      <button type="button" data-control-id={`GAME-ACTION:${code}:place-${next.id}-plant`} onClick={() => place("plant-model")}>Place in plant model only</button>
    </div>}
  </VisualGameFrame>;
}

function OrganelleOperations() {
  const code = "3.2.3" as const;
  const [activeIds, setActiveIds] = useState<readonly string[]>([]);
  const [feedback, setFeedback] = useState("Read the cell event, then select the structure that performs the stated role.");
  const next = ORGANELLES.find((organelle) => !activeIds.includes(organelle.id));
  const complete = activeIds.length === ORGANELLES.length;
  const respond = (id: string) => {
    if (!next) return;
    if (id !== next.id) {
      const selected = ORGANELLES.find((organelle) => organelle.id === id)!;
      setFeedback(`${selected.label} is not the best response to this event. Its introductory role is: ${selected.function}`);
      return;
    }
    setActiveIds((current) => [...current, id]);
    setFeedback(`${next.label} responded and the event is now shown on the cell board.`);
  };
  const replay = () => { setActiveIds([]); setFeedback("Operations reset. Respond to each cell event again."); };

  return <VisualGameFrame code={code} title="Organelle operations" instructions="Respond to each cell event by choosing the structure whose introductory function fits. Wrong responses do not activate the board." complete={complete} replay={replay} status={complete ? "All five declared organelle functions are operating in the introductory model." : feedback}>
    <div className="organelle-core" data-complete={complete} aria-label="Cell operations core">
      <span>Cell systems</span><strong>{activeIds.length === 0 ? "standby" : complete ? "coordinated" : "responding"}</strong>
    </div>
    <ul className="organelle-event-board" aria-label="Events answered on the cell board">
      {activeIds.length ? activeIds.map((id) => <li key={id}>{ORGANELLES.find((organelle) => organelle.id === id)?.label} online</li>) : <li>No event has been answered yet.</li>}
    </ul>
    {next && <section className="organelle-event" aria-label="Current cell event"><h3>Cell event</h3><p>{next.function}</p></section>}
    <div className="organelle-station-grid">
      {ORGANELLES.map((organelle) => {
        const active = activeIds.includes(organelle.id);
        return <button type="button" key={organelle.id} className="organelle-station" aria-label={organelle.label} aria-pressed={active} disabled={complete} data-control-id={`GAME-ACTION:${code}:respond-${organelle.id}`} onClick={() => respond(organelle.id)}>
          <strong>{organelle.label}</strong><span>{active ? "Event answered" : "Choose for this event"}</span>
        </button>;
      })}
    </div>
  </VisualGameFrame>;
}

function DifferenceScanner() {
  const code = "3.2.4" as const;
  const [sorted, setSorted] = useState<Readonly<Record<string, string>>>({});
  const [chloroplastPlaced, setChloroplastPlaced] = useState(false);
  const [feedback, setFeedback] = useState("Sort each comparison token using only the selected teaching register.");
  const next = CELL_COMPARISON_SORT_TOKENS.find((token) => !sorted[token.id]);
  const sortedComplete = !next;
  const complete = sortedComplete && chloroplastPlaced;
  const sort = (zone: string) => {
    if (!next) return;
    if (zone !== next.zone) { setFeedback(`${next.label} is not supported by that zone in this selected comparison. The token has not moved.`); return; }
    setSorted((current) => ({ ...current, [next.id]: zone }));
    setFeedback(`${next.label} sorted into ${zone.replaceAll("-", " ")}.`);
  };
  const replay = () => { setSorted({}); setChloroplastPlaced(false); setFeedback("Scanner reset. Sort the token set again."); };

  return <VisualGameFrame code={code} title="Same, different, maybe" instructions="Sort the selected comparison tokens, including one structure outside this teaching register. Then test a new selected-model scenario." complete={complete} replay={replay} status={complete ? "Comparison scan complete. The selected diagrams show a bounded comparison, and chloroplast support changed with the declared scenario." : feedback}>
    <div className="comparison-zone-board" aria-label="Comparison sorting zones">
      {(["shared", "plant-model", "unsupported"] as const).map((zone) => <section key={zone}><h3>{zone === "shared" ? "Shared" : zone === "plant-model" ? "Plant model" : "Unsupported here"}</h3><ul>{CELL_COMPARISON_SORT_TOKENS.filter((token) => sorted[token.id] === zone).map((token) => <li key={token.id}>{token.label}</li>)}</ul></section>)}
    </div>
    {next && <div className="comparison-sort-control" aria-label={`Sort ${next.label}`}><strong>{next.label}</strong><div>{(["shared", "plant-model", "unsupported"] as const).map((zone) => <button type="button" key={zone} data-control-id={`GAME-ACTION:${code}:sort-${next.id}-${zone}`} onClick={() => sort(zone)}>Sort: {zone === "plant-model" ? "plant model" : zone}</button>)}</div></div>}
    {sortedComplete && !chloroplastPlaced && <section className="chloroplast-scenario" aria-label="Selected-model chloroplast scenario"><h3>New selected-model scenario</h3><p>This board declares a green leaf-cell model and a root-cell model. Only the green leaf-cell model includes a chloroplast in this scenario.</p><button type="button" data-control-id={`GAME-ACTION:${code}:scenario-root`} onClick={() => setFeedback("The root-cell model in this declared scenario does not receive the chloroplast token. The board is unchanged.")}>Place chloroplast in root-cell model</button><button type="button" data-control-id={`GAME-ACTION:${code}:scenario-leaf`} onClick={() => { setChloroplastPlaced(true); setFeedback("Chloroplast placed in the declared green leaf-cell model."); }}>Place chloroplast in green leaf-cell model</button></section>}
    {chloroplastPlaced && <div className="chloroplast-scenario-result" data-complete="true">Green leaf-cell model: chloroplast shown. Root-cell model: no chloroplast shown in this scenario.</div>}
  </VisualGameFrame>;
}

function EnergyExchange() {
  const code = "3.2.6" as const;
  const [routeIndex, setRouteIndex] = useState(0);
  const [stage, setStage] = useState<"inputs" | "outputs" | "energy">("inputs");
  const [feedback, setFeedback] = useState("Build the photosynthesis matter route first. Matter and energy are separate choices.");
  const current = CELL_PROCESS_DECISIONS[routeIndex];
  const complete = routeIndex === CELL_PROCESS_DECISIONS.length;
  const choose = (choice: string) => {
    if (!current) return;
    const expected = stage === "inputs" ? current.inputs : stage === "outputs" ? current.outputs : current.energy;
    if (choice !== expected) { setFeedback(`${stage === "energy" ? "Energy" : "Matter"} route unchanged: “${choice}” is not the correct ${stage} choice for ${current.label}.`); return; }
    if (stage === "inputs") { setStage("outputs"); setFeedback(`Inputs are now entering ${current.label}. Choose its matter outputs.`); return; }
    if (stage === "outputs") { setStage("energy"); setFeedback(`Matter route visible. Now choose the separate energy-transfer statement.`); return; }
    setRouteIndex((index) => index + 1); setStage("inputs"); setFeedback(routeIndex + 1 === CELL_PROCESS_DECISIONS.length ? "Both routes are complete." : "Respiration route unlocked: select its matter inputs.");
  };
  const replay = () => { setRouteIndex(0); setStage("inputs"); setFeedback("Routes reset. Build both matter routes and energy transfers again."); };

  return <VisualGameFrame code={code} title="Organelle energy exchange" instructions="For each process, route matter inputs and outputs, then make a separate energy-transfer decision. A wrong token does not travel." complete={complete} replay={replay} status={complete ? "Both routes are active: matter is tracked separately from energy transfer, and mitochondria do not create energy." : feedback}>
    <div className="process-route-grid" aria-label="Completed process routes">
      {CELL_PROCESS_DECISIONS.map((process, index) => <section className="process-route" key={process.id} data-complete={index < routeIndex}><strong>{process.label}</strong><span className="process-route-location">{process.location} · {process.appliesTo}</span><span className="process-route-flow">{index < routeIndex ? `${process.inputs} → ${process.outputs}` : "Route not yet built"}</span>{index < routeIndex && <small>{process.energy}</small>}</section>)}
    </div>
    {current && <section className="process-choice-board" aria-label={`${current.label} ${stage} choice`}><h3>{current.label}: choose {stage === "energy" ? "energy transfer" : `matter ${stage}`}</h3><p>{current.location} · {current.appliesTo}</p><div>{(stage === "inputs" ? current.inputOptions : stage === "outputs" ? current.outputOptions : current.energyOptions).map((choice) => <button type="button" key={choice} data-control-id={`GAME-ACTION:${code}:${current.id}-${stage}-${choice.replaceAll(" ", "-")}`} onClick={() => choose(choice)}>{choice}</button>)}</div></section>}
  </VisualGameFrame>;
}

function CellTeamRescue() {
  const code = "3.2.8" as const;
  const [deployedIds, setDeployedIds] = useState<readonly string[]>([]);
  const [feedback, setFeedback] = useState("Use the feature evidence to deploy the first specialist to its organism job.");
  const next = SPECIALISED_CELLS.find((cell) => !deployedIds.includes(cell.id));
  const complete = deployedIds.length === SPECIALISED_CELLS.length;
  const deploy = (jobId: string) => {
    if (!next) return;
    if (jobId !== next.id) { setFeedback(`That job does not fit the evidence for ${next.label}: ${next.feature}`); return; }
    setDeployedIds((current) => [...current, next.id]); setFeedback(`${next.label} deployed. Its job has appeared on the organism board.`);
  };
  const replay = () => { setDeployedIds([]); setFeedback("Team reset. Match the evidence to each organism job again."); };

  return <VisualGameFrame code={code} title="Cell team rescue" instructions="Read a specialist’s feature evidence, then deploy it to the job it supports. A mismatched job does not deploy the cell." complete={complete} replay={replay} status={complete ? "The selected plant and animal cell teams are sharing their specialised jobs." : feedback}>
    <div className="cell-team-board" aria-label="Specialised-cell team board">
      {SPECIALISED_CELLS.map((cell) => {
        const deployed = deployedIds.includes(cell.id);
        return <section className="cell-team-card" key={cell.id} data-deployed={deployed}><strong>{cell.label}</strong><span>{deployed ? cell.function : "Job slot unfilled"}</span>{deployed && <small>{cell.feature}</small>}</section>;
      })}
    </div>
    {next && <section className="specialist-deployment" aria-label={`Deploy ${next.label}`}><h3>{next.label}</h3><p>Feature evidence: {next.feature}</p><div>{SPECIALIST_JOB_OPTIONS.map((job) => <button type="button" key={job.id} data-control-id={`GAME-ACTION:${code}:deploy-${next.id}-to-${job.id}`} onClick={() => deploy(job.id)}>{job.label}</button>)}</div></section>}
  </VisualGameFrame>;
}

function OrganisationStackGame() {
  const code = "3.2.9" as const;
  const hierarchy = CELL_HIERARCHIES[0]!;
  const initial = [...hierarchy.chain].reverse();
  const [order, setOrder] = useState<readonly string[]>(initial);
  const [complete, setComplete] = useState(false);
  const [feedback, setFeedback] = useState("Build from one specialised cell to the whole organism.");

  const replay = () => { setOrder(initial); setComplete(false); setFeedback("Organisation stack reset. Build the five levels again."); };

  return <section className="game-mechanic cells-game cells-game-organisation" aria-labelledby="game-3-2-9-title">
    <GameHeading id="game-3-2-9-title" title="Organisation stack" instructions="Arrange the declared example from specialised cell → tissue → organ → organ system → organism." />
    <ol className="game-stack" aria-label="Current organisation chain">
      {order.map((item, index) => <li className="game-token organisation-level" key={item}>
        <span aria-hidden="true" className="game-level-number">{index + 1}</span><strong>{item}</strong>
        <span className="game-token-actions">
          <button type="button" disabled={index === 0 || complete} aria-label={`Move ${item} earlier`} data-control-id={`GAME-ACTION:${code}:move-${index}-earlier`} onClick={() => setOrder(moveItem(order, index, -1))}>Earlier</button>
          <button type="button" disabled={index === order.length - 1 || complete} aria-label={`Move ${item} later`} data-control-id={`GAME-ACTION:${code}:move-${index}-later`} onClick={() => setOrder(moveItem(order, index, 1))}>Later</button>
        </span>
      </li>)}
    </ol>
    <div className="game-actions"><button type="button" disabled={complete} data-control-id={`GAME-ACTION:${code}:check`} onClick={() => {
      const correct = order.every((item, index) => item === hierarchy.chain[index]);
      setComplete(correct);
      setFeedback(correct ? "Round complete. Specialised cells work in tissues; tissues contribute to organs, then organ systems and the organism." : "Not yet. Begin with the specialised cell. A tissue is a group of cells, not an organ.");
    }}>Check organisation stack</button><ReplayButton code={code} onReplay={replay} /></div>
    <GameStatus complete={complete}>{feedback}</GameStatus>
  </section>;
}

function ShapeLab() {
  const code = "3.2.10" as const;
  const [tunedIds, setTunedIds] = useState<readonly string[]>([]);
  const [feedback, setFeedback] = useState("Restore the first cell function by selecting the feature that supports it.");
  const next = SPECIALISED_CELLS.find((cell) => !tunedIds.includes(cell.id));
  const complete = tunedIds.length === SPECIALISED_CELLS.length;
  const options = next ? SPECIALIST_FEATURE_OPTIONS.find((set) => set.cellId === next.id)?.options ?? [] : [];
  const tune = (featureId: string) => {
    if (!next) return;
    if (featureId !== next.featureId) { setFeedback(`${featureLabel(featureId)} does not restore ${next.function.toLowerCase()} in this case model. Function remains offline.`); return; }
    setTunedIds((current) => [...current, next.id]); setFeedback(`${next.feature} restored. ${next.function} is now online in the model.`);
  };
  const replay = () => { setTunedIds([]); setFeedback("Shape lab reset. Restore each case-specific function again."); };

  return <VisualGameFrame code={code} title="Shape lab" instructions="For each case, select the structural feature that restores the stated function. Distractor features leave the function offline." complete={complete} replay={replay} status={complete ? "All declared structure–function links are tuned. These are case-specific models, not universal rules." : feedback}>
    <div className="shape-lab-grid" aria-label="Structure and function tuning lab">
      {SPECIALISED_CELLS.map((cell) => {
        const tuned = tunedIds.includes(cell.id);
        return <section className="shape-lab-card" key={cell.id} data-function-state={tuned ? "online" : "offline"}><strong>{cell.label}</strong><span>{tuned ? cell.feature : "Feature not selected"}</span><small>{tuned ? cell.function : "Function offline"}</small></section>;
      })}
    </div>
    {next && <section className="shape-lab-choice" aria-label={`Restore ${next.label}`}><h3>Restore: {next.function}</h3><p>Select the feature that supports this function in this case.</p><div>{options.map((featureId) => <button type="button" key={featureId} data-control-id={`GAME-ACTION:${code}:tune-${next.id}-${featureId}`} onClick={() => tune(featureId)}>{featureLabel(featureId)}</button>)}</div></section>}
  </VisualGameFrame>;
}

function VisualGameFrame({ code, title, instructions, complete, replay, status, children }: Readonly<{ code: CellsGameCode; title: string; instructions: string; complete: boolean; replay: () => void; status: string; children: ReactNode }>) {
  return <section className="game-mechanic cells-game visual-cells-game" aria-labelledby={`game-${code.replaceAll(".", "-")}-title`}>
    <GameHeading id={`game-${code.replaceAll(".", "-")}-title`} title={title} instructions={instructions} />
    {children}
    <ReplayButton code={code} onReplay={replay} />
    <GameStatus complete={complete}>{status}</GameStatus>
  </section>;
}

function CellModel({ title, structures }: Readonly<{ title: string; structures: readonly string[] }>) {
  const labels = CELL_COMPARISON_STRUCTURES.filter((item) => structures.includes(item.id)).map((item) => item.label);
  return <section className="mini-cell-model" aria-label={`${title} structures`}><h3>{title}</h3><div className="mini-cell-shape" aria-hidden="true"><span /></div><ul>{labels.length ? labels.map((label) => <li key={label}>{label}</li>) : <li>Docking bay clear</li>}</ul></section>;
}

function GameHeading({ id, title, instructions }: Readonly<{ id: string; title: string; instructions: string }>) {
  return <header className="game-mechanic-heading"><h2 id={id}>{title}</h2><p>{instructions}</p></header>;
}

function GameStatus({ complete, children }: Readonly<{ complete: boolean; children: string }>) {
  return <p className={complete ? "game-feedback is-complete" : "game-feedback"} role="status" aria-live="polite">{children}</p>;
}

function ReplayButton({ code, onReplay }: Readonly<{ code: CellsGameCode; onReplay: () => void }>) {
  return <button type="button" className="game-replay" data-control-id={`GAME-REPLAY:${code}`} onClick={onReplay}>Replay</button>;
}

export { CELLS_GAME_CODES };
