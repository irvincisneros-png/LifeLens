# Stage 7 automated audit record

Audit date: 20 July 2026 (Australia/Sydney)

Build identity: `1.0.0-rc.3`

## Scope and disposition

The automated Stage 7 pass covers every currently released route, including bounded local Practice, Mastery, Explore/glossary, the Illawarra habitat investigation and the privacy-safe local teacher toolkit. The teacher toolkit provides route launch, outcome coverage, local assignment prompts, printable sheets, evidence-transfer guidance and reset controls; it is not an authenticated dashboard and does not create student tracking. Outcome 3.1.7 remains explicitly deferred and has no released route or substitute content.

This record does not claim human sign-off. Science-teacher, safety, accessibility-equivalence and classroom-flow review remain pending in `SCIENCE_REVIEW.md` and `TEST_PLAN.md`.

## Independent automated reviews

- Terra audited Practice and Mastery storage, deletion, evidence artefacts, distractor feedback, validation and accessibility. Findings were remediated and regression-tested.
- Terra audited Explore/glossary provenance and the Illawarra habitat investigation contract. The investigation now records aim, hypothesis, variables, controls, method, safety, seeded repeats, tabular results, graph decisions, interpretation, limitations and improvement, with local export and print. A follow-up audit added three source-scoped species teaching records and the required field ID, visible structure, microhabitat, conditions, behaviour/form, adaptation-evidence and uncertainty fields.
- Terra audited structural-comparison breadth and dichotomous-key visual comparison. The released activities now include ten source-scoped, code-native animal/plant schematics with semantic equivalents, plus keyboard-operable zoom and side-by-side key-feature comparison.
- Terra audited the teacher toolkit, released-route controls, offline contract and release artefacts. Runtime controls are reconciled with the control manifest on every released route; the inverse reconciliation also rejects untagged rendered interactive elements except documented learning-rhythm anchors and registered external source citations. Conditional service-worker update-dialog controls are covered separately with service workers enabled. Built asset paths are injected into the production service-worker cache.
- The Claude Opus adversarial-review findings were remediated: all eight attempt-gated workspaces now reject blank, whitespace-only, markup-only and structurally incomplete submissions without incrementing attempts, while complete incorrect submissions remain countable attempts. The control audit now includes the inverse rendered-interactive sweep, conditional PWA update controls and the explicitly registered query-only error-boundary seam. The learning-map module count is derived from the typed route list and reconciled against the rendered card count.

## Final verification

The definitive `npm run test:all` verification completed successfully on 20 July 2026. Type, lint, unit, component, build and the complete three-engine browser matrix passed in that command. A focused post-overhaul sweep also passed 159/159 checks across Chromium, installed Chrome and WebKit.

- TypeScript: `npx tsc --noEmit` — pass.
- ESLint: `npm run lint` — pass.
- Unit and contract tests: 44 files, 229 tests — pass.
- Component tests: 16 files, 65 tests — pass.
- Production build: `npm run build` — pass; build identity `1.0.0-rc.3`.
- Browser suite: 705 configured cases across bundled Chromium, installed Google Chrome and WebKit — 691 passed, 9 intentional WebKit skips and 5 infrastructure-level flaky retries; no final failures. Four bundled-Chromium native crashes and one transient WebKit load cancellation each passed again in isolation with retries disabled.
- Post-build outcome-game browser contract: 18/18 passed across all three engines with retries disabled.
- Automated accessibility: no serious or critical findings on the tested released route/state matrix.
- Responsive coverage: every released route at 320, 375, 768, 1024 and 1440 CSS pixels; representative 200% layouts at 640 and 1280; shared header at 160 CSS pixels — pass.
- Offline coverage: a root-only warm-up followed by cold offline navigation to `/cells/compare`, deterministic interaction, save and `/progress` verification — pass. The built service worker precaches all 55 emitted production assets and verifies route documents plus emitted assets.
- Control coverage: released-route runtime controls reconcile with unique manifest IDs, route/shell ownership, manifest mappings and accessible names; the inverse sweep rejects untagged interactive controls except the documented narrow link exemptions, while the conditional update dialog is covered with service workers enabled — pass.
- Privacy/network, service-worker fallback/update, print/export failure, storage failure, keyboard-only complete flow, five-run interaction baseline and 50-route-cycle memory checks — pass.

The interaction and transfer figures produced by the automated performance fixtures are local test measurements, not guarantees for every device.

## Manual browser evidence

The available macOS Safari smoke path is recorded in `MANUAL_BROWSER_MATRIX.md`. Microsoft Edge was not installed and therefore has no manual or installed-browser evidence. The automated WebKit project is useful regression evidence but is not represented as a substitute for human assistive-technology or Edge review.

## Known build-tool note

The production build completes successfully but vinext can emit an informational `Unknown` route-classification note. Route existence, refresh, not-found behaviour and navigation are independently asserted in the browser suite; this audit does not claim that vinext explicitly labels every route as recognised.

## Remaining release gates

- Named science-teacher review of content, feedback, calibration, assets and limitations.
- Human safety and classroom-flow review, including the real prepared-slide companion.
- Human accessibility review of non-visual scientific equivalence and assistive-technology flow.
- Microsoft Edge verification on an installed browser.
- Cultural review and explicit re-authorisation before any future 3.1.7 work; it remains deferred now.
- Product-owner decision to deploy. No deployment was performed during this audit.
