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

| Task | Branch and worktree | Locked files |
| --- | --- | --- |
| STUDIO-05 | `task/STUDIO-05` · `../scsf-studio-05` | `components/ExitVisualPreview.tsx`, `sanity/lib/preview-actions.ts`, `visual-tests/home-spotlight.browser.ts` |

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

### STUDIO-01 · In review · P0 · Unblock Tests Passed imports

- **Reproduce first.** In staging Studio, open **Pages → Tests → Tests Passed → Upload a spreadsheet** and load a valid two-row workbook with **Skater** and **Test Name** headers. The editor reports a plain text field and cannot import after rows load. Record whether **Import** stays disabled or whether clicking it fails to save. Use a synthetic workbook and record the browser.
- **Start here.** The importer passes `type="month"` to Sanity UI's `TextInput` and initializes `batchDate` to an empty string. That is the code's requested control type. The observed UI is a plain field. The button requires at least one selected row, a value matching the `YYYY-MM` pattern, and no import in progress. If clicking fails after the button enables, trace the transaction and report its actual error before choosing a fix.
- **Change.** Use two labeled Sanity selects, **Month** with full month names and **Year** with the current year first and past years through 1900. Start with both blank. Show what is needed before **Import** can be used. Enable it after a valid month and year are selected with at least one included row, and clear both on **Start over**. Fix the reproduced import blocker in the same task. Keep the saved `testPassed.passedDate` format `YYYY-MM`, existing record IDs, and separate upload timestamp.
- **Exact file locks.** `sanity/tools/importTestsPassed/ImportTestsPassedTool.tsx`, `sanity/tools/importTestsPassed/batch-date.ts` and `tests/import-tests-passed-date.test.ts` (new if needed for the focused regression).
- **Proof.** Confirm neither select alone enables import. Select January of a prior year, exclude one row, and click **Import**. Check the success count, the exact saved `YYYY-01`, and the public year and month in `/tests-passed`. Reimport once to confirm the same record ID, then remove that record. Cover January, December, and missing selections in the focused regression. Keep the task open if the staging write is still blocked.

### STUDIO-02 · In review · Fix the spreadsheet picker and its initial state

- **Start here.** The same importer renders an unstyled file input. Its critical card is gated by `parseError`, which starts as null. Reproduce the reported initial error in a fresh staging tab before changing the error handling.
- **Change.** Use one neutral Sanity-style **Choose spreadsheet** control with visible keyboard focus, accepted file types, and a selected filename. Show parse feedback after an attempted bad selection. Make cancel, valid replacement, and **Start over** leave the expected clean state. A failed parse must clear the rows from the previous workbook.
- **Exact file lock.** `sanity/tools/importTestsPassed/ImportTestsPassedTool.tsx`. Read `sanity/tools/importTestsPassed/parse.ts` for file rules. Change parsing only if the reproduction points there and the lock is expanded.
- **Proof.** In signed-in staging, open the pane, tab to the chooser and cancel, select a workbook with wrong headers, replace it with a valid one, then reset and select the same valid file again. Confirm a neutral open/reset, one actionable error for the invalid file, and preview rows for the valid file. Keep these cases as the focused UI regression.

### STUDIO-03 · In review · Put FAQs and Coaches under their related pages

- **Start here.** `sanity/structure.ts` mirrors the public menu and appends unmatched built-in routes as loose entries. **Website settings** edits one shared contact, social, and analytics document. FAQs page copy and FAQ records are separate. The Coaches listing draws from one shared `coach` collection. The existing About menu link points to `/resources#coaches`, while the standalone page at `/scsf-coaches` has its own page copy.
- **Change.** Put **FAQs** under **Pages → About** with page copy and **Questions & answers** together. Use the existing **About → SCSF Coaches** item as the home for coach records and clearly distinguish any available Resources section copy from standalone Coaches page copy. Keep the same public URLs, menu destinations, documents, field IDs, and fallback **All built-in pages** index.
- **Exact file lock.** `sanity/structure.ts`. Read `lib/website-pages.ts` for route-to-document IDs.
- **Proof.** In staging, reach both editors without opening Website settings or finding a loose page row. Verify the FAQ collection, Coaches directory, and two distinct page-copy destinations. Check that **Edit this page** on `/faqs` and `/scsf-coaches` still resolves to the existing documents. Keep this click path as the focused regression.

### STUDIO-04 · Ready · Review and stage the Tests Passed fix

- **Start here.** The public menu's **Tests** item and **Tests Passed** child both use `/tests-passed`. The Studio builder adds page copy and tools at both levels. The page copy exists once, in `site-page-tests-passed`. Results are separate `testPassed` records.
- **Change.** Keep **Tests** as the group. Inside **Tests → Tests Passed**, show **Tests Passed page text & links**, **All test records**, discipline filters, and **Upload a spreadsheet** once. Keep the other Tests submenu links and their order. Limit this deduplication to Tests and preserve the child pane IDs where possible.
- **Exact file locks.** `sanity/structure.ts` and `tests/studio-structure.test.ts`. Read `lib/website-pages.ts` for the page ID.
- **Proof.** In staging, count one reachable page-copy pane and one set of tools within **Tests**. Open the public page's **Edit this page** link and confirm it reaches the same `site-page-tests-passed` document. Check the public Tests menu and the registration and policy destinations. Keep this click path as the focused regression.
- **Pickup.** The fix and regression are uncommitted in `~/scsf-studio-04` on `task/STUDIO-04-fix`, based on staging commit `5fb8142`. OpenCode reproduced the duplicate parent tools and missing child label. The fix passed six focused tests, all 31 unit tests, and lint. Review the two-file diff, align the indentation of the Tests group predicate, and confirm the regression covers submenu order. Run `bun run test`, then commit and push the fix with this handoff to `staging`. Verify CI and the Vercel preview. If `/studio` still redirects to Vercel sign-in, record the block and keep the signed-in click path open under EDITOR-01.

### STUDIO-05 · Active · Make Exit preview return to the published page

- **Start here.** `ExitVisualPreview` appears on a standalone draft page, outside the Presentation iframe. Its form submits `exitVisualPreview`, which calls `draftMode().disable()`. Reproduce on the canonical staging host to verify whether the request, cookie removal, or page refresh fails.
- **Change.** Make the button return the current page to published content in one click, including on reload. Keep the button out of the iframe and preserve the existing authenticated preview entry flow.
- **Exact file locks.** `components/ExitVisualPreview.tsx`, `sanity/lib/preview-actions.ts`, `visual-tests/home-spotlight.browser.ts`. Read `app/layout.tsx` and `sanity/presentation.ts` only if needed to trace where the button or preview opens.
- **Proof.** Extend the fixture browser test that sees **Skate with us (draft)**. Click **Exit preview**, confirm **Skate with us** is published, and reload to prove draft mode stayed off. Use a disposable staging page with distinct published and draft text to repeat the actual standalone flow.

### STUDIO-06 · In review · Simplify the signed-in footer links

- **Start here.** `FooterEditorLinks` checks the Sanity session, then shows **Website editor**, **Edit this page**, and, when available, **Edit visually**.
- **Change.** Remove **Website editor** from the footer. Keep **Edit this page** for editing fields and **Edit visually** for opening the current page in Presentation when available. Preserve the sign-in check and existing destinations.
- **Exact file locks.** `components/FooterEditorLinks.tsx`, `visual-tests/smoke.browser.ts` if stronger signed-out coverage is needed.
- **Proof.** Signed in on staging, verify the two actions on Home and a non-home route and open both destinations. In a fresh signed-out session, confirm there are no editor links. The fixture smoke test already checks that the **Club editors** navigation is absent signed out.

### STUDIO-07 · Ready · Collapse Studio folders while editing

- **Reported issue.** The editor's screenshot shows **Import Tests Passed** open alongside the **Website editor**, **Pages**, and **Tests** columns, with no visible collapse control. Confirm the behavior on the current staging deployment. The existing implementation opens a separate control pane from a structure list.
- **Change.** Make **Collapse previous folders** and **Show previous folders** reachable while the editor or importer is open. Collapse the preceding columns so the active pane gains width. Restore the same folder path without leaving the active pane or losing work. Apply the control across nested Structure panes.
- **Exact file locks.** `sanity/structure.ts`, `sanity/components/CollapseFolders.tsx`, `sanity/components/collapse-folders-state.ts`, and `tests/studio-collapse-folders.test.ts`. Start after STUDIO-04 integrates because both tasks edit `sanity/structure.ts`.
- **Proof.** In signed-in staging at 1440×900, open **Pages → Tests → Tests Passed → Upload a spreadsheet** after STUDIO-04. Load a synthetic workbook and toggle the folders with the keyboard. Confirm the importer gains width, the selected file and parsed rows stay in place, and restoring the folders reopens the same path. Repeat from a page editor. Capture before and after screenshots in EDITOR-01.
- **Local evidence.** `bun test tests/studio-collapse-folders.test.ts` passed 2 tests; `bun run lint` passed; `bun run build` passed; `bun run test:smoke` passed 3 checks; `bun run test` passed 25 unit tests and 94 browser checks with 23 expected skips; Impeccable changed-file detection returned no findings.

### EDITOR-01 · Ready · Run the full staging editor suite

- **Goal.** Run once the Studio fixes have reached staging for final acceptance. This task can also be picked explicitly for a baseline run beforehand. Run the full `bun run test` fixture suite. Then run `NEXT_PUBLIC_SANITY_DATASET=staging bun run audit:site-parity https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app`. The parity script needs access to the site. If Vercel sign-in blocks the CLI, run it against a local app explicitly configured for the staging dataset and record that target.
- **Live suite.** Use the cases in [Human editor review](docs/HUMAN_REVIEW_CHECKLIST.md). Cover signed-in editor shortcuts, preview and exit, publishing and undo, announcement and event lifecycle, and a custom page with photo reuse or PDF/embed, submenu link, duplicate, unpublish, and delete. Also cover importing a synthetic Tests Passed workbook, verifying its public month, reimporting without duplicates, editing a test record, and deleting the test records. Check a clean browser for each publish/unpublish result and honor the current cache window. Read the Board and navigation entries without editing real records.
- **Exact file lock.** `HANDOFF.md` for the run log. Use staging records only for live writes. If a case fails, record the exact steps, result, and task ID or proposed follow-up. Keep the suite open until failed or blocked cases are resolved or explicitly deferred.
- **Evidence.** Record the tested staging deployment, dataset, result by case, record IDs, and cleanup. Confirm the disposable pages, test records, and menu links are gone. The two independent production walkthroughs in EDITOR-02 are still a separate read-only review.

## Idea and critique backlog

Use published content read-only and local fixtures for public-site acceptance. The shared lock rules above apply when claiming these paths.

| ID | Role and status | Routes and proposed change | Exact file locks | Acceptance checks |
| --- | --- | --- | --- | --- |
| AUDIT-01 | Builder · Ready · P1 | Make announcement dates and year groups consistent across server and browser time zones. Keep keyboard focus in the search box when clearing a query. | `app/announcements/AnnouncementsList.tsx`, `visual-tests/announcement-list.browser.ts` | Use a fixture near a date or year boundary. Check stable dates and year groups in UTC, Los Angeles, and Tokyo, with no hydration errors. Check that both clear buttons restore focus and that search still filters and resets at all three viewports. |
| AUDIT-02 | Builder · Ready · P1 | Restore readable contrast for yellow-on-blue header and footer text, the orange Home news link on off-white, and the Announcements post count. | `components/Header.tsx`, `components/Footer.tsx`, `app/page.tsx`, `app/announcements/page.tsx`, `visual-tests/site.browser.ts` | Measure at least 4.5:1 for the affected text in normal, hover, and focus states. Keep the existing brand palette. Run the full visual suite and request locks for any intentional baseline updates. |
| AUDIT-03 | Builder · Ready · P1 | Fix text resizing overflow on Membership, Announcements, Resources, and Programs. | `app/membership/MembershipCategories.tsx`, `app/announcements/AnnouncementsList.tsx`, `app/resources/page.tsx`, `app/programs/page.tsx`, `visual-tests/membership-categories.browser.ts`, `visual-tests/announcement-list.browser.ts`, `visual-tests/resources-jump-links.browser.ts`, `visual-tests/site.browser.ts` | At 320 px and 200% root font size, keep membership prices, search, and jump links readable and operable without page overflow. Recheck the About and Events minor overflow and request any additional locks before editing shared files. |
| EDITOR-02 | Builder · Ready · P1 | Collect independent read-only production walkthroughs from two board members using the [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md). | None until review identifies a fix | Record how each reviewer finds the intended page and field, how long it takes, where help is needed, and any issues. |
| AUDIT-04 | Builder · Ready · P2 | Fix the skipped heading level in About’s Programs section. Keep the About Mission prose at a readable desktop line length. | `app/about/page.tsx`, `visual-tests/about-history.browser.ts` | Check that Programs links use the level immediately below their section heading. Review 375, 768, and 1440 px layouts. Request locks for any intentional baseline updates. |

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

## Studio staging evidence

| Task | Implementation | Outcome |
| --- | --- | --- |
| STUDIO-01 | `f1df0e1` (branch `task/STUDIO-01`) | Replaced the `type="month"` text input with labeled **Month** and **Year** Sanity selects. Month lists full names; Year runs current year down to 1900; both start blank; Import enables only with a month, year, and at least one included row; Start over clears both. Saved `passedDate` stays `YYYY-MM`. Verified: `bun test tests/import-tests-passed-date.test.ts` (5 pass), `bun run lint` clean, `bun run build` (TypeScript) clean. Live staging write proof remains with EDITOR-01 (needs an authorized staging session). |
| STUDIO-02 | branch `task/STUDIO-02` | Replaced the unstyled file input with a neutral Sanity **Choose spreadsheet** button (keyboard-focusable) over a hidden `accept=".xlsx,.xls"` input, plus a selected/no-file label. Failed parses clear prior rows and show one actionable error; Start over clears the native input value so the same file can be reselected. Verified: `bun run lint` clean, `bun test tests` (23 pass), `bun run build` (TypeScript) clean. Live signed-in staging click path remains with EDITOR-01. |
| STUDIO-03 | `6b90af3` (branch `task/STUDIO-03`), merged to `staging` | Folded the FAQs page copy and **Questions & answers** collection under **Pages → About**, and made **About → SCSF Coaches** the home for the shared coach directory with distinct **Resources section copy** and **Standalone Coaches page copy** destinations. Public URLs, menu destinations, documents, field IDs, and the **All built-in pages** fallback are unchanged. Verified: `bun test tests/studio-structure.test.ts` (4 pass), `bun test` (27 pass), `bun run lint` clean, `bun run build` (TypeScript) clean. Live signed-in staging click path remains with EDITOR-01. |
| STUDIO-06 | `c5e4845` (branch `task/STUDIO-06`) | Applied the footer change from this commit to staging. The combined suite passed 29 unit tests and 94 browser checks, with 23 skips. The signed-out footer passed at mobile, tablet, and desktop widths. The signed-in footer links on Home and a second route remain open under EDITOR-01. |

## Staging readiness — 2026-11-29

Staging `5fb8142` includes STUDIO-01 through STUDIO-04, STUDIO-06, and STUDIO-07. The STUDIO-04 correction above is pending. The superseded local branches for those six tasks and the remote STUDIO-01 and STUDIO-03 branches were removed after checking staging. STUDIO-05 is active in its own worktree. [Staging CI](https://github.com/forestwelch/scsf-prototype/actions/runs/46320116572)

The persistent [staging preview](https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app) uses the separate `staging` Sanity dataset. The preview requires Vercel sign-in. The tester verifies the dataset in Studio before starting EDITOR-01. A previous review recorded a failing Google Drive image URL in the production draft `hero-slide-1`. Use a disposable staging record if reproducing it.

Staging commit `6ab5b3c` contains STUDIO-01 through STUDIO-04 and STUDIO-07. STUDIO-04 reached staging as `521b2ef` and STUDIO-07 as `437a703`. In the staging worktree, `bun run lint`, `bun run test`, and a build configured for the `staging` dataset passed. The suite ran 29 unit tests and 94 browser checks, with 23 project-specific skips and three passing viewport smoke checks. [Vercel preview deployment](https://vercel.com/forests-projects-99e1a069/scsf-prototype/AJy9izdxEKZYZBpSdUhyFvZmVBKH), [site regression run](https://github.com/forestwelch/scsf-prototype/actions/runs/46319655809).

The canonical `/studio` redirected to Vercel sign-in. Local Studio required development-host registration. The signed-in editor checks remain open under EDITOR-01. The read-only command `NEXT_PUBLIC_SANITY_DATASET=staging bun run audit:site-parity http://127.0.0.1:3198` checked 359 saved fields and 94 routes, with zero missing fields, route failures, or broken internal destinations. No Sanity records were written.

The [handoff before this audit](https://github.com/forestwelch/scsf-prototype/blob/6eb9781a5b576861e8cab9eee1e631a91327939d/HANDOFF.md) preserves past task locks, exact test runs, editor verification, staging setup, and reviewer prep.
