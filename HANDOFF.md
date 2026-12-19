# SCSF design handoff

Verified the baseline with `git fetch origin` and `git merge-base --is-ancestor origin/main origin/staging` after fast-forwarding staging to eda515538e0eb09b84f54e946ed31ace14a9196b.

| Task | Status | Branch | Staging evidence | Active locks | Blockers |
|---|---|---|---|---|---|
| DESIGN-01 | Staged | task/DESIGN-01 | d396237616f36c207ef725399e879853cf995bb1 pushed with `git push origin HEAD:staging` after `git fetch origin` and `git rebase origin/staging` (already current). See checks below. | None | None |

## DESIGN-01

Separated slide photos from text, shortened the homepage, made the mobile menu visible by name, improved focus and enlarged-text layouts, and updated the shared typography and colors. Studio Home now links directly to the shared slide button, event heading and Quick Links. Existing document IDs and field names are unchanged.

- `bun run lint` and `git diff --check` passed.
- `bun test tests/studio-structure.test.ts` passed all 11 tests.
- `bun run test --update-snapshots=changed` refreshed 42 reviewed macOS Chromium screenshots. `bun run test` then passed with updates disabled. Both runs passed the fixture build, 49 unit tests and 142 browser checks with 27 skips.
- `NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1 NEXT_PUBLIC_SANITY_DATASET=production bun dev --hostname 127.0.0.1 --port 3278` served published content read-only. `bun run audit:site-parity http://127.0.0.1:3278` checked 357 fields and 94 routes with no missing fields, route failures or broken internal destinations.
- Local Chromium review with `node /tmp/scsf-review.cjs after '' membership events programs resources contact faqs`, `node /tmp/scsf-review.cjs final programs resources` and `node /tmp/scsf-final-check.cjs` passed at 375×812, 768×1024 and 1440×900. Checked the expanded Membership menu and Escape at 320×812 with 200% text. Temporary scripts were local to the review.
- Studio structure and fixture-backed draft preview checks passed. No live Studio publishing or dataset writes. Deployment and CI were not checked.
