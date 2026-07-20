# Human release review protocol

Candidate: `1.0.0-rc.3`

Use a local HTTP/HTTPS deployment of the verified candidate archive. Do not review through `file://`. Record browser/OS/device versions, route, action, expected result, actual result, pass/fail and a screenshot or issue reference for every failure. Reviewers must not enter student names or identifying data.

## 1. Science-teacher review

Sample every released concept and inspect every evidentiary asset. Verify:

- exact outcome framing in `COVERAGE.md`, with 3.1.7 visibly absent rather than replaced;
- living/once-living evidence, taxonomic paths and binomial formatting;
- dichotomous-key exclusivity, observability and deterministic resolution;
- Illawarra habitat observations, adaptations, uncertainty, source dates and non-teleological feedback;
- microscope magnification, field of view, focus, calibration, visible-versus-inferred labels and drawing rubric;
- plant, animal, fungal and bacterial comparisons; organelle occurrence and functions;
- photosynthesis/respiration matter-versus-energy wording;
- specialised-cell hierarchy and structure-to-function explanations;
- dossier classification, sources, image rights and organism-to-cell synthesis;
- mastery correctness, distractor explanations, help progression and model limitations.

Record each release-blocking correction as a finding. Automated tests do not constitute science-teacher approval.

## 2. Safety and classroom-flow review

Run one teacher demonstration, one guided student task, the Illawarra investigation, one evidence export/import and a reset-all rehearsal using non-identifying sample data. Confirm:

- virtual activities do not replace teacher supervision, local risk assessment, PPE or approved practical procedures;
- coarse-focus and specimen-handling warnings are age appropriate;
- investigation method/safety, repeats, graph, conclusion, limitations and improvement are usable in a normal lesson;
- teacher presentation, labels/answers/limitations, presets, print sheets and reset confirmations are understandable;
- no activity encourages unsafe collection, handling, tasting or disturbance of organisms;
- lesson timing, reading load and recovery from mistakes are practical for Year 7.

## 3. Keyboard and screen-reader equivalence

Run VoiceOver + Safari and one additional school-supported screen-reader/browser combination. Starting from browser chrome, complete at least microscope, habitat, mastery and dossier evidence flows without pointer, drag, Canvas perception or colour. Verify:

- skip link, headings, landmarks, route announcements and focus order;
- every control name, state, unit, error and help message;
- dialogs contain focus and return it on close; Escape behaves predictably;
- semantic microscope state exposes slide, objective, total magnification, FOV/calibration, stage region, focus, light/contrast, observations and warnings;
- the structured drawing alternative yields equivalent rubric evidence;
- cell models, habitat observations, tables/graphs and dossier visual annotations have usable non-visual equivalents;
- live regions announce discrete events once without repetitive animation chatter;
- 200% zoom, reduced motion and low graphics retain the same science and assessment result.

## 4. Manual browser and device matrix

On current Chrome, Edge and Safari on available laptop and tablet hardware:

1. Open each released route from navigation, by pasted deep link and after refresh.
2. Activate every visible control once with pointer and once with keyboard where applicable.
3. Exercise validation error, help, save, export/print and confirmed/cancelled reset paths.
4. Review default, longest-content, error, warning, dialog and expanded-help states at 320, 375, 768, 1024 and 1440 CSS pixels where the device/tool permits.
5. Confirm no clipped content, inaccessible horizontal loss, hidden focus, colour-only feedback, unexpected console error or external runtime request.
6. Warm the candidate online, then verify the documented offline core path and direct released-route deep links.

Update `docs/MANUAL_BROWSER_MATRIX.md` with the exact execution boundary. WebKit automation is not recorded as Safari or Edge human evidence.

## 5. Finding disposition and sign-off

Classify findings as release-blocking, accepted limitation or post-release enhancement. Re-run the affected automated and manual scope after a correction. Enter the named decisions and evidence references in `docs/RELEASE_COMPLETION_MATRIX.md`; only the product owner may authorise deployment.
