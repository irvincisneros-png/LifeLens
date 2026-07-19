#!/bin/sh

# Create a local, review-only static-hosting archive. This script never deploys.
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$project_root"

for required in \
  dist/server/index.js \
  dist/client \
  dist/.openai/hosting.json \
  README.md \
  CONTROL_INVENTORY.md \
  IMPLEMENTATION_PLAN.md \
  ASSET_MANIFEST.md \
  ACCESSIBILITY_STATEMENT.md \
  KNOWN_LIMITATIONS.md \
  docs/STAGE_7_AUTOMATED_AUDIT.md \
  docs/MANUAL_BROWSER_MATRIX.md \
  docs/RELEASE_COMPLETION_MATRIX.md \
  docs/HUMAN_RELEASE_REVIEW.md \
  release/examples/anonymous-progress-empty-v5.json \
  release/examples/preferences-default-v1.json \
  release/print-examples/progress-summary-blank.html
do
  if [ ! -e "$required" ]; then
    printf '%s\n' "Cannot package: required release input is missing: $required" >&2
    printf '%s\n' "Run the clean production build first, then retry." >&2
    exit 1
  fi
done

release_version=$(node -e 'process.stdout.write(JSON.parse(require("node:fs").readFileSync("package.json", "utf8")).version)')
release_dir="$project_root/release"
archive_name="lifelens-year-7-cells-classification-${release_version}.tar.gz"
archive_path="$release_dir/$archive_name"
checksum_path="$release_dir/checksums.sha256"
stage_dir=$(mktemp -d "${TMPDIR:-/tmp}/lifelens-release.XXXXXX")
trap 'rm -rf "$stage_dir"' EXIT HUP INT TERM

mkdir -p "$stage_dir/lifelens-year-7-cells-classification-${release_version}"
payload="$stage_dir/lifelens-year-7-cells-classification-${release_version}"

cp -R dist "$payload/dist"
cp package.json package-lock.json "$payload/"
mkdir -p "$payload/.openai"
cp .openai/hosting.json "$payload/.openai/hosting.json"
cp README.md ASSET_MANIFEST.md ACCESSIBILITY_STATEMENT.md KNOWN_LIMITATIONS.md COVERAGE.md SCIENCE_REVIEW.md TEST_PLAN.md CONTROL_INVENTORY.md IMPLEMENTATION_PLAN.md "$payload/"
mkdir -p "$payload/docs"
cp docs/STAGE_7_AUTOMATED_AUDIT.md docs/MANUAL_BROWSER_MATRIX.md docs/RELEASE_COMPLETION_MATRIX.md docs/HUMAN_RELEASE_REVIEW.md "$payload/docs/"
mkdir -p "$payload/release/examples" "$payload/release/print-examples"
cp release/README.md "$payload/release/README.md"
cp release/examples/anonymous-progress-empty-v5.json release/examples/preferences-default-v1.json "$payload/release/examples/"
cp release/print-examples/progress-summary-blank.html "$payload/release/print-examples/"

build_time=$(date -u '+%Y-%m-%dT%H:%M:%SZ')
cat > "$payload/release/RELEASE_NOTES.md" <<EOF
# LifeLens pre-release archive

Application package version: \`${release_version}\`  
Archive prepared: ${build_time}

This archive contains the local static-hosting build output and review evidence from the same working tree. It is not deployed, approved, or a claim that the pending human review gates have been completed. Outcome 3.1.7 remains deliberately excluded.

See \`README.md\`, \`KNOWN_LIMITATIONS.md\`, \`ACCESSIBILITY_STATEMENT.md\`, \`ASSET_MANIFEST.md\`, \`SCIENCE_REVIEW.md\`, \`CONTROL_INVENTORY.md\` and \`TEST_PLAN.md\` before any publication decision.
EOF

# Exclude Finder sidecars from an archive even if the source volume writes them.
find "$payload" -name '._*' -type f -delete

# File-level manifest: deterministic content/order for review. It intentionally
# excludes itself, so every recorded hash can be checked independently.
(
  cd "$payload"
  find . -type f ! -name 'FILE_MANIFEST.sha256' -print | LC_ALL=C sort | while IFS= read -r file
  do
    shasum -a 256 "$file"
  done
) > "$payload/FILE_MANIFEST.sha256"

rm -f "$archive_path" "$checksum_path"
(
  cd "$stage_dir"
  bsdtar -czf "$archive_path" --format pax "$(basename "$payload")"
)
shasum -a 256 "$archive_path" > "$checksum_path"

printf '%s\n' "Created review-only archive: $archive_path"
printf '%s\n' "Created archive checksum: $checksum_path"
