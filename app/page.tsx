import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { RouteFailureFixture } from "@/src/components/RouteFailureFixture";
import { learningMapModulePaths } from "@/src/app/route-manifest";

export const metadata: Metadata = {
  title: "Learning map",
  description: "The LifeLens Year 7 learning map.",
};

type HomeProps = Readonly<{ searchParams: Promise<Record<string, string | string[] | undefined>> }>;

const pathways = [
  {
    id: "microscope",
    eyebrow: "Observe",
    title: "Microscope skills",
    description: "Operate a virtual microscope, interpret authentic source images and create a careful scientific drawing.",
    image: "/images/learning-map/microscope.jpg",
    links: [
      { href: "/microscope", label: "Open microscope", control: "CONTEXT-LINK:home-microscope" },
      { href: "/microscope/drawing", label: "Open scientific drawing", control: "MIC-DRAW-OPEN:home" },
    ],
  },
  {
    id: "cells",
    eyebrow: "Understand",
    title: "Cells and organisation",
    description: "Move from cell theory and organelles to processes, specialised cells and whole-organism organisation.",
    image: "/images/learning-map/cells.jpg",
    links: [
      { href: "/cells/theory-scale", label: "Open cell theory activity", control: "CELL-OPEN:home" },
      { href: "/cells/compare", label: "Open cell comparison", control: "CELL-COMPARE-OPEN:home" },
      { href: "/cells/organelles", label: "Open organelle functions", control: "ORGANELLES-OPEN:home" },
      { href: "/cells/processes", label: "Open cellular processes", control: "CELL-PROCESS-OPEN:home" },
      { href: "/cells/specialisation", label: "Open specialised cells", control: "CELL-SPEC-OPEN:home" },
      { href: "/cells/organisation", label: "Open cellular organisation", control: "CELL-ORG-OPEN:home" },
      { href: "/investigations/prepared-slides", label: "Open prepared-slide record", control: "PREP-SLIDES-OPEN:home" },
    ],
  },
  {
    id: "classification",
    eyebrow: "Organise",
    title: "Classification",
    description: "Compare structural evidence, build dichotomous keys and use taxonomy without overstating what a model can show.",
    image: "/images/learning-map/classification.jpg",
    links: [
      { href: "/classify/purpose", label: "Open classification activity", control: "CLS-PURPOSE-OPEN:home" },
      { href: "/classify/compare", label: "Open feature comparison", control: "CLS-COMPARE-OPEN:home" },
      { href: "/classify/keys", label: "Open dichotomous keys", control: "KEY-OPEN:home" },
      { href: "/classify/taxonomy", label: "Open taxonomy activity", control: "TAXONOMY-OPEN:home" },
    ],
  },
  {
    id: "living",
    eyebrow: "Investigate",
    title: "Living systems",
    description: "Evaluate evidence for life, examine Lake Illawarra habitat records and build a source-scoped organism dossier.",
    image: "/images/learning-map/living-systems.jpg",
    links: [
      { href: "/living/evidence", label: "Open evidence for living things", control: "LIVE-OPEN:home" },
      { href: "/habitat/investigate", label: "Open Lake Illawarra investigation", control: "HAB-OPEN:home" },
      { href: "/dossier", label: "Open kangaroo dossier", control: "DOSSIER-OPEN:home" },
    ],
  },
  {
    id: "study",
    eyebrow: "Practise",
    title: "Practice and challenge",
    description: "Use local-only practice and a fixed challenge bank. Results remain guidance—not grades or authenticated mastery.",
    image: "/images/learning-map/study-tools.jpg",
    links: [
      { href: "/practice", label: "Open local practice", control: "PRACTICE-OPEN:home" },
      { href: "/mastery", label: "Open mastery challenge", control: "MASTER-OPEN:home" },
    ],
  },
  {
    id: "explore",
    eyebrow: "Find your way",
    title: "Explore LifeLens",
    description: "Browse every released activity and look up carefully bounded science terms with their source and evidence scope.",
    image: "/images/learning-map/teacher-tools.jpg",
    links: [
      { href: "/explore", label: "Browse released science ideas", control: "EXPLORE-OPEN:home" },
    ],
  },
] as const;

export default async function Home({ searchParams }: HomeProps) {
  const query = await searchParams;
  return <div className="home-page">
    <RouteFailureFixture enabled={query.fixture === "route-error"} />
    <section className="home-hero page-shell" aria-labelledby="home-title">
      <div className="home-hero-copy">
        <p className="eyebrow">NSW Year 7 science</p>
        <h1 id="home-title" tabIndex={-1} data-route-heading>See the evidence. Build the idea.</h1>
        <p className="hero-lede">Explore cells, living systems and classification through interactive models, source-aware investigations and accessible alternatives.</p>
        <div className="button-row">
          <Link className="button button-primary" href="/play" data-control-id="CONTEXT-LINK:home-play">Play an outcome mini-game</Link>
          <Link className="button button-secondary" href="/about" data-control-id="CONTEXT-LINK:home-about">How LifeLens works</Link>
          <Link className="button button-quiet" href="/about#accessibility" data-control-id="CONTEXT-LINK:home-accessibility">Accessibility approach</Link>
        </div>
      </div>
      <aside className="home-overview" aria-label="LifeLens overview">
        <p className="eyebrow">Your learning environment</p>
        <div className="overview-number"><strong>6</strong><span>clear pathways</span></div>
        <div className="overview-grid">
          <p><strong>18</strong><span>outcome mini-games</span></p>
          <p><strong>7</strong><span>repeatable learning steps</span></p>
          <p><strong>100%</strong><span>local-first progress</span></p>
          <p><strong>AA</strong><span>accessible by design</span></p>
        </div>
      </aside>
    </section>

    <section className="learning-map pathway-section" id="learning-pathways" aria-labelledby="map-title">
      <div className="page-shell">
        <div className="section-heading">
          <div><p className="eyebrow">Learning map</p><h2 id="map-title">Choose where to begin</h2><p>Start with a pathway, then move between its activities in any order your teacher recommends.</p></div>
          <span className="count-badge" data-testid="released-module-count">{learningMapModulePaths.length} modules</span>
        </div>
        <div className="pathway-grid">
          {pathways.map((pathway) => <article className="pathway-card" key={pathway.id}>
            <div className="pathway-image"><Image src={pathway.image} alt="" width={1200} height={900} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw" /></div>
            <div className="pathway-card-body">
              <p className="eyebrow">{pathway.eyebrow}</p>
              <h3>{pathway.title}</h3>
              <p>{pathway.description}</p>
              <nav className="pathway-links" aria-label={`${pathway.title} activities`}>
                {pathway.links.map((link) => <a href={link.href} data-control-id={link.control} key={link.href}>{link.label}<span aria-hidden="true">→</span></a>)}
              </nav>
            </div>
          </article>)}
        </div>
        <p className="illustration-boundary"><strong>About these illustrations:</strong> pathway artwork is decorative and supports wayfinding. Activity evidence, source notes, tables and semantic descriptions remain authoritative.</p>
      </div>
    </section>
  </div>;
}
