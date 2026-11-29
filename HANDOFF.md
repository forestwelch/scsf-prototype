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

STUDIO-08 is Active.

| Task | Branch and worktree | Locked files |
| --- | --- | --- |
| STUDIO-08 | `task/STUDIO-08` · `../scsf-studio-08` | `sanity/structure.ts`, `sanity/components/CollapseFolders.tsx`, `sanity/components/collapse-folders-state.ts`, `tests/studio-collapse-folders.test.ts` |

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

### STUDIO-08 · In progress · P0 · Replace the folder collapse control with a simple show/hide toggle

- **Start here.** STUDIO-07 shipped a collapse control that smushes the editing pane and confuses editors. The screenshot shows the content the editor wants to edit squeezed into a narrow column while the **Collapse previous folders** control sits in a separate pane. Reproduce on the current staging deployment before changing anything.
- **Change.** Replace the current control with one toggle that hides or shows the folder columns and collapses them to the left. When hidden, the active editor or importer takes the full width. When shown, the folder path reopens to the same place without losing work. Remove the separate control pane and the confusing partial-collapse behavior. Keep the toggle reachable from every nested Structure pane.
- **Exact file locks.** `sanity/structure.ts`, `sanity/components/CollapseFolders.tsx`, `sanity/components/collapse-folders-state.ts`, and `tests/studio-collapse-folders.test.ts`.
- **Proof.** In signed-in staging at 1440×900, open **Pages → Tests → Tests Passed → Upload a spreadsheet**. Toggle the folders with the keyboard and confirm the editor fills the width when hidden and reopens to the same path when shown, with the selected file and parsed rows intact. Repeat from a page editor. Capture before and after screenshots for EDITOR-01.

#### STUDIO-08 progress and open blocker (2026-11-29)

Pushed to `staging` at `84c3a2a`. `bun run lint` and `bun run test` (33 unit tests) pass. Vercel Preview 8153234357 succeeded. The canonical staging host serves the new code.

**What shipped:**
- Removed the STUDIO-07 Card control pane (`collapseFolders()` list item) and the `withFolderControl` pane injection.
- `collapse-folders-state.ts` exposes `folderToggleLabel`, `registerFolderToggle`, and `triggerFolderToggle` (module-level callback).
- `CollapseFolders.tsx` mounts a `useEffect` that registers `setLayoutCollapsed` as the toggle callback and renders `null`.
- `structure.ts` adds a root-list `menuItems` entry `{title: 'Toggle folders', action: triggerFolderToggle, showAsAction: true}` so a header button appears in the root pane header, plus a `folder-toggle-mount` list item that mounts the component.

**Verified in the signed-in browser (Orca, 1440×900):**
- The header button renders in the root "Website editor" pane header.
- After visiting `folder-toggle-mount` (which mounts the component and registers the callback), clicking the header button collapses 4 list panes to 1 (root) and the editor fills the remaining width. Clicking again restores the folders to the same path.
- The importer's "Choose spreadsheet" control and parsed rows are preserved in the DOM through a collapse/expand cycle when the component is mounted.

**Open blocker — the callback is not registered on a fresh load.** The `CollapseFolders` component only mounts when its `folder-toggle-mount` list item is selected. On a fresh `/studio/structure/pages;...;upload-spreadsheet` load the header button is visible but its `action` is a no-op because `registerFolderToggle` was never called. Clicking it does nothing until the editor visits `folder-toggle-mount` once. This fails the "reachable from every nested Structure pane" requirement.

**What the next agent needs to solve.** Make the toggle callback register without requiring the editor to select a mount item first. Options to evaluate, in order of preference:
1. Render `CollapseFolders` in a location Sanity always mounts (for example a `components.activeToolLayout` or `components.navbar` override in `sanity.config.ts`). This needs a new file lock on `sanity.config.ts` and maintainer agreement because it touches shared Studio layout.
2. Make the root-list `menuItems` action self-contained: have `triggerFolderToggle` read/write a module-level `layoutCollapsed` mirror that a `useStructureTool` subscriber keeps in sync, and have the action call `setLayoutCollapsed` through a ref that the subscriber writes on mount. The subscriber still needs an always-mounted home, so this collapses back to option 1.
3. Confirm whether Sanity eagerly mounts the first list item's child on root load. If it does, making `folder-toggle-mount` the first root item may register the callback without a click. Test by loading `/studio/structure` fresh and checking whether the header button toggles without visiting the mount item.

**Do not ship to `main` until the fresh-load toggle works.** The current `staging` build is a regression for the toggle's discoverability even though the old smushing control pane is gone.

**Exact next commands for the picking agent:**
- `cd ../scsf-studio-08 && git log --oneline -3` (confirm `84c3a2a`).
- Reproduce: open the canonical staging host, load `Pages → Tests → Tests Passed → Upload a spreadsheet` fresh, click the header **Toggle folders** button, confirm nothing happens.
- After a fix, rerun `bun run lint`, `bun run test`, push to `staging`, and repeat the signed-in browser check at 1440×900 including a page editor and a reload to confirm the path and parsed rows survive.

### STUDIO-05 · Ready · Make Exit preview return to the published page

- **Start here.** `ExitVisualPreview` appears on a standalone draft page, outside the Presentation iframe. Its form submits `exitVisualPreview`, which calls `draftMode().disable()`. Reproduce on the canonical staging host to verify whether the request, cookie removal, or page refresh fails. A prior attempt left only repro scripts (`repro-staging-local.mjs`, `visual-tests/repro-exit.browser.ts`) in a scratch worktree, not a fix.
- **Change.** Make the button return the current page to published content in one click, including on reload. Keep the button out of the iframe and preserve the existing authenticated preview entry flow.
- **Exact file locks.** `components/ExitVisualPreview.tsx`, `sanity/lib/preview-actions.ts`, `visual-tests/home-spotlight.browser.ts`. Read `app/layout.tsx` and `sanity/presentation.ts` only if needed to trace where the button or preview opens.
- **Proof.** Extend the fixture browser test that sees **Skate with us (draft)**. Click **Exit preview**, confirm **Skate with us** is published, and reload to prove draft mode stayed off. Use a disposable staging page with distinct published and draft text to repeat the actual standalone flow.

### EDITOR-01 · Active · Run the full staging editor suite

- **Goal.** Run once the Studio fixes have reached staging for final acceptance. This task can also be picked explicitly for a baseline run beforehand. Run the full `bun run test` fixture suite. Then run `NEXT_PUBLIC_SANITY_DATASET=staging bun run audit:site-parity https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app`. The parity script needs access to the site. If Vercel sign-in blocks the CLI, run it against a local app explicitly configured for the staging dataset and record that target.
- **Live suite.** Use the cases in [Human editor review](docs/HUMAN_REVIEW_CHECKLIST.md). Cover signed-in editor shortcuts, preview and exit, publishing and undo, announcement and event lifecycle, and a custom page with photo reuse or PDF/embed, submenu link, duplicate, unpublish, and delete. Also cover importing a synthetic Tests Passed workbook, verifying its public month, reimporting without duplicates, editing a test record, and deleting the test records. Check a clean browser for each publish/unpublish result and honor the current cache window. Read the Board and navigation entries without editing real records.
- **Exact file lock.** `HANDOFF.md` for the run log. Use staging records only for live writes. If a case fails, record the exact steps, result, and task ID or proposed follow-up. Keep the suite open until failed or blocked cases are resolved or explicitly deferred.
- **Evidence.** Record the tested staging deployment, dataset, result by case, record IDs, and cleanup. Confirm the disposable pages, test records, and menu links are gone. The two independent production walkthroughs in EDITOR-02 are still a separate read-only review.

### EDITOR-01 · Progress log (2026-11-29, still Active)

**Done and verified**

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

**Remaining to test (needs a builder who can drive the signed-in Studio reliably)**

- Announcement **delete** via the Studio pane menu; **event** create → date change → publish → delete; **custom page** create (heading + paragraph + PDF/embed) → publish → add to menu → duplicate + change copy address → remove menu link → unpublish/republish → delete both; **edit + delete a Tests Passed record**; **Board members** and **navigation** read-only (checklist tasks 8–9); checklist task 1 (Membership **Edit this page** in footer) and task 3 (undo to published — Publish is disabled on a clean published doc, already observed).
- Use `QA TEST ONLY EDITOR-01` names, staging dataset only, and confirm cleanup. Record tested deployment, dataset, per-case result, record IDs, and cleanup here.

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
| STUDIO-01 | `f1df0e1` | Month/Year Sanity selects replace the `type="month"` text input for Tests Passed import. Saved `passedDate` stays `YYYY-MM`. |
| STUDIO-02 | merged to `staging` | Neutral **Choose spreadsheet** picker with clean initial state and one actionable parse error. |
| STUDIO-03 | `6b90af3` | FAQs and Coaches grouped under **Pages → About**; public URLs, documents, and field IDs unchanged. |
| STUDIO-04 | `0a9ecec` | Tests group deduped; Tests Passed page copy and tools render once under **Tests → Tests Passed**. |
| STUDIO-06 | `c5e4845` | Removed **Website editor** from the footer; kept **Edit this page** and **Edit visually**. |
| STUDIO-07 | `437a703` | Global Studio folder collapse control across nested Structure panes. |

## Current state — 2026-11-29

STUDIO-08 is in progress on `staging` (`84c3a2a`). The STUDIO-07 Card control pane is removed and replaced with a global header toggle button wired to the built-in `layoutCollapsed` state. `bun run lint` and `bun run test` (33 unit tests) pass; Vercel Preview 8153234357 succeeded. **Open blocker:** the toggle callback only registers after the editor selects the `folder-toggle-mount` list item, so on a fresh load the header button is a no-op. The next agent must make the callback register on load (see the STUDIO-08 progress section for options).

`main` and `staging` both pointed at `feff871` before this task, which contains STUDIO-01 through STUDIO-04, STUDIO-06, and STUDIO-07 on top of the public and editor work. The only other open Studio task is STUDIO-05. EDITOR-01 is Active with partial results (fixture suite, staging parity audit, Tests Passed import, and announcement edit/publish verified; see its Progress log). The AUDIT backlog rows are Ready for pickup.

The full `bun run test` passed 31 unit tests and 94 macOS Chromium checks, with 23 project-specific skips, before the STUDIO-04 merge to `staging`. Live signed-in editor checks remain open under EDITOR-01. The canonical `/studio` and the persistent [staging preview](https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app) require Vercel sign-in; confirm the dataset is `staging` before any write.

The [handoff before this audit](https://github.com/forestwelch/scsf-prototype/blob/6eb9781a5b576861e8cab9eee1e631a91327939d/HANDOFF.md) preserves past task locks, exact test runs, editor verification, staging setup, and reviewer prep.
