import type { Metadata } from "next";
import Link from "next/link";
import { RouteFailureFixture } from "@/src/components/RouteFailureFixture";
import { learningMapModulePaths } from "@/src/app/route-manifest";

export const metadata: Metadata = {
  title: "Learning map",
  description: "The LifeLens Year 7 learning map.",
};

type HomeProps = Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>;

export default async function Home({ searchParams }: HomeProps) {
  const query = await searchParams;

  return (
    <div className="page-shell">
      <RouteFailureFixture enabled={query.fixture === "route-error"} />
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow">NSW Year 7 science</p>
          <h1 id="home-title" tabIndex={-1} data-route-heading>
            Look closely. Think clearly.
          </h1>
          <p className="hero-lede">
            LifeLens is being built as a careful place to investigate cells and
            the diversity of life. The released microscope, cells,
            evidence-for-life, classification, habitat and organism-dossier
            modules are available for verification. Only implemented routes
            appear here.
          </p>
          <div className="button-row">
            <Link className="button button-primary" href="/about" data-control-id="CONTEXT-LINK:home-about">
              How LifeLens works
            </Link>
            <Link className="button button-quiet" href="/about#accessibility" data-control-id="CONTEXT-LINK:home-accessibility">
              Accessibility approach
            </Link>
          </div>
        </div>
        <div className="lens-visual" aria-hidden="true">
          <div className="lens-orbit lens-orbit-one" />
          <div className="lens-orbit lens-orbit-two" />
          <div className="lens-core">
            <span />
          </div>
        </div>
      </section>

      <section className="learning-map" aria-labelledby="map-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Learning map</p>
            <h2 id="map-title">Released learning modules</h2>
          </div>
          <span className="count-badge" data-testid="released-module-count">
            {learningMapModulePaths.length} modules
          </span>
        </div>

        <article className="module-card">
          <div className="module-card-visual" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">
              Reference vertical slice · outcomes 3.2.5 and 3.2.7
            </p>
            <h3>Virtual microscope investigation</h3>
            <p>
              Operate the lenses and stage, compare authentic source images,
              record observations, investigate limitations and explain what
              magnification can—and cannot—show.
            </p>
            <ul className="module-meta">
              <li>7 learning steps</li>
              <li>6 authentic sources</li>
              <li>Keyboard and semantic alternative</li>
            </ul>
          </div>
          <div className="button-row">
            <a className="button button-primary" href="/microscope" data-control-id="CONTEXT-LINK:home-microscope">
              Open microscope
            </a>
            <a
              className="button button-secondary"
              href="/microscope/drawing"
              data-control-id="MIC-DRAW-OPEN:home"
            >
              Open scientific drawing
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="practice-map-title">
        <article className="module-card">
          <div
            className="module-card-visual living-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">
              Local practice · implemented automated outcomes
            </p>
            <h2 id="practice-map-title">Practise science ideas</h2>
            <p>
              Take a fixed diagnostic, choose an outcome for guided practice, or
              use a local checkpoint. These self-recorded answers never become
              Progress evidence or mastery claims.
            </p>
            <ul className="module-meta">
              <li>Text-selected responses</li>
              <li>Attempt-gated support</li>
              <li>Local-only practice guidance</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/practice"
              data-control-id="PRACTICE-OPEN:home"
            >
              Open local practice
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="mastery-map-title">
        <article className="module-card">
          <div
            className="module-card-visual classification-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Local challenge · validated fixed bank</p>
            <h2 id="mastery-map-title">Mastery challenge</h2>
            <p>
              Work through fixed diagram-description, data, variables,
              explanation and application templates. Local results do not become
              a grade, authenticated mastery, teacher verification or Progress
              evidence.
            </p>
            <ul className="module-meta">
              <li>53 validated templates</li>
              <li>Keyboard and non-visual equivalents</li>
              <li>Attempt-gated support</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/mastery"
              data-control-id="MASTER-OPEN:home"
            >
              Open mastery challenge
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="explore-map-title">
        <article className="module-card">
          <div
            className="module-card-visual classification-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">
              Wayfinding and vocabulary · released source scope
            </p>
            <h2 id="explore-map-title">Explore activities and key terms</h2>
            <p>
              Find a released activity by topic or look up a bounded definition
              with its source, version and locator. This index does not create
              Progress evidence or introduce deferred cultural-classification
              content.
            </p>
            <ul className="module-meta">
              <li>Released routes only</li>
              <li>Source-scoped definitions</li>
              <li>No evidence or mastery claims</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/explore"
              data-control-id="EXPLORE-OPEN:home"
            >
              Browse released science ideas
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="cell-theory-map-title">
        <article className="module-card">
          <div
            className="module-card-visual living-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Cells and scale · outcome 3.2.1</p>
            <h2 id="cell-theory-map-title">
              Cell theory: from organism to cell
            </h2>
            <p>
              Order a bounded organism-to-cell scale model, then explain the
              three statements of cell theory and a limitation of the model.
            </p>
            <ul className="module-meta">
              <li>7 learning steps</li>
              <li>Source-linked theory model</li>
              <li>Keyboard and semantic scale path</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/cells/theory-scale"
              data-control-id="CELL-OPEN:home"
            >
              Open cell theory activity
            </a>
          </div>
        </article>
      </section>

      <section
        className="learning-map"
        aria-labelledby="cell-comparison-map-title"
      >
        <article className="module-card">
          <div
            className="module-card-visual living-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">
              Cell structures · outcomes 3.2.2 and 3.2.4
            </p>
            <h2 id="cell-comparison-map-title">
              Compare plant and animal cell models
            </h2>
            <p>
              Identify shared structures, distinguish structures in the selected
              plant model, and write a comparison that avoids shape and
              occurrence stereotypes.
            </p>
            <ul className="module-meta">
              <li>7 learning steps</li>
              <li>Claim-level source catalogue</li>
              <li>Separate identification and explanation evidence</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/cells/compare"
              data-control-id="CELL-COMPARE-OPEN:home"
            >
              Open cell comparison
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="organelles-map-title">
        <article className="module-card">
          <div
            className="module-card-visual living-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Structure and function · outcome 3.2.3</p>
            <h2 id="organelles-map-title">Connect organelles with functions</h2>
            <p>
              Match five required structures to bounded introductory functions,
              then diagnose and correct a flawed cell model.
            </p>
            <ul className="module-meta">
              <li>7 learning steps</li>
              <li>Claim-level source register</li>
              <li>Separate map and correction evidence</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/cells/organelles"
              data-control-id="ORGANELLES-OPEN:home"
            >
              Open organelle functions
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="processes-map-title">
        <article className="module-card">
          <div
            className="module-card-visual living-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Cellular processes · outcome 3.2.6</p>
            <h2 id="processes-map-title">
              Link photosynthesis and respiration
            </h2>
            <p>
              Trace matter and energy separately through chloroplast and
              mitochondrion models, then repair common process misconceptions.
            </p>
            <ul className="module-meta">
              <li>7 learning steps</li>
              <li>Semantic process tables</li>
              <li>Separate mapping and explanation evidence</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/cells/processes"
              data-control-id="CELL-PROCESS-OPEN:home"
            >
              Open cellular processes
            </a>
          </div>
        </article>
      </section>

      <section
        className="learning-map"
        aria-labelledby="specialisation-map-title"
      >
        <article className="module-card">
          <div
            className="module-card-visual living-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">
              Specialised cells · outcomes 3.2.8 and 3.2.10
            </p>
            <h2 id="specialisation-map-title">
              Connect specialised-cell structure and function
            </h2>
            <p>
              Use six selected animal and plant examples to match stated
              features and explain how a feature supports a function without
              teleological shortcuts.
            </p>
            <ul className="module-meta">
              <li>6 source-linked cases</li>
              <li>Independent causal explanation</li>
              <li>Prepared-slide practical remains separate</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/cells/specialisation"
              data-control-id="CELL-SPEC-OPEN:home"
            >
              Open specialised cells
            </a>
          </div>
        </article>
      </section>

      <section
        className="learning-map"
        aria-labelledby="organisation-map-title"
      >
        <article className="module-card">
          <div
            className="module-card-visual living-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Cellular organisation · outcome 3.2.9</p>
            <h2 id="organisation-map-title">From cell to organism</h2>
            <p>
              Build a declared cell → tissue → organ → organ system → organism
              chain for selected human and flowering-plant examples.
            </p>
            <ul className="module-meta">
              <li>5 exact hierarchy cases</li>
              <li>Semantic table and native selects</li>
              <li>No ambiguous red-blood-cell chain</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/cells/organisation"
              data-control-id="CELL-ORG-OPEN:home"
            >
              Open cellular organisation
            </a>
          </div>
        </article>
      </section>

      <section
        className="learning-map"
        aria-labelledby="prepared-slides-map-title"
      >
        <article className="module-card">
          <div
            className="module-card-visual living-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">
              Teacher-supervised practical · outcome 3.2.11
            </p>
            <h2 id="prepared-slides-map-title">
              Record a prepared-slide practical
            </h2>
            <p>
              Use a structured scaffold for real teacher-supervised prepared
              slides. The record remains awaiting external teacher review and
              never becomes a secure app result.
            </p>
            <ul className="module-meta">
              <li>Two safe prepared-slide categories</li>
              <li>Structured non-visual drawing alternative</li>
              <li>No sampling, culturing or stain recipes</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/investigations/prepared-slides"
              data-control-id="PREP-SLIDES-OPEN:home"
            >
              Open prepared-slide record
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="living-map-title">
        <article className="module-card">
          <div
            className="module-card-visual living-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Evidence for life · outcome 3.1.1</p>
            <h2 id="living-map-title">Living, once-living or never-living?</h2>
            <p>
              Inspect 12 precisely qualified sourced cases, keep unknown
              distinct from absence, complete the full sort and explain one
              non-virus case with a CER and limitation.
            </p>
            <ul className="module-meta">
              <li>12 claim-sourced cases</li>
              <li>Attempt-gated help</li>
              <li>Semantic and keyboard path</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/living/evidence"
              data-control-id="LIVE-OPEN:home"
            >
              Open evidence for living things
            </a>
          </div>
        </article>
      </section>

      <section
        className="learning-map"
        aria-labelledby="classification-map-title"
      >
        <article className="module-card">
          <div
            className="module-card-visual classification-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Classification essentials · outcome 3.1.2</p>
            <h2 id="classification-map-title">Why use classification?</h2>
            <p>
              Organise a small collection using declared observations, compare
              two curators’ choices and explain why evidence-based
              classification supports identification, communication and
              comparison.
            </p>
            <ul className="module-meta">
              <li>7 learning steps</li>
              <li>Saved comparison evidence</li>
              <li>Keyboard and non-visual path</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/classify/purpose"
              data-control-id="CLS-PURPOSE-OPEN:home"
            >
              Open classification activity
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="comparison-map-title">
        <article className="module-card">
          <div
            className="module-card-visual classification-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Classification essentials · outcome 3.1.4</p>
            <h2 id="comparison-map-title">Compare structural features</h2>
            <p>
              Build a five-state evidence matrix, then make careful structural
              comparisons within and between two teaching groups without turning
              missing evidence into absence.
            </p>
            <ul className="module-meta">
              <li>7 learning steps</li>
              <li>Editable evidence matrix</li>
              <li>Keyboard and table path</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/classify/compare"
              data-control-id="CLS-COMPARE-OPEN:home"
            >
              Open feature comparison
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="keys-map-title">
        <article className="module-card">
          <div
            className="module-card-visual classification-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">
              Classification essentials candidate · outcome 3.1.6
            </p>
            <h2 id="keys-map-title">Dichotomous keys</h2>
            <p>
              Trace one observable binary couplet at a time, repair a wrong
              observation, then build and run-all a key for a declared teaching
              set.
            </p>
            <ul className="module-meta">
              <li>Visible repair path</li>
              <li>Structured key builder</li>
              <li>Keyboard and semantic evidence path</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/classify/keys"
              data-control-id="KEY-OPEN:home"
            >
              Open dichotomous keys
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="taxonomy-map-title">
        <article className="module-card">
          <div
            className="module-card-visual classification-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">
              Organisms in classification context · outcome 3.1.3
            </p>
            <h2 id="taxonomy-map-title">Taxonomy and scientific names</h2>
            <p>
              Trace a directly sourced kingdom-to-species path, assemble all
              seven required ranks and correct common-name, epithet-only and
              case misconceptions.
            </p>
            <ul className="module-meta">
              <li>4 audited Australian taxa</li>
              <li>Exact binomial feedback</li>
              <li>Expandable semantic hierarchy</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/classify/taxonomy"
              data-control-id="TAXONOMY-OPEN:home"
            >
              Open taxonomy activity
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="dossier-map-title">
        <article className="module-card">
          <div
            className="module-card-visual classification-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">Organism dossier · outcome 3.3.1</p>
            <h2 id="dossier-map-title">Eastern grey kangaroo dossier</h2>
            <p>
              Use one audited organism to connect exact taxonomy, all seven
              living characteristics, animal cells, habitat and a
              limitation-aware adaptation explanation.
            </p>
            <ul className="module-meta">
              <li>One AFD-linked species record</li>
              <li>Text-only accessible path</li>
              <li>Scope-labelled offline source cards</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/dossier"
              data-control-id="DOSSIER-OPEN:home"
            >
              Open kangaroo dossier
            </a>
          </div>
        </article>
      </section>

      <section className="learning-map" aria-labelledby="habitat-map-title">
        <article className="module-card">
          <div
            className="module-card-visual habitat-card-visual"
            aria-hidden="true"
          >
            <span />
            <span />
            <span />
          </div>
          <div>
            <p className="eyebrow">
              Australian habitat investigation · outcome 3.1.5
            </p>
            <h2 id="habitat-map-title">
              Lake Illawarra: Hooka Point to Mullet Creek
            </h2>
            <p>
              Build a sourced virtual observation record for a local estuary,
              link a feature to a condition with careful language, and write a
              limitation-aware scientific report.
            </p>
            <ul className="module-meta">
              <li>Source-linked virtual transect</li>
              <li>No unreviewed organism images</li>
              <li>Anonymous evidence and report</li>
            </ul>
          </div>
          <div className="button-row">
            <a
              className="button button-primary"
              href="/habitat/investigate"
              data-control-id="HAB-OPEN:home"
            >
              Open Lake Illawarra investigation
            </a>
          </div>
        </article>
      </section>

      <section className="principles" aria-labelledby="principles-title">
        <div className="section-heading compact-heading">
          <div>
            <p className="eyebrow">Built into the foundation</p>
            <h2 id="principles-title">What is already working</h2>
          </div>
        </div>
        <div className="principle-grid">
          <article>
            <span className="principle-number">01</span>
            <h3>Accessible by default</h3>
            <p>
              Semantic structure, keyboard access, visible focus and readable
              display choices.
            </p>
          </article>
          <article>
            <span className="principle-number">02</span>
            <h3>Honest about readiness</h3>
            <p>
              Only completed routes appear. Unknown and deferred paths return a
              real not-found page.
            </p>
          </article>
          <article>
            <span className="principle-number">03</span>
            <h3>Private by design</h3>
            <p>
              No account, analytics or personal-data fields. Preferences stay on
              this device.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
