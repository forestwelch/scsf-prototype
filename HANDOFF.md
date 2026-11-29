# SCSF parallel handoff

Read [AGENTS.md](AGENTS.md), [PRODUCT.md](PRODUCT.md), and [DESIGN.md](DESIGN.md) before claiming work. This board tracks assignments, exact file locks, and verification. [BACKLOG.md](BACKLOG.md) tracks the club's project priorities.

## Shared design and architecture locks

Discuss proposed changes with the other affected lanes and get maintainer agreement before changing these shared decisions. The coordinator grants a file lock after agreement.

| Lock | What it protects |
| --- | --- |
| Design and product direction | The palette and type tokens in `app/globals.css`, shared layout and navigation behavior, club identity, and the commitments in DESIGN.md and PRODUCT.md. Adding a design system dependency or initializing shadcn needs agreement. |
| App and content contracts | Public URLs, Next.js routes and shared layouts, component contracts across lanes, Sanity schemas and queries, editor field names, draft mode, and authentication. Preserve published content, drafts, and stable IDs. |
| Dependencies and verification | `package.json`, `bun.lock`, `skills-lock.json`, rule files, shared Playwright config and fixtures, screenshot baselines, and CI. Review intentional screenshot changes on macOS before accepting them. |
| Sanity and deployment | Keep checks against the production dataset read-only, including localhost and Vercel Previews that point to it. Coordinate test writes by dataset and record ID. Use disposable staging records and get approval before destructive actions. |

## Active agent lanes and file locks

Select the lane for the running model. The **Locked files** column is the current write grant. Codex Low is retired; OpenCode is the sole implementation lane. Antigravity remains in the record for completed work.

| Lane | Model | Owns by default | Active task and worktree | Locked files |
| --- | --- | --- | --- | --- |
| Codex High | GPT-6.2 Sol, high | Coordination, release approval, architecture, and Sanity contract review. No routine feature coding, UI polish, or Playwright work. | **Available** · None | None |
| OpenCode | `opencode/deepseek-v4.1-flash-free` / `openrouter/free` | All implementation, interactive pages, UI polish, scoped feature work, content checks, and Playwright tests. | Available | None |

## Self-Serve Pickup Protocol (Read First)

When told to pick up your next task, execute this exact sequence without scanning unrelated files:

1. **Identify Your Lane & Claim One `Ready` Task:**
   - Check the **Idea and critique backlog** for the highest-priority Ready task in your lane. Take `P0` before `P1` before `P2`. Break ties by row order.
   - Skip any `Blocked` or `Active` tasks. If no `Ready` task exists for your lane, stop immediately and report `"No Ready tasks in my lane."`
   - Update `HANDOFF.md` immediately: set your lane's **Active task and worktree** and **Locked files**, and change the backlog row status from `Ready` to `Active`.

2. **Isolate & Respect File Locks:**
   - Work in a dedicated git branch and worktree using `codex-high/` or `opencode/` followed by the task slug (Codex Low and `codex-low/` are retired). Pick an unused local port if starting a dev server.
   - **Hard Lock Rule:** Only create or modify paths in your task's **Exact file locks**, plus `HANDOFF.md` for status updates. Shared paths also require the agreement described above. Never touch files locked by another lane.

3. **Execute with Minimal Context:**
   - Read only `AGENTS.md`, `DESIGN.md`, `PRODUCT.md`, and the specific files in your **Exact file locks**. Do not crawl the repository.
   - Use the applicable Impeccable, shadcn, and pstack workflows listed in AGENTS.md.

4. **Run the Targeted Verification Gate:**
   - Run `bun run lint` and `bun run test:smoke` (plus your task's new `*.browser.ts` spec) across `375x812`, `768x1024`, and `1440x900`.
   - Only claim or update PNG screenshot baselines if your task explicitly requires an intentional visual change.

5. **Close Out & Update `HANDOFF.md`:**
   - Execute the claimed task end-to-end in one run: claim → implement → test → commit → mark `Done`. Do not stop after claiming or after any partial step.
   - Commit your work to your task branch.
   - Update `HANDOFF.md`: move the task to **Done** (with branch/commit hash, changed files, and exact test results), set your lane back to `Available` / `None`, and stop.

## Production audit

On 2026-11-29, GitHub and Vercel confirmed that `6eb9781` contains PUBLIC-01 through PUBLIC-07 and the editor work. That commit was on both `main` and `staging` when the audit began. The [production site](https://scsf-prototype.vercel.app) served the release. [Production deployment](https://github.com/forestwelch/scsf-prototype/deployments/Production), [release CI](https://github.com/forestwelch/scsf-prototype/actions/runs/46312381921).

- `bun run lint` passed. `bun run test` passed 18 unit tests and 94 macOS Chromium checks, including smoke at 375×812, 768×1024, and 1440×900. Playwright reported 23 project-specific skips. No baselines changed.
- `NEXT_PUBLIC_SANITY_DATASET=production bun run audit:site-parity https://scsf-prototype.vercel.app` passed for 359 saved Sanity fields and 94 routes. It found no missing fields, route failures, or broken internal destinations. The seven public routes checked in the browser and `/studio` returned 200. The missing-page check returned 404 and the draft-mode endpoint without a secret returned 401.
- Live Chromium verified the homepage carousel, mobile menu and desktop keyboard navigation, membership disclosures, Resources jump links, and the shared Test Session URL across all three viewports. Published Events currently has one available event type, so the unfiltered view hides the filter and keeps the Past Events link. Announcements search clears the query but drops focus, and the list has a time-zone-dependent hydration error.
- Impeccable and axe found contrast issues. At default text size, the seven audited public routes had no horizontal overflow at widths 320, 375, 768, and 1440 px. A 200% root font-size check at 320 px exposed overflow, especially in Membership, Announcements, Resources, and Programs. Doctor reported no automatic repairs. Its optional entries were compacting DESIGN.md and installing the Impeccable design hook.
- The release check covered signed-out production and automated fixtures. Owner staging write checks and the two board walkthroughs are open. The protected staging preview requires Vercel sign-in. Club cutover readiness is tracked separately in [BACKLOG.md](BACKLOG.md).

## Idea and critique backlog

Use published content read-only and local fixtures for public-site acceptance. The shared lock rules above apply when claiming these paths.

| ID | Lane and status | Routes and proposed change | Exact file locks | Acceptance checks |
| --- | --- | --- | --- | --- |
| AUDIT-01 | OpenCode · Ready · P1 | Make announcement dates and year groups consistent across server and browser time zones. Keep keyboard focus in the search box when clearing a query. | `app/announcements/AnnouncementsList.tsx`, `visual-tests/announcement-list.browser.ts` | Use a fixture near a date or year boundary. Check stable dates and year groups in UTC, Los Angeles, and Tokyo, with no hydration errors. Check that both clear buttons restore focus and that search still filters and resets at all three viewports. |
| AUDIT-02 | OpenCode · Ready · P1 | Restore readable contrast for yellow-on-blue header and footer text, the orange Home news link on off-white, and the Announcements post count. | `components/Header.tsx`, `components/Footer.tsx`, `app/page.tsx`, `app/announcements/page.tsx`, `visual-tests/site.browser.ts` | Measure at least 4.5:1 for the affected text in normal, hover, and focus states. Keep the existing brand palette. Run the full visual suite and request locks for any intentional baseline updates. |
| AUDIT-03 | OpenCode · Ready · P1 | Fix text resizing overflow on Membership, Announcements, Resources, and Programs. | `app/membership/MembershipCategories.tsx`, `app/announcements/AnnouncementsList.tsx`, `app/resources/page.tsx`, `app/programs/page.tsx`, `visual-tests/membership-categories.browser.ts`, `visual-tests/announcement-list.browser.ts`, `visual-tests/resources-jump-links.browser.ts`, `visual-tests/site.browser.ts` | At 320 px and 200% root font size, keep membership prices, search, and jump links readable and operable without page overflow. Recheck the About and Events minor overflow and request any additional locks before editing shared files. |
| EDITOR-01 | Site owner · Ready · P1 | Run the [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md) write cases on the canonical staging preview. | None (human review only) | Confirm the Studio dataset is `staging`. Run photo reuse, publish and unpublish, undo, submenu moves, and deletion on disposable `QA TEST ONLY` records. Record results and remove the disposable records. |
| EDITOR-02 | OpenCode · Ready · P1 | Collect independent read-only production walkthroughs from two board members using the [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md). | None until review identifies a fix | Record how each reviewer finds the intended page and field, how long it takes, where help is needed, and any issues. |
| AUDIT-04 | OpenCode · Ready · P2 | Fix the skipped heading level in About’s Programs section. Keep the About Mission prose at a readable desktop line length. | `app/about/page.tsx`, `visual-tests/about-history.browser.ts` | Check that Programs links use the level immediately below their section heading. Review 375, 768, and 1440 px layouts. Request locks for any intentional baseline updates. |

## Verification gate

- For UI or behavior changes, run `bun run test:smoke` and exercise the affected route and interaction at 375×812, 768×1024, and 1440×900. Check document overflow, menu or control state, keyboard behavior, and browser errors. Add a focused assertion when the existing suite misses the changed behavior.
- For visual changes, also run `bun run test` on macOS Chromium and review any screenshot diffs. For Sanity or routing changes, run the site parity audit and check the affected editor workflow when applicable. Use staging for write flows.
- Record the tested commit, exact commands, routes, results, and any remaining blocker. Keep a task in review when a required check is blocked. For documentation or strategy alone, record why browser checks do not apply.

## Done

| Task | Release evidence | Outcome |
| --- | --- | --- |
| PROD-01 | `6eb9781` · [Production deployment status](https://api.github.com/repos/forestwelch/scsf-prototype/deployments/8151727132/statuses) | Vercel deployed the promoted release. The production audit above verified routes and published content. |
| STAGING-01 and consolidation | [PR #2](https://github.com/forestwelch/scsf-prototype/pull/2), [PR #3](https://github.com/forestwelch/scsf-prototype/pull/3), `d320cc1` | Integrated the public work and macOS Chromium smoke harness. |
| PUBLIC-01 and PUBLIC-07 | `1842092`, `a485468` | Home spotlight and carousel coverage. |
| PUBLIC-02 | `944f328` | About history chapters, optional photos, and preview coverage. |
| PUBLIC-03 | `b985aa6` | Membership category shortcut and disclosures. |
| PUBLIC-04 | `2e3458f` | Shareable event type view and past events links. |
| PUBLIC-05 | `d27347f`, `b09cda2` | Announcement titles, excerpts, and search controls on narrow screens. |
| PUBLIC-06 | `9b8dbfe` | Resource jump links, touch targets, and sticky-header offsets. |
| EDITOR-PREP | [PR #1](https://github.com/forestwelch/scsf-prototype/pull/1), [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md) | Editor improvements deployed. The site owner handles staging write checks. Board members use production for read-only walkthroughs. |

## Staging readiness — 2026-11-29

The persistent [staging preview](https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app) uses the separate `staging` Sanity dataset. The preview requires Vercel sign-in. The owner verifies the dataset in Studio before starting EDITOR-01. A previous review recorded a failing Google Drive image URL in the production draft `hero-slide-1`. Use a disposable staging record if reproducing it.

The [handoff before this audit](https://github.com/forestwelch/scsf-prototype/blob/6eb9781a5b576861e8cab9eee1e631a91327939d/HANDOFF.md) preserves past task locks, exact test runs, editor verification, staging setup, and reviewer prep.
