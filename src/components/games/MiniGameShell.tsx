import type { ReactNode } from "react";
import Link from "next/link";
import type { ReleasedOutcome } from "@/src/outcomes/catalogue";

export function MiniGameShell({ outcome, children }: Readonly<{ outcome: ReleasedOutcome; children: ReactNode }>) {
  const gameFirstPreview = outcome.code === "3.1.1";

  return (
    <div className="page-shell mini-game-page" data-game-first={gameFirstPreview || undefined}>
      <header className={gameFirstPreview ? "mini-game-intro mini-game-intro-first" : "mini-game-intro"}>
        <div>
          <p className="eyebrow">Outcome {outcome.code} · {outcome.duration}</p>
          <h1 tabIndex={-1} data-route-heading>{outcome.gameTitle}</h1>
          {!gameFirstPreview && <p className="mini-game-lede">{outcome.gameSummary}</p>}
        </div>
        {gameFirstPreview ? (
          <p className="mini-game-hook">Seven life processes. Fifteen organism examples. Power the full MRS GREN chain.</p>
        ) : (
          <aside className="mini-game-mission" aria-label="Mission focus">
            <span>Mission</span>
            <strong>{outcome.focus}</strong>
          </aside>
        )}
      </header>

      <section className="mini-game-stage" aria-label={`${outcome.gameTitle} play area`}>
        {children}
      </section>

      {!gameFirstPreview && (
        <>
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
        </>
      )}
    </div>
  );
}
