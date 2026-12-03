#!/usr/bin/env bash
set -euo pipefail

repo=forestwelch/scsf-prototype
branch=${1:-}
case "$branch" in
  staging) environment=Preview ;;
  main) environment=Production ;;
  *) echo 'Usage: bash scripts/release-evidence.sh staging|main [expected SHA]' >&2; exit 64 ;;
esac

sha=$(gh api "repos/$repo/git/ref/heads/$branch" --jq '.object.sha')
if [[ -n "${2:-}" && "$sha" != "$2" ]]; then
  echo "$branch advanced to $sha. Review the current candidate." >&2
  exit 1
fi

run=$(gh api -X GET "repos/$repo/actions/workflows/regression.yml/runs" \
  -f branch="$branch" -f head_sha="$sha" -f event=push \
  --jq '.workflow_runs[0] | {status, conclusion, url: .html_url}')
deployment=$(gh api -X GET "repos/$repo/deployments" -f sha="$sha" -f environment="$environment" \
  --jq 'map(select(.creator.login == "vercel[bot]")) | first | .id // empty')
deployment_status=null
if [[ -n "$deployment" ]]; then
  deployment_status=$(gh api "repos/$repo/deployments/$deployment/statuses" \
    --jq 'map(select(.creator.login == "vercel[bot]")) | first | {state, url: .environment_url}')
fi

current=$(gh api "repos/$repo/git/ref/heads/$branch" --jq '.object.sha')
if [[ "$current" != "$sha" ]]; then
  echo "$branch advanced to $current during verification." >&2
  exit 1
fi

jq -n --arg branch "$branch" --arg sha "$sha" --arg environment "$environment" \
  --arg deployment "$deployment" --argjson run "${run:-null}" --argjson status "${deployment_status:-null}" \
  '{branch: $branch, sha: $sha, environment: $environment, regression: $run,
    deployment: (if $deployment == "" then null else $status + {id: ($deployment | tonumber)} end),
    ready: ($run.conclusion == "success" and $status.state == "success")}'

if [[ "$(jq -nr --argjson run "${run:-null}" --argjson status "${deployment_status:-null}" \
  '$run.conclusion == "success" and $status.state == "success"')" != true ]]; then
  exit 1
fi
