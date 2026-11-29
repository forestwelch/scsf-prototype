#!/usr/bin/env bash
set -euo pipefail

fixture_dir=$(mktemp -d)
trap 'rm -rf "$fixture_dir"' EXIT

export SCSF_VISUAL_CONTENT="$fixture_dir/content.json"
export SCSF_VISUAL_TEST=1
export NEXT_PUBLIC_SANITY_PROJECT_ID=scsftest
export NEXT_PUBLIC_SANITY_DATASET=production
export SANITY_API_READ_TOKEN=visual-tests-read-token
export NEXT_TELEMETRY_DISABLED=1
export TZ=UTC

bun visual-tests/fixtures/content.ts "$SCSF_VISUAL_CONTENT"
export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--require=\"$PWD/visual-tests/fixtures/sanity.cjs\""
bun run build
node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3141
