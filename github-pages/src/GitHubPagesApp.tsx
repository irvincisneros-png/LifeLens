import { useEffect } from "react";
import { LivingWorldGame } from "@/src/components/games/living/LivingWorldGame";
import { releasedOutcomeCatalogue } from "@/src/outcomes/catalogue";

const baseUrl = import.meta.env.BASE_URL;
const readyOutcomes = new Set(["3.1.1", "3.1.2", "3.1.3"]);

const groups = [
  { label: "Classification", prefix: "3.1." },
  { label: "Cells", prefix: "3.2." },
  { label: "In Context", prefix: "3.3." },
] as const;

function SyllabusOutcome({ code, title }: Readonly<{ code: string; title: string }>) {
  return (
    <section className="mini-game-syllabus" aria-label={`Full syllabus outcome ${code}`}>
      <span>Full syllabus outcome</span>
      <p><strong>{code}</strong>{title}</p>
    </section>
  );
}

function Brand() {
  return (
    <a className="brand" href={baseUrl} aria-label="LifeLens mini-games home">
      <span className="brand-mark" aria-hidden="true"><span /></span>
      <span><strong>LifeLens</strong><small>Year 7 science</small></span>
    </a>
  );
}

function Shell({ children, game = false }: Readonly<{ children: React.ReactNode; game?: boolean }>) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header" data-scrolled="true">
        <div className="header-inner">
          <Brand />
          {game && <nav className="mini-game-navigation" aria-label="Mini-game navigation"><a href={baseUrl}>All mini-games</a></nav>}
        </div>
      </header>
      <main id="main-content">{children}</main>
      <footer className="mini-game-footer"><p><strong>LifeLens</strong> · Visual Year 7 science mini-games</p></footer>
    </>
  );
}

function Lobby() {
  useEffect(() => { document.title = "LifeLens · Year 7 science mini-games"; }, []);
  return (
    <Shell>
      <div className="page-shell game-lobby pages-lobby">
        <header className="game-lobby-intro">
          <div>
            <p className="eyebrow">Three games ready · more in development</p>
            <h1>Pick today&apos;s science outcome.</h1>
            <p>Power MRS GREN, learn how classification works in Sort It Out or build a seven-rank taxonomy. Every other syllabus dot point will unlock as its visual mini-game is completed.</p>
          </div>
          <div className="game-lobby-orbit" aria-hidden="true"><span /><span /><span /></div>
        </header>

        {groups.map((group) => {
          const outcomes = releasedOutcomeCatalogue.filter((item) => item.code.startsWith(group.prefix));
          return (
            <section className="game-lobby-group" aria-labelledby={`pages-group-${group.prefix}`} key={group.label}>
              <div className="section-heading">
                <div><p className="eyebrow">{outcomes.length} syllabus outcomes</p><h2 id={`pages-group-${group.prefix}`}>{group.label}</h2></div>
              </div>
              <div className="game-lobby-grid">
                {outcomes.map((outcome) => {
                  const ready = readyOutcomes.has(outcome.code);
                  return (
                    <article className="game-launch-card" data-ready={ready || undefined} data-tba={!ready || undefined} key={outcome.code}>
                      <div className="game-launch-number" aria-hidden="true">{outcome.code}</div>
                      <p className="eyebrow">Outcome {outcome.code}</p>
                      <h3>{ready ? outcome.gameTitle : outcome.title}</h3>
                      <p>{ready ? outcome.title : "Visual mini-game in development."}</p>
                      {ready ? (
                        <a className="game-launch-link" href={`${baseUrl}play/${outcome.slug}/`}>Play {outcome.gameTitle}<span aria-hidden="true">→</span></a>
                      ) : (
                        <span className="game-tba-status" role="status" aria-label={`${outcome.code} is to be announced`}>TBA</span>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </Shell>
  );
}

function MrsGrenGame() {
  useEffect(() => { document.title = "MRS GREN: Signs of Life · LifeLens"; }, []);
  return (
    <Shell game>
      <div className="page-shell mini-game-page" data-game-first="true">
        <header className="mini-game-intro mini-game-intro-first">
          <div>
            <p className="eyebrow">Outcome 3.1.1 · 3–4 min</p>
            <h1 tabIndex={-1}>MRS GREN: Signs of Life</h1>
          </div>
          <p className="mini-game-hook">Seven life processes. Fifteen organism examples. Power the full MRS GREN chain.</p>
        </header>
        <SyllabusOutcome code="3.1.1" title="Describe the characteristics of living things" />
        <section className="mini-game-stage" aria-label="MRS GREN: Signs of Life play area">
          <LivingWorldGame code="3.1.1" />
        </section>
      </div>
    </Shell>
  );
}

function ClassificationGame() {
  useEffect(() => { document.title = "Sort It Out: Classification Challenge · LifeLens"; }, []);
  return (
    <Shell game>
      <div className="page-shell mini-game-page" data-game-first="true">
        <header className="mini-game-intro mini-game-intro-first">
          <div>
            <p className="eyebrow">Outcome 3.1.2 · 4–5 min</p>
            <h1 tabIndex={-1}>Sort It Out: Classification Challenge</h1>
          </div>
          <p className="mini-game-hook">Candy, buttons and familiar living things. Learn how a clear sorting rule creates useful groups.</p>
        </header>
        <SyllabusOutcome code="3.1.2" title="Discuss the role and importance of classification in ordering and organising the diversity of life on Earth" />
        <section className="mini-game-stage" aria-label="Sort It Out: Classification Challenge play area">
          <LivingWorldGame code="3.1.2" />
        </section>
      </div>
    </Shell>
  );
}

function TaxonomyGame() {
  useEffect(() => { document.title = "Taxonomy Lens: Kangaroo ID · LifeLens"; }, []);
  return (
    <Shell game>
      <div className="page-shell mini-game-page" data-game-first="true">
        <header className="mini-game-intro mini-game-intro-first">
          <div>
            <p className="eyebrow">Outcome 3.1.3 · 4–5 min</p>
            <h1 tabIndex={-1}>Taxonomy Lens: Kangaroo ID</h1>
          </div>
          <p className="mini-game-hook">Seven nested ranks. Four detailed animals. Forge one precise scientific identity.</p>
        </header>
        <SyllabusOutcome code="3.1.3" title="Classify species using scientific conventions from the binomial system of classification, including kingdom, phylum, class, order, family, genus and species" />
        <section className="mini-game-stage" aria-label="Taxonomy Lens: Kangaroo ID play area">
          <LivingWorldGame code="3.1.3" />
        </section>
      </div>
    </Shell>
  );
}

export function GitHubPagesApp() {
  const path = window.location.pathname.replace(/\/+$/, "");
  if (path.endsWith("/play/3-1-1")) return <MrsGrenGame />;
  if (path.endsWith("/play/3-1-2")) return <ClassificationGame />;
  if (path.endsWith("/play/3-1-3")) return <TaxonomyGame />;
  return <Lobby />;
}
