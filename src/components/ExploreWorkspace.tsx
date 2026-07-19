"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  EXPLORE_TOPICS,
  exploreEntriesFor,
  type ExploreTopic,
} from "@/src/explore/explore-catalogue";
import {
  GLOSSARY_TOPICS,
  glossarySourceFor,
  glossaryTermsFor,
  type GlossaryTopic,
} from "@/src/explore/source-glossary";

type ExploreFilter = "All" | ExploreTopic;
type GlossaryFilter = "All" | GlossaryTopic;

export function ExploreWorkspace() {
  const [exploreTopic, setExploreTopic] = useState<ExploreFilter>("All");
  const [glossaryTopic, setGlossaryTopic] = useState<GlossaryFilter>("All");
  const [query, setQuery] = useState("");
  const entries = useMemo(() => exploreEntriesFor(exploreTopic), [exploreTopic]);
  const terms = useMemo(
    () => glossaryTermsFor(query, glossaryTopic),
    [query, glossaryTopic],
  );

  return (
    <div className="page-shell explore-workspace">
      <header className="page-intro" aria-labelledby="explore-title">
        <p className="eyebrow">Stage 6 · bounded wayfinding</p>
        <h1 id="explore-title" tabIndex={-1} data-route-heading>
          Explore released science ideas
        </h1>
        <p>
          Find a released activity or a carefully scoped definition. This is an
          index of the work already in LifeLens, not a new evidence catalogue.
          Each glossary definition names its registered source and locator.
        </p>
      </header>

      <section className="learning-section" aria-labelledby="explore-modules-title">
        <p className="eyebrow">Released activities</p>
        <h2 id="explore-modules-title">Choose a bounded learning route</h2>
        <fieldset className="explore-filter">
          <legend>Filter activities by topic</legend>
          <label>
            <span>Topic</span>
            <select
              value={exploreTopic}
              onChange={(event) => setExploreTopic(event.target.value as ExploreFilter)}
              data-control-id="EXPLORE-FILTER:activities"
            >
              <option value="All">All released topics</option>
              {EXPLORE_TOPICS.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
            </select>
          </label>
        </fieldset>
        <p className="model-note" role="status">{entries.length} released {entries.length === 1 ? "activity" : "activities"} shown.</p>
        <div className="explore-card-grid">
          {entries.map((entry) => (
            <article key={entry.path} className="explore-card">
              <p className="eyebrow">{entry.topic} · Stage {entry.stage}</p>
              <h3>{entry.label}</h3>
              <p>{entry.purpose}</p>
              <p className="source-scope"><strong>Registered source scope:</strong> {entry.sourceScope}</p>
              <Link className="button button-secondary" href={entry.path} data-control-id={`EXPLORE-OPEN:${controlSuffix(entry.path)}`}>
                Open {entry.shortLabel}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="learning-section learning-section-soft" aria-labelledby="glossary-title">
        <p className="eyebrow">Source-scoped glossary</p>
        <h2 id="glossary-title">Look up a released term</h2>
        <p>
          Definitions are short paraphrases for this learning environment. They
          do not replace the source cards or limitations inside an activity.
        </p>
        <div className="glossary-controls">
          <label>
            <span>Search glossary</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="For example, mitochondria"
              data-control-id="GLOSSARY-SEARCH"
            />
          </label>
          <label>
            <span>Glossary topic</span>
            <select
              value={glossaryTopic}
              onChange={(event) => setGlossaryTopic(event.target.value as GlossaryFilter)}
              data-control-id="GLOSSARY-FILTER"
            >
              <option value="All">All glossary topics</option>
              {GLOSSARY_TOPICS.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
            </select>
          </label>
        </div>
        <p className="model-note" role="status">{terms.length} {terms.length === 1 ? "term" : "terms"} shown.</p>
        <div className="glossary-list">
          {terms.length === 0 ? (
            <p className="empty-state" role="status">No released glossary term matches that search. Try a broader word or open the relevant activity.</p>
          ) : terms.map((entry) => {
            const source = glossarySourceFor(entry.sourceId);
            if (!source) return null;
            return (
              <article key={entry.id} className="glossary-entry">
                <p className="eyebrow">{entry.topic}</p>
                <h3>{entry.term}</h3>
                <p>{entry.definition}</p>
                {entry.limitation && <p className="model-note"><strong>Boundary:</strong> {entry.limitation}</p>}
                <p className="source-scope">
                  <strong>Source:</strong>{" "}
                  <a href={source.url} target="_blank" rel="noreferrer">{source.publisher}: {source.title}</a>
                  {" "}(checked {source.checkedAt}; {source.sourceVersion}; locator: {entry.locator}).
                </p>
              </article>
            );
          })}
        </div>
        <aside className="worked-example" role="note">
          <strong>Scope boundary:</strong> The deferred cultural-classification
          outcome 3.1.7 is not included or substituted here. The glossary does
          not create evidence, Progress records or mastery claims.
        </aside>
      </section>
    </div>
  );
}

function controlSuffix(path: string): string {
  return path === "/" ? "home" : path.slice(1).replaceAll("/", "-");
}
