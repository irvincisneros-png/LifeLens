import type { ReactNode } from "react";
import Link from "next/link";
import type { ReleasedOutcome } from "@/src/outcomes/catalogue";

export function MiniGameShell({ outcome, children }: Readonly<{ outcome: ReleasedOutcome; children: ReactNode }>) {
  return (
    <div className="page-shell mini-game-page">
      <header className="mini-game-intro">
        <div>
          <p className="eyebrow">Outcome {outcome.code} · {outcome.duration}</p>
          <h1 tabIndex={-1} data-route-heading>{outcome.gameTitle}</h1>
          <p className="mini-game-lede">{outcome.gameSummary}</p>
        </div>
        <aside className="mini-game-mission" aria-label="Mission focus">
          <span>Mission</span>
          <strong>{outcome.focus}</strong>
        </aside>
      </header>

      <section className="mini-game-stage" aria-label={`${outcome.gameTitle} play area`}>
        {children}
      </section>

      <section className="mini-game-after" aria-labelledby="mini-game-after-title">
        <div>
          <p className="eyebrow">Go further when your teacher asks</p>
          <h2 id="mini-game-after-title">Play first. Investigate deeper second.</h2>
          <p>The round is a lesson companion, not a grade or a claim that you have completed the whole outcome.</p>
        </div>
        <Link className="button button-secondary" href={outcome.deepPath} data-control-id={`GAME-DEEPER:${outcome.code}`}>
          {outcome.deepLabel}
        </Link>
      </section>

      <p className="mini-game-boundary"><strong>Model boundary:</strong> {outcome.boundary}</p>
    </div>
  );
}
