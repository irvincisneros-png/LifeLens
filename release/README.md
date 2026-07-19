# Pre-release evidence bundle

This directory is intentionally source-controlled and privacy-safe. It contains examples and packaging instructions for a local review; it is **not** a deployment package or a release approval.

## Contents

- `examples/anonymous-progress-empty-v5.json` — valid, anonymous, empty Progress export for schema/import demonstrations. It contains no learner record, identifier or 3.1.7 reference.
- `examples/preferences-default-v1.json` — valid default display-preference export with no personal data.
- `print-examples/progress-summary-blank.html` — printable reference rendering of the current empty Progress status matrix. It is a static, source-controlled equivalence of the UI’s blank state, not a learner record.
- `RELEASE_NOTES.md` — created only with a clean versioned build by `scripts/create-release-archive.sh`.
- `checksums.sha256` and `lifelens-year-7-cells-classification-*.tar.gz` — created only by that script after build verification. They are ignored from source control.

## Before packaging

Wait until source changes are settled, then run the project build and the validation appropriate to the release candidate. `scripts/create-release-archive.sh` refuses to package if the required server build output is absent. It packages the exact build output with the release evidence documents, creates a file manifest and SHA-256 checksums, and does not deploy or modify `.openai/hosting.json`.

The archive is versioned from `package.json`. Its contents are deterministic at the file-content level; the compressed archive itself also records the build timestamp in its release notes and therefore should not be compared byte-for-byte across separate builds.
