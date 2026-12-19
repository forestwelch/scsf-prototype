> **Archive.** Use [GitHub Issues](https://github.com/forestwelch/scsf-prototype/issues) for new work and status after cutover. See the [agent workflow](docs/AGENT_WORKFLOW.md). The historical pilot claims below are retained for release evidence.

# Agent task queue

The shared queue is `HANDOFF.md` on `origin/staging`. Fetch before claiming work and read `git show origin/staging:HANDOFF.md` from any worktree. Follow the pickup rules and model routing in [AGENTS.md](AGENTS.md). Resume an `Active` task only from its recorded branch. With no task ID, take the first eligible `Ready` row.

Use the [canonical staging preview](https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app) for staging checks. If Vercel auth blocks automated access, use a local app explicitly configured for the staging dataset. Keep production checks read-only.

## Pickup and release

Owner-approved pilot for NOTES-05 and AUDIT-06. Both may run concurrently with the exact paths below. Builders open PRs to staging and the coordinator integrates them. The normal pickup rules apply to other tasks. The verified baseline is origin/staging `4a0f7e5` with origin/main `0e53deb` as an ancestor.

- Keep one task `Active` at a time. Publish the branch and exact file locks in a handoff-only commit before editing task files. If staging moves during a claim, fetch and reread the queue before retrying.
- `Ready` means the goal, locks, and proof are clear. `Active` means a builder owns the recorded branch. `Blocked` means a named external action is required before the coordinator can return the task to `Ready`.
- Builder completion means pushing the verified work to `staging`. If branch protection prevents a direct push, push the task branch and open a non-draft PR to `staging`. Publish the `Staged` row with the commit or PR, exact checks and results, and any pending CI or deployment. Clear the active locks.
- Use `$scsf-release` for branch reconciliation, staging release verification, and production promotion. The release reviewer marks a task `Done` after recording the production commit and deployment.
- Markdown-only updates use the normal pre-commit hook, which skips the local full suite. GitHub regression CI runs after the push. A successful push makes the board visible immediately.

## Shared locks and safety

Get coordinator agreement before changing shared design tokens/layout, routes or content contracts, schemas or queries, dependencies, fixtures, screenshot baselines, CI, or deployment configuration. Keep production Sanity read-only. Confirm `staging` before writes, use disposable `QA TEST ONLY <task ID>` records, and remove only records created by the task. Preserve published content, drafts, and stable IDs.

## Priority backlog · website notes triage

Source: [Update requests in SCSF Website Notes](https://docs.google.com/document/d/1oFtRanlSvEycUnCBKVjo0E5U6jnGE8yKwVyMytbTekQ/edit?tab=t.on515yf2k82q). Ready rows here take priority over the Ready queue below.

### NOTES-02 · Staged · P1 · Repair Membership browser test

- **Branch.** `forestwelch/notes-02`. Active locks cleared.
- **Staged repair.** `595ad2503d65284878d4081923de37198f2e3f95`. CI and deployment were queued by the push and have not been checked.
- **Staging.** `cf8bb7b` centered the Join / Renew and Categories buttons while preserving their labels and destinations. Staging CI and deployment failed because the test used `getByRole("a")`, an invalid Playwright role. [Failed regression](https://github.com/forestwelch/scsf-prototype/actions/runs/46811255644), [failed preview deployment](https://github.com/forestwelch/scsf-prototype/deployments/8216783521).
- **Proof.** Integrate current staging into the recorded branch. Verify the test uses the link role, run `bun run lint` and `bun run test` on macOS Chromium, and verify alignment, links, and keyboard focus at 375×812, 768×1024, and 1440×900. Record exact results and push the fix to staging. AUDIT-06 covers the large-text layout.
- **Repair and checks.** Replaced the invalid Playwright role and targeted the two Membership links in `main`. The test measures text centering and verifies destinations and keyboard focus at 375×812, 768×1024, and 1440×900. Based on staging `dd8fc72`; `origin/main` `0e53deb` is its ancestor. `bun run lint` passed. `bun run test` passed 40 unit tests and 116 macOS Chromium checks, with 23 skips. Screenshot comparisons passed without diffs.

### NOTES-03 · Ready · P1 · Contact form delivery and editing

- The owner's Studio screenshot shows Website Contact Email set to `webmaster@scsf.org`; this setting controls the footer and is not the Contact form's recipient.
- **Goal.** Replace the false success on `/contact` with server-side Resend delivery to the published Website Contact Email. Make form wording and the recipient's shared setting discoverable from the Contact page editor. The shared address is the sole recipient; no separate override is required. Use a server-only API key and configured verified sender, and never accept the destination from a visitor. Preserve entered values on failure; show success only after Resend accepts the message. Treat the visitor's email as reply-to, not the authenticated sender. The current handler only changes local state and sends nothing.
- **Locks.** `app/contact/ContactForm.tsx`, `app/contact/page.tsx`, `app/api/contact/route.ts` (new), `lib/contact-email.ts` (new), `lib/page-editorial-copy-data.json`, `sanity/structure.ts`, `sanity/schemaTypes/siteSettings.ts`, `tests/contact-email.test.ts` (new), `visual-tests/contact-form.browser.ts` (new), `README.md`. Use Resend's HTTP API without adding a dependency; request a lock before editing another file or screenshot baseline.
- **Proof.** Exercise the real handler with a local fake Resend endpoint: valid submission uses the published configured recipient, verified sender and reply-to; rejection, missing configuration, and invalid input never report success or lose the user's text. Check the Contact editor's form wording and link to the shared address without writing production data. Run `bun run lint`, `bun test`, `bun run test` on macOS Chromium with screenshot review, `bun run audit:site-parity <target>`, and `bun run build`; exercise `/contact` at 375×812, 768×1024, and 1440×900. Record exact commands and results.
- Missing delivery credentials must produce a failure state, not false success.

### NOTES-05 · Staged · P1 · Programs competition registration destination

- **Staging.** [PR #8](https://github.com/forestwelch/scsf-prototype/pull/8) merged to staging as `fc93c553c3255afafbb3fb790acd15c1419d5dc7` from `92af3ce014e2303d45d2c6d62cc4518a4166c3c4`. Active locks cleared. See [issue #7](https://github.com/forestwelch/scsf-prototype/issues/7).
- **Checks.** The PR reports `bun run lint` and `CI=1 SCSF_PLAYWRIGHT_PORT=3163 bun run test` passed (40 unit tests, 118 browser checks, 23 skips, and passing screenshot comparisons). `CI=1 SCSF_PLAYWRIGHT_PORT=3162 bunx playwright test visual-tests/programs-registration.browser.ts` passed on desktop and mobile. Both GitHub regression runs and the Vercel PR preview passed. Staging dataset parity passed per the pilot report. Combined staging regression, deployment, and acceptance are pending.

- **Goal.** On `/programs#competitions`, use the existing shared EMS Registration URL for the competition registration link instead of the shared EntryEeze URL. Preserve other EntryEeze links and the editable label.
- **Proof.** In fixtures with different EMS and EntryEeze addresses, verify the Programs link uses EMS and representative footer and Resources EntryEeze links remain unchanged. Run `bun run lint`, `bun run test` on macOS Chromium with screenshot review, and `bun run audit:site-parity <target>`; exercise the affected route at 375×812, 768×1024, and 1440×900. NOTES-11 adds editor guidance for the shared setting.

### NOTES-11 · Blocked · P1 · Find shared link settings from each page

- **Resume when.** NOTES-03 and NOTES-05 are on staging so the editor guidance can reflect their shared settings and actual destinations.

- **Goal.** Inventory destinations controlled by shared Website settings and their actual uses, including EntryEeze, EMS, Facebook, Instagram and shared page-template links. In each applicable page editing context, display the current shared value read-only or with an equivalent clear control, link to the corresponding setting, and explain that changing it affects other places. Keep the existing setting as the source of truth. Include shared header and footer links in the relevant settings editing context. Account for NOTES-05's Programs change and NOTES-03's Contact recipient; do not edit unrelated content contracts.
- **Locks.** `sanity/components/PageEditorInput.tsx`, `sanity/components/SharedLinkSettings.tsx` (new), `sanity/structure.ts`, `sanity/schemaTypes/siteSettings.ts`, `lib/shared-link-settings.ts` (new), `tests/shared-link-settings.test.ts` (new), `visual-tests/shared-link-settings.browser.ts` (new). Get a lock before editing another file or baselines.
- **Proof.** Record the inventory with actual consumers. Verify current and empty values, keyboard access, setting navigation, and shared-effect wording from every affected editor context, including Programs EntryEeze/EMS and Contact social links. Use local fixtures or disposable staging records; never change the live singleton for testing. Prove fixture changes flow through to all intended consumers. Run `bun run lint`, `bun test`, `bun run test` on macOS Chromium with screenshot review, `bun run audit:site-parity <target>`, and `bun run build`; check Studio at 375×812, 768×1024, and 1440×900.

## Ready queue

After the active NOTES-03 claim clears, take the Ready CUTOVER rows in order before returning to this queue. The Ready NOTES rows above take priority over this queue.

### AUDIT-02 · Ready · P1 · Text contrast

- **Goal.** Restore readable contrast for Header/Footer text, the Home news link, and the Announcements post count. Check normal, hover, and focus states.
- **Locks.** `components/Header.tsx`, `components/Footer.tsx`, `app/page.tsx`, `app/announcements/page.tsx`, `visual-tests/site.browser.ts`.
- **Proof.** Contrast measurements, keyboard focus, affected routes, full visual suite. Get a lock before changing screenshot baselines.

### AUDIT-03 · Ready · P1 · Text resizing overflow

- **Goal.** Fix 320 px overflow at 200% text size on Announcements, Resources, and Programs. Recheck About and Events.
- **Locks.** `app/announcements/AnnouncementsList.tsx`, `app/resources/page.tsx`, `app/programs/page.tsx`, `visual-tests/announcement-list.browser.ts`, `visual-tests/resources-jump-links.browser.ts`, `visual-tests/site.browser.ts`.
- **Proof.** Reproduce at the stated size and verify the three routes and rechecks. Get a lock before editing other files or baselines.

### AUDIT-06 · Staged · P1 · Membership buttons at large text size

- **Staging.** `task/AUDIT-06` at `a2b7731` merged as `70577d7` in [PR #9](https://github.com/forestwelch/scsf-prototype/pull/9). Active locks cleared.
- **Checks.** `bun run lint` passed. `SCSF_PLAYWRIGHT_PORT=3156 bun run test` passed 40 unit tests and 118 macOS Chromium checks with 23 skips. Verified the actions at 320 px and reviewed 375, 768, and 1440 px layouts. No screenshot baseline changed. Both PR regression runs and Vercel preview passed. Combined staging verification and production promotion are pending.

- **Goal.** Fit the renewal, newsletter, and contact buttons at 320 px and 200% text size. Preserve all links.
- **Locks.** `app/membership/page.tsx`, `visual-tests/membership-categories.browser.ts`, `visual-tests/site.browser.ts-snapshots/membership-mobile-darwin.png` (only for the intentional mobile button layout change).
- **Proof.** At 320 px and 200% text size, verify the three actions fit within the viewport and preserve their destinations. Check phone and desktop layouts and review the mobile screenshot diff. Report document width separately because other page elements still overflow.

### AUDIT-07 · Ready · P1 · Keep Studio code off signed-out pages

- **Goal.** Keep the Studio runtime out of signed-out public page loads. In local production fixtures, a clean `/events` load downloaded about 1.33 MB gzip of Studio code and called Sanity `users/me`. Trace the dynamic `sanity` import in the footer.
- **Locks.** `components/FooterEditorLinks.tsx`, `visual-tests/public-editor-links.browser.ts` (new). Get a lock before changing session ownership or a shared contract.
- **Proof.** Check network requests and browser errors in a clean profile. Verify the footer hides editor shortcuts when signed out and both shortcuts open Studio when signed in on staging.

### AUDIT-08 · Ready · P1 · Tests Passed contrast and filter state

- **Goal.** Improve Tests Passed metadata contrast and expose the active year and discipline filters to assistive technology. Local production fixtures measured 3.4:1 for the discipline count, 2.5:1 for the month separator, and 2.6:1 for the month value.
- **Locks.** `app/tests-passed/TestsPassedClient.tsx`, `visual-tests/tests-passed.browser.ts` (new), `visual-tests/site.browser.ts-snapshots/tests-passed-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/tests-passed-mobile-darwin.png`.
- **Proof.** Verify 4.5:1 contrast for normal-size text, programmatic selected state, and keyboard filtering at 375, 768, and 1440 px. Verify the filter strip fits at 320 px and 200% text size.

### AUDIT-04 · Ready · P2 · About headings and line length

- **Goal.** Fix the skipped heading level in About's Programs section and keep Mission prose readable on desktop.
- **Locks.** `app/about/page.tsx`, `visual-tests/about-history.browser.ts`.
- **Proof.** Review at 375, 768, and 1440 px. Get a lock before changing screenshot baselines.

### AUDIT-05 · Ready · P2 · Public site review

- **Goal.** Use Impeccable to review joining, test information/results, announcements, events, and shared navigation on Home, Membership, Programs, Resources, Tests Passed, Announcements, and Events.
- **Locks.** `HANDOFF.md` for findings and follow-up rows.
- **Proof.** Signed-out staging or local fixtures at 375, 768, and 1440 px, with keyboard navigation and enlarged text. Record each issue with route, viewport, reproduction, impact, and a scoped follow-up task.
- **Earlier review.** The November 30 local fixture review passed three smoke checks and produced the findings in AUDIT-07 and AUDIT-08. Vercel login blocked independent signed-out staging access.

### EDITOR-03 · Ready · Editor shortcut and field map

- **Goal.** On production, follow Membership → footer → **Edit this page**. Confirm the document and fields controlling visible wording. Make no changes.
- **Locks.** `HANDOFF.md` only.
- **Proof.** Record URL, document identity, fields, wrong turns, or access blocker. File a scoped task if behavior is broken.

### EDITOR-04 · Ready · Announcement and event lifecycle

- **Goal.** Delete one disposable announcement; create, update, publish, verify, then delete a future disposable event.
- **Locks.** `HANDOFF.md` only. No app edits.
- **Proof.** Signed-in Studio and clean public browser. Confirm staging before writes. Record IDs, publish/delete results, cache wait, public result, and cleanup.

### EDITOR-05 · Ready · Custom page lifecycle

- **Goal.** Create and publish a disposable page with text and PDF or embed; verify its URL; add a menu link; duplicate it; remove the link; unpublish/republish the original; delete both pages.
- **Locks.** `HANDOFF.md` only. No app edits.
- **Proof.** Signed-in Studio and clean public browser. Use only `QA TEST ONLY EDITOR-05`; confirm staging before writes. Record IDs, URLs, results, cache wait, and cleanup.

### EDITOR-06 · Ready · Tests Passed edit and delete

- **Goal.** Edit a disposable Tests Passed record, confirm its public month/value, delete it, and confirm removal.
- **Locks.** `HANDOFF.md` only. No app edits.
- **Proof.** Signed-in Studio and clean public browser. Confirm staging before writes. Record ID, before/after values, route, cache wait, and cleanup.

### EDITOR-07 · Ready · Board and navigation wayfinding

- **Goal.** Find Board Members and navigation in Studio. Describe the staging-safe steps to add a submenu link to a custom page. Do not edit records.
- **Locks.** `HANDOFF.md` only.
- **Proof.** Record the Studio path, whether the empty state is clear, and any missing guidance.

### EDITOR-08 · Ready · Publish, preview, and undo

- **Goal.** On a disposable staging page with a published baseline, publish a sentence change, preview a second change, undo it, and confirm Publish disables. Verify draft-only content stays private.
- **Locks.** `HANDOFF.md` only. No app edits.
- **Proof.** Signed-in Studio and clean public browser. Record page ID, published/draft values, controls, preview, cache wait, and cleanup. Do not use the existing About draft as a baseline.

### STUDIO-12 · Ready · P2 · Studio editor workflow review

- **Goal.** Use Impeccable on signed-in staging as a board editor. Follow an editor shortcut, find a field, recover from validation, preview a change, choose an image, and reach Tests Passed upload review. Check laptop/tablet widths, keyboard navigation, and focus. Reuse EDITOR-03 through EDITOR-08 findings.
- **Locks.** `HANDOFF.md` for findings and scoped follow-up rows.
- **Proof.** For each new issue, record path, viewport, reproduction or screenshot, expected result, and acceptance check. Use disposable staging content for writes.
- **Earlier review.** The reviewer selected an existing library image, verified it on a disposable published staging page, checked draft preview, and confirmed a 404 after removing all page versions. The upload walkthrough and consolidated findings remain open.

### BUTTON-AUDIT-01 · Ready · P2 · Verify public button alignment

- **Goal.** Finish the visual audit started in `aee363f`. Verify the FAQs contact CTA, About contact link, and Contact social links. Recheck the Events detail ticket CTA, Programs CTAs, and not-found actions. Use NOTES-02 for the Membership header and AUDIT-06 for large-text overflow.
- **Locks.** `HANDOFF.md` for findings and follow-up tasks.
- **Proof.** At 375×812, 768×1024, and 1440×900, compare alignment and keyboard focus on signed-out staging or local fixtures. Record route, viewport, and screenshot or measurement for each confirmed issue. Create implementation rows only for reproduced problems. [Initial code review](https://github.com/forestwelch/scsf-prototype/commit/aee363faa263f8226c73904c8f545b5036885099).

## Work needing task breakdown

The coordinator must split this work into scoped Ready rows before builder pickup.

- **Membership text resizing.** AUDIT-06 reproduced 470 px document width at a 320 px viewport and 200% root font size after the three actions fit. Scope the shared page heading, footer email, and remaining Membership text overflow. Verify the shared components on representative routes before changing baselines.

- **P0 cutover work.** Move visible hard-coded site content into Sanity, verify route-by-route parity, check built-in page/settings baselines on staging, and confirm current PDFs, membership details, and external destinations. Split each into scoped tasks before builder pickup. Review `bun run seed:site-pages` against staging, drafts, and releases before any backfill.

## December 19 Studio and scsf.org audit

- **Baseline.** `origin/main` and `origin/staging` both pointed to `8b5d0ba` after `git fetch origin`. Production was read-only. The staging preview redirected to Vercel login.
- **Resources copy.** The public Ice Time section says “Member benefits include priority booking for test sessions.” The reduced-rate claim survives in the seed value for `editorialCopy.resourcesIceTimeMemberBenefitsIncludeReducedFreestyle`, displayed as **Member benefits**. Correct the seed before using it for a new or incomplete dataset. Preserve the existing field name and the published wording.
- **Coaches.** Both `/resources#coaches` and `/scsf-coaches` still show Marie Yamada-Killilea, Stepan Dubrovskiy, and Stephanie Snider. The published records have the same IDs in both datasets. `getAllCoaches` supplies both pages from the shared Coaches directory. The requester was editing Resources page wording when they tried to remove a record. Verify a board editor can find the separate directory and unpublish a disposable coach before deciding which contextual shortcut to add. Use the editor lifecycle and wayfinding checks in EDITOR-03 and STUDIO-12.
- **Saved fields and internal destinations.** `NEXT_PUBLIC_SANITY_DATASET=production NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1 bun run audit:site-parity https://scsf-prototype.vercel.app` passed. It checked 357 saved fields and 94 routes with zero missing fields, route failures, or broken internal destinations. `NEXT_PUBLIC_SANITY_DATASET=staging NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1 bun run seed:site-pages` reported zero changes in published-only preview mode. Drafts and releases still need an authenticated review before a backfill.
- **Built-in pages.** Signed-out Chromium loaded all 13 routes at 375×812, 768×1024, and 1440×900. Each returned 200, had a main heading, and fit the viewport at default text size. Existing editor lifecycle, keyboard, enlarged-text, and visual review tasks cover the remaining acceptance checks.
- **Original URLs.** Checked 50 same-domain paths linked from the original `scsf.org` homepage. The prototype returned 200 for 44. Six announcement paths returned 404 and each identical slug under `/announcements/` returned 200. The six matching announcements are published in both Sanity datasets.
- **Newsletter.** The live issue points to `inside-edge-spring-2026.html` with `Content-Disposition: attachment`. The page uses that URL as an iframe source and has no separate current-issue link. The existing Studio fields control the issue URL and heading. The proposed Zeffy landing page and issue returned 403 from this environment, so their availability and embeddability are unverified.
- **WordPress assets.** The live CCIA Calendar still uses `Comp-Event_Calander_2026.pdf` and `CCIA-Competitions-Programs-Report_1-17-26.pdf` from `scsf.org/wp-content`. Inventory all rendered WordPress image, PDF, and embed URLs before cutover. Confirm the current files with the content owner and preserve captions, alt text, stable document IDs, and draft content.
- **Coverage gaps.** Built-in page SEO titles and descriptions are defined in route code and the root layout. Most built-in section order is also set in the route templates, while About already uses `aboutSections` in Studio. Scope metadata first using existing page fields where they provide the intended values. Then inventory each built-in section's visibility and ordering controls, and use the existing About pattern where editors need control. Compare initial rendering against the current site and preserve scsf.org's membership, testing, competition, and club history entry points. Continue the existing editor lifecycle tasks for navigation, collections, shared settings, preview, publish, and undo.
- **Existing reservation.** [NOTES-03](https://github.com/forestwelch/scsf-prototype/issues/12) has an active `task/NOTES-03` claim and is blocked on two Contact screenshot paths. Its reservations include `sanity/structure.ts`, `sanity/schemaTypes/siteSettings.ts`, and `lib/page-editorial-copy-data.json`. Keep the Resources seed change and any overlapping Studio work pending until those locks clear. No new implementation claim was made during this audit.

### CUTOVER-01 · Ready · P1 · Preserve original announcement links

- **Goal.** When a top-level path does not have a custom page, redirect it to the same slug under `/announcements/` if a published, unarchived announcement exists. Preserve custom-page precedence and return 404 for unknown, draft-only, or archived content. Use the published Sanity documents to resolve the destination.
- **Locks.** `app/[slug]/page.tsx`, `lib/sanity.queries.ts`, `visual-tests/fixtures/content.ts`, `visual-tests/fixtures/sanity.cjs`, `visual-tests/legacy-announcement-links.browser.ts` (new).
- **Proof.** Check fixture redirects, same-slug custom-page precedence, and the three 404 cases. Run `bun run lint`, `bun run build`, the focused browser spec, and `bun run audit:site-parity <target>`. Verify the six original slugs `rink-reopening-new-website`, `scsf-gala-2026-elegance`, `volunteers-of-the-quarter`, `test-session`, `spotlight-on-scsf-skaters`, and `usfs-graduating-seniors-program` against staging.

### CUTOVER-02 · Ready · P1 · Give newsletter readers a working current-issue link

- **Goal.** Always provide a visible link to the current issue when its URL exists. Let editors choose whether to embed a frame or link only. Keep the existing issue URL and heading, preserve the signup and archive, and keep the known downloadable HTML out of a frame. Explain the two display modes next to the URL in Studio. Validate an external issue on staging before replacing the production URL.
- **Locks.** `app/the-inside-edge-newsletter-archive/page.tsx`, `lib/sanity.queries.ts`, `sanity/schemaTypes/sitePage.ts`, `visual-tests/fixtures/content.ts`, `visual-tests/newsletter-archive.browser.ts` (new). Request an exact path lock if a screenshot baseline needs to change. Run this after CUTOVER-01 releases its query and fixture locks.
- **Proof.** In fixtures, use a normal HTML response and an attachment response. Confirm the embed and link-only choices, accessible link text and focus, and the empty URL case. At 375×812, 768×1024, and 1440×900, verify the issue link, signup, and archive. Run `bun run lint`, `bun run test` on macOS Chromium with screenshot review, and `bun run audit:site-parity <target>`. Prove the field works with disposable staging data.

## Latest staging evidence

Production head `0e53deb` is an ancestor of reconciliation commit `8fe79b0`. The merge brought the WORKFLOW-03 production record into staging. The staging app and tests are identical to `aee363f`, whose regression and preview failed. NOTES-02 owns the repair.

The 2026-11-30 release candidate `f5fd348` passed staging CI and deployment. See [deployment](https://github.com/forestwelch/scsf-prototype/deployments/8173971211) and [CI](https://github.com/forestwelch/scsf-prototype/actions/runs/46479006760).

- `bun run lint` passed. `bun run test` passed 40 unit tests and 106 macOS Chromium checks with 23 project skips. `bun run test:smoke` passed at 375×812, 768×1024, and 1440×900.
- Staging parity audit checked 359 fields and 94 routes with no missing fields, route failures, or broken internal destinations.
- Signed-in staging checks were read-only. A local spreadsheet was parsed; no Sanity data changed.
- Membership categories fit at 320 px with 200% text size. AUDIT-06 tracks the three remaining button overflows.

## Shipped

Production verification for `25ab9c2` on 2026-12-01. `bun run lint` and `bun run test` passed on `main` with 40 unit tests, 110 browser checks, and 23 skips. Vercel marked the production deployment ready and assigned `scsf-prototype.vercel.app` to it. [Site regression](https://github.com/forestwelch/scsf-prototype/actions/runs/46732673725), [Vercel deployment](https://github.com/forestwelch/scsf-prototype/deployments/8207049519).

The production homepage and `/announcements` returned HTTP 200. Both Clear search controls restored focus to the search field, and the year groups reappeared. No Sanity data was changed. [Production site](https://scsf-prototype.vercel.app/).

### WORKFLOW-03 · Done · Skip full pre-commit tests for Markdown-only changes

- **Change.** `64cc5f4` lets commits containing only Markdown files pass the enabled hook without running `bun run test`. Empty, code-only, mixed, deleted-code, and renamed-code checks still invoked the suite in the hook test.
- **Production.** `491e9a0` passed [production regression](https://github.com/forestwelch/scsf-prototype/actions/runs/46770469372) and [Vercel deployment](https://github.com/forestwelch/scsf-prototype/deployments/8211724092). The canonical production homepage was verified.

### WORKFLOW-02 · Done · Pickup through staging

- **Change.** Updated the pickup rules, task worktrees, staging push and PR fallback, and the criteria for `Staged` and `Done` in `AGENTS.md` and `HANDOFF.md`.
- **Checks.** `git diff --check` and the commit hook passed on `555e32d` with 40 unit tests, 106 browser checks, and 23 skips. Browser acceptance did not apply to the workflow docs.
- **Production.** Included in `3969310`. [Site regression](https://github.com/forestwelch/scsf-prototype/actions/runs/46701539505), [Vercel deployment](https://github.com/forestwelch/scsf-prototype/deployments/8203070993).

### AUDIT-01 · Done · Announcement dates and search focus

- **Change.** `6a1c5d0` and `7d41cb3` format announcement dates and year groups in UTC and return focus to search after clearing it.
- **Checks.** `bun run test` passed with 40 unit tests, 110 browser checks, and 23 skips. `bun run lint` and `git diff --check` passed. [Staging regression](https://github.com/forestwelch/scsf-prototype/actions/runs/46699330842).
- **Production.** Chromium verified `/announcements` at 375×812, 768×1024, and 1440×900 in UTC, Los Angeles, and Tokyo on `3969310`. Dates and year groups matched. Both clear controls restored search focus. [Site regression](https://github.com/forestwelch/scsf-prototype/actions/runs/46701539505), [Vercel deployment](https://github.com/forestwelch/scsf-prototype/deployments/8203070993).

Recent work on the current release includes PUBLIC-08, STUDIO-05, STUDIO-09 implementation and partial validation, STUDIO-10, and STUDIO-11. Earlier shipped work includes PUBLIC-01 through PUBLIC-07, STUDIO-01 through STUDIO-08, and EDITOR-01. Git history holds implementation details. Keep new completion evidence in the task row until promotion; do not duplicate full run logs here.

The [previous handoff](https://github.com/forestwelch/scsf-prototype/blob/6eb9781a5b576861e8cab9eee1e631a91327939d/HANDOFF.md) preserves older audit details.
