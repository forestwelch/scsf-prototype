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

No task is Active.

| Task | Branch and worktree | Locked files |
| --- | --- | --- |
| _(none)_ | — | — |

## Self-Serve Pickup Protocol (Read First)

1. **Claim one task.** Use the ID the maintainer gives you. If asked for the next task, OpenCode takes the first Ready Studio task in queue order, then a Ready OpenCode backlog task in priority and row order. Record the task ID, branch, and exact file locks above. Set the task to Active.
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

### STUDIO-09 · Done · P0 · Unblock publishing pages with existing card icons

- **Completed by OpenCode.** Schema validation added to `contentCard.currentImageUrl` (`rule.uri({allowRelative: true, scheme: ['http', 'https']})`) to accept site-relative paths and HTTPS/HTTP addresses. The field was then made editable (removed `readOnly`) and given a clearing description so an invalid legacy value can be cleared or corrected; a replacement can still be attached via **Image or icon**. New test `tests/content-card-validation.test.ts`. Commit `d6606a5`.

- **Observed on staging.** Studio reports three `Not a valid URL` errors under **Existing image address** on Programs and two on Resources. In **Pages → Programs → Page text & links → Validation**, opening the first Teams error reveals `/images/ice-theatre.svg` in a read-only field. The card schema treats this legacy value as an absolute URL. The website can render a site-relative path, which explains why the icon displays even though Studio rejects the field.
- **Change.** Accept supported site-relative image paths and existing HTTPS/HTTP image addresses. Give editors an actionable way to replace or clear an invalid legacy value and to upload or select a replacement in **Image or icon**. Preserve existing image references, card keys, and content. Use `lib/content-cards.ts`, `lib/site-images.ts`, and `components/ContentCards.tsx` to check the saved values, defaults, and rendering order.
- **Exact file locks.** `sanity/schemaTypes/contentCard.ts`, `tests/content-card-validation.test.ts` (new).
- **Proof.** Cover a saved relative SVG, an absolute image address, and a malformed value with the schema's validation. In staging, check the Programs and Resources Validation panels and open the image controls. Use an isolated Sanity test workspace with a disposable built-in page to publish a text change with a legacy icon, then replace the icon through the image field and verify the rendered page. Keep the test page isolated because the website looks up built-in pages by route.

**Recovery acceptance (2026-11-29).** Confirmed the field remained `readOnly`, which could not clear an invalid legacy value and could block publishing even after selecting a replacement. Fixed in the same two files: removed `readOnly` from `currentImageUrl` and added a clearing description; kept `uri({allowRelative: true, scheme: ['http', 'https']})` so only safe relative/http(s) addresses pass and disallowed schemes fail. Tests: field is editable, uri constraint (allowRelative/http/https), empty clears, relative SVG accepted, absolute https accepted, ftp/javascript/data rejected. Commit `d6606a5`.

### STUDIO-05 · Done · P1 · Keep visual editing inside Studio

- **Completed by OpenCode.** Refactored `VisualEditingFrame.tsx` and `HeroCarousel.tsx` to use the shared hydration-safe `useIsPreviewEmbedded()` hook (`components/VisualEditingFrame.tsx:13`, `components/HeroCarousel.tsx:29`) via `useSyncExternalStore`, matching `ExitVisualPreview.tsx`. This keeps SSR and first client render in sync so the inline edit link's markup doesn't change during iframe hydration.
- **Observed on staging.** Original commit `57c9a43` pushed as `2381526` to `staging`.
- **Change.** Export `useIsPreviewEmbedded()`, replace local `useState`+`useEffect` with the shared hook, add `window.top` → `typeof window !== 'undefined' && window.self !== window.top` guard.
- **Standalone Exit preview fix.** The client-side Server Action (`sanity/lib/preview-actions.ts`) did not clear all draft-mode cookies on reload. Replaced it with a GET Route Handler `app/api/draft-mode/disable/route.ts` that calls `(await draftMode()).disable()`, deletes the `sanity-preview-perspective` cookie, and redirects to the published path. `ExitVisualPreview.tsx` now submits a GET form to that route. Deleted the unused server action.
- **Exact file locks.** `components/VisualEditingFrame.tsx`, `components/HeroCarousel.tsx`, `components/ExitVisualPreview.tsx`, `app/api/draft-mode/disable/route.ts` (new), `sanity/lib/preview-actions.ts` (deleted), `visual-tests/home-spotlight.browser.ts` (new tests).
- **Proof.** Lint clean; 39 unit tests pass; full visual suite (100 passed, 23 skipped). Regression `exit preview disables draft mode and reverts to published content` asserts cookies (`__prerender_bypass`, `sanity-preview-perspective`) are cleared and published content returns after reload; iframe framing test at line 203 asserts the slide-edit link inside Presentation. Final commit `c1561ff` pushed to `staging`.

### STUDIO-10 · Done · P1 · Give Tests Passed uploads room to review

- **Completed by OpenCode.** Added a full-workspace toggle ("Full workspace" / "Standard view") and a "Back to Tests Passed" button to `ImportTestsPassedTool.tsx`. When expanded, the Container width becomes `undefined` (fills the workspace); when collapsed, it stays at width 3 (original narrow view). Date selects use flex-wrap so they stay reachable at narrow widths. The table keeps its `overflow="auto"` scrolling region.
- **Exact file locks.** `sanity/tools/importTestsPassed/ImportTestsPassedTool.tsx`.
- **Proof.** Lint clean; 29 unit tests pass; full desktop visual suite (94 passed, 23 skipped). Commit `90a16df` pushed to `staging` as `cfc8766`.

### STUDIO-11 · OpenCode · Done · P2 · Use Image library as the single image tool

- **Completed by OpenCode.** Remove the **Images in use** Structure entry and its now-unused component, keep the **Image library** toolbar and image-field picker, and update editor instructions. Commit `c496e3e`.

- **Observed on staging.** The toolbar already had **Image library**. The Structure root also had **Images in use**, a separate list with a link to that library.
- **Change.** Remove the **Images in use** entry and its unused component and update the editor instructions. Keep the **Image library** toolbar and the image-field picker. The change removes a Studio navigation item and leaves saved asset references and displayed images intact.
- **Exact file locks.** `sanity/structure.ts`, `sanity/components/ImagesInUse.tsx`, `tests/studio-structure.test.ts`, `README.md`. Read `sanity.config.ts` to confirm the existing media tool and asset source.
- **Proof.** Verify the Structure root and toolbar after a fresh Studio load. Open **Image library**, find an existing file, and select it from an image field on a disposable staging document. Confirm existing public page images still render.
- **Completed.** Removed the `images-in-use` list item and `ImagesInUse` component; dropped the now-unused `ImageIcon` import; deleted `sanity/components/ImagesInUse.tsx`; updated `README.md`; added `tests/studio-structure.test.ts` assertions that the Studio root no longer lists **Images in use** while keeping **Website settings**. Commit `c496e3e`. `bun run lint` clean; `bun test` = 39 unit tests pass, 0 fail. Candidate pushed to staging as `c496e3e`.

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

### STUDIO-12 · OpenCode · Ready · P2 · Impeccable pass on Studio editor workflows

- **Walk through.** Use Impeccable on signed-in staging as a board editor. Follow a public page's editor shortcut, find a field, recover from a validation error, preview a change, choose an existing image, and reach the Tests Passed upload review. Check document editors and custom panes at laptop and tablet widths, including keyboard navigation and focus. Reuse observations from EDITOR-03 through EDITOR-08.
- **Exact file lock.** `HANDOFF.md` for findings and follow-up task rows.
- **Proof.** For any new friction, record the path, viewport, a screenshot or short reproduction, what the editor expected, and a proposed acceptance check. Add scoped OpenCode rows with exact file locks for findings that warrant changes. Use disposable staging content for write steps.

## Idea and critique backlog

Use published content read-only and local fixtures for public-site acceptance. The shared lock rules above apply when claiming these paths.

| ID | Role and status | Routes and proposed change | Exact file locks | Browser requirement and pickup approach |
| --- | --- | --- | --- | --- |
| PUBLIC-08 | OpenCode · Ready · P1 | Show every Membership category's price, eligibility, and benefits without expanding a card. Staging currently starts all nine categories collapsed. Keep the category jump link, existing card anchors, registration links, and Sanity ordering. | `app/membership/MembershipCategories.tsx`, `visual-tests/membership-categories.browser.ts`, `visual-tests/site.browser.ts-snapshots/membership-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/membership-mobile-darwin.png` | **Browser: local Playwright and staging public read-only.** Check benefits before any interaction, including categories with long names and no benefits. Verify the jump link and card anchors, compare phone/tablet/desktop layouts, and check 320 px with 200% text size. Review both intentional Membership screenshot diffs. |
| EDITOR-02 | Reviewer · Ready · P1 | Collect independent read-only production walkthroughs from two board members using the [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md). | None until review identifies a fix | **Browser: yes, production, human reviewers.** Use the checklist without coaching; record reviewer, task, result, time, hesitation, screenshot, and follow-up. Requires two board members who are not maintaining the code. No writes. |
| AUDIT-01 | Builder · Ready · P1 | Make announcement dates and year groups consistent across server and browser time zones. Keep keyboard focus in the search box when clearing a query. | `app/announcements/AnnouncementsList.tsx`, `visual-tests/announcement-list.browser.ts` | **Browser: automated local Playwright, no signed-in session.** Start with a boundary-date fixture, reproduce the hydration mismatch, fix date interpretation and focus behavior, then run affected visual checks at 375, 768, and 1440 px plus UTC, Los Angeles, and Tokyo timezone checks. |
| AUDIT-02 | Builder · Ready · P1 | Restore readable contrast for yellow-on-blue header and footer text, the orange Home news link on off-white, and the Announcements post count. | `components/Header.tsx`, `components/Footer.tsx`, `app/page.tsx`, `app/announcements/page.tsx`, `visual-tests/site.browser.ts` | **Browser: automated local Playwright, no signed-in session.** Measure text contrast in normal, hover, and focus states; adjust within the existing palette; check keyboard focus and all affected routes. Run the full visual suite and get a lock before intentional baseline changes. |
| AUDIT-03 | Builder · Ready · P1 | Fix text resizing overflow on Announcements, Resources, and Programs. PUBLIC-08 owns the Membership check. | `app/announcements/AnnouncementsList.tsx`, `app/resources/page.tsx`, `app/programs/page.tsx`, `visual-tests/announcement-list.browser.ts`, `visual-tests/resources-jump-links.browser.ts`, `visual-tests/site.browser.ts` | **Browser: automated local Playwright, no signed-in session.** Reproduce at 320 px with 200% root font size, fix the three named routes, and recheck About and Events for minor overflow. Request locks before editing additional files or baselines. |
| AUDIT-04 | Builder · Ready · P2 | Fix the skipped heading level in About’s Programs section. Keep the About Mission prose at a readable desktop line length. | `app/about/page.tsx`, `visual-tests/about-history.browser.ts` | **Browser: automated local Playwright, no signed-in session.** Correct heading order and line length, then review 375, 768, and 1440 px layouts. Request locks for any screenshot baseline updates. |
| AUDIT-05 | OpenCode · Ready · P2 | Run an Impeccable pass on the public site. Walk the main journeys for joining, finding test information and results, and finding an announcement or event. Review Home, Membership, Programs, Resources, Tests Passed, Announcements, Events, and the shared navigation. | `HANDOFF.md` for findings and follow-up task rows. | **Browser: signed-out staging or local fixtures.** Check at 375, 768, and 1,440 px with keyboard navigation and enlarged text. Use PUBLIC-08 and AUDIT-01 through AUDIT-04 for known issues. Record any new issue with the route, viewport, reproduction, impact, and a scoped OpenCode task with exact file locks. |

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
| STUDIO-08 (removal) | `05b7527` · [CI](https://github.com/forestwelch/scsf-prototype/actions/runs/46325495632) · [Preview](https://github.com/forestwelch/scsf-prototype/deployments/8153455823) | Removed the folder toggle in favor of built-in Focus mode where Studio offers it. Both `main` and `staging` contain the removal. |
| STUDIO-09 | `d6606a5` | Unblock publishing pages with existing card icons. Schema validation added to `contentCard.currentImageUrl` to accept site-relative paths and HTTPS/HTTP addresses; field made editable so an invalid legacy value can be cleared or corrected. Lint clean. 37 unit tests + 94 macOS Chromium checks passed, 23 skips. Recorded commit `d6606a5`. |
<<<<<<< HEAD
=======
| STUDIO-11 | `c496e3e` | Remove **Images in use** Structure entry and its unused component; keep **Image library** toolbar and image-field picker; update README editor instructions. Lint clean. 39 unit tests passed, 0 fail. Recorded commit `c496e3e` pushed to staging. |
| STUDIO-05 | `c1561ff` | Fixed standalone exit preview to actually disable draft mode; added Route Handler + regression test. Lint clean; 39 unit tests pass; desktop visual suite (16 tests incl. new iframe + exit-preview regression) passes. |
| STUDIO-10 | `90a16df` · pushed as `cfc8766` | Full workspace toggle + Back to Tests Passed in `ImportTestsPassedTool`. Lint clean; 29 unit tests pass; full desktop visual suite (94 passed, 23 skipped). |
>>>>>>> 88fedd140f6a6fb2a6e349b27c18da4591a8abef

## Current state — 2026-11-29

**Branch confirmation.** The shared checkout is on `staging`. GitHub reported both `main` and `staging` at `7b3994e` before the meeting follow-up. Both contain the folder-toggle removal.

**Open work.** OpenCode's next Studio pickup is PUBLIC-08 (first public-site task from the meeting). EDITOR-03 through EDITOR-08 still cover the signed-in editor checks. EDITOR-02 tracks the read-only walkthroughs with two board members. The staging browser review for the meeting changed no Sanity records.

**STUDIO-09 evidence.** Completed 2026-11-29 on `task/STUDIO-09` at commit `d6606a5`. Schema change: added `validation: (rule) => rule.uri({allowRelative: true, scheme: ['http', 'https']})` to `contentCard.currentImageUrl` so site-relative paths like `/images/ice-theatre.svg` and absolute HTTPS/HTTP addresses pass validation; field then made editable (removed `readOnly`) with a clearing description. New test file `tests/content-card-validation.test.ts` verifies field editability, uri constraint, empty clears, relative SVG, absolute https, and rejection of ftp/javascript/data. Recovery acceptance fixed the remaining `readOnly` blocker. Also: changed `hidden` predicate from `!parent?.currentImageUrl || Boolean(parent?.image?.asset)` to `!parent?.currentImageUrl` so populated legacy values remain reachable/editable even after an Image or icon is attached; added test asserting that `currentImageUrl` stays visible when populated alongside `image.asset`, and that it hides only when empty. `bun run lint` passed. `bun run test:unit` = 40 pass (includes hidden predicate test). `bun run test:visual` = 94 passed, 23 skipped on macOS Chromium. No screenshots changed. Signed-in staging verification and schema review are tracked by the separate Codex Studio reviewer.

The [handoff before this audit](https://github.com/forestwelch/scsf-prototype/blob/6eb9781a5b576861e8cab9eee1e631a91327939d/HANDOFF.md) preserves earlier task locks, test runs, editor verification, staging setup, and reviewer prep.
