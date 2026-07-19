# LifeLens Year 7 Cells & Classification — Verification Contract

## Purpose and completion rule

This Stage 0 plan defines evidence required before implementation claims are accepted. A screenshot or successful build alone is not proof. Tests run through a local HTTP production server where browser behaviour is involved. Every automated run records command, application commit/revision, browser/version, date, result and report path; every manual run records tester, device/browser, viewport and findings.

An exposed route/control with no mapped passing browser test is a release blocker. A skipped release-gate test counts as not passed unless the product owner explicitly accepts a documented platform limitation.

## Test layers

| Layer             | Tool / method                                                                                            | Main responsibility                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Schema/content    | TypeScript build plus schema scripts                                                                     | Exact outcome map, curated data, provenance, route status, question/help consistency and orphan detection |
| Unit              | Vitest                                                                                                   | Pure science engines, validators, unit/rounding, persistence migration and evidence aggregation           |
| Component         | Testing Library + Vitest/axe where suitable                                                              | Semantic names, focus/error/status behaviour and engine-to-view wiring                                    |
| Browser           | Playwright Chromium and installed Edge channel; Playwright WebKit supplementary                          | Real controls, keyboard, route/deep-link, storage, offline, fallback and console behaviour                |
| Safari            | Current Safari manual on macOS and nominated iPad/tablet; WebKit automation adds regression coverage     | Actual Safari layout, focus, PWA/offline/storage and print behaviour                                      |
| Visual/responsive | Browser screenshots plus manual comparison                                                               | 320/375/768/1024/1440, 200% zoom, theme/preferences and print                                             |
| Human review      | Named science teacher, accessibility reviewer, cultural reviewer where relevant, classroom-flow reviewer | Scientific/cultural meaning, non-visual equivalence, safety and classroom usability                       |

## Environment matrix

### Required viewport widths

Test each exposed route at **320, 375, 768, 1024 and 1440 CSS pixels**. Heights are recorded and chosen to expose realistic phone, tablet and laptop scroll behaviour, not cropped to hide issues. At 320 and 375 px, manually confirm no clipped/overlapping content, off-screen required control or page-level horizontal scroll. At 768 and 1024 px include portrait and landscape where the nominated device supports them. Test 200% browser zoom on representative laptop widths and text reflow up to the WCAG target.

### Required browsers

- Current stable Google Chrome on nominated school laptop.
- Current stable Microsoft Edge on nominated school laptop.
- Current Safari on macOS and the nominated iPad/tablet.
- Playwright Chromium and Edge channel in automated CI/local runs; WebKit automation is additional evidence and is never reported as proof of current Safari by itself.

Exact versions and operating systems go in each stage report. Browser installation/availability is checked before gate dates, not discovered at sign-off.

## 1. Science-engine and data tests

### Microscope unit suite

| Test family                 | Required cases                                                                                                                                                                                            |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Magnification               | 10× eyepiece with 4×/10×/40× objectives yields exactly 40×/100×/400×; unknown, string, null, zero, negative, non-finite and imported unlisted values are rejected                                         |
| Field of view               | Reference calibration identity; inverse objective relation; monotonic decrease; exact internal value; display rounding only at formatting boundary; zero/negative/missing calibration refuses measurement |
| Scale bar                   | Correct specimen-space distance across CSS resize, DPR 1/2/3, 200% zoom fixture and low-graphics mode; unit conversion and warranted significant figures; no bar for qualitative-only asset               |
| Size estimate               | Fractions just above 0, 1, typical values; 0, negative, >1, empty, whitespace, exponent overflow, `NaN`, `Infinity`, locale punctuation policy and malformed import                                       |
| Focus                       | Fine `0.01`, coarse `0.08`, clamping at 0/1, deterministic semantic states, blur monotonic with error, narrower tolerance at higher objective, exact in-focus plane                                       |
| High-power safety           | Coarse focus at 40× returns refusal/warning and bit-for-bit unchanged focus state; permitted at 4×/10×                                                                                                    |
| Centring/objective          | Within tolerance permits objective change and preserves specimen centre; just outside refuses; refused change preserves all state; boundaries never wrap                                                  |
| Illumination/contrast/stain | Supported boundaries and options; malformed imports rejected; visual changes do not alter measurement, evidence correctness or focus state                                                                |
| Reset                       | View reset restores documented slide start state, cancels transient modes and preserves submitted evidence; activity/evidence reset remains separate                                                      |
| Asset role                  | Generated/decorative asset cannot validate as evidence/micrograph/authentic specimen; missing checksum/licence/review/calibration fields fail relevant role schema                                        |

### Classification and dichotomous-key unit suite

- Every audited taxon has exactly one required `kingdom → phylum → class → order → family → genus → species` path, source and review date.
- Binomial validator tests correct form, wrong case, one/three words, common name, specific epithet alone, surrounding/repeated spaces, misspelling, invented taxon, markup injection and genus abbreviation before/after full unambiguous use.
- Feature matrix distinguishes observed/inferred/decision/unknown/uncertain and rejects incompatible or unsupported claims without turning missing evidence into absence.
- Key graph fixtures cover: valid minimal/branching keys; zero/one/three alternatives; different-feature alternatives; overlap; gap/non-exhaustiveness; identical statements; empty text; subjective threshold without units; cycle; orphan; unreachable node; missing target; duplicate terminal; unresolved specimen; specimen resolved twice; undeclared specimen; hidden/geographic/behavioural feature; malformed/oversized import.
- Every valid key executes deterministically against all declared fixtures and resolves each specimen exactly once.

### Living-things candidate and deferred cell/context suites

- Cell-type occurrence matrix rejects incompatible structures; plants retain respiration; animals never photosynthesise; bacteria lack a membrane-bound nucleus; fungi do not gain chloroplasts by generic plant defaults.
- Process records preserve reviewed matter inputs/outputs, organelle association and energy-transfer wording.
- Every specialised cell maps to reviewed feature/function and tissue/organ context; organisation level validators reject organelle-as-cell and tissue-as-organ swaps.
- The released living-case suite requires the exact 12 qualified cases, complete current sort and multiple appropriate evidence categories; it rejects movement-only, visible-reproduction-only, dormancy-is-dead, unknown-as-absence, copied-source and practice-only-worked reasoning. Virus remains the sole boundary/extension case and is excluded from CER evidence.
- Living support tests prove prompt after attempt 1, hint after attempt 2 and worked reasoning after attempt 3; help provenance survives case/CER reset, worked reasoning locks saving, and only a full activity reset permits a fresh independent attempt.
- Adaptation validator flags unsupported teleology, missing environmental factor/evidence and generated evidence assets.
- Cultural-content build validation requires a specific context, public authoritative attribution, permissions/review status and no generated cultural asset role.
- Dossier submission rejects missing classification, life characteristics, cell link, adaptation evidence, bibliography, visual rights or final synthesis; teacher-added entries must pass the same schema.

### Evidence and assessment suites

- Exact official outcomes are present once; every implemented outcome has content, task and assessable evidence; no question references a deferred outcome in a released bank.
- Question schema requires outcome, concept, difficulty, representation, misconception, validated answer, distractor explanations and configured prompt/hint/worked reasoning.
- `secure` cannot result from a single item, a single representation or a practice-only task. Test configured multiple-evidence thresholds, revisions, hint use and version changes.
- Equivalent scientific answers within explicit rounding/format rules pass; malformed/empty/out-of-scope/non-simplified/scientifically impossible inputs fail.
- False-positive regression fixtures include every misconception listed in `SCIENCE_REVIEW.md`, plus empty strings, whitespace, partial keywords, copied prompt text, multiple conflicting options, stale validation after edit and “worked reasoning shown” without an independent answer.
- Attempt-gated help tests prove that empty, whitespace-only and malformed submissions leave the counter unchanged, while a complete but scientifically incorrect response advances the next help tier without creating Progress evidence.
- Feedback identifies why a distractor/error is wrong; correctness is never encoded only as a boolean/colour.

## 2. Persistence, privacy and import/export tests

- Save/load round trip for preferences, drafts, attempts and submitted evidence; reload and browser restart where the environment permits.
- Version migration from each retained schema fixture; future/unknown version rejection; corrupt/truncated/oversized/deep/prototype-key/unknown-field imports; atomic rollback on failure.
- 2 MB import boundary just below/at/above; Unicode and Australian English text; no executable HTML/script rendering.
- IndexedDB unavailable, localStorage throws, quota exceeded mid-write and private-mode-like failure: switch to in-memory session, retain current work, show warning and keep export functional.
- Anonymous export contains no name, email, stable device identifier, analytics ID, browsing history or unrelated storage. Export validates against its published schema and reimports after confirmation.
- Merge versus replace preview is explicit. Cancel changes nothing. Invalid import never partially merges.
- Reset current/view/activity/all semantics match `CONTROL_INVENTORY.md`; reset-all accepts/cancels with correct focus, deletes only named LifeLens data, and reports/rolls back a transaction failure.
- CSP/network inspection confirms no analytics, advertising, fingerprinting, cloud storage, runtime model or third-party CDN requests.

## 3. Accessibility and keyboard tests

### Automated checks

- Axe or equivalent has no serious/critical findings on every exposed route in default, error, empty, loading, offline and modal states. Automated success is not treated as full WCAG proof.
- Landmarks, heading hierarchy, page title, form labels/descriptions, table headers, error associations, dialog name/description, unique IDs and unique accessible control names are asserted.
- Colour contrast is tested for default/focus/error/correctness states; correctness and selected state retain text/icon/structure with colour removed.
- Route/control manifest test verifies each exposed `controlId` has an accessible name, handler, keyboard reachability metadata, browser-test mapping and non-drag/non-visual path flag where required.

### Required manual keyboard sequence

For every exposed route:

1. Start at the browser chrome and use keyboard only.
2. Confirm skip link is first, visible and lands at main content.
3. Traverse header, route content, dialogs, disclosures, tables and footer in logical order with no focus loss or hidden focus.
4. Activate every control using native expected keys; Escape closes temporary UI and returns focus; dialogs contain focus without trapping it after close.
5. Complete the entire student task and save evidence without pointer, drag, Canvas drawing or hover.
6. Trigger and recover from validation, storage and renderer failure.
7. Repeat representative flows at 200% zoom, reduced motion and low graphics.

The microscope keyboard run explicitly covers objective selection, four-way stage movement, centring, coarse/fine focus, light/contrast, stain, scale/measurement, observation table, assessment/help, drawing structured alternative, teacher toggles and both reset scopes.

### Screen-reader/non-visual equivalence

- Named reviewer runs at least VoiceOver + Safari and one additional school-supported combination if available.
- Microscope alternative reports selected slide, objective, total magnification, calibrated/qualitative status, FOV, stage region, focus semantic state, light/contrast, observed features and warnings without requiring image/blur perception.
- Canvas-off path permits the same actions, measurements, observation evidence, scoring and export. Compare serialized engine/evidence outputs between visual and non-visual flows.
- Live regions announce discrete objective/focus boundary/save/error events once and do not announce every animation frame or repeated held-button step.
- Drawing structured alternative is assessed using the same title, scale/magnification, observed feature, label and uncertainty rubric.

## 4. Route, refresh and deep-link tests

For every exposed route and stable anchor/preset:

- navigate from the learning map and primary navigation;
- paste the URL into a fresh context;
- reload at the route through the production preview/static host;
- use back/forward across route and in-route history states;
- open in a new tab;
- exercise a valid student-data-free query preset and malformed/unknown query;
- confirm route title, heading and focus/announcement;
- confirm unknown/deferred path renders accessible not-found and never a placeholder;
- confirm static assets return real 404 rather than the application HTML.

Stage 1 route scope is only `/`, `/about` and its stable anchors. Stage 2 adds `/microscope`, `/microscope/drawing` and the microscope presenter within `/teacher`. The bounded Stage 3 classification candidate adds `/classify/purpose`, `/classify/compare`, `/classify/keys` and `/progress`. Stage 4 adds the sourced candidates `/classify/taxonomy`, `/living/evidence` and `/habitat/investigate`; only cultural-context remains a real not-found Stage 4 path. Stage 6 adds `/practice`, `/mastery`, `/explore` and the privacy-safe local `/teacher` toolkit. The toolkit provides route/activity presets, coverage, prompts, printable sheets, anonymous evidence-transfer guidance and confirmed resets without reading student records, creating accounts or substituting for an authenticated class-management platform.

Taxonomy browser/unit coverage must exercise all seven ranks, every curated taxon, common-name and epithet-only misconceptions, word count, case and accepted spelling, replayed correction history, duplicate IDs, hostile prototypes/array keys, source visibility, storage fallback, draft reset versus taxonomy-only deletion, import/progress revalidation, 320–1440 px layouts, warm offline reload, Chromium/Chrome/WebKit and serious/critical Axe checks.

Living-things browser/unit coverage must exercise all 12 exact case qualifications and claim-level sources, the complete-sort gate, seven-characteristic framing, unknown-versus-absence, the virus boundary exclusion, three misconception checks, gated support and worked-example lock, independently worded CER plus limitation, separate export/delete, shared progress import/reset transactions, 320–1440 px layouts, warm offline reload, keyboard operation and serious/critical Axe checks.

Lake Illawarra habitat browser/unit coverage must exercise all seven learning steps, source-linked text-only condition and observation records, three-condition/two-observation/method gate, cautious feature-to-condition report reasoning, teleology and contradiction rejection, limitation requirement, attempt-gated support/worked-example lock, shared classification-evidence persistence and progress status, 320–1440 px layouts, keyboard operation and serious/critical Axe checks.

## 5. Every-visible-control verification

`CONTROL_INVENTORY.md` is machine-readable enough to generate a required coverage report:

```text
controlId → exposed route(s) → accessible name → effect assertion → keyboard test → reset/error test
```

For each exposed ID, at least one Playwright test must assert the promised state/output change, not just a click. Boundary/refusal controls assert unchanged protected state plus visible/status feedback. A manual pointer and keyboard walkthrough records pass/fail for every visible instance. Controls conditionally absent (for example install prompt, pause without motion, uncalibrated measurement) receive presence and absence tests.

The build fails if runtime manifest IDs and inventory/test-map IDs differ, if accessible names duplicate within context, or if a control's only assertion is visibility.

## 6. Browser fallback and failure tests

| Capability/failure                                 | Injection method                                             | Required assertion                                                                          |
| -------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Canvas unavailable / context creation returns null | Init script/stub before app load                             | Semantic microscope/drawing alternative completes same task and evidence; no uncaught error |
| WebGL unavailable (later cells)                    | Stub context                                                 | SVG/HTML/table alternative; same science and scoring                                        |
| Storage unavailable/quota                          | Stub APIs/forced transaction error                           | Session memory, honest warning, export enabled, no false saved state                        |
| Service worker unsupported/register failure        | Stub registration                                            | Online app continues; offline unavailable message; retry where meaningful                   |
| Network offline                                    | Browser context offline after warm load and during cold load | Warm core routes/tasks/assets work; cold state clearly explains first-load requirement      |
| Specimen asset 404/corrupt/decode failure          | Route interception/fixture                                   | Specimen blocked, alternative reviewed specimen offered, no decorative substitution         |
| Calibration absent                                 | Qualitative fixture                                          | Measurement/scale disabled with reason; observation still possible                          |
| Route/renderer exception                           | Fault fixture                                                | Accessible error boundary, retry/reset/semantic fallback, evidence preserved                |
| Export/print failure                               | Stub Blob/download/print                                     | No success claim; data retained; copyable semantic summary                                  |
| Reduced motion/low graphics                        | Emulated media/preference                                    | No unsafe motion; engine state/result exactly unchanged                                     |

Every page run installs listeners that fail the test on unexpected `console.error`, page error, failed assertion-worthy network request or unhandled rejection. Expected injected failures must be allow-listed narrowly and still handled in UI.

## 7. Offline and service-worker tests

- Fresh online first load reports not-ready until required assets cache successfully; ready status appears only after verification.
- With a warm cache, reload and complete every initial-release core activity offline, including evidence save, progress, anonymous export and print styles.
- No unexpected network request occurs in the offline core flow. Missing optional lazy asset has the defined unavailable state.
- Cache version/update tests: old app + old evidence, new waiting worker, user postpones, user accepts, evidence survives, route reloads, schema migration succeeds, old caches are cleaned only after activation.
- Partial cache/install failure does not evict a working previous version or claim readiness.
- Direct deep link while offline works for precached released routes after initial installation.
- Service-worker-disabled browser continues online with accurate status.

## 8. Responsive and visual verification

At each required width, capture and inspect:

- default, longest-label/content, validation-error, loading, empty, offline/storage warning, dialog, expanded help and teacher presentation states;
- microscope controls with all current values/units, comparison table, drawing alternative and semantic fallback;
- navigation open/closed at phone width; no hidden essential action behind hover;
- focus rings, selected/correct/incorrect states in forced monochrome or colour-disabled review;
- reduced-motion and low-graphics presentations;
- print preview for investigation/evidence/progress outputs.

Failures cannot be hidden with `overflow-x: hidden`. Component-level intended scrolling (for example a wide data table) requires labelled instructions, keyboard reachability and a stacked/accessible alternative where content would otherwise be lost.

## 9. Performance and memory

### Targets and test conditions

- Useful first interaction within about **3 seconds** on a nominated typical school laptop with warm cache; record hardware, network/CPU throttle and median of at least five runs.
- Initial route under **2 MB compressed where practical**; report JS/CSS/font/image breakdown and justify any exceedance.
- Responsive controls target **30–60 fps**; low graphics remains usable at **20–30 fps**. Record worst representative microscope pan/focus and later model interactions.
- Rendering pauses when the tab is hidden or a scene is static. Device pixel ratio and object/image decode budgets are capped.
- Repeating route enter/leave, slide switch, animation start/stop and evidence modal open/close at least 50 times shows no continually growing listeners, timers, workers, canvases, object URLs or unbounded heap trend.

### Required evidence

Build/bundle report, Lighthouse-style diagnostic where useful, browser performance trace for the heaviest initial activity, memory snapshots/trend, network request list, image decode sizes and documented thresholds. Performance tests verify low graphics changes presentation only, not scientific state/results.

## 10. False-positive assessment suite

Every evidence-producing validator has named negative fixtures. Minimum microscope/classification cases include:

- correct numeric token plus wrong unit or scientifically impossible explanation;
- empty/whitespace/HTML-only response;
- copied question/prompt/hint text;
- two conflicting choices or stale previously valid result after editing;
- magnification computed by addition, objective alone or unsupported lens;
- size estimate from an uncalibrated slide;
- “more magnification always shows more detail”;
- feature labelled observed when the reviewed asset says not visible;
- bacteria described as tiny animal cells;
- key with two grammatical alternatives that overlap or omit a fixture;
- key that validates structurally but resolves two specimens to one terminal;
- classification explanation that says only “to put things in groups” without organisation/identification/communication evidence;
- scientific drawing with unseen labels, no title and no scale/magnification;
- answer revealed through worked reasoning and then resubmitted without required independent application.

Each fixture asserts `incorrect` or `invalid`, specific feedback, no positive evidence record and no `secure` status change.

## 11. Stage gate execution

### Stage 1 test gate

Run and archive:

1. clean install, licence record, strict typecheck, lint, production build;
2. schema/content/route/control manifest suites;
3. all unit/component tests for persistence, import/export/reset, preferences and shell states;
4. Chrome/Edge/WebKit automated route, keyboard, accessibility, offline shell, degraded capability and console suites;
5. 320/375/768/1024/1440 visual matrix plus 200% zoom;
6. current Safari manual route/keyboard/storage/offline/print smoke;
7. performance/bundle/network baseline;
8. manual every-control walkthrough for Stage 1 IDs;
9. completed stage evidence pack with zero unapproved skip, serious accessibility finding, dead/deferred control, console error or unhandled rejection.

The precise functional acceptance criteria remain those in `IMPLEMENTATION_PLAN.md` “Stage 1 acceptance gate”; both documents must be satisfied. Stop before adding the microscope route.

### Stage 2 test gate

Run and archive:

1. full Stage 1 regression;
2. microscope magnification/FOV/scale/focus/centring/safety/asset-role unit and boundary suites;
3. assessment false-positive, help, evidence aggregation, drawing and investigation schema suites;
4. component and real-browser effect/error/reset test for every exposed `MIC-*` and teacher control;
5. keyboard-only complete Orient→Connect flow and pointer flow;
6. Canvas-off, asset-failure, calibration-missing, storage/quota, service-worker and renderer-failure complete flows;
7. Chrome, Edge, WebKit automation and current Safari manual flow;
8. all viewport/zoom/print/teacher-presentation visual reviews;
9. warm offline complete activity/export/deep-link run;
10. performance trace, FPS/interaction latency and 50-cycle memory test;
11. named science-teacher asset/content/model/feedback review, accessibility non-visual-equivalence review and classroom-flow review;
12. evidence pack with exact results and zero unmet release blocker.

The precise content/functional criteria remain those in `IMPLEMENTATION_PLAN.md` “Stage 2 acceptance gate”; both documents must be satisfied. Stop before Stage 3.

## 12. Later-stage regression rule

Each Stage 3–6 module begins with pure engine/schema fixtures and tests before route integration. Its exit run includes all prior automated suites, every prior exposed-control test, browser/viewport/offline/console smoke for every released route, and targeted human review. A new module cannot weaken a prior result, add a dead route/control, introduce an orphaned outcome, or turn a known false-positive fixture green.

Stage 7 repeats the full suite and uses reviewers sufficiently independent of the builder. Completion requires reports and a signed matrix, not narrative assertion.

## 13. Evidence report template

For each stage record:

- source revision and exact files/modules changed;
- completed and intentionally deferred scope;
- updated coverage/control IDs;
- commands, counts, passes/failures/skips and report locations;
- browser/version, routes, controls and viewports exercised;
- automated/manual accessibility findings;
- science fixtures/constants/assets/limitations and reviewer status;
- console errors, unhandled rejections and unexpected requests (including explicit zero);
- performance, bundle and memory measurements;
- screenshots/recordings for main student/teacher/fallback flows where useful;
- known failures and unmet gates; owner and disposition;
- explicit statement that the next stage has not begun.
