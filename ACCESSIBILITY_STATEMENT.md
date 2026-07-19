# Accessibility statement and equivalence boundaries

Status: release candidate (`1.0.0-rc.1`), updated 18 July 2026.

LifeLens is designed as an anonymous, local-first Year 7 science learning site. This statement describes implemented supports and the review still required. It is not a claim of conformance certification or completed human accessibility review.

## Implemented supports

- Semantic landmarks, page headings, a skip link and route-heading focus support keyboard and screen-reader navigation.
- Native buttons, links, form labels, error/status messages and keyboard-operable controls are used for the released route interactions.
- Visible focus styling, responsive layouts and controls designed around approximately 44 CSS-pixel targets are included.
- Display preferences provide reduced motion, low graphics and larger text. They alter presentation only; browser zoom remains available.
- The print styles remove navigation and non-print controls, while retaining relevant evidence/status text for the printable routes.
- Preferences and evidence can remain device-local and anonymous. No login, personal-data field, analytics identifier, advertising or required third-party request is part of the released build.
- Automated checks have covered the released route/state matrix for serious and critical accessibility findings, keyboard flows and responsive widths. Automated checks do not replace assistive-technology or educational-equivalence review.

## Scientific equivalence boundaries

Several activities use authentic micrographs, diagrams, visual comparison surfaces, tables or spatial models. The release provides textual labels, observed-feature descriptions, source/provenance notes, units and limitations where those are part of the learning task. A learner should not be asked to infer a labelled result solely from colour or position.

However, non-visual scientific equivalence is not yet signed off by an accessibility specialist and a science teacher. Before release, reviewers must check that each visual task has an equivalent path to the same evidence standard, especially microscope observation, cell comparison/manipulation, habitat investigation, taxonomy comparison, diagrams and the prepared-slide companion.

## Known accessibility limitations and required review

- No human screen-reader, voice-control, switch-access, magnification or cognitive-access review has been completed or represented here.
- Automated accessibility reports cannot establish classroom usability, scientifically meaningful alternative descriptions or equivalence of manipulation tasks.
- Browser testing recorded by the project does not establish support across every browser/device combination. In particular, Microsoft Edge has not been run because it is not installed in the build environment.
- The real prepared-slide practical remains teacher-supervised and needs safety/classroom review with the intended materials and equipment.
- Any future 3.1.7 work needs explicit re-authorisation and cultural review before accessibility review can begin. It remains excluded from this build.

## Feedback and immediate alternatives

Until a formal support channel is set by the school, a teacher should offer an equivalent teacher-mediated explanation, alternate observation record or paired demonstration rather than lowering the evidence standard. Record the adaptation locally and do not add personal or health information to LifeLens.

For release decisions, use this statement alongside `KNOWN_LIMITATIONS.md`, `SCIENCE_REVIEW.md`, `TEST_PLAN.md` and the relevant source/provenance record.
