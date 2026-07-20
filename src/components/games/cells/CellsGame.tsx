"use client";

import { useState, type ReactNode } from "react";
import { assessScaleOrder } from "@/src/science/cells/theory-scale-engine";
import { ORGANELLES } from "@/src/science/cells/organelles-engine";
import { CELL_HIERARCHIES } from "@/src/science/cells/organisation-engine";
import { SPECIALISED_CELLS } from "@/src/science/cells/specialisation-engine";
import {
  CELL_COMPARISON_STRUCTURES,
  CELL_PROCESS_MODELS,
  CELLS_GAME_CODES,
  COMMON_CELL_STRUCTURES,
  INITIAL_SCALE_ORDER,
  SCALE_LABELS,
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
  const next = COMMON_CELL_STRUCTURES[dockedIds.length];
  const complete = dockedIds.length === COMMON_CELL_STRUCTURES.length;
  const replay = () => setDockedIds([]);

  return <VisualGameFrame code={code} title="Cell docking bay" instructions="Dock each shared structure. Every successful docking appears in both selected cell models." complete={complete} replay={replay} status={complete ? "Both models now show the selected shared structures. Selected models do not claim every structure is visible in every real cell." : `${dockedIds.length} shared structures docked`}>
    <div className="cell-model-pair" aria-label="Plant and animal cell docking models">
      <CellModel title="Plant model" structures={dockedIds} />
      <CellModel title="Animal model" structures={dockedIds} />
    </div>
    {!complete && next && <button type="button" className="game-dock-control" data-control-id={`GAME-ACTION:${code}:dock-${next.id}`} onClick={() => setDockedIds((current) => [...current, next.id])}>
      <span>Dock shared structure</span><strong>{next.label}</strong><small>into both models</small>
    </button>}
  </VisualGameFrame>;
}

function OrganelleOperations() {
  const code = "3.2.3" as const;
  const [activeIds, setActiveIds] = useState<readonly string[]>([]);
  const complete = activeIds.length === ORGANELLES.length;
  const activate = (id: string) => setActiveIds((current) => current.includes(id) ? current : [...current, id]);

  return <VisualGameFrame code={code} title="Organelle operations" instructions="Activate the five stations and watch the cell systems come online. Each station has one bounded introductory role." complete={complete} replay={() => setActiveIds([])} status={complete ? "All five declared organelle functions are operating in the introductory model." : `${activeIds.length} of ${ORGANELLES.length} stations operating`}>
    <div className="organelle-core" data-complete={complete} aria-label="Cell operations core">
      <span>Cell systems</span><strong>{activeIds.length === 0 ? "standby" : complete ? "coordinated" : "coming online"}</strong>
    </div>
    <div className="organelle-station-grid">
      {ORGANELLES.map((organelle) => {
        const active = activeIds.includes(organelle.id);
        return <button type="button" key={organelle.id} className="organelle-station" aria-pressed={active} data-control-id={`GAME-ACTION:${code}:activate-${organelle.id}`} onClick={() => activate(organelle.id)}>
          <strong>{organelle.label}</strong><span>{active ? organelle.function : "Activate this station"}</span>
        </button>;
      })}
    </div>
  </VisualGameFrame>;
}

function DifferenceScanner() {
  const code = "3.2.4" as const;
  const [scannedIds, setScannedIds] = useState<readonly string[]>([]);
  const next = CELL_COMPARISON_STRUCTURES[scannedIds.length];
  const complete = scannedIds.length === CELL_COMPARISON_STRUCTURES.length;
  const plantIds = CELL_COMPARISON_STRUCTURES.filter((item) => scannedIds.includes(item.id) && item.occurrence !== "both").map((item) => item.id);

  return <VisualGameFrame code={code} title="Same, different, maybe" instructions="Run the scanner over each declared structure. It projects shared structures to both models and plant-model structures only where the selected models support them." complete={complete} replay={() => setScannedIds([])} status={complete ? "Comparison scan complete. The selected diagrams show a bounded comparison, not universal cell shapes or visibility." : `${scannedIds.length} of ${CELL_COMPARISON_STRUCTURES.length} structures scanned`}>
    <div className="cell-model-pair" aria-label="Live plant and animal comparison">
      <CellModel title="Plant model" structures={[...scannedIds, ...plantIds]} />
      <CellModel title="Animal model" structures={scannedIds.filter((id) => CELL_COMPARISON_STRUCTURES.find((item) => item.id === id)?.occurrence === "both")} />
    </div>
    {!complete && next && <button type="button" className="game-dock-control" data-control-id={`GAME-ACTION:${code}:scan-${next.id}`} onClick={() => setScannedIds((current) => [...current, next.id])}>
      <span>Scan declared structure</span><strong>{next.label}</strong><small>{next.occurrence === "both" ? "projects to both models" : "projects to plant model"}</small>
    </button>}
  </VisualGameFrame>;
}

function EnergyExchange() {
  const code = "3.2.6" as const;
  const [routedIds, setRoutedIds] = useState<readonly string[]>([]);
  const complete = routedIds.length === CELL_PROCESS_MODELS.length;
  const route = (id: string) => setRoutedIds((current) => current.includes(id) ? current : [...current, id]);

  return <VisualGameFrame code={code} title="Organelle energy exchange" instructions="Run the two linked organelle processes. Follow matter into and out of each process while keeping energy transfer separate." complete={complete} replay={() => setRoutedIds([])} status={complete ? "Both routes are active: matter is tracked separately from energy transfer, and mitochondria do not create energy." : `${routedIds.length} of 2 process routes active`}>
    <div className="process-route-grid">
      {CELL_PROCESS_MODELS.map((process) => {
        const active = routedIds.includes(process.id);
        return <button type="button" className="process-route" key={process.id} aria-pressed={active} data-control-id={`GAME-ACTION:${code}:route-${process.id}`} onClick={() => route(process.id)}>
          <strong>{process.label}</strong>
          <span className="process-route-location">{process.location} · {process.appliesTo}</span>
          <span className="process-route-flow">{active ? `${process.inputs.join(" + ")} → ${process.outputs.join(" + ")}` : "Tap to route this process"}</span>
          {active && <small>{process.energy}</small>}
        </button>;
      })}
    </div>
  </VisualGameFrame>;
}

function CellTeamRescue() {
  const code = "3.2.8" as const;
  const [deployedIds, setDeployedIds] = useState<readonly string[]>([]);
  const complete = deployedIds.length === SPECIALISED_CELLS.length;
  const deploy = (id: string) => setDeployedIds((current) => current.includes(id) ? current : [...current, id]);

  return <VisualGameFrame code={code} title="Cell team rescue" instructions="Deploy the selected specialised cells. Their different jobs work together; no one cell performs every organism function." complete={complete} replay={() => setDeployedIds([])} status={complete ? "The selected plant and animal cell teams are sharing their specialised jobs." : `${deployedIds.length} of ${SPECIALISED_CELLS.length} specialist cells deployed`}>
    <div className="cell-team-board" aria-label="Specialised-cell team board">
      {SPECIALISED_CELLS.map((cell) => {
        const deployed = deployedIds.includes(cell.id);
        return <button type="button" className="cell-team-card" key={cell.id} aria-pressed={deployed} data-control-id={`GAME-ACTION:${code}:deploy-${cell.id}`} onClick={() => deploy(cell.id)}>
          <strong>{cell.label}</strong><span>{deployed ? cell.function : "Deploy to the multicellular team"}</span>
          {deployed && <small>{cell.feature}</small>}
        </button>;
      })}
    </div>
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
  const complete = tunedIds.length === SPECIALISED_CELLS.length;
  const tune = (id: string) => setTunedIds((current) => current.includes(id) ? current : [...current, id]);

  return <VisualGameFrame code={code} title="Shape lab" instructions="Tune each declared structural feature and watch the corresponding case-specific function come online. Features support functions; cells did not acquire them because they needed to." complete={complete} replay={() => setTunedIds([])} status={complete ? "All declared structure–function links are tuned. These are case-specific models, not universal rules." : `${tunedIds.length} of ${SPECIALISED_CELLS.length} feature links tuned`}>
    <div className="shape-lab-grid" aria-label="Structure and function tuning lab">
      {SPECIALISED_CELLS.map((cell) => {
        const tuned = tunedIds.includes(cell.id);
        return <button type="button" className="shape-lab-card" key={cell.id} aria-pressed={tuned} data-control-id={`GAME-ACTION:${code}:tune-${cell.id}`} onClick={() => tune(cell.id)}>
          <strong>{cell.label}</strong><span>{tuned ? cell.feature : "Tune the declared feature"}</span><small>{tuned ? cell.function : "Function waits for the model feature"}</small>
        </button>;
      })}
    </div>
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
