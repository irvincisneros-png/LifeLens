# LifeLens Year 7 science mini-games

LifeLens is a public, visual Year 7 science mini-game site. The current release contains **MRS GREN: Signs of Life** for outcome 3.1.1, **Sort It Out: Classification Challenge** for outcome 3.1.2 and **Taxonomy Lens: Kangaroo ID** for outcome 3.1.3. Every other listed syllabus dot point is visible in the catalogue as TBA and cannot be opened yet.

[Open LifeLens](https://irvincisneros-png.github.io/LifeLens/)

The published GitHub Pages bundle exposes only the mini-game catalogue and the released 3.1.1–3.1.3 games. It contains no teacher section, investigations, student accounts, grades, analytics or evidence storage.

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
npm run test:github-pages
```

The production server uses `npm run start -- --port 4173 --hostname 127.0.0.1`.

## Supported browser evidence

- Bundled Chromium and the locally installed current Google Chrome run the complete automated browser suite.
- WebKit runs the route, interaction, responsive and accessibility matrix, with the documented visual, performance, memory and offline cases intentionally excluded where the harness is Chromium-specific.
- Safari 26.5.2 has the bounded manual smoke evidence recorded in `docs/MANUAL_BROWSER_MATRIX.md`; this is not a full Safari, offline or assistive-technology sign-off.
- Microsoft Edge has not been verified because it was not installed in the recorded build environment.

Browser automation is not a substitute for the outstanding laptop/tablet, screen-reader and classroom walkthroughs.

## Deployment

Pushes to `main` build the dedicated static bundle and publish it through GitHub Pages. `npm run build:github-pages` creates the release locally; `npm run test:github-pages` builds and exercises the exact static version at desktop and phone widths, including the complete keyboard play path.

## Release boundaries

- Only outcomes 3.1.1, 3.1.2 and 3.1.3 are released; the other fifteen displayed outcomes are inert TBA cards.
- Outcome 3.1.7 remains absent pending authorised sources, permission and cultural review; no substitute route is exposed.
- The game uses reviewed teaching illustrations and code-controlled animation rather than claiming generated artwork is observational evidence.
- Sound is optional, low-volume and muting persists on the device. All meaning is also conveyed visually and in text.
- The published site has no login, analytics, personal-data fields, runtime LLM or required third-party network request.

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
