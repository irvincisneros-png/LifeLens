# Release completion matrix

Candidate: `1.0.0-rc.3`

Prepared: 20 July 2026 (Australia/Sydney)

This is the authoritative release-gate register. Automated results may be recorded by the build team; named human reviewers must record their own findings and decisions. A blank signature is a pending gate, never an implied approval.

## Automated and artefact gates

| Gate | Evidence | Status |
| --- | --- | --- |
| Exact released outcome coverage | `COVERAGE.md`; outcome-schema and orphan checks | Pass, with outcome 3.1.7 explicitly authorised as deferred |
| Scientific engines and invalid-input handling | 229 unit/contract tests; all attempt gates reject blank, markup-only and incomplete submissions without counting them; all 18 released mini-game engines covered | Pass |
| Component behaviour | 65 component tests, including the living-world, cells and microscopy mini-game families | Pass |
| Browser, keyboard and responsive behaviour | Definitive `test:all` matrix: 705 configured cases, 691 passed, 9 intentional WebKit skips and 5 infrastructure-level flaky retries; no final failures. Four bundled-Chromium native crashes and one transient WebKit load cancellation then passed in isolation with retries disabled. A separate post-build mini-game contract passed 18/18 across Chromium, installed Chrome and WebKit. | Pass, with runner-level retry evidence retained |
| Accessibility automation | Released route/state matrix, `/play`, all 18 direct mini-game routes, drawing state, focus styling and serious/critical Axe assertions | Pass; not human WCAG sign-off |
| Offline/PWA | Root-only warm-up, cold offline deep link, task/save/progress verification; `/play` plus all 18 game routes included; 55 emitted assets precached | Pass |
| Privacy and network | No unexpected external runtime calls; local anonymous evidence and preferences | Pass |
| Runtime control integrity | Runtime/manifest reconciliation, inverse untagged-interactive sweep with documented rhythm/source-link exemptions, unique IDs and accessible names, effect-mapped browser tests; conditional update dialog covered with service workers enabled | Pass |
| Production artefact | Versioned archive, outer SHA-256 and internal `FILE_MANIFEST.sha256` | Pass |
| Deferred cultural module | No route, mastery item or substitute content for outcome 3.1.7 | Pass for the approved deferment; cultural review required before future inclusion |

Exact automated evidence is in `docs/STAGE_7_AUTOMATED_AUDIT.md`. Browser boundaries are in `docs/MANUAL_BROWSER_MATRIX.md`.

## Human release gates

Reviewers should follow `docs/HUMAN_RELEASE_REVIEW.md`, record findings below and attach supporting notes or issue references. A gate passes only when all release-blocking findings are closed or the reviewer explicitly accepts a documented limitation.

| Gate | Named reviewer | Date | Decision (`pass` / `fail` / `pass with accepted limitation`) | Evidence or finding references | Signature/initials |
| --- | --- | --- | --- | --- | --- |
| Science content, data, diagrams, feedback and model limitations |  |  |  |  |  |
| Safety and classroom flow, including prepared-slide companion framing |  |  |  |  |  |
| Keyboard and screen-reader equivalence (VoiceOver + Safari and one school-supported combination) |  |  |  |  |  |
| Phone-width visual/manual control walkthrough at 320 px and 375 px |  |  |  |  |  |
| Safari laptop/tablet browser walkthrough |  |  |  |  |  |
| Chrome laptop/tablet browser walkthrough |  |  |  |  |  |
| Microsoft Edge laptop/tablet browser walkthrough |  |  |  |  |  |
| Product-owner release decision |  |  |  |  |  |

## Release decision

- Candidate checksum verified: `yes` / `no`
- All release-blocking findings closed: `yes` / `no`
- Approved destination/environment: ______________________________________
- Deployment authorised: `yes` / `no`
- Product owner: ____________________  Date: __________  Signature/initials: __________

No deployment is authorised by this document until the product-owner row and release decision are completed.
