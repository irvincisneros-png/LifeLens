import Link from "next/link";
import { releasedOutcomeCatalogue, type OutcomeCategory } from "@/src/outcomes/catalogue";

const categories: readonly OutcomeCategory[] = ["Living world", "Cells", "Microscopy"];

export function GameLobby() {
  return (
    <div className="page-shell game-lobby">
      <header className="game-lobby-intro">
        <div>
          <p className="eyebrow">18 outcome mini-games · no login</p>
          <h1 tabIndex={-1} data-route-heading>Pick an outcome. Start playing.</h1>
          <p>Each short simulation makes one science idea visible. Your teacher can send you straight to the game for today&apos;s lesson.</p>
        </div>
        <div className="game-lobby-orbit" aria-hidden="true"><span /><span /><span /></div>
      </header>

      {categories.map((category) => {
        const games = releasedOutcomeCatalogue.filter((item) => item.category === category);
        return (
          <section className="game-lobby-group" aria-labelledby={`game-category-${category.replaceAll(" ", "-").toLowerCase()}`} key={category}>
            <div className="section-heading">
              <div><p className="eyebrow">{games.length} missions</p><h2 id={`game-category-${category.replaceAll(" ", "-").toLowerCase()}`}>{category}</h2></div>
            </div>
            <div className="game-lobby-grid">
              {games.map((game) => (
                <article className="game-launch-card" key={game.code}>
                  <div className="game-launch-number" aria-hidden="true">{game.code}</div>
                  <p className="eyebrow">Outcome {game.code} · {game.duration}</p>
                  <h3>{game.gameTitle}</h3>
                  <p>{game.gameSummary}</p>
                  {game.availability === "teacher review required" && <span className="game-review-badge">Teacher companion</span>}
                  <Link className="game-launch-link" href={game.playPath} data-control-id={`GAME-LAUNCH:${game.code}`}>Play {game.gameTitle}<span aria-hidden="true">→</span></Link>
                </article>
              ))}
            </div>
          </section>
        );
      })}

      <aside className="worked-example" role="note"><strong>Deliberately absent:</strong> outcome 3.1.7 will not appear until an authorised community context, sources, permission and cultural review are in place.</aside>
    </div>
  );
}
