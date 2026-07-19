# LifeLens Year 7 science

LifeLens is an anonymous, local-first Year 7 science learning site covering released microscope, living-things, classification, habitat, cells, prepared-slide record, organism-dossier, local practice and source-scoped glossary activities.

## Run locally

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run test:unit
npm run test:component
npm run build
npm run test:browser
```

The production server uses `npm run start -- --port 4173 --hostname 127.0.0.1`.

## Supported browser evidence

- Bundled Chromium and the locally installed current Google Chrome run the complete automated browser suite.
- WebKit runs the route, interaction, responsive and accessibility matrix, with the documented visual, performance, memory and offline cases intentionally excluded where the harness is Chromium-specific.
- Safari 26.5.2 has the bounded manual smoke evidence recorded in `docs/MANUAL_BROWSER_MATRIX.md`; this is not a full Safari, offline or assistive-technology sign-off.
- Microsoft Edge has not been verified because it was not installed in the recorded build environment.

Browser automation is not a substitute for the outstanding laptop/tablet, screen-reader and classroom walkthroughs.

## Deployment

This repository does not deploy automatically. `npm run build` produces the production output, and `bash scripts/create-release-archive.sh` creates a local review-only archive with checksums. Publication requires the product-owner decision and outstanding human gates in `docs/RELEASE_COMPLETION_MATRIX.md`. The configured static-hosting metadata is included for an authorised later deployment; no hosting destination is selected or changed by the packaging script.

## Release boundaries

- `/practice` is self-recorded local practice only. `practice-ready` is not authenticated mastery, a grade or Progress evidence.
- `/mastery` is a fixed, local-only Challenge bank. Its results are not authenticated mastery, a grade, teacher verification or Progress evidence; 3.1.7 remains absent.
- `/explore` indexes only released routes. Its glossary definitions link to a registered source, version and locator; it creates no evidence or mastery claim.
- `/teacher` provides local route/activity presets, outcome coverage, misconception prompts, printable planning sheets and a handoff to anonymous evidence transfer. It does not read student records, create a class list, grade work or attest practical completion.
- Prepared-slide and dossier records remain `teacher review required`.
- Outcome 3.1.7 remains explicitly deferred pending authorised sources, permission and cultural review; no substitute route is exposed.
- Human science, accessibility, safety and classroom review remain pending where documented.
- The app has no login, analytics, personal-data fields, runtime LLM or required third-party network request.

Authoritative scope and implementation contracts are in `COVERAGE.md`, `SCIENCE_REVIEW.md`, `IMPLEMENTATION_PLAN.md`, `CONTROL_INVENTORY.md` and `TEST_PLAN.md`.

## Review and release evidence

- `docs/STAGE_7_AUTOMATED_AUDIT.md` records the final automated commands, counts and remaining gates.
- `docs/MANUAL_BROWSER_MATRIX.md` records the bounded Safari smoke path and installed-browser versions without implying broader manual coverage.
- `docs/HUMAN_RELEASE_REVIEW.md` gives named reviewers a reproducible manual review protocol.
- `docs/RELEASE_COMPLETION_MATRIX.md` is the authoritative sign-off and deployment-decision register.

- `ASSET_MANIFEST.md` records bundled authentic-image provenance, processing, licences, checksums and code-native visual boundaries.
- `ACCESSIBILITY_STATEMENT.md` records implemented supports and the outstanding equivalence review.
- `KNOWN_LIMITATIONS.md` records deliberate scope boundaries and human/external release gates.
- `release/` contains anonymous schema examples, a blank printable Progress example and a local-only, no-deployment packaging procedure.

These documents support review; none is a substitute for the pending human science, accessibility, safety, classroom or cultural review.
