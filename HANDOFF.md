# SCSF design handoff

Verified the baseline with `git fetch origin` and `git merge-base --is-ancestor origin/main origin/staging` after fast-forwarding staging to eda515538e0eb09b84f54e946ed31ace14a9196b.

| Task | Status | Branch | Staging evidence | Active locks | Blockers |
|---|---|---|---|---|---|
| DESIGN-01 | Done | task/DESIGN-01 | d396237616f36c207ef725399e879853cf995bb1 pushed with `git push origin HEAD:staging` after `git fetch origin` and `git rebase origin/staging` (already current). See checks below. Production [6c980c1](https://github.com/forestwelch/scsf-prototype/commit/6c980c10402eb56ed9de541782b10879a8caf252) [verified on Vercel](https://vercel.com/forests-projects-99e1a069/scsf-prototype/AfDyMmuRsVGzFS5YfJNhH3yqMGD3). | None | None |
| DESIGN-02 | Done | task/DESIGN-02 | c381f2e18f9092b2ddd773c325834b0c8578ef92 pushed to staging. Checks below. Production [6c980c1](https://github.com/forestwelch/scsf-prototype/commit/6c980c10402eb56ed9de541782b10879a8caf252) [verified on Vercel](https://vercel.com/forests-projects-99e1a069/scsf-prototype/AfDyMmuRsVGzFS5YfJNhH3yqMGD3). | None | None |
| DESIGN-03 | Done | task/DESIGN-03 | fd93f0925631f367aed98afeb724f132bda13a7c pushed to staging. See verification below. Production [6c980c1](https://github.com/forestwelch/scsf-prototype/commit/6c980c10402eb56ed9de541782b10879a8caf252) [verified on Vercel](https://vercel.com/forests-projects-99e1a069/scsf-prototype/AfDyMmuRsVGzFS5YfJNhH3yqMGD3). | None | None |
| DESIGN-04 | Done | task/DESIGN-04 | ba66a27e3734a716b55178197b34deec955bc3d2 deployed to preview. GitHub regression failed. Production [6c980c1](https://github.com/forestwelch/scsf-prototype/commit/6c980c10402eb56ed9de541782b10879a8caf252) [verified on Vercel](https://vercel.com/forests-projects-99e1a069/scsf-prototype/AfDyMmuRsVGzFS5YfJNhH3yqMGD3). | None | None |
| DESIGN-05 | Done | task/DESIGN-05 | 6c980c10402eb56ed9de541782b10879a8caf252 pushed with `git push origin HEAD:staging`. Checks below. Production [6c980c1](https://github.com/forestwelch/scsf-prototype/commit/6c980c10402eb56ed9de541782b10879a8caf252) [verified on Vercel](https://vercel.com/forests-projects-99e1a069/scsf-prototype/AfDyMmuRsVGzFS5YfJNhH3yqMGD3). | None | None |

## DESIGN-01

Separated slide photos from text, shortened the homepage, made the mobile menu visible by name, improved focus and enlarged-text layouts, and updated the shared typography and colors. Studio Home now links directly to the shared slide button, event heading and Quick Links. Existing document IDs and field names are unchanged.

- `bun run lint` and `git diff --check` passed.
- `bun test tests/studio-structure.test.ts` passed all 11 tests.
- `bun run test --update-snapshots=changed` refreshed 42 reviewed macOS Chromium screenshots. `bun run test` then passed with updates disabled. Both runs passed the fixture build, 49 unit tests and 142 browser checks with 27 skips.
- `NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1 NEXT_PUBLIC_SANITY_DATASET=production bun dev --hostname 127.0.0.1 --port 3278` served published content read-only. `bun run audit:site-parity http://127.0.0.1:3278` checked 357 fields and 94 routes with no missing fields, route failures or broken internal destinations.
- Local Chromium review with `node /tmp/scsf-review.cjs after '' membership events programs resources contact faqs`, `node /tmp/scsf-review.cjs final programs resources` and `node /tmp/scsf-final-check.cjs` passed at 375×812, 768×1024 and 1440×900. Checked the expanded Membership menu and Escape at 320×812 with 200% text. Temporary scripts were local to the review.
- Studio structure and fixture-backed draft preview checks passed. No live Studio publishing or dataset writes. Deployment and CI were not checked.

## DESIGN-02

Verified baseline 90385e4 with `git fetch origin` and `git merge-base --is-ancestor origin/main origin/staging`. Repeated fetch and ran `git rebase --autostash origin/staging` (already current), then `git push origin HEAD:staging`.

On the deployed staging site in signed-in Chrome, advancing five slides moved mobile actions and news by 38 px and desktop actions by 48 px. Checked mobile membership renewal, desktop coach and competition links, and Studio Home slides, Quick Links, Latest News and membership fees. Existing gala draft has a Drive viewer URL. No live edits or publishes.

Shared grid tracks now size text and controls from all slides. Photos reserve their crop ratios, fonts avoid late swaps, and the contact form reserves its response area. Updated mobile menu, news layout and slide ordering, validation and help in Studio.

- `bun run lint`, `bunx tsc --noEmit --pretty false` and `git diff --cached --check` passed.
- `bun run test --update-snapshots=changed` and `bunx playwright test visual-tests/site.browser.ts --grep 'public layout /contact' --update-snapshots=changed` updated 10 reviewed macOS Chromium screenshots. Final `bun run test` passed the build, 49 unit and 143 browser tests with 28 skips. Includes public route layout-shift observers, explicit slide coordinates and mocked contact delivery failure and success.
- `NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1 NEXT_PUBLIC_SANITY_DATASET=staging bun run audit:site-parity http://127.0.0.1:3279` checked 357 fields and 94 routes without failures. Local dev used the same environment and `bun dev --hostname 127.0.0.1 --port 3279`.
- Local review scripts `node /tmp/scsf02-check.cjs`, `node /tmp/scsf02-slow.cjs` and `node /tmp/scsf02-preview.cjs` verified all five staging slides at 375, 768 and 1440 px with additional geometry checks at 320 and 1512 px. No slide movement. `node /tmp/s2all.cjs` detected intermittent 0.00103 shifts on desktop Coaches and Privacy. `node /tmp/s2fulldetail.cjs` recorded zero on all 42 page/viewport combinations and `node /tmp/s2many.cjs` recorded zero on 15 more desktop loads. Cause of the intermittent reading unconfirmed.
- `NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1 NEXT_PUBLIC_SANITY_DATASET=staging bun /tmp/s2verify.js` passed 11 local checks of validation, preview and crop dimensions. No CI or post-push deployment check.

## DESIGN-03

Baseline 62b517c verified with `git fetch origin` and `git merge-base --is-ancestor origin/main origin/staging`. Latest `git fetch origin` and `git rebase --autostash origin/staging` confirmed no upstream changes before `git push origin HEAD:staging`. Release scope includes DESIGN-01 through DESIGN-03. Older uncommitted primary and contact worktree changes remain untouched.

Newsreader display type uses local optional loading. The history timeline uses existing chapter titles, images and credits. Pages → Home → Shortcuts below the slideshow edits the four links or hides individual entries. No content writes, migration or new photography.

- `bun install --frozen-lockfile`, `bun run lint`, `bunx tsc --noEmit --pretty false` and `git diff --cached --check` passed.
- `bun run test --update-snapshots=changed` refreshed 34 reviewed screenshots. Two preview assertions initially included invisible Sanity metadata. After normalizing the test comparison, `bun run test` passed with baseline updates disabled. Build, 49 unit and 145 browser tests passed, 28 skipped.
- `NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1 NEXT_PUBLIC_SANITY_DATASET=staging bun run audit:site-parity http://127.0.0.1:3280` passed for 357 fields and 94 routes with no failures. Local server used the same environment with `bun dev --hostname 127.0.0.1 --port 3280`.
- Local review scripts `node /tmp/s3review.cjs` and `node /tmp/s3links.cjs` verified all five slides and the four shortcut destinations at 375×812, 768×1024 and 1440×900. Slide geometry also held at 320px with 200% text. `node /tmp/s3delayed.cjs` recorded zero load shifts and no horizontal overflow on 14 routes at all three standard sizes.

## DESIGN-04

Verified baseline b943e7767c7270e9045b0e6fe10b168fd89591c4 with `git fetch origin` and `git merge-base --is-ancestor origin/main origin/staging`. [Regression run](https://github.com/forestwelch/scsf-prototype/actions/runs/50555566350) failed on 21 desktop comparisons. Chromium reproduced the 15 px difference with classic scrollbars and the stable gutter.

## DESIGN-05

Verified ba66a27e3734a716b55178197b34deec955bc3d2 with `git fetch origin` and `git merge-base --is-ancestor origin/main origin/staging`. [GitHub regression](https://github.com/forestwelch/scsf-prototype/actions/runs/50560068791) still rendered a 15 px classic gutter on 21 desktop screenshots. A local Chromium probe with classic scrollbars forced measured 1265 px before and 1280 px after applying scrollbar-width before first paint.

Both desktop projects now force classic scrollbars. The screenshot fixture sets scrollbar-width before first paint. Native smoke tests retain the full gutter. The local homepage at http://127.0.0.1:3280 measured 1265 px with the gutter and 1280 px in the screenshot fixture, with stable gutter CSS in both. No application, snapshot or threshold changes.

`bun install --frozen-lockfile`, `bunx tsc --noEmit --pretty false`, `bun run lint`, `DEBUG=pw:browser bun run test` and `git diff --check` passed. 49 unit tests and 145 browser tests passed, 28 skipped. Launch logs confirmed classic scrollbar flags. `git fetch origin` and `git rebase --autostash origin/staging` confirmed the baseline was unchanged. The local DESIGN-04 handoff commit acf4262 is superseded by this updated row.

## Production verification for DESIGN-01 through DESIGN-05

[Staging](https://github.com/forestwelch/scsf-prototype/actions/runs/50561091786) and [main](https://github.com/forestwelch/scsf-prototype/actions/runs/50562087029) passed for `6c980c10402eb56ed9de541782b10879a8caf252`. DESIGN-05 resolved the DESIGN-04 screenshot failures. Vercel showed the exact commit as Current for [production](https://scsf-prototype.vercel.app). The staging alias served the same revision. Studio opened Pages → Home → Shortcuts below the slideshow without any edits.

- `node /tmp/prod6c98.cjs` checked all five slides, four shortcuts and the history link on production. At 375×812, 768×1024 and 1440×900 the heading, action, controls, shortcuts and news stayed in place. No load shifts or horizontal overflow were observed.
- At 320×812 changing text size after load caused a reflow. `node /tmp/prod6c98zoom.cjs` set 200% text before first paint and confirmed zero observed shifts, stable slide positions and no horizontal overflow.
- `curl -sSL -o /dev/null -w '%{http_code}' https://scsf-prototype.vercel.app/{about,membership,contact,resources,programs,events,studio}` checked each path individually. All seven returned 200. No production content was changed.
- `git branch -a --no-merged origin/main`, `git worktree list --porcelain`, per-checkout `git status --porcelain` and `gh pr list --state open` found no open PRs or unmerged feature commits. The only outstanding commits were handoff records acf4262 (superseded) and 6a766ce (included in the closing documentation). Older local edits in the primary and NOTES-03 checkouts remain untouched.
