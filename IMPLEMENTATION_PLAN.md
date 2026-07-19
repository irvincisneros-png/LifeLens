# LifeLens Year 7 Cells & Classification — Implementation Contract

## Stage 0 status

This document defines implementation work; it does not authorise Stage 1. No application source, package or UI was created during Stage 0.

## Workspace audit

### Findings

- The workspace root is not a Git repository and no nested `.git` directory was found within the inspected depth. There is therefore no repository-level change history or branch protection for the new Year 7 project.
- No existing `year-7-cells-classification` implementation, package configuration, build, test setup or source directory existed before Stage 0.
- No workspace `AGENTS.md`, `.openai/hosting.json`, Node version file or shared package/workspace configuration was found. The controlling instructions are the supplied handover plus the suite index, shared specification and Year 7 plan.
- Two independent Year 10 applications exist. `year10-waves-motion-studio` uses React, TypeScript, Vite, React Router, Zustand, Vitest, Playwright dependencies and `vite-plugin-pwa`; `year10-reactions-lab` uses JavaScript, Vite, Three.js and a single-file build.
- There is no reusable shared-platform package. The Year 10 code can inform setup, but must not be copied wholesale: the inspected waves shell exposes links to unimplemented routes and a “Module coming soon” catch-all, which conflicts with the interaction-integrity contract; its current persistence model is only a boolean completion map and is not adequate evidence.
- The local Node.js/npm/Playwright command-line environment is available (`node v22.22.3`, `npm 10.9.8`, Playwright CLI 1.61.1 observed). A fresh Year 7 lockfile and local browser availability still need verification in Stage 1.
- The curriculum DOCX exists and was readable. Exact outcome wording is recorded in `COVERAGE.md`.
- No reviewed Year 7 specimen, taxon, habitat or cultural-source asset pack was found. These are release dependencies, not decoration tasks.
- The external volume contains AppleDouble `._*` metadata files. Tooling and asset scans must ignore them so they are not bundled or mistaken for source.

### Conflict risk

The new directory name is unique, so direct filename conflict is low. The main risks are accidental reuse of incomplete Year 10 patterns, untracked changes because there is no Git repository, and source specifications being overwritten. Stage 1 must initialise only the Year 7 project files unless the teacher explicitly authorises repository-level changes.

## Product and release boundary

The current classroom-release candidate is defined in `COVERAGE.md`: Stage 1 shell + Stage 2 microscope slice + bounded Stage 3 classification + implemented Stage 4 living-things and taxonomy slices + anonymous evidence/progress. Deferred routes are absent from navigation, route registration, service-worker precache, mastery banks and progress summaries. Human science, accessibility and classroom review remains pending where recorded.

Feature visibility is manifest-driven. A route is registered and linked only when its `releaseStatus` is `complete` and its required tests/reviews pass. Unknown/deferred paths receive a genuine not-found page, never a “coming soon” experience.

## Proposed technology stack

| Choice                                                          | Reason and constraint                                                                                                                                                                     |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript in strict mode                                       | Enforces schemas and isolates scientific state from rendering; no implicit `any` in engines or assessment validators                                                                      |
| React with Vite                                                 | Maintainable component/route architecture, static build and compatibility with the existing local toolchain                                                                               |
| React Router                                                    | Semantic nested routes, deep links, route-level error boundaries and lazy loading; static-host fallback must be configured and tested                                                     |
| CSS Modules plus shared CSS custom-property tokens              | Local styles with one botanical-green/microscope-teal suite theme; avoids runtime styling dependency                                                                                      |
| Zod or an equivalently small schema validator                   | Validates curated data, versioned persistence and untrusted imports at boundaries; package must be pinned and licence checked                                                             |
| Zustand only if it remains smaller than context/reducer modules | UI/session coordination; scientific engines remain pure. Persistence middleware alone is insufficient for migration/import validation                                                     |
| SVG and semantic HTML first                                     | Precise, responsive, accessible diagrams and graphs. Canvas is reserved for microscope/drawing performance where justified and always has an equivalent HTML path                         |
| Vitest + Testing Library                                        | Pure engine, schema, validator and component interaction tests                                                                                                                            |
| Playwright                                                      | Chrome/Edge browser automation, keyboard tests, deep links, offline, fallbacks and visual baselines. Safari is manually tested; WebKit automation is supplementary, not claimed as Safari |
| `vite-plugin-pwa` or explicit Workbox integration               | Versioned offline shell and route assets with controlled update UI; no opaque auto-update that can interrupt a class                                                                      |
| No Three.js in initial release                                  | Microscope and keys do not justify WebGL. Reassess only for later cell models; provide SVG/HTML alternative if adopted                                                                    |

Stage 1 must pin exact compatible versions in `package-lock.json`, record licences and avoid runtime CDNs. Existing Year 10 dependency versions are evidence of local compatibility, not an automatic version-selection mandate.

## Modular source structure

```text
year-7-cells-classification/
  src/
    app/                 # bootstrap, providers, route manifest, error boundaries
    routes/              # complete route compositions only
    components/          # semantic shared UI; no science calculations
    accessibility/       # announcements, focus, preferences, non-visual views
    content/             # reviewed teaching copy, outcomes, question bank
    data/                # validated taxa, specimens, slides, cell types, habitats
    science/
      microscope/        # magnification, FOV, focus, scale, centring
      classification/    # taxonomy/binomial and feature-matrix rules
      dichotomousKey/    # graph validation and deterministic execution
      cells/             # occurrence, processes and organisation invariants
    assessment/          # validators, hints, evidence aggregation
    investigations/      # records, tables, graphs, CER/report schemas
    teacher/             # presentation/preset controls and outcome view
    persistence/         # versioning, migrations, import/export, storage adapter
    offline/             # service-worker registration, cache/update UI
    assets/              # deployable reviewed/optimised assets only
    styles/              # tokens, reset, print and responsive foundations
  public/                # icons and static hosting files
  tests/
    unit/
    component/
    browser/
    fixtures/
    accessibility/
    visual/
  scripts/               # schema/control/provenance validation
  docs/                  # reports and signed review artefacts
```

No scientific result is calculated in a route component or renderer. Routes compose engines, semantic controls, evidence schemas and renderers through typed interfaces.

## Route contract

### Initial-release routes (visible only after their own gates)

| Route                             | Earliest visibility | Purpose                                                                                                                                          |
| --------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                               | Stage 1             | Home/topic learning map showing only completed modules                                                                                           |
| `/about`                          | Stage 1             | Sources, model limitations, accessibility and privacy, with stable anchors                                                                       |
| `/microscope`                     | Stage 2             | Full Orient→Connect vertical slice                                                                                                               |
| `/microscope/drawing`             | Stage 2             | Scientific drawing/structured alternative linked from microscope                                                                                 |
| `/living/evidence`                | Stage 4             | Sourced 12-case evidence sorter, misconception check and independent non-virus CER                                                               |
| `/classify/purpose`               | Stage 3             | Purpose-of-classification activity                                                                                                               |
| `/classify/compare`               | Stage 3             | Structural comparison investigation                                                                                                              |
| `/classify/keys`                  | Stage 3             | Key interpreter and validated builder                                                                                                            |
| `/classify/taxonomy`              | Stage 4             | Source-checked seven-rank hierarchy and binomial builder                                                                                         |
| `/habitat/investigate`            | Stage 4             | Source-linked Lake Illawarra virtual observation and cautious adaptation report                                                                  |
| `/cells/theory-scale`             | Stage 5             | Source-linked cell theory explanation and bounded organism-to-organelle scale model                                                              |
| `/cells/compare`                  | Stage 5             | Selected-model plant–animal structure identification and limitation-aware comparison                                                             |
| `/cells/organelles`               | Stage 5             | Source-linked five-structure function map and independent flawed-model correction                                                                |
| `/cells/processes`                | Stage 5             | Linked photosynthesis/respiration matter-and-energy model plus independent misconception correction                                              |
| `/cells/specialisation`           | Stage 5             | Six source-linked specialised-cell cases with division-of-labour and plant/animal range evidence                                                 |
| `/cells/organisation`             | Stage 5             | Declared cell→tissue→organ→system→organism chains with assessed level distinctions                                                               |
| `/investigations/prepared-slides` | Stage 5             | Non-attesting record companion for a real teacher-supervised prepared-slide practical                                                            |
| `/dossier`                        | Stage 5             | Text-only, one-organism eastern grey kangaroo dossier with fixed source cards and local validation; human science/content review remains pending |
| `/progress`                       | Stage 3             | Anonymous evidence status/export/import/print/reset for exposed outcomes only                                                                    |
| `/teacher`                        | Stage 2/3           | Only controls and deep links for completed modules; no promised future tools                                                                     |

### Deferred routes

`/classification/cultural-context`, authenticated/evidence-producing mastery and broad glossary systems are not registered until completed and approved. The released `/practice`, `/mastery` and `/explore` routes are deliberately bounded local study tools; `/mastery` is a fixed deterministic self-check bank and never creates a grade, identity claim, teacher verification or Progress record. The bounded `/dossier` route is registered for one audited eastern grey kangaroo only; it is locally validated and remains teacher-review-only while human science/content review is pending. All declared Stage 5 cell-learning routes and the non-attesting prepared-slide companion are registered; human science, safety, accessibility and classroom review remains pending.

## State, evidence and persistence

- Scientific state is immutable, serialisable and owned by pure reducers/engines. Rendering state (hover, animation frame, canvas dimensions) is separate and never exported as evidence.
- Evidence uses append-only records with stable IDs, outcome code, activity/version, anonymous timestamp, task response, validator result, hint use and source/calibration references. Students may delete through explicit controls.
- Outcome status is `not attempted`, `developing` or `secure`. `secure` requires multiple configured evidence points including explanation/application; a single correct item cannot set it.
- Persistence key namespace: `lifelens:v1:*`. Stored envelopes include schema version, application version, created/updated timestamps and checksum where useful.
- Use an adapter interface with IndexedDB preferred for structured evidence, localStorage only for small preferences/last-route state, and in-memory fallback. Storage failures are visible and export remains available.
- Imports are untrusted: 2 MB maximum, MIME/extension advisory only, parse in memory, reject unknown prototype-bearing/oversized/deep structures, validate the complete envelope, preview changes, then require confirmation. No partial merge after validation failure.
- Export is anonymous JSON with an explicit schema/version plus a print-friendly semantic summary. No names, analytics, cloud sync or cross-origin requests.
- Reset-current and reset-all are distinct. Reset-all names the data to be removed, requires confirmation, is browser-tested and leaves accessibility/display preferences only if the confirmation says so.

## Scientific-engine boundaries

| Engine             | Inputs                                                               | Outputs                                                                            | Must not own                                         |
| ------------------ | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Microscope         | Validated slide calibration, objective, focus, stage, light/contrast | Total magnification, FOV, focus state/quality, visible calibrated region, warnings | Canvas pixels, React state, evidence scoring         |
| Measurement        | Calibration and occupied fraction/points                             | Exact specimen-space measure, rounded display, uncertainty                         | Uncalibrated guesses                                 |
| Taxonomy/binomial  | Audited taxa and submitted rank/name                                 | Validation result and specific corrections                                         | Invented taxa or network lookup                      |
| Feature comparison | Curated specimen-feature evidence and student observations           | Matrix consistency, evidence/uncertainty flags                                     | Phylogenetic claims                                  |
| Dichotomous key    | Validated graph, declared fixtures and observation choice            | Traversal state and full validation report                                         | UI layout or silent text repair                      |
| Cell/process       | Reviewed occurrence/function/process datasets                        | Compatibility and causal-link validation                                           | Animation timing                                     |
| Evidence/mastery   | Tagged question/task records and validator output                    | Evidence records and outcome status                                                | Scientific correctness rules duplicated from engines |

## Accessibility architecture

- WCAG 2.2 AA target; semantic landmarks, skip link before primary navigation, logical headings and focus order.
- Route changes set document title, move focus to the route heading and announce a concise route name without stealing focus after user input.
- All targets are approximately 44×44 CSS pixels. Focus is never removed or obscured by sticky UI.
- Every pointer or drag interaction has keyboard buttons/selects and a structured non-visual path using the same engine.
- Canvas/SVG scenes expose adjacent tables/descriptions and status. Live regions announce discrete changes only.
- Preferences include reduced motion and low graphics while respecting system settings; neither changes results. Layout must work at 200% zoom and 320–1440 px without horizontal content loss.
- Feedback always combines text/icon/structure with colour. Errors link to fields and retain valid entries.

## Offline and update strategy

- Static-first PWA over HTTPS. Precache the shell, current release manifest, initial route chunks, core content and small essential assets; runtime-cache reviewed large specimen tiles with explicit version/hash and a bounded policy.
- First load may require a network; after successful caching, all core initial-release learning, evidence, export and print styles work offline with zero unexpected requests.
- The app displays offline readiness and last cache result. Do not claim offline ready before the required cache completes.
- A new service worker waits and shows a non-modal “Update available” action. Apply only after user confirmation, preserving/exporting evidence and reloading safely.
- Static hosting must rewrite application routes to `index.html` while preserving actual asset 404s. Direct refresh and deep-link tests cover every exposed route.

## Asset strategy

- Create an asset manifest before import. Scientific evidence assets require the provenance fields in `SCIENCE_REVIEW.md`; schema validation blocks generated assets from evidentiary roles.
- Prioritise authoritative/public-institution or appropriately licensed assets. Retain direct source, licence, attribution, checksum, crop/processing, calibration and human review.
- Exact diagrams are responsive SVG/HTML created from reviewed data. Decorative generated art is optional and not part of Stages 1–3 unless separately approved after the UI art direction stabilises.
- Optimise deployed raster variants to AVIF/WebP plus conventional fallback where browser evidence requires it. Do not ship source-resolution 4K art. Never let optimisation remove scale/calibration integrity.
- Asset budgets are enforced per route; initial route target is under 2 MB compressed where practical. Microscope assets lazy-load by slide and use a transparent availability/failure state.

## Build and deployment

- Expected scripts: `dev`, `build`, `preview`, `typecheck`, `lint`, `test:unit`, `test:component`, `test:browser`, `test:a11y`, `test:controls`, `test:offline`, `test:all`.
- Production build fails on TypeScript errors, schema/provenance violations, orphaned outcomes, untested exposed controls or an exposed incomplete route.
- Tests and manual verification use a local HTTP server. `file://` is not a supported verification method.
- Produce a static `dist/` for HTTPS hosting with CSP-compatible code, no `eval`, no runtime code generation and no third-party CDN. Deployment-specific rewrite and CSP configuration are versioned.
- Stage 1 must decide whether this project becomes its own Git repository or joins an approved suite repository before broad implementation; Stage 0 does not initialise Git without owner direction.

## Authoritative stage order and gates

The shared specification's **Stage 0–7 labels are authoritative**. The Year 7 plan's nine numbered execution steps are treated as dependency/work-package guidance, not as nine additional delivery stage numbers. Its “classification”, “habitats”, “cells” and “reviewed context” sequence is fitted into the shared gates below.

| Shared stage                                | Bounded scope                                                                                                                                                                                                                                                                                                                                                                                                                                      | Exit condition / stop point                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **0 — Scope and evidence contract**         | These five documents; exact outcomes; scope/defer list; science, control and test contracts                                                                                                                                                                                                                                                                                                                                                        | Teacher/product owner approves coverage, evidence, initial/deferred scope and unresolved decisions. Stop before code.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **1 — Shared shell and foundations**        | Package, strict TS, route manifest, semantic responsive shell, tokens, focus/error/loading/empty states, schemas, storage adapters, engine interfaces, test/browser harness, PWA shell                                                                                                                                                                                                                                                             | Every criterion in “Stage 1 acceptance gate” below passes with evidence. Only `/` and `/about` are exposed; no science route or placeholder. Stop for approval.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **2 — Microscope reference vertical slice** | Full Orient→Connect microscope with reviewed assets, science state, investigation/evidence, assessment, teacher controls, drawing, keyboard/non-visual path, reset/fallbacks                                                                                                                                                                                                                                                                       | Every criterion in “Stage 2 acceptance gate” below passes. Stop for approval.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **3 — Classification essentials**           | Bounded purpose, structural comparison and key activities with anonymous local evidence. `/progress` aggregates the implemented evidence-backed outcomes with validated export/import/print/reset; no broader mastery is exposed.                                                                                                                                                                                                                  | Human science/accessibility/classroom review remains pending before release.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **4 — Organisms in classification context** | Living-things evidence, taxonomy/binomials, one Australian habitat/adaptation report and culturally reviewed 3.1.7 context. The product owner approved Lake Illawarra—Hooka Point and Mullet Creek—for the habitat investigation on 18 July 2026, replacing the earlier Badu selection. The product owner also explicitly deferred 3.1.7 on 18 July 2026; its route remains absent until authorised sources, permission and cultural review exist. | The Stage 4 build may proceed with the approved Lake Illawarra habitat while the explicit 3.1.7 deferral is recorded. Automated completion does not substitute for the remaining human science/accessibility/classroom reviews, and deferred cultural content must stay absent.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **5 — Cells and integrated dossier**        | Completed slices: cell theory/scale, plant–animal comparison, organelle functions, cellular processes, specialised-cell structure/function, cellular organisation, the non-attesting prepared-slide practical companion, and a one-organism fixed-source eastern grey kangaroo dossier with an original evidence-scope diagram for 3.3.1.                                                                                                  | Engine/schema tests precede UI; practical and dossier records remain `teacher review required` and can never attest physical completion or human content sign-off. The dossier is limited to its fixed provenance and dependency content. Human science/accessibility/classroom review remains pending.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **6 — Cross-cutting completion**            | Automated slice complete: local-only `/practice` diagnostic, guided and checkpoint modes; a fixed local `/mastery` challenge with 53 deterministic templates; bounded `/explore` wayfinding and a source-scoped glossary; a privacy-safe local `/teacher` toolkit; plus progress/PWA/privacy/responsive hardening. None creates authenticated mastery or Progress evidence.                                                                        | Practice excludes 3.1.7 and evidence/review-only outcomes, reports only local `practice-ready` guidance, and passes storage/help/control/offline/privacy/responsive gates. Mastery excludes 3.1.7, pins a source route for every template and keeps results in the current tab; drawing, prepared-slide and dossier templates retain their source-route review boundaries. Explore indexes released routes only; glossary terms require a registered source, version and locator and exclude deferred cultural content. The teacher toolkit provides local presets, coverage, prompts, printable sheets, evidence-transfer guidance and confirmed resets without accounts, student records, grades, tracking, 3.1.7 content or attestation. Named human review remains a Stage 7 release gate. |
| **7 — Independent release audit**           | Independent science, cultural, accessibility, browser, responsive, performance, privacy, safety and classroom audit                                                                                                                                                                                                                                                                                                                                | All release blockers closed; incomplete elements removed; signed completion matrix and known-limitations list produced.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

### Stage-numbering conflict and mitigation

The shared document reserves Stages 3–5 for one bounded module group each, Stage 6 for cross-cutting systems and Stage 7 for audit. The topic plan lists nine execution steps, including separate “cells”, “reviewed context”, “cross-cutting” and “audit” steps. Treating those numbers as delivery stages would conflict. This plan preserves Stage 0–7 and combines the reviewed cultural classification material with the Stage 4 organism/context group and the culminating dossier with Stage 5 after cell dependencies. This is the least-expansive mapping, but Stage 5 is large; teacher approval of this mapping is required at Stage 0. If it proves unbounded, the product owner must revise the shared stage contract explicitly rather than silently invent Stage 8/9 labels.

## Stage 1 acceptance gate — shared shell and foundations

All items are release-blocking and require exact test/manual evidence:

1. Production build, strict typecheck, lint, unit/component tests and exposed-control inventory test pass from a clean install using the committed lockfile.
2. Only `/` and `/about` are registered and linked. Unknown/deferred paths show an accessible not-found page; no placeholder or dead control is visible.
3. Navigation is semantic, labelled, keyboard operable and maintains a logical focus order. Skip link is first-focusable, visible on focus and lands at `<main>`.
4. Direct navigation, refresh, browser back/forward and copied deep links work for `/`, `/about` and stable About anchors through a local production HTTP server.
5. At 320, 375, 768, 1024 and 1440 px, at 200% zoom where applicable, there is no clipped content, overlapping controls, inaccessible off-screen content or horizontal-page suppression hack.
6. Chrome and Edge automated smoke tests pass; Playwright WebKit smoke passes; current Safari receives a manual pass on macOS/iPad-class layout before gate approval.
7. Route title/focus management, visible focus, approximately 44×44 targets, contrast, landmarks/headings, reduced-motion preference and low-graphics preference pass automated and manual checks.
8. Loading, empty, recoverable route error, not-found, offline-not-ready, offline-ready, storage-unavailable and service-worker-unavailable states are implemented, understandable and keyboard operable.
9. Versioned persistence adapters pass save/load/migration/corrupt/oversize/import/export/reset tests. Storage failure falls back to session memory with an honest warning.
10. Offline shell works after first successful load; no unexpected network call occurs; update UI waits for confirmation and preserves data.
11. Restrictive CSP-compatible production output contains no `eval`, runtime CDN, analytics, login or personal-data field; privacy text matches actual storage/network behaviour.
12. Console-error and unhandled-rejection assertions pass on every exposed route and every degraded-capability fixture.
13. Baseline useful interaction and bundle-size measurements are recorded against the performance targets; no unexplained initial-route asset over 2 MB compressed.
14. Stage evidence pack is complete, and Stage 2 has not begun.

## Stage 2 acceptance gate — microscope vertical slice

All items are release-blocking and require exact evidence:

1. The route contains a connected, assessable **Orient, Learn, Explore, Investigate, Check, Explain and Connect** rhythm; free exploration remains available.
2. At least fungal, bacterial, plant, animal and one single-celled eukaryote evidence asset has complete licence/provenance, calibration/qualitative status and science review. No generated asset can enter an evidence role.
3. Magnification, FOV, scale, focus, centring, objective safety and measurement engines pass all invariants, boundary/invalid tests and false-positive regressions in `SCIENCE_REVIEW.md` and `TEST_PLAN.md`.
4. Students can select a slide, navigate the stage, centre it, choose 4×/10×/40×, use permitted coarse/fine focus, set light/contrast/stain, read total magnification/FOV/scale, record observations and reset through real controls.
5. Investigation evidence includes question/aim or hypothesis scaffold, variables, method/safety, observation/comparison table, conclusion, limitation/model limitation and deterministic data where variation exists; anonymous export/print works.
6. Check feedback validates scientific meaning, rejects empty/malformed/out-of-range/impossible answers, explains distractors and offers prompt → targeted hint → worked reasoning only after an attempt.
7. Explain includes a scored CER/comparison, and Connect applies microscopy evidence to a new but implemented context. Multiple evidence points drive `developing`/`secure`.
8. Scientific drawing supports title/specimen, total magnification or calibrated scale, clear outline/structured equivalent, observed labels, non-crossing label convention where visual, annotation and uncertainty. Overlay appears only after submission.
9. Teacher mode includes presentation size, labels, values, annotations, answers and model-limit toggles plus configured presets, pause/step only where motion exists, reset and a student-data-free deep link. Every effect is browser-tested.
10. Every control works with keyboard alone with visible focus; stage movement and drawing have non-drag paths. Screen-reader/table alternative exposes the same current state, actions, data and assessment result.
11. Reset-view preserves submitted evidence; reset-activity clearly names and confirms evidence deletion. Refused changes and failures leave state consistent.
12. Canvas unavailable, asset missing, calibration absent, storage failure/quota, service-worker failure and renderer error each use the documented graceful fallback without altered scientific results or false save/success claims.
13. All visible controls have unique accessible names and at least one Playwright test. Manual pointer and keyboard walkthrough records pass/fail for every control ID.
14. Unit, component, Chrome, Edge, Playwright WebKit, current Safari manual, axe, 320/375/768/1024/1440 visual, 200% zoom, offline, console, performance and repeated-route memory checks pass with reports.
15. A science teacher reviews content, assets, feedback, scale/focus limitations and classroom flow. Known limitations are visible. Stage evidence pack is complete, and Stage 3 has not begun.

## Dependencies, risks and mitigations

| Risk / dependency                              | Impact                                         | Required mitigation / owner decision                                                           |
| ---------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| No Git repository                              | Changes have no reliable history/recovery      | Decide own repo versus suite repo before Stage 1; create commits per approved stage            |
| No reviewed specimen/taxon assets              | Stage 2/3 cannot pass                          | Approve source/licence policy and specimens before UI asset work                               |
| Calibration missing for a desired micrograph   | Size tools could mislead                       | Mark qualitative only and disable measurement; source calibrated alternative                   |
| Safari/iPad/browser availability               | Cross-browser gate may be unverifiable         | Schedule named devices/current versions; do not substitute WebKit claim for Safari             |
| Service-worker/static-host rewrite differences | Deep links/offline may fail in deployment      | Select target host during Stage 1 and test its rewrite/CSP configuration                       |
| Stage 5 combined scope                         | Could violate bounded-module intent            | Reassess at Stage 4 gate; require explicit contract revision if another module stage is needed |
| Cultural source/review unavailable             | 3.1.7 release blocked                          | Keep route absent; do not generalise or generate substitute content                            |
| Practical evidence semantics                   | App could falsely claim 3.2.11                 | Require teacher-supervised confirmation and position app as scaffold/record only               |
| Local storage quota/private mode               | Evidence loss                                  | In-memory fallback, honest warning and immediate anonymous export                              |
| Existing Year 10 patterns                      | Dead links/shallow persistence could be copied | Reuse concepts only after review against this contract; no copy-wholesale approach             |
| AppleDouble files                              | Bundled junk or false scan results             | Ignore `._*` and `.DS_Store` in build, lint, provenance and test scripts                       |

## Decisions requiring teacher/product approval before Stage 1

1. Approve the initial-release scope and deferrals in `COVERAGE.md`.
2. Approve the Stage 0–7 mapping, especially the combined Stage 5 scope.
3. Decide Git/repository ownership and target static host.
4. Approve the initial specimen list, evidence asset licences and whether all Stage 2 specimens must be calibrated or some may be qualitative-only.
5. Approve school drawing, microscope-safety and prepared-slide conventions.
6. Nominate current Chrome, Edge, Safari and tablet devices for manual/browser evidence.
7. **Resolved 18 July 2026:** product owner selected Lake Illawarra—Hooka Point and Mullet Creek, replacing the earlier Badu choice, and explicitly deferred 3.1.7 until an authorised source, permission and cultural reviewer are available.
