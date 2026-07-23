import Link from "next/link";
import { releasedOutcomeCatalogue } from "@/src/outcomes/catalogue";

const READY_OUTCOMES = new Set(["3.1.1", "3.1.2", "3.1.3"]);

const READY_VISUALS: Readonly<Record<string, Readonly<{ kind: string; tokens: readonly string[] }>>> = {
  "3.1.1": { kind: "mrs-gren", tokens: "MRS GREN".split("") },
  "3.1.2": { kind: "classification", tokens: ["🍬", "◉", "🌱"] },
  "3.1.3": { kind: "taxonomy", tokens: ["K", "P", "C", "O", "F", "G", "S"] },
};

const catalogueGroups = [
  {
    id: "classification",
    title: "Classification",
    eyebrow: "Living things",
    description: "Recognise life processes, organise living things and investigate how organisms are identified.",
    includes: (code: string) => code.startsWith("3.1."),
  },
  {
    id: "cells",
    title: "Cells",
    eyebrow: "Cells and microscopy",
    description: "Explore cell structures, processes, specialisation and the evidence revealed by microscopes.",
    includes: (code: string) => code.startsWith("3.2."),
  },
  {
    id: "in-context",
    title: "In Context",
    eyebrow: "Bring the ideas together",
    description: "Apply classification and the characteristics of living things to a researched organism.",
    includes: (code: string) => code.startsWith("3.3."),
  },
] as const;

export function GameLobby() {
  return (
    <div className="page-shell game-lobby">
      <header className="game-lobby-intro">
        <div className="game-lobby-intro-copy">
          <p className="eyebrow">Outcome mini-games · no login</p>
          <h1 tabIndex={-1} data-route-heading>Three games are ready. More are on the way.</h1>
          <p>Power MRS GREN, learn how classification works in Sort It Out, then build a complete taxonomy. The remaining outcome games stay visible while they are being developed.</p>
        </div>
        <aside className="game-lobby-release-panel" aria-label="Mini-game release status">
          <div className="game-lobby-release-count"><strong>3</strong><span>ready now</span></div>
          <div className="game-lobby-release-track" aria-hidden="true"><span /></div>
          <p><strong>15 in development</strong><br />Every outcome keeps its place in the catalogue.</p>
        </aside>
      </header>

      {catalogueGroups.map((group) => {
        const games = releasedOutcomeCatalogue.filter((item) => group.includes(item.code));
        return (
          <section className="game-lobby-group" aria-labelledby={`game-category-${group.id}`} key={group.id}>
            <div className="game-lobby-group-heading">
              <div>
                <p className="eyebrow">{group.eyebrow} · {games.length} outcomes</p>
                <h2 id={`game-category-${group.id}`}>{group.title}</h2>
              </div>
              <p>{group.description}</p>
            </div>
            <div className="game-lobby-grid">
              {games.map((game) => {
                const isReady = READY_OUTCOMES.has(game.code);
                const readyVisual = READY_VISUALS[game.code];
                const titleId = `game-title-${game.code.replaceAll(".", "-")}`;
                const statusId = `game-status-${game.code.replaceAll(".", "-")}`;

                return (
                  <article
                    className="game-launch-card"
                    data-game-code={game.code}
                    data-game-status={isReady ? "ready" : "tba"}
                    aria-labelledby={titleId}
                    aria-describedby={isReady ? undefined : statusId}
                    key={game.code}
                  >
                    <div className="game-launch-number" aria-hidden="true">{game.code}</div>
                    <div className="game-launch-copy">
                      <p className="eyebrow">Outcome {game.code} · {game.duration}</p>
                      <h3 id={titleId}>{isReady ? game.gameTitle : game.title}</h3>
                      <p>{isReady ? game.title : "Visual mini-game in development."}</p>
                    </div>

                    {isReady ? (
                      <div className="game-launch-ready">
                        <div className="game-ready-visual" data-ready-visual={readyVisual?.kind} aria-hidden="true">
                          {(readyVisual?.tokens ?? []).map((letter, index) => letter === " "
                            ? <span className="game-ready-gap" key={`gap-${index}`} />
                            : <span key={`${letter}-${index}`}>{letter}</span>)}
                        </div>
                        <p className="game-ready-status"><span aria-hidden="true">●</span> Ready now</p>
                        <Link className="game-launch-link" href={game.playPath} data-control-id={`GAME-LAUNCH:${game.code}`}>
                          Play {game.gameTitle}<span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    ) : (
                      <p className="game-tba-status" id={statusId} role="status">
                        <span aria-hidden="true">TBA</span>
                        <strong>In development</strong>
                        <small>Not available yet</small>
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
