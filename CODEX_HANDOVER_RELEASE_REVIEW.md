# LifeLens 1.0.0-rc.1 — Independent Release Review & Codex Handover

**Reviewer:** Claude (adversarial release review, evidence-based)
**Review date:** 19 July 2026
**Build under review:** `1.0.0-rc.1`
**Repository:** `/Volumes/Irvin SSD/1. Data/Teaching - Subjects/Science Simulators/year-7-cells-classification`
**Application URL used:** `http://127.0.0.1:4173/` (HTTP, production build — not `file://`)

**Overall disposition: ACCEPTED WITH STATED LIMITATIONS.**
No P0. No P1. One systemic P2 functional defect (F1) should be fixed before classroom use. One P2 verification blind spot (F2) requires a re-scoped completion claim plus a new test. Seven P3 items are non-blocking.

---

## 0. How to use this document

This is a handover for an implementing agent. Work top-down: **F1 first**, then F2, then the P3 items.

Rules that apply to all work in this repository:

1. **Outcome 3.1.7 is explicitly deferred by the product owner (18 July 2026).** Do not add a route, navigation entry, mastery item, practice item, glossary term, asset or *culturally adjacent substitute*. Existing code guards must be preserved, not removed.
2. **Do not fabricate human review.** Never mark science, cultural, accessibility, Safari/Edge, screen-reader or classroom sign-off as complete. Human gate rows in `docs/RELEASE_COMPLETION_MATRIX.md` must stay blank until a named person fills them.
3. **Do not weaken a validator to make a test pass.** Positive feedback must validate the intended scientific answer, never mere syntax.
4. **Preserve Australian English.**
5. **Do not use generated imagery as scientific evidence.** The build currently ships zero generated raster assets; keep it that way.
6. After changes, re-run `npm run test:all` and update the counts in `docs/STAGE_7_AUTOMATED_AUDIT.md` to the newly observed values.

### Reviewer-caused tree changes (disclosure)

Running the verification suite regenerated build/report artefacts: `dist/`, `docs/stage-1/playwright-report/`, `test-results/`. **No source files were edited during review.** This handover document is the only file added.

---

## 1. Claims independently verified (do NOT redo this work)

Every headline claim was re-run and reproduced. Codex should treat these as settled.

| Claim | Verdict | Evidence |
|---|---|---|
| 206 unit/contract tests | **Confirmed** | `npx vitest run tests/unit tests/contracts` → 39 files, 206 passed |
| 36 component tests | **Confirmed** | `npx vitest run tests/component` → 13 files, 36 passed |
| 603 browser tests, 9 skips | **Confirmed** | `npx playwright test` → 603 passed, 9 skipped, 12.4 min, zero failures |
| Chromium / installed Chrome / WebKit projects | **Confirmed** | `playwright.config.ts:25-29` |
| 44 production assets precached | **Confirmed, precisely worded** | `BUILT_ASSET_PATHS` = 44 emitted assets; `REQUIRED_PATHS` = 33; union = 77 precache entries |
| 53 mastery templates | **Confirmed** | 53 templates over 18 outcomes; **0 for 3.1.7** |
| Outer archive SHA-256 | **Confirmed** | `shasum -a 256 -c release/checksums.sha256` → OK |
| 142 internal checksums | **Confirmed** | `shasum -a 256 -c FILE_MANIFEST.sha256` → 142/142 OK |
| Outcome wording "copied exactly" from syllabus | **Confirmed** | All 19 outcomes match `NSW Junior Science Syllabus.docx` verbatim |
| Six authentic micrographs | **Confirmed** | All six SHA-256 match filesystem **and** `src/data/microscope-assets.ts` |
| Build reproducibility | **Confirmed (new finding)** | Fresh rebuild → **122 of 124 `dist/` files byte-identical** to archived release, incl. `sw.js` and every hashed client chunk. Only `server/index.js` and `server/ssr/vinext-server.json` differ, solely by a per-build random `prerenderSecret`. No absolute build paths leak into bundles. |

### Outcome 3.1.7 — correctly and actively excluded

Not merely absent, but *enforced*:

- `src/assessment/mastery-question-bank.ts:1148-1149` — throws if a 3.1.7 item enters the bank.
- `src/explore/source-glossary.ts:293-297` — rejects Aboriginal / Torres Strait Islander / First Nations / Indigenous terms from the glossary.
- `src/assessment/practice-question-bank.ts:17` — excluded from practice.
- `/classification/cultural-context` returns a genuine **HTTP 404**.
- `tests/unit/mastery-question-bank.test.ts:16` asserts absence.

`docs/HABITAT_BADU_RIGHTS_CANDIDATES.md` (Badu is a Torres Strait island) was investigated and is **not a defect**: it is a superseded rights-research record for a habitat choice replaced by Lake Illawarra, approves zero media, bundles no assets, and registers no route. Retain as a non-production decision record.

### Additional properties falsified unsuccessfully (i.e. they hold)

- **Assessment integrity** — on `/cells/organelles`, the flawed model quote submitted verbatim, an empty response, and gibberish were **all rejected** with save disabled; a scientifically correct correction **enabled** save (control discriminates, is not inert).
- **Stale validation** — editing a validated answer back into a misconception **immediately disabled save without re-checking**.
- **Microscope science** — total magnification = eyepiece × objective, unsupported combos throw (`src/science/microscope/engine.ts:22-27`). Field of view measured 200.0 µm at 4× → 20.0 µm at 40×, exactly `20 × (40/objective)`. Coarse focus at 40× produced no state change plus a truthful safety message. Raising magnification while off-centre was **refused** and state was unchanged.
- **No false precision** — only 1 of 6 slides is calibrated; the other five return `null` field of view and genuinely `disable` the measurement controls with a stated reason rather than inventing a size.
- **Misconception strings** — "Mitochondria make energy" / "chloroplasts collect food from soil" appear **only inside `<blockquote>`** under "Investigate a flawed model". Deliberate pedagogy, not errors. **Do not "fix" these.**
- **Binomial validation** — `src/science/classification/taxonomy-engine.ts:130-158` implements genus case, epithet case, two-word structure, common-name rejection, epithet-alone rejection, abbreviation-before-full-use, and explicitly refuses to auto-repair spelling/case.
- **Privacy** — all requests same-origin `127.0.0.1:4173`; no analytics, CDN or runtime model calls. Import hardening real: 2 MB cap, depth 20, `__proto__`/`prototype`/`constructor` rejection, future-version rejection (`src/persistence/schemas.ts:11-125`).
- **Practice ≠ Progress** — practice persists under `lifelens:v1:practice-attempts`, separate from evidence stores; `practice-ready` is a distinct status.
- **Routing** — released routes deep-link HTTP 200; unknown/deferred paths return genuine HTTP 404 (not soft-404).
- **Responsive** — at 320 px: no horizontal scroll, no overflowing element, `overflow-x: visible` (defects not hidden). Wide tables scroll in `overflow-x: auto` wrappers. Zero console errors.

---

## 2. Findings

### F1 — Attempt gates are advanced by empty and invalid submissions (SYSTEMIC)

- **Severity:** P2 — highest-impact functional finding. Fix before classroom use.
- **Requirement:** Shared spec, Assessment and feedback contract — *"Provide three levels of help: prompt, targeted hint, worked reasoning **after an attempt**."*
- **Affected:** all attempt-gated workspaces. Empirically confirmed on `/microscope` and `/cells/theory-scale`.

**Root cause.** The attempt counter increments unconditionally, before validity is considered. The gate logic itself is correct (`src/assessment/microscope-assessment.ts:148-149`); it is being fed a polluted counter.

Primary site — `src/components/MicroscopeWorkspace.tsx:221-226`:

```ts
const checkAnswer = (questionId: string) => {
  const answer = answers[questionId] ?? "";
  const result = validateCheckAnswer(questionId, answer);
  const nextAttempts = (attempts[questionId] ?? 0) + 1;   // <-- increments even when result is invalid/empty
  setAttempts((current) => ({ ...current, [questionId]: nextAttempts }));
  ...
```

Same unconditional pattern at:

| File | Line |
|---|---|
| `src/components/MicroscopeWorkspace.tsx` | 224 |
| `src/components/CellTheoryScaleWorkspace.tsx` | 20 |
| `src/components/CellCompareWorkspace.tsx` | 71 |
| `src/components/CellOrganellesWorkspace.tsx` | 82 |
| `src/components/CellProcessesWorkspace.tsx` | 107 |
| `src/components/CellSpecialisationWorkspace.tsx` | 10 |
| `src/components/HabitatInvestigationWorkspace.tsx` | 176 |

**Reproduction A — `/microscope`, Question 1**
1. Load `http://127.0.0.1:4173/microscope`.
2. Type nothing into the Question 1 answer field.
3. Click **Check answer 1** twice.

Observed: validator correctly returns *"Enter a total magnification before checking."* both times, yet **"Show a targeted hint" enables after click 1** and **"Show worked reasoning" enables after click 2**. The question was never attempted.

**Reproduction B — `/cells/theory-scale`**
1. Load `http://127.0.0.1:4173/cells/theory-scale`.
2. Leave all four textareas empty.
3. Click **Check explanation draft** (`data-control-id="CELL-THEORY:check"`) three times.

Observed: `CELL-HELP:prompt` → `CELL-HELP:hint` → `CELL-HELP:worked` unlock in sequence with every field empty.

**Why existing tests did not prove it.** Two correct properties were tested in isolation and their *interaction* was never covered:
- `TEST_PLAN.md:78` tests empty strings only against the **correctness** matrix (does empty get marked correct? — no, correctly).
- `CONTROL_INVENTORY.md:84` tests help tiers only against an **attempt-count threshold**.
- No test asserts the invariant: *a rejected submission must not increment the attempt counter.*

**Claims currently contradicted.**
- `CONTROL_INVENTORY.md:84` — `MIC-HELP-HINT` "Disabled with explanation before required attempt".
- `docs/RELEASE_COMPLETION_MATRIX.md:19` — "Runtime control integrity … Pass".

**Smallest sound fix.** Increment the counter only for a genuine, parseable attempt — gate on `result.valid`, **not** `result.correct`. An honest wrong answer must still count as an attempt; an empty or malformed non-answer must not.

```ts
const result = validateCheckAnswer(questionId, answer);
if (result.valid) {
  setAttempts((current) => ({ ...current, [questionId]: (current[questionId] ?? 0) + 1 }));
}
setCheckFeedback((current) => ({ ...current, [questionId]: result.feedback }));
```

Apply the equivalent guard at each of the seven sites. Where a workspace's validator does not currently distinguish "malformed" from "wrong", add that distinction rather than approximating it with emptiness checks in the component.

**Acceptance criteria / tests to add.**
1. Unit test per workspace: `attempts` unchanged after empty, whitespace-only and malformed submissions; `attempts` **incremented** after a well-formed but incorrect submission.
2. Browser test: after three empty submissions on `/microscope` and `/cells/theory-scale`, "Show a targeted hint" and "Show worked reasoning" remain `disabled`.
3. Regression: existing threshold tests still pass with genuine wrong answers.

**Mitigating context (do not over-correct).** This does **not** create false-positive evidence. Save stays blocked, and in the living-things and cells workspaces viewing a worked example *locks* saving until a full reset, so the bypass cannot launder into Progress evidence. Keep those locks.

---

### F2 — Control-manifest reconciliation cannot detect an untagged control

- **Severity:** P2
- **Requirement:** Shared spec quality gate — *"generated control-inventory test confirming that **every exposed control** is wired, uniquely labelled, keyboard reachable, and covered by at least one browser test."*

**Evidence.** `tests/browser/control-inventory.spec.ts:24-25` enumerates `page.locator("[data-control-id]")` — it inspects only elements that **already carry** a control ID. It proves *"every tagged control has a manifest entry"*; it cannot prove *"every rendered control is tagged"*. Grep confirms no test anywhere asserts `:not([data-control-id])`.

**Measured impact.** On `/classify/compare`, **18 of 78** interactive elements carry no control ID (**16 visible**): the seven Orient→Connect rhythm-nav anchors and nine external source links. The shared spec's interaction-integrity contract explicitly includes **links**.

**Second blind spot.** The service-worker update dialog buttons "Apply update" and "Not now" (`src/offline/PwaControls.tsx:182-187`) carry **no `data-control-id` at all**, and the reconciliation test runs with `serviceWorkers: "block"` (`tests/browser/control-inventory.spec.ts:15`), so that dialog can never render during the test. These are genuinely user-reachable controls on every route.

**Why documents did not prove it.** `docs/STAGE_7_AUTOMATED_AUDIT.md:33` reports runtime controls "reconcile with unique manifest IDs" — true, but narrower than the spec gate it is offered against.

**Smallest sound fix.**
1. Add `data-control-id` to the two update-dialog buttons and register them in `CONTROL_INVENTORY.md` and `src/app/control-manifest.ts`.
2. Extend `control-inventory.spec.ts` with an inverse assertion: every `button`, `a[href]`, `input`, `select`, `textarea` on a released route either carries a `data-control-id` **or** matches an explicit, documented exemption list (in-page rhythm anchors, external citation links).
3. Add one browser test covering the update dialog with service workers **enabled**.
4. Re-scope `docs/RELEASE_COMPLETION_MATRIX.md:19` to state what reconciliation actually proves.

**Acceptance criteria.** Introducing an untagged interactive control into any released route must fail the suite.

---

### F3 — Home page module count is a hardcoded literal that already disagrees with the page

- **Severity:** P3
- **Location:** `app/page.tsx:57` — `<span className="count-badge">17 modules</span>`
- **Evidence:** the page renders **18 module cards** (21 `<article>` elements, three being "What is already working" cards). No test asserts the count — grep for `17 modules` returns only the literal itself. Either the badge is stale or it silently excludes `/explore`; nothing enforces either reading.
- **Fix:** derive the badge from the module array length; add a test asserting badge text equals rendered module-card count.

---

### F4 — ASSET_MANIFEST records an incorrect original hash for one specimen

- **Severity:** P3
- **Location:** `ASSET_MANIFEST.md:18`
- **Evidence:** row reads *"Original `7274f3ce…c7913111`; deployed `602a4cf1…c7913111`"*. True original SHA-256 is `7274f3ce7c59848b4ab1cb97419b080d5626e1980464d1531683374894b54842` (ends **`…94b54842`**). The suffix `…c7913111` is the *deployed* value, copy-pasted onto the original row.
- **Integrity impact:** none. The machine-readable record `src/data/microscope-assets.ts:78-79` is correct and is what the app verifies against. This is a human-facing documentation error only.
- **Fix:** correct the abbreviation to `…94b54842`. Consider generating the manifest hash column from `microscope-assets.ts` to prevent recurrence.

---

### F5 — Deliberate crash fixture ships in the production bundle

- **Severity:** P3
- **Locations:** `src/components/RouteFailureFixture.tsx:4` (throws), `app/page.tsx:19` (wired via `query.fixture === "route-error"`)
- **Evidence:** any user can crash the home page via `http://127.0.0.1:4173/?fixture=route-error`. The chunk `/assets/RouteFailureFixture-*.js` is precached into the service worker. Documented as a fault-injection seam at `TEST_PLAN.md:168`, but absent from `CONTROL_INVENTORY.md`.
- **Risk:** no data exposure; hygiene and student-disruption only.
- **Fix:** gate behind a build-time flag excluded from production, or register it explicitly as a documented control with a browser test.

---

### F6 — Release archive omits two named contract documents

- **Severity:** P3
- **Evidence:** archive top level contains `ACCESSIBILITY_STATEMENT.md`, `ASSET_MANIFEST.md`, `COVERAGE.md`, `FILE_MANIFEST.sha256`, `KNOWN_LIMITATIONS.md`, `SCIENCE_REVIEW.md`, `TEST_PLAN.md`, `dist/`, `docs/`, `package*.json`, `release/` — but **not** `README.md`, `CONTROL_INVENTORY.md` or `IMPLEMENTATION_PLAN.md`. `CONTROL_INVENTORY.md` is a mandated Stage 0 contract and the reference document for F2.
- **Fix:** add them in `scripts/create-release-archive.sh`, regenerate `FILE_MANIFEST.sha256` and `release/checksums.sha256`, and update the expected internal file count wherever it is asserted.

---

### F7 — README lacks two spec-mandated sections

- **Severity:** P3
- **Requirement:** Shared spec, Common deliverables item 3 — README with *"setup, scripts, deployment, supported browsers, and privacy model"*.
- **Evidence:** `README.md` covers setup, scripts and privacy thoroughly; it states **no supported-browser list** and **no deployment section**.
- **Fix:** add a "Supported browsers" section (current Chrome and Safari verified to the recorded boundary; Edge **not yet verified**) and a short "Deployment" section stating the deliberate no-deployment stance and that packaging is local-only. Do not imply Edge or Safari coverage that does not exist.

---

### F8 — Primary mobile navigation toggle marginally under stated target size

- **Severity:** P3
- **Evidence:** at 320 px the "Open navigation" button measures **40 × 43 CSS px** against the project's own stated *"approximately 44 × 44"* target (`ACCESSIBILITY_STATEMENT.md:11`). Passes WCAG 2.2 AA (24 × 24).
- **Important — do not "fix" the others:** all other sub-44 controls are **false alarms**. The 13 × 19 radios and 22 × 22 checkboxes are each wrapped in large clickable `<label>` elements (measured 242 × 173 and 288 × 59), so effective targets pass comfortably. Do not inflate those inputs.
- **Fix:** raise the nav toggle to ≥ 44 × 44.

---

### F9 — No version-control history for a release candidate

- **Severity:** P3
- **Evidence:** repository is on branch `main` with **zero commits**; every file is untracked. No tag, no commit hash, no provenance trail for `1.0.0-rc.1`. `TEST_PLAN.md:5` requires every automated run to record "application commit/revision" — currently impossible.
- **Fix:** commit the tree and tag `v1.0.0-rc.1` before sign-off. Confirm `.gitignore` excludes `dist/`, `test-results/`, `docs/stage-1/playwright-report/`, `node_modules/` and macOS `._*` sidecars.

---

## 3. Test sufficiency assessment

The suite is strong in depth and unusually strong in negative testing. Three structural blind spots:

1. **Interaction blindness (F2).** Reconciliation enumerates only already-tagged controls, so untagged controls are invisible *by construction*. This is the one place where the automation's shape guarantees it cannot find a class of defect.
2. **Property-interaction blindness (F1).** Correctness and gating are each tested well, but never together — which is exactly where the defect lives.
3. **Single-engine concentration.** All 9 skips are WebKit-only and are precisely the **visual-regression, memory, performance and offline** suites:
   - `tests/browser/visual.spec.ts:7` — 5 skips
   - `tests/browser/memory.spec.ts:4` — 1 skip
   - `tests/browser/performance.spec.ts:4` — 1 skip
   - `tests/browser/offline.spec.ts:8` and `:118` — 2 skips

   All are honestly justified in-code, but the consequence is that responsive **visual regression**, memory, performance and offline have **Chromium-only** evidence. Note `browserName` is `"chromium"` for the `channel: chrome` project, so `browserName !== "chromium"` skips **only** WebKit.

Everything else probed held: false-positive matrices, stale-validation invalidation, malformed-import handling, storage-failure paths and distractor explanations are genuinely implemented rather than asserted.

---

## 4. External human gates — cannot honestly be automated

Codex **must not** mark any of these complete.

1. **Named science-teacher review** of content, calibration, feedback and model limitations — including the nanoflagellate "instructional objective mapping", a declared teaching approximation awaiting review.
2. **Safety and classroom-flow review**, especially the prepared-slide practical companion with real materials.
3. **Screen-reader / assistive-technology equivalence** — VoiceOver + Safari plus one school-supported combination. No human screen-reader walkthrough has occurred. WebKit automation is **not** Safari.
4. **Microsoft Edge** on installed hardware — not installed in the build environment; zero evidence.
5. **Safari offline / PWA** — skipped in automation **and** explicitly not exercised in the manual Safari smoke path (`docs/MANUAL_BROWSER_MATRIX.md:11`). **Largest untested intersection in the project.**
6. **Phone-width manual walkthrough** at 320 px and 375 px.
7. **Cultural review and explicit re-authorisation** before any future 3.1.7 work.
8. **Product-owner deployment decision** — human rows in `docs/RELEASE_COMPLETION_MATRIX.md` correctly remain blank.

---

## 5. Requirement completion matrix

| Requirement area | Status | Basis |
|---|---|---|
| Exact syllabus coverage + assessable evidence | **Proven complete** | All 19 outcomes verbatim from `.docx`; each maps to route, task, evidence |
| Student workspaces | **Proven complete** | 23 routes on disk, all released, none placeholder |
| Orient→Learn→Explore→Investigate→Check→Explain→Connect | **Proven complete** (microscope, cells); **unverified** across all 18 | Verified in DOM on `/microscope`, `/cells/theory-scale`; not exhaustively walked |
| Teacher demonstration and local teacher tools | **Partially complete** | Browser tests incl. presets, print, resets, data-free deep links pass; no classroom trial |
| Investigations, evidence, revision, mastery | **Proven complete** | Investigation contract fields present; 53 templates; export/print exercised |
| Offline / PWA | **Partially complete** | Chromium/Chrome verified; **zero WebKit or Safari offline evidence** |
| Accessibility | **Partially complete** | Automated Axe, keyboard flows, 320–1440, `overflow-x:visible` pass; **no human screen-reader review** |
| Non-visual equivalence | **Unverified** | Semantic tables exist; scientific equivalence needs a specialist |
| Privacy and local-data boundaries | **Proven complete** | Same-origin only; hardened imports; anonymous stores; practice ≠ progress |
| Performance and browser requirements | **Partially complete** | Chromium baseline only; WebKit skipped; **Edge not run** |
| Scientific accuracy, provenance, model limitations | **Proven complete** (automated scope) | Hashes verified; maths verified; no generated imagery used as evidence |
| Required release artefacts and documentation | **Partially complete** | Checksums verify; F4, F6, F7 outstanding |
| Outcome 3.1.7 | **Explicitly deferred, validly authorised** | Product-owner deferral 18 Jul 2026; actively enforced in code |
| Interaction integrity | **Contradicted (bounded)** | F1 and F2 |

### Structural tension to raise with the product owner

Plan §19 and shared spec line 430 both state that no topic is complete while any outcome lacks teaching content and student evidence. With 3.1.7 validly deferred, the project **cannot** reach the specification's own "definition of done". This is a consequence of an authorised decision, not a defect — but the honest ceiling for this release is *"accepted with stated limitations"*, never *"complete"*. Do not let any document drift toward the latter.

---

## 6. Prioritised work queue for Codex

| # | Finding | Severity | Action | Gate |
|---|---|---|---|---|
| 1 | F1 | P2 | Guard attempt increment on `result.valid` across 7 workspaces | Before classroom use |
| 2 | F2 | P2 | Tag update-dialog controls; add inverse untagged-control assertion; re-scope matrix claim | Before sign-off |
| 3 | F4 | P3 | Correct cheek-cells original hash in `ASSET_MANIFEST.md:18` | Before sign-off |
| 4 | F9 | P3 | Commit + tag `v1.0.0-rc.1` | Before sign-off |
| 5 | F3 | P3 | Derive module count from data; add test | Non-blocking |
| 6 | F6 | P3 | Add README/CONTROL_INVENTORY/IMPLEMENTATION_PLAN to archive; regenerate checksums | Non-blocking |
| 7 | F7 | P3 | Add supported-browsers + deployment sections to README | Non-blocking |
| 8 | F5 | P3 | Gate crash fixture out of production or register as control | Non-blocking |
| 9 | F8 | P3 | Nav toggle to ≥ 44 × 44 (do not resize label-wrapped inputs) | Non-blocking |

After the queue: re-run `npm run test:all`, record the **actually observed** counts in `docs/STAGE_7_AUTOMATED_AUDIT.md`, and re-verify `release/checksums.sha256` plus `FILE_MANIFEST.sha256` if the archive was rebuilt.

---

## 7. Reviewer's note on overall quality

I approached this expecting polish masking incompleteness, and found the opposite. The documentation systematically **under**-claims: `KNOWN_LIMITATIONS.md` volunteers the Edge gap, `docs/MANUAL_BROWSER_MATRIX.md:59` states outright that "WebKit automation is not recorded as Safari or Edge human evidence", and `docs/RELEASE_COMPLETION_MATRIX.md` leaves every human signature blank rather than implying approval.

Two decisions deserve explicit preservation because they were made at real cost to visual appeal and are the correct scientific calls:

1. **Refusing to fabricate microscope calibration** on five of six slides — measurement controls are genuinely disabled with a stated reason instead of inventing a size estimate.
2. **Using code-native diagrams instead of generated organism imagery** — the build ships zero generated raster assets, so no generated image is ever presented as biological evidence.

Both findings above are **blind spots in otherwise-sound verification**, not misrepresentation. Do not regress either decision while fixing them.
