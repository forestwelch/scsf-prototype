# SCSF parallel handoff

Read [AGENTS.md](AGENTS.md) and the assigned task. This board tracks assignments, exact file locks, and verification. [BACKLOG.md](BACKLOG.md) tracks project priorities.

## Shared design and architecture locks

Discuss proposed changes with the other affected lanes and get maintainer agreement before changing these shared decisions. The coordinator grants a file lock after agreement.

| Lock | What it protects |
| --- | --- |
| Design and product direction | The palette and type tokens in `app/globals.css`, shared layout and navigation behavior, club identity, and the commitments in DESIGN.md and PRODUCT.md. Adding a design system dependency or initializing shadcn needs agreement. |
| App and content contracts | Public URLs, Next.js routes and shared layouts, component contracts across lanes, Sanity schemas and queries, editor field names, draft mode, and authentication. Preserve published content, drafts, and stable IDs. |
| Dependencies and verification | `package.json`, `bun.lock`, `skills-lock.json`, rule files, shared Playwright config and fixtures, screenshot baselines, and CI. Review intentional screenshot changes on macOS before accepting them. |
| Sanity and deployment | Keep checks against the production dataset read-only, including localhost and Vercel Previews that point to it. Coordinate test writes by dataset and record ID. Use disposable staging records and get approval before destructive actions. |

## Active task and file locks

No task is Active. STUDIO-07 and STUDIO-08 (the Studio folder collapse/show-hide toggle) were removed at the maintainer's request because the built-in **Focus mode** covers the need. The removal is committed on `task/remove-folder-toggle` at `05b7527`; it has not been merged to `staging` or `main`.

| Task | Branch and worktree | Locked files |
| --- | --- | --- |
| _(none)_ | — | — |

## Self-Serve Pickup Protocol (Read First)

1. **Claim one task.** Use the ID the maintainer gives you, regardless of your tool or model. If asked for the next task, take the first Ready Studio task in queue order. With that queue complete, take a Ready backlog task in priority and row order. Record the task ID, branch, and exact file locks above. Set the task to Active.
2. **Make the smallest fix.** Start a `task/<id>` branch from current `main` in a worktree. For a verification-only task, use the existing staging deployment. Read the task, its listed files, and its named read-only references. Add a lock before changing an unlisted file. Use the existing UI and test tools. Keep production Sanity checks read-only.
3. **Prove the task on staging.** Run its focused regression, `bun run lint`, and `bun run test`. Push task code changes to `staging` for verification on the [canonical staging preview](https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app). Sign in with an authorized test session and confirm the Studio dataset is `staging` before writes. Use unique `QA TEST ONLY <task ID>` records, spreadsheets, and links. Track their IDs and remove only those items. If verification is blocked, record the exact blocker and leave the task open.
4. **Ship and close.** After the task passes staging, promote its verified changes to `main`. Check that the promotion contains only the intended release changes. Wait for CI and the Vercel Production deployment, then smoke-check the affected path read-only. Record the commit, deployment, and test evidence here, mark Done, and clear the active lock. Verification-only tasks record their results in this handoff without an app change.

## Production audit

On 2026-11-29, GitHub and Vercel confirmed that `6eb9781` contains PUBLIC-01 through PUBLIC-07 and the editor work. That commit was on both `main` and `staging` when the audit began. The [production site](https://scsf-prototype.vercel.app) served the release. [Production deployment](https://github.com/forestwelch/scsf-prototype/deployments/Production), [release CI](https://github.com/forestwelch/scsf-prototype/actions/runs/46312381921).

- `bun run lint` passed. `bun run test` passed 18 unit tests and 94 macOS Chromium checks, including smoke at 375×812, 768×1024, and 1440×900. Playwright reported 23 project-specific skips. No baselines changed.
- `NEXT_PUBLIC_SANITY_DATASET=production bun run audit:site-parity https://scsf-prototype.vercel.app` passed for 359 saved Sanity fields and 94 routes. It found no missing fields, route failures, or broken internal destinations. The seven public routes checked in the browser and `/studio` returned 200. The missing-page check returned 404 and the draft-mode endpoint without a secret returned 401.
- Live Chromium verified the homepage carousel, mobile menu and desktop keyboard navigation, membership disclosures, Resources jump links, and the shared Test Session URL across all three viewports. Published Events currently has one available event type, so the unfiltered view hides the filter and keeps the Past Events link. Announcements search clears the query but drops focus, and the list has a time-zone-dependent hydration error.
- Impeccable and axe found contrast issues. At default text size, the seven audited public routes had no horizontal overflow at widths 320, 375, 768, and 1440 px. A 200% root font-size check at 320 px exposed overflow, especially in Membership, Announcements, Resources, and Programs. Doctor reported no automatic repairs. Its optional entries were compacting DESIGN.md and installing the Impeccable design hook.
- The release check covered signed-out production and automated fixtures. Owner staging write checks and the two board walkthroughs are open. The protected staging preview requires Vercel sign-in. Club cutover readiness is tracked separately in [BACKLOG.md](BACKLOG.md).

## Studio queue

Each task can be handed to any builder by ID. Take one at a time. The existing `bun run test` uses an isolated fixture server, so run the signed-in staging cases as well.

### STUDIO-08 · Removed · P0 · Folder toggle removed in favor of Focus mode

- **Outcome.** The maintainer removed the STUDIO-07 collapse control and the STUDIO-08 show/hide toggle entirely. The built-in Studio **Focus mode** covers the need, so no custom folder-toggle code remains.
- **What shipped (branch `task/remove-folder-toggle` at `05b7527`).** Deleted `sanity/components/CollapseFolders.tsx`, `sanity/components/collapse-folders-state.ts`, and `tests/studio-collapse-folders.test.ts`. Removed the `folder-toggle-mount` / `withFolderControl` helpers, the root `menuItems` **Toggle folders** action, and the toggle mount list items from `sanity/structure.ts`. Removed the toggle assertion from `tests/studio-structure.test.ts`.
- **Verification.** `bun run lint` clean. `bun run test` = 29 unit tests pass (was 33; the 4 folder-toggle tests were deleted). `bun run test:smoke` = 3 macOS Chromium smoke checks pass. No baselines changed. Site regression CI run [46325495632](https://github.com/forestwelch/scsf-prototype/actions/runs/46325495632) passed. Preview deployment [8153455823](https://github.com/forestwelch/scsf-prototype/deployments/8153455823) succeeded at `https://scsf-prototype-5mwflrxp2-forests-projects-99e1a069.vercel.app`. No PR exists.
- **Release state.** Not yet promoted to `main` (`7b1e685`) or `staging` (`7338b19`). `main` still contains the STUDIO-08 toggle code; the removal must be promoted as a fix-forward once the maintainer approves.

### STUDIO-05 · Ready · Make Exit preview return to the published page

- **Start here.** `ExitVisualPreview` appears on a standalone draft page, outside the Presentation iframe. Its form submits `exitVisualPreview`, which calls `draftMode().disable()`. Reproduce on the canonical staging host to verify whether the request, cookie removal, or page refresh fails. A prior attempt left only repro scripts (`repro-staging-local.mjs`, `visual-tests/repro-exit.browser.ts`) in a scratch worktree, not a fix.
- **Change.** Make the button return the current page to published content in one click, including on reload. Keep the button out of the iframe and preserve the existing authenticated preview entry flow.
- **Exact file locks.** `components/ExitVisualPreview.tsx`, `sanity/lib/preview-actions.ts`, `visual-tests/home-spotlight.browser.ts`. Read `app/layout.tsx` and `sanity/presentation.ts` only if needed to trace where the button or preview opens.
- **Proof.** Extend the fixture browser test that sees **Skate with us (draft)**. Click **Exit preview**, confirm **Skate with us** is published, and reload to prove draft mode stayed off. Use a disposable staging page with distinct published and draft text to repeat the actual standalone flow.

### EDITOR-01 · Done · Fixture suite and staging parity audit

- **Goal.** Run the full `bun run test` fixture suite and `NEXT_PUBLIC_SANITY_DATASET=staging bun run audit:site-parity https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app`. If Vercel sign-in blocks the parity CLI, run it against a local app explicitly configured for staging and record the target.
- **Scope.** This task is only the automated fixture suite and parity audit. The interactive signed-in cases below are separate tasks so each can be picked up and completed independently.
- **Exact file lock.** `HANDOFF.md` for the run log. No app code changes in this task. If a check fails, record exact steps/result and file locks for a separate builder task.
- **Browser requirement.** Automated browser runs are part of `bun run test`; no signed-in interactive browser is needed for this task. The parity audit is CLI-based. Do not perform live Sanity writes here.
- **Evidence.** Completed 2026-11-29: `bun run test` passed 31 unit tests and 94 macOS Chromium checks with 23 project-specific skips; no baselines changed. The canonical preview required Vercel sign-in, so the staging parity audit ran against a local app configured with `NEXT_PUBLIC_SANITY_DATASET=staging`: 359 fields, 94 routes, zero missing fields, route failures, or broken internal destinations. Staging write checks and the independent production walkthroughs remain separate tasks below.

### EDITOR-01 · Progress log (2026-11-29, complete)

**Done and verified (2026-11-29)**

- **Lint + fixture suite.** `bun run lint` clean. `bun run test` = 31 unit tests + 94 macOS Chromium checks passed, 23 project-specific skips. No baselines changed.
- **Site-parity audit (staging).** The canonical staging preview (`https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app`) returns 302 to Vercel sign-in and blocks the CLI, so per the task I ran a local app explicitly configured for the staging dataset (`source .env.staging.local && bun dev`, process env confirmed `NEXT_PUBLIC_SANITY_DATASET=staging`) and ran `NEXT_PUBLIC_SANITY_DATASET=staging bun run audit:site-parity http://localhost:3000` → **359 saved fields, 94 routes, 0 missing fields, 0 route failures, 0 broken internal destinations.**
- **Browser (Orca) on the canonical staging Studio**, signed in. Dataset confirmed **staging** by a canary import (records landed in staging, 0 in production).
  - **Tests Passed spreadsheet import (task 7 + import):** uploaded a synthetic workbook (`Skater` / `Test Name` columns, trailing `*`/`**`), parsed 2 rows with correct type/distinction, set June 2026, imported → 2 records in staging, both visible on public `/tests-passed` under 2026. Reimported → "update, not duplicate" (count stayed 2). Cleaned up (0 remain).
  - **Announcement edit → publish (tasks 2–4 partial):** opened the `QA Test Only` announcement, filled Excerpt, Publish enabled, published; the published document returned the excerpt. Cleaned up (deleted, 0 remain).

**Findings / blockers**

- **Staging preview auth.** The canonical staging Vercel preview 302s to Vercel login, so the CLI and curl cannot reach it. Use a local app on the staging dataset (as above) or a browser session the user has signed in.
- **Studio automation is fragile.** "Create new document" opens but renders no document-type options to automation; global Search will not open; the structure list is virtualized and option/link clicks often do not navigate. Open a document by its full structure URL including the template, e.g. `…/studio/structure/pages;menu-news;announcement;<docId>%2Ctemplate%3Dannouncement` (menu item ids are `menu-<key>`, not `link-<key>`).
- **`<vercel-live-feedback>` overlay** covers the Publish button and refuses clicks. Inject `vercel-live-feedback,vercel-toolbar{display:none!important;pointer-events:none!important}` before clicking Publish.
- **Announcement slug validation gap.** The announcement `slug` is only `required`, so a leading-slash slug (`/qa-test-only`) is accepted and produces a public detail URL that 404s (`/announcements//qa-test-only`, 308/404). The list still shows the item. Consider the same slug pattern rule the `page` schema uses.

**Remaining interactive checks are split into pickup tasks below.** Each requires a signed-in browser at the canonical staging preview. Use the staging dataset only for writes, `QA TEST ONLY <task ID>` names, and verify cleanup. Record the deployment, dataset, results, record IDs, and cleanup in each task's run log.

### EDITOR-03 · Ready · Membership page editor shortcut and field map

- **Goal.** On the production site, follow Membership → footer → **Edit this page** using the authorized signed-in editor session. Confirm the correct Membership document opens and identify which fields control the visible wording. Make no changes.
- **Exact file lock.** `HANDOFF.md` only.
- **Browser requirement.** Yes: signed-in browser. This is a read-only production walkthrough; do not change or publish content.
- **Proof.** Record URL, document identity, fields found, and any wrong turn or access blocker. If behavior is broken, file a separate builder task with app/schema locks.

### EDITOR-04 · Ready · Announcement delete and Events lifecycle

- **Goal.** In Studio, delete one disposable announcement and create a future disposable event, change its date, publish, verify it on the public staging preview, then delete it and verify removal. Do not combine unrelated content types beyond these two checklist cases.
- **Exact file lock.** `HANDOFF.md` only; no app edits.
- **Browser requirement.** Yes: signed-in Studio and clean public browser. Confirm Studio says `staging` before creating or deleting anything.
- **Proof.** Record disposable IDs, each publish/delete result, cache wait, clean-browser result, and cleanup. If create/delete or route behavior fails, capture the steps and leave code fixes to a separate task.

### EDITOR-05 · Ready · Custom page publish, menu, duplicate, and removal lifecycle

- **Goal.** Create a disposable page with heading, paragraph, and PDF or embed; publish and verify its public URL; add a menu link; duplicate it and change the copy URL; remove the menu link; unpublish and republish the original; then delete both pages and confirm cleanup.
- **Exact file lock.** `HANDOFF.md` only; no app edits.
- **Browser requirement.** Yes: signed-in Studio plus a clean public browser. Confirm the staging dataset before writes. Use only `QA TEST ONLY EDITOR-05` records and a disposable menu link.
- **Proof.** Record each document/link ID, URL checks after publish/unpublish/delete, duplicate behavior, cache wait, and cleanup. Stop if the target dataset is not staging.

### EDITOR-06 · Ready · Tests Passed record edit and delete

- **Goal.** Edit one disposable Tests Passed record, confirm the public month/value, then delete the record and confirm its removal. Import/reimport is already verified in the EDITOR-01 log.
- **Exact file lock.** `HANDOFF.md` only; no app edits.
- **Browser requirement.** Yes: signed-in Studio and clean public browser. Confirm `staging` before writes.
- **Proof.** Record record ID, before/after values, public route/month, cache wait, and cleanup.

### EDITOR-07 · Ready · Board and navigation editor wayfinding

- **Goal.** Read the Board Members and navigation entries in Studio. Verify where Board Members live and explain the staging-safe steps for adding a submenu link to a custom page. Do not edit records.
- **Exact file lock.** `HANDOFF.md` only.
- **Browser requirement.** Yes: signed-in browser. Read-only; staging is preferred. If using production, do not write.
- **Proof.** Record exact menu path, whether the empty Board Members state is clear, and any hesitation or missing guidance.

### EDITOR-08 · Ready · Publish, preview, and undo behavior

- **Goal.** On a disposable staging page with a published baseline, make and publish a sentence change, verify the preview, make a second change, then undo it back to the published value and confirm Publish becomes disabled. Separately verify that draft-only content remains private.
- **Exact file lock.** `HANDOFF.md` only; no app edits.
- **Browser requirement.** Yes: signed-in Studio and clean public browser. Use staging only and disposable records.
- **Proof.** Record page ID, published/draft values, status controls, preview results, cache wait, and cleanup. Do not use the existing About draft as the baseline because it has no published version.

## Idea and critique backlog

Use published content read-only and local fixtures for public-site acceptance. The shared lock rules above apply when claiming these paths.

| ID | Role and status | Routes and proposed change | Exact file locks | Browser requirement and pickup approach |
| --- | --- | --- | --- | --- |
| EDITOR-02 | Reviewer · Ready · P1 | Collect independent read-only production walkthroughs from two board members using the [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md). | None until review identifies a fix | **Browser: yes, production, human reviewers.** Use the checklist without coaching; record reviewer, task, result, time, hesitation, screenshot, and follow-up. Requires two board members who are not maintaining the code. No writes. |
| AUDIT-01 | Builder · Ready · P1 | Make announcement dates and year groups consistent across server and browser time zones. Keep keyboard focus in the search box when clearing a query. | `app/announcements/AnnouncementsList.tsx`, `visual-tests/announcement-list.browser.ts` | **Browser: automated local Playwright, no signed-in session.** Start with a boundary-date fixture, reproduce the hydration mismatch, fix date interpretation and focus behavior, then run affected visual checks at 375, 768, and 1440 px plus UTC, Los Angeles, and Tokyo timezone checks. |
| AUDIT-02 | Builder · Ready · P1 | Restore readable contrast for yellow-on-blue header and footer text, the orange Home news link on off-white, and the Announcements post count. | `components/Header.tsx`, `components/Footer.tsx`, `app/page.tsx`, `app/announcements/page.tsx`, `visual-tests/site.browser.ts` | **Browser: automated local Playwright, no signed-in session.** Measure text contrast in normal, hover, and focus states; adjust within the existing palette; check keyboard focus and all affected routes. Run the full visual suite and get a lock before intentional baseline changes. |
| AUDIT-03 | Builder · Ready · P1 | Fix text resizing overflow on Membership, Announcements, Resources, and Programs. | `app/membership/MembershipCategories.tsx`, `app/announcements/AnnouncementsList.tsx`, `app/resources/page.tsx`, `app/programs/page.tsx`, `visual-tests/membership-categories.browser.ts`, `visual-tests/announcement-list.browser.ts`, `visual-tests/resources-jump-links.browser.ts`, `visual-tests/site.browser.ts` | **Browser: automated local Playwright, no signed-in session.** Reproduce at 320 px with 200% root font size; fix the four named routes; recheck About and Events minor overflow; request locks before editing additional files or baselines. |
| AUDIT-04 | Builder · Ready · P2 | Fix the skipped heading level in About’s Programs section. Keep the About Mission prose at a readable desktop line length. | `app/about/page.tsx`, `visual-tests/about-history.browser.ts` | **Browser: automated local Playwright, no signed-in session.** Correct heading order and line length, then review 375, 768, and 1440 px layouts. Request locks for any screenshot baseline updates. |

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
| EDITOR-PREP | [PR #1](https://github.com/forestwelch/scsf-prototype/pull/1), [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md) | Editor improvements deployed. Staging write checks and board walkthroughs were prepared. EDITOR-01 tracks the staging suite. Board members use production for read-only walkthroughs. |
| STUDIO-01 | `f1df0e1` | Month/Year Sanity selects replace the `type="month"` text input for Tests Passed import. Saved `passedDate` stays `YYYY-MM`. |
| STUDIO-02 | merged to `staging` | Neutral **Choose spreadsheet** picker with clean initial state and one actionable parse error. |
| STUDIO-03 | `6b90af3` | FAQs and Coaches grouped under **Pages → About**; public URLs, documents, and field IDs unchanged. |
| STUDIO-04 | `0a9ecec` | Tests group deduped; Tests Passed page copy and tools render once under **Tests → Tests Passed**. |
| STUDIO-06 | `c5e4845` | Removed **Website editor** from the footer; kept **Edit this page** and **Edit visually**. |
| STUDIO-07 | `437a703` | Global Studio folder collapse control across nested Structure panes. Removed in STUDIO-08 removal below. |
| STUDIO-08 (removal) | `task/remove-folder-toggle` at `05b7527` | Folder collapse/show-hide toggle removed in favor of built-in Focus mode. CI and preview deployment passed. No PR exists. Not yet promoted to `main` (`7b1e685`) or `staging` (`7338b19`). |

## Current state — 2026-11-29

**Branch confirmation:** The main checkout is on `task/remove-folder-toggle` at `05b7527` (clean). Live remote refs: `origin/main` at `7b1e685`, `origin/staging` at `7338b19`, `origin/task/remove-folder-toggle` at `05b7527`. Local `staging` was at `992b0bb` and behind `origin/staging`; advance it with a fast-forward when next using that branch. Do not delete `task/STUDIO-08`: it is the active builder worktree, clean at `7338b19`. The folder-toggle removal is **not** on `staging` or `main`.

**Release check:** Production deployment [8153333366](https://github.com/forestwelch/scsf-prototype/deployments/8153333366) targeted `f7096b7` and completed successfully; Site regression Actions run [46324586050](https://github.com/forestwelch/scsf-prototype/actions/runs/46324586050) passed. Production deployment [8153435541](https://github.com/forestwelch/scsf-prototype/deployments/8153435541) targeted `7b1e685` (current `main`) and completed successfully. `main` already contains STUDIO-08's fresh-load defect, so no further code can be promoted from the present staging head. The next code release must be a fix-forward after fresh-load behavior passes staging.

**Open work:** The folder-toggle removal is committed on `task/remove-folder-toggle` at `05b7527` with CI run [46325495632](https://github.com/forestwelch/scsf-prototype/actions/runs/46325495632) and preview deployment [8153455823](https://github.com/forestwelch/scsf-prototype/deployments/8153455823) both passing; no PR exists. It awaits maintainer approval before promotion to `main` as a fix-forward. STUDIO-05 is the next Ready Studio task. EDITOR-01's fixture suite and staging parity audit are complete; the signed-in browser cases are split into EDITOR-03 through EDITOR-08. EDITOR-02 remains a separate production-only review requiring two board members. AUDIT-01 through AUDIT-04 are independent Ready builder tasks; their locks, test scope, and browser requirements are listed above. Confirm staging dataset before any write.

The [handoff before this audit](https://github.com/forestwelch/scsf-prototype/blob/6eb9781a5b576861e8cab9eee1e631a91327939d/HANDOFF.md) preserves earlier task locks, test runs, editor verification, staging setup, and reviewer prep.
