import type { Metadata } from "next";
import { AboutAnchorNavigation } from "@/src/components/AboutAnchorNavigation";

export const metadata: Metadata = {
  title: "About",
  description: "Sources, limitations, accessibility and privacy for LifeLens.",
};

export default function AboutPage() {
  return (
    <div className="page-shell about-page">
      <header className="page-intro">
        <p className="eyebrow">About LifeLens</p>
        <h1 tabIndex={-1} data-route-heading>
          A transparent foundation for careful science learning.
        </h1>
        <p>
          LifeLens is a staged Year 7 learning environment. This page records what the current
          foundation uses, what it cannot yet claim and how students can access it.
        </p>
      </header>

      <AboutAnchorNavigation />

      <div className="about-layout">
        <aside className="about-summary" aria-label="Current release summary">
          <p className="eyebrow">Current release</p>
          <strong>Student companion preview</strong>
          <p>Outcome mini-games, microscope, living/classification/habitat learning, cell simulations, a non-attesting prepared-slide practical record and local-only practice guidance.</p>
          <dl>
            <div>
              <dt>Learning modules</dt>
              <dd>16</dd>
            </div>
            <div>
              <dt>Student accounts</dt>
              <dd>None</dd>
            </div>
            <div>
              <dt>Third-party tracking</dt>
              <dd>None</dd>
            </div>
          </dl>
        </aside>

        <div className="about-sections">
          <section aria-labelledby="sources" className="about-section">
            <p className="section-index" aria-hidden="true">01</p>
            <div>
              <h2 id="sources" tabIndex={-1}>Sources</h2>
              <p>
                Curriculum scope comes from the supplied NSW Junior Science Syllabus document.
                Exact outcome wording and the planned evidence map are recorded in the project’s
                coverage contract.
              </p>
              <p>
                The microscope uses six locally stored authentic source images with recorded
                creator, licence, checksum, processing and calibration status. Each asset remains
                visibly marked as awaiting the nominated science teacher’s final review.
              </p>
              <p>
                The structural comparison route uses no external media. Its curated evidence is a
                sourced textual/semantic dataset with direct Australian Museum and NSW government
                references, a local provenance checksum and review status shown in the activity.
              </p>
              <p>
                The evidence-for-life route uses a pinned 12-case claim-level provenance artifact. Facts are paraphrased from the visible source register; no source media is copied and all human science review remains pending.
              </p>
              <p>
                The taxonomy route uses four direct Australian Faunal Directory species records
                from the Australian Biological Resources Study and the official International Code
                of Zoological Nomenclature for binomial conventions. Each source and check date is
                shown in the activity; nominated human science review remains pending.
              </p>
              <p>
                The eastern grey kangaroo dossier uses the already audited Australian Faunal Directory record and a fixed, checksum-pinned provenance artifact. Its Australian Museum, OpenStax and AFD source cards distinguish organism-specific, mammal-general and general-biology claims. Its bundled original SVG annotates evidence scope rather than depicting organism anatomy; human science/content review remains pending.
              </p>
            </div>
          </section>

          <section aria-labelledby="limitations" className="about-section">
            <p className="section-index" aria-hidden="true">02</p>
            <div>
              <h2 id="limitations" tabIndex={-1}>Limitations</h2>
              <p>
                The microscope is an instructional focus and field-of-view model, not a physical
                optical simulation and not a replacement for teacher-supervised practical work.
                The released classification activities are bounded teaching datasets, not complete
                surveys, universal keys or phylogenetic analyses. The taxonomy hierarchy is a dated,
                seven-rank teaching snapshot and omits intermediate ranks shown by the source.
              </p>
              <p>
                Offline readiness covers the shell, student microscope, scientific drawing, evidence-for-life, classification, taxonomy and kangaroo dossier routes plus local source assets
                after one successful online load. Five sources are qualitative only; one
                provisional scale-bar practice image supports measurement pending teacher review.
              </p>
              <p>Local Practice uses a fixed, versioned bank for implemented automated outcomes only. It excludes the deferred cultural outcome, scientific drawing evidence, teacher-supervised prepared slides and teacher-review-only dossier work. Its self-recorded attempts are not authenticated mastery or Progress evidence.</p>
            </div>
          </section>

          <section aria-labelledby="accessibility" className="about-section">
            <p className="section-index" aria-hidden="true">03</p>
            <div>
              <h2 id="accessibility" tabIndex={-1}>Accessibility</h2>
              <p>
                The shell uses semantic landmarks and headings, a first-focusable skip link,
                keyboard-operable navigation, visible focus indicators and targets designed to be
                approximately 44 CSS pixels high.
              </p>
              <p>
                Display preferences support reduced motion, low graphics and larger reading text.
                These settings change presentation only. Browser zoom remains supported through
                compact and wide layouts.
              </p>
            </div>
          </section>

          <section aria-labelledby="privacy" className="about-section">
            <p className="section-index" aria-hidden="true">04</p>
            <div>
              <h2 id="privacy" tabIndex={-1}>Privacy</h2>
              <p>
                LifeLens does not ask for a name, email address, login, photo, health information
                or analytics identifier. Released activities store display preferences and anonymous
                microscope, classification, living-things, cells, prepared-slide and dossier evidence in this browser under the <code>lifelens:v1:</code> and <code>lifelens:v2:</code> namespaces. Local Practice stores separate self-recorded attempts only; it never writes into Progress evidence.
              </p>
              <p>
                If browser storage fails, the app keeps current preferences in temporary session
                memory and says so honestly. There is no cloud sync, advertising, fingerprinting
                or third-party content request.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
