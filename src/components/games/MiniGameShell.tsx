import type { ReactNode } from "react";
import Link from "next/link";
import type { ReleasedOutcome } from "@/src/outcomes/catalogue";

const MINI_GAME_HOOKS: Partial<Readonly<Record<ReleasedOutcome["code"], string>>> = {
  "3.1.1": "Seven life processes. Fifteen organism examples. Power the full MRS GREN chain.",
  "3.1.2": "Candy, buttons and familiar living things. Discover how a clear sorting rule turns a mixed collection into useful groups.",
  "3.1.3": "Seven nested ranks. Four detailed animals. Forge one precise scientific identity.",
};

export function MiniGameShell({ outcome, children }: Readonly<{ outcome: ReleasedOutcome; children: ReactNode }>) {
  const miniGameHook = MINI_GAME_HOOKS[outcome.code];
  const miniGameOnly = Boolean(miniGameHook);

  return (
    <div className="page-shell mini-game-page" data-game-first={miniGameOnly || undefined}>
      <header className={miniGameOnly ? "mini-game-intro mini-game-intro-first" : "mini-game-intro"}>
        <div>
          <p className="eyebrow">Outcome {outcome.code} · {outcome.duration}</p>
          <h1 tabIndex={-1} data-route-heading>{outcome.gameTitle}</h1>
          {!miniGameOnly && <p className="mini-game-lede">{outcome.gameSummary}</p>}
        </div>
        {miniGameOnly ? (
          <p className="mini-game-hook">{miniGameHook}</p>
        ) : (
          <aside className="mini-game-mission" aria-label="Mission focus">
            <span>Mission</span>
            <strong>{outcome.focus}</strong>
          </aside>
        )}
      </header>

      <section className="mini-game-syllabus" aria-label={`Full syllabus outcome ${outcome.code}`}>
        <span>Full syllabus outcome</span>
        <p><strong>{outcome.code}</strong>{outcome.title}</p>
      </section>

      <section className="mini-game-stage" aria-label={`${outcome.gameTitle} play area`}>
        {children}
      </section>

      {!miniGameOnly && (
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
