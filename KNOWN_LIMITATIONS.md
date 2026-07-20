# Known limitations and release gates

Status: `1.0.0-rc.3` release candidate. This is a transparent limits register, not an acceptance record.

## Scope boundaries

- Outcome 3.1.7 is deliberately absent. It has no route, substitute activity, media, assessment or progress row. Future work needs authorised sources, permission and cultural review.
- Progress and practice are anonymous, browser-local learning aids. They do not authenticate identity, confer a grade, establish mastery, or create a teacher dashboard.
- Prepared-slide and dossier records are marked `teacher review required`; they are not verified assessments.
- The microscope is an instructional focus/field-of-view model, not a physical optical simulation or replacement for supervised practical work.
- Classification, taxonomy, habitat and cell activities use bounded teaching datasets and models. They are not exhaustive surveys, universal keys, phylogenetic analyses, ecological field observations, diagnostic tools or field guides.
- Taxonomy records are dated, seven-rank teaching snapshots; accepted combinations and classifications can change.
- Most microscope image use is qualitative. The nanoflagellate scale-bar activity carries the recorded approximate uncertainty and instructional mapping boundary.

## Release blockers still requiring people or external capability

1. Named science-teacher review of claims, feedback, calibration, model limits and included assets.
2. Human safety and classroom-flow review, including the real prepared-slide companion.
3. Human accessibility review of assistive-technology flow and scientifically equivalent non-visual alternatives.
4. Cultural review and explicit re-authorisation before any future 3.1.7 scope.
5. Product-owner publication decision. No deployment is performed by this repository or release bundle.
6. Browser coverage decision for Microsoft Edge; Edge was not installed in the recorded build environment.

## Technical boundaries

- The query-only `?fixture=route-error` fault-injection seam deliberately exercises the production error boundary during automated review. It is not linked from student or teacher navigation, reads no data and exists solely to verify recovery; a deployment owner may exclude test seams in a later production-hardening build.
- Offline support begins only after a successful online load and depends on browser storage/service-worker support.
- Local browser data may be cleared by the device, private browsing mode, storage quotas or browser policy. Export important anonymous evidence before changing browsers or clearing data.
- Imports are schema-limited and capped at 2 MB; invalid or unsupported data is not partially applied.
- The site makes no required runtime third-party request, but an institution’s browser, network policy or device management can still affect operation.
- Automated tests and a clean build reduce risk but cannot prove performance, accessibility, privacy or scientific correctness in every deployment context.

## Not release evidence

`docs/STAGE_7_AUTOMATED_AUDIT.md`, the release examples and archive checksum file show reproducible build/test evidence only. They do not grant a human sign-off, a licence beyond the stated asset records, a classroom approval, or permission to deploy.
