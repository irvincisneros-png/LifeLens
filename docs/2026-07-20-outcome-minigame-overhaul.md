# LifeLens public outcome mini-game overhaul

Date: 20 July 2026

Status: implementation complete; automated gates passed; deployment awaits the named human and product-owner decisions in `docs/RELEASE_COMPLETION_MATRIX.md`

## Product intent

LifeLens is now a public, teacher-directed lesson companion. A teacher can send students to `/play` or directly to one stable outcome URL while teaching. Each activity is a short visual, button-driven simulation that makes one outcome idea concrete.

This layer is deliberately not essay writing, quiz-first revision, formal assessment, grading or mastery tracking. Games use immediate feedback and temporary round progress only. They do not ask students to type answers, write to browser evidence stores, create accounts or claim that an outcome has been completed.

## Released game inventory

### Living world

| Outcome | Public game | Core mechanic |
| --- | --- | --- |
| 3.1.1 | **Life Signals Lab** | Activate multiple evidence signals for four unusual cases, then dock each complete pattern as living, once-living, never-living or a boundary case. |
| 3.1.2 | **Curator Chaos** | Select and place organism cards using a declared feature rule, identify a mystery record from its evidence, then send a stable shared handover label. |
| 3.1.3 | **Taxonomy Tower** | Stack kingdom through species in order for an eastern grey kangaroo, then unlock the correctly formed binomial *Macropus giganteus*. |
| 3.1.4 | **Feature Detective** | Build one supported structural similarity within each teaching group, then connect the groups with an evidence-limited difference. |
| 3.1.5 | **Estuary Adaptation Rescue** | Build two supported feature → condition → consequence routes, then stop a Lake Illawarra little-tern card at its habitat-only evidence boundary. |
| 3.1.6 | **Branching Trail** | Identify two mystery animals through observable dichotomous choices; a deliberate wrong turn can be backtracked and repaired. |
| 3.3.1 | **Kangaroo Evidence Web** | Connect a fixed audited source deck to the seven-rank classification and living-characteristic nodes it actually supports, then add the source-scope boundary. |

### Cells

| Outcome | Public game | Core mechanic |
| --- | --- | --- |
| 3.2.1 | **Cell Theory Voyage** | Reorder organism → tissue → cell → mitochondrion, then divide an existing cell to repair a tissue while all three cell-theory ideas illuminate. |
| 3.2.2 | **Cell Docking Bay** | Place structure tokens into both selected models or the plant model only; misplaced tokens remain on the dock. |
| 3.2.3 | **Organelle Operations** | Match cell events to the structure whose bounded introductory function responds; wrong stations remain offline. |
| 3.2.4 | **Same, Different, Maybe** | Sort tokens into shared, plant-model or unsupported zones, then test chloroplast support in declared green-leaf and root-cell models. |
| 3.2.6 | **Organelle Energy Exchange** | Build matter-input and matter-output routes for photosynthesis and respiration, then make a separate energy-transfer decision. |
| 3.2.8 | **Cell Team Rescue** | Use structural evidence to deploy six specialised plant and animal cells to the organism jobs they support. |
| 3.2.9 | **Organisation Builder** | Order one declared example as specialised cell → tissue → organ → organ system → organism. |
| 3.2.10 | **Shape Lab** | Select from competing structural features to restore each case-specific cell function; distractors leave the function offline. |

### Microscopy

| Outcome | Public game | Core mechanic |
| --- | --- | --- |
| 3.2.5 | **Microscope Mission** | Control focus direction on four authentic sources, collect evidence passports, match their visible patterns and activate a supported similarity/difference bridge. |
| 3.2.7 | **Scientific Sketch Sprint** | Draw a connected outline on an editable pad from the calibrated nanoflagellate source, add the visible 5 µm scale bar, and reject unsupported nucleus or chloroplast labels. |
| 3.2.11 | **Real Slide Relay** | Rehearse safety, choose observation targets for two real prepared-slide categories, plan a controlled comparison and preserve the not-visible/absent distinction. |

The UI catalogue groups 3.3.1 under Living world. Its fixed-source interaction shares the microscopy/integrated game implementation because both require especially strict evidence-scope handling.

## Routes and launcher

- Lobby: `/play`
- Direct route convention: `/play/<outcome-code-with-hyphens>`, for example 3.2.5 → `/play/3-2-5`
- Each game ends with a contextual **Explore deeper** link to the longer evidence activity, without implying that the mini-game itself completed the outcome.
- Unknown outcome slugs return a real 404.
- The Teacher page has one lobby launcher plus 18 direct `TEACHER-GAME-OPEN:<code>` links in the “One shareable mini-game for every released outcome” table. The teacher links and student catalogue are derived from the same source data.

Outcome 3.1.7 is deliberately absent from the public lobby, direct routes and Teacher catalogue. It must not be added or substituted until an authorised community context, sources, permission and cultural review are in place. `/play/3-1-7` must remain a 404.

## Completion and evidence boundaries

The shared game shell states that every round is a lesson companion, not a grade or a claim that the whole outcome is complete. In particular:

- 3.1.4 builds bounded within- and between-group structural comparisons but does not itself constitute or record the required investigation.
- 3.1.5 practises defensible feature-to-condition links; it neither proves field presence nor replaces fieldwork or the required written scientific report.
- 3.2.5 uses authentic reviewed images and a bounded instrument model, but it does not attest that the full investigation was completed.
- 3.2.7 builds an evidence-based game sketch from one reviewed source; it does not attest to a student’s independent microscope observation or completion of all drawing requirements.
- 3.2.11 is explicitly rehearsal only. It never presents fake observations or claims that physical slides were viewed or a teacher-supervised practical occurred.
- 3.3.1 is a fixed-source activity with a teacher-review requirement. It supports research reasoning but does not claim independent research, direct observation or completed review.

All other games also retain their per-outcome model boundary from the catalogue. Replay resets only in-memory game state; there are no formal scores, evidence records or learner progress writes.

## Architecture

The main implementation surfaces are:

- `src/outcomes/catalogue.ts` — single 18-outcome public catalogue, slugs, titles, lesson focus, deeper route, duration, availability and model boundary.
- `app/play/page.tsx` and `src/components/games/GameLobby.tsx` — public lobby.
- `app/play/[outcome]/page.tsx` — stable dynamic outcome route and not-found handling.
- `src/components/games/GameRenderer.tsx` and `src/components/games/MiniGameShell.tsx` — catalogue dispatch and the shared mission/deeper-learning/boundary frame.
- `src/components/games/living/LivingWorldGame.tsx` with `src/games/living/outcome-games-living.ts` — 3.1.1–3.1.6.
- `src/components/games/cells/CellsGame.tsx` with `src/games/cells/outcome-games.ts` — 3.2.1, 3.2.2, 3.2.3, 3.2.4, 3.2.6, 3.2.8, 3.2.9 and 3.2.10.
- `src/components/games/microscopy/MicroscopyGame.tsx` with `src/games/microscopy/game-engine.ts` — 3.2.5, 3.2.7, 3.2.11 and integrated fixed-source game 3.3.1.
- `app/gameplay.css` — lobby, shared game shell and responsive mechanic styling.
- `src/app/route-manifest.ts`, `src/app/control-manifest.ts` and `CONTROL_INVENTORY.md` — exposed `/play` route and auditable `GAME-LAUNCH`, `GAME-ACTION`, `GAME-REPLAY`, `GAME-DEEPER` and `TEACHER-GAME-OPEN` families.
- `src/teacher/released-route-board.ts` and `src/components/TeacherPresentationWorkspace.tsx` — Teacher launcher derived from the public catalogue.

The social preview is `public/og.png`; `app/layout.tsx` exposes it through host-derived absolute Open Graph and X/Twitter metadata.

## Offline/cache behaviour

`public/sw.js` includes `/play`, all 18 direct game routes, the authentic specimen images and install icons in `REQUIRED_PATHS`. The production build then injects every emitted JavaScript, stylesheet and static asset through `scripts/inject-service-worker-precache.mjs`. A successful online service-worker install is required before offline use. Only declared released paths receive navigation-cache support; unregistered paths return the explicit offline error instead of an unrelated fallback page.

## Verification

Focused mini-game and manifest gates:

```sh
npx vitest run \
  tests/unit/outcome-catalogue.test.ts \
  tests/unit/outcome-games-living.test.ts \
  tests/unit/outcome-games-cells.test.ts \
  tests/unit/outcome-games-microscopy.test.ts \
  tests/component/outcome-games-living.test.tsx \
  tests/component/outcome-games-cells.test.tsx \
  tests/component/outcome-games-microscopy.test.tsx \
  tests/contracts/control-manifest.test.ts
npm run typecheck
npm run lint
npm run build
npx playwright test --project=chromium tests/browser/outcome-games.spec.ts
```

Offline and full release gates:

```sh
npx vitest run tests/unit/classification-offline-contract.test.ts
npm run test:offline
npm run test:all
```

The browser game contract verifies all 18 direct links, 320 px layout, a playable action, no essay/text field, no browser-storage mutation, stable refresh, keyboard-only dichotomous-key completion, all Teacher launch links, and 404s for 3.1.7 and unknown slugs.

Final automated evidence recorded on 20 July 2026:

- TypeScript typecheck and ESLint: pass.
- Unit and contract tests: 44 files, 229 tests passed.
- Component tests: 16 files, 65 tests passed.
- Focused outcome-game and manifest suite: 53 tests passed.
- Outcome-game browser contract: 18 tests passed across Chromium, installed Chrome and WebKit.
- Full browser matrix: 691 passed, 9 intentional skips and 5 infrastructure-level flaky retries, with no final failures across Chromium, installed Chrome and WebKit. Four bundled-Chromium native crashes and one transient WebKit load cancellation recovered on retry; every affected assertion then passed again in isolation with retries disabled.
- Production build: pass, with 55 emitted assets injected into the offline precache.
- Offline warm-load gate: pass.

## Release review notes

- `app/layout.tsx` currently publishes `robots: { index: false, follow: false }`. The site remains publicly reachable by URL, but search engines are asked not to index it. Confirm that this matches the intended classroom-sharing policy before production launch.
