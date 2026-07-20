# LifeLens UI overhaul — 20 July 2026

## Outcome

LifeLens now uses a compact, pathway-based interface instead of exposing every
released route in one dense top menu. The home page groups the eighteen released
learning modules into six clear pathways, supported by a consistent set of
decorative generated illustrations. Activity science, source boundaries,
evidence rules, privacy behaviour, routes and the deferred 3.1.7 item were not
changed by this presentation pass.

## Presentation changes

- Replaced the flat primary navigation with six accessible disclosure groups:
  Microscope, Cells, Classification, Investigations, Study and Teacher.
- Added current-group/current-page semantics, Escape handling, mobile focus
  trapping, focus restoration and close-after-selection behaviour.
- Rebuilt the home hero and learning map around six visually distinct pathways.
- Introduced Lexend Variable, a calmer type scale, more consistent spacing,
  stronger focus states and a compact mobile overview.
- Added restrained blueprint-grid treatments to selected model surfaces while
  retaining their existing not-to-scale and evidence boundaries.
- Added a generic active step treatment for existing in-page learning-rhythm
  navigation.
- Preserved the exact released routes and registered control identifiers.

## Generated artwork

The artwork was generated with the built-in ImageGen mode and then copied into
`public/images/learning-map/` as optimised JPEG assets:

- `microscope.jpg`
- `cells.jpg`
- `classification.jpg`
- `living-systems.jpg`
- `study-tools.jpg`
- `teacher-tools.jpg`

Final prompt set:

1. **Microscope:** scientific-educational website pathway illustration; a
   student microscope examining a prepared slide; layered paper-cut gouache,
   deep teal, cream, lime and coral; calm classroom editorial composition; no
   text, labels, logos, people, watermarks or photorealism; 4:3 landscape.
2. **Cells:** scientific-educational website pathway illustration; simplified
   plant and animal cell forms shown side by side with clearly different outer
   silhouettes and a few restrained organelle-like shapes; layered paper-cut
   gouache in the same palette; decorative rather than evidentiary; no labels,
   text, logos, watermarks or extra scientific claims; 4:3 landscape.
3. **Classification:** scientific-educational website pathway illustration;
   leaves, shells and beetle-like specimens being organised into branching
   groups; layered paper-cut gouache, deep teal, cream, lime and coral; no text,
   labels, logos, watermarks or taxonomy claims; 4:3 landscape.
4. **Living systems:** scientific-educational website pathway illustration;
   Lake Illawarra shoreline habitat with water, reeds, shorebird, fish and
   mangrove elements; layered paper-cut gouache, locally grounded and calm; no
   text, labels, logos, watermarks or false scale cues; 4:3 landscape.
5. **Study tools:** scientific-educational website pathway illustration;
   open notebook, evidence cards, pencil and small progress markers arranged as
   a practice workspace; layered paper-cut gouache in the shared palette; no
   grades, scores, text, labels, logos or watermarks; 4:3 landscape.
6. **Explore tools:** scientific-educational website pathway illustration;
   magnifying lens moving across a constellation of science ideas and specimen
   cards; layered paper-cut gouache in the shared palette; no readable text,
   labels, logos, watermarks or unsupported scientific detail; 4:3 landscape.

The home page explicitly states that these images are decorative wayfinding
art. The evidence, tables, source notes and semantic descriptions inside each
activity remain authoritative.

## Verification

- TypeScript typecheck: passed.
- ESLint: passed.
- Unit and contract tests: 208 passed.
- Component tests: 37 passed on a clean standalone run.
- Production build: passed; 46 released assets were injected into the service
  worker precache.
- Automated accessibility partition: 84 passed across Chromium, Chrome and
  WebKit, with no serious or critical findings.
- The first full remaining browser sweep found two WebKit presentation defects:
  Escape did not restore focus from a desktop disclosure, and one native select
  widened the Living Evidence grid at 200% zoom. Both defects were fixed without
  changing activity or evidence behaviour.
- Post-fix affected regression surface: 84 passed across Chromium, Chrome and
  WebKit, covering the shared shell, every released-route layout, Living
  Evidence, phone widths, 200% zoom and the 160px stress layout.
- Chromium memory stress: 50 repeated route transitions passed in a clean
  standalone run.

Human visual/science/accessibility sign-off remains a release requirement.
