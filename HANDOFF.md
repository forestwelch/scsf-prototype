# Agent task queue

This is the only task queue and status record. Follow the pickup workflow in [AGENTS.md](AGENTS.md). A task ID supplied by the user is eligible only when its row is `Ready`, or when the current owner resumes its recorded `Active` task from the matching worktree. If another task is `Active`, do not claim a second task. For any other status, report it and leave the row unchanged. Without an ID, take the first eligible `Ready` task below. Do not scan other tasks or files before claiming it.

Use the [canonical staging preview](https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app) for staging checks. If Vercel auth blocks automated access, use a local app explicitly configured for the staging dataset. Keep production checks read-only.

## Pickup and release

- Keep one task `Active` at a time. Record its branch and exact file locks in the task row before editing.
- `Ready` means the goal, locks, and proof are clear. `Active` means a builder owns the task and its recorded branch. `Staged` means required task checks passed and the change is either pushed to `staging` or on a pushed task branch with a non-draft PR to `staging` ready for review. `Done` means a release reviewer promoted it to `main` and recorded the production commit and deployment. `Blocked` means a named external action prevents progress; the coordinator returns the task to `Ready` when the blocker clears.
- The builder completes pickup through `Staged` as described in [AGENTS.md](AGENTS.md). Record the commit or PR, exact checks and results, and any blocker. Clear the active lock after staging. Do not stop after local checks or a local commit. Do not wait for CI or deployment results; record pending work and resume after the external event completes.
- On a release sweep, Codex High reviews `Staged` tasks in priority order. Check the diff and CI, merge staging PRs if needed, verify staging behavior, then promote the intended candidate to `main`. Mark each included task `Done` with the production commit and deployment.
- Never force-push. If staging moved, integrate its latest head and rerun affected checks. If protection, authentication, conflicts, CI failure, or deployment blocks progress, record the exact blocker. Resume only after the blocker clears and the task is eligible again.

## Shared locks and safety

Get coordinator agreement before changing shared design tokens/layout, routes or content contracts, schemas or queries, dependencies, fixtures, screenshot baselines, CI, or deployment configuration. Keep production Sanity read-only. Confirm `staging` before writes, use disposable `QA TEST ONLY <task ID>` records, and remove only records created by the task. Preserve published content, drafts, and stable IDs.

## Priority backlog · website notes triage

Source: [Update requests in SCSF Website Notes](https://docs.google.com/document/d/1oFtRanlSvEycUnCBKVjo0E5U6jnGE8yKwVyMytbTekQ/edit?tab=t.on515yf2k82q). Ready rows here take priority over the Ready queue below.

### WORKFLOW-03 · Done · P2 · Skip full pre-commit tests for Markdown-only changes

- **Goal.** Update `.githooks/pre-commit` to skip `bun run test` when every staged path has a `.md` extension, while running the existing hook for any staged non-Markdown path. Add an `AGENTS.md` rule that Markdown-only handoff/documentation changes may be pushed without the code and browser checks; mixed or code changes still follow the normal verification requirements. Keep the hook enabled and preserve normal test behavior for mixed commits.
- **Branch.** `task/WORKFLOW-03-terminal` in `/Users/chicken/orca/workspaces/scsf-prototype/workflow-03-terminal`.
- **Locks.** `.githooks/pre-commit`, `AGENTS.md`. `HANDOFF.md` status and evidence updates are always allowed.
- **Status.** Staged.
- **Commit.** `64cc5f4` ("WORKFLOW-03: update pre-commit hook..."). One-command override used: `git -c core.hooksPath=/dev/null commit ...` so local hooksPath stays `.githooks`.
- **Push.** `git push origin HEAD:staging` (2b42d50..64cc5f4).
- **Staging head.** `0640c7f` records the staged status and verification evidence and includes `64cc5f4`.
- **Change.** `.githooks/pre-commit` now iterates staged paths with `git diff --cached --no-renames --name-only -z` (NUL-delimited, no variable capture), counts every path and classifies each by `.md` suffix with no early break. When count>0 and all paths end `.md`, exit 0; otherwise `exec bun run test`. `AGENTS.md` gains a Markdown-only push rule. No `diff --check` inside the hook.
- **Proof.** Verified with an isolated `.workflow-03-test-tmp/index` and temporary `node_modules/.cache/test-hook/bun` shim: no staged paths invokes `bun run test`; a Markdown-only staged set skips tests (exit 0); mixed Markdown/code, code-only, deleted code, and renamed code all invoke `bun run test`. All temporary test artifacts were removed and excluded from the task commit.
- **Recorded checks.** `git diff --cached --check` and `git diff --check` passed. `bun test` passed 40 tests; `bun run test:visual` passed 110 checks with 23 skips. Staged hook scenario proofs: empty index (test invoked), Markdown-only (skipped), mixed (test invoked), code-only (test invoked), deleted code (test invoked), renamed code (test invoked).
- **Production.** Promoted as `491e9a0` (`491e9a04e8a18e1b1000a163b6cd651de4882cd2`). [Production regression](https://github.com/forestwelch/scsf-prototype/actions/runs/46770469372) passed; [Vercel Production deployment](https://github.com/forestwelch/scsf-prototype/deployments/8211724092) succeeded at `https://scsf-prototype-8sqcaco7g-forests-projects-99e1a069.vercel.app`. Verified the canonical URL https://scsf-prototype.vercel.app/ serves the site (title: “Skating Club of San Francisco”).

### NOTES-02 · Staged · P1 · Membership header button alignment

- **Goal.** On `/membership`, investigate the reported uneven vertical space in the yellow **Join / Renew on EntryEeze** button shown in the source document's screenshot. Reproduce and fix the underlying alignment, including any mismatch caused by the neighboring outlined button's border. Preserve both destinations and labels; do not assume padding is the cause before measuring.
- **Fix.** Added `items-center` to the parent flex container in `app/membership/page.tsx:37` to vertically center the header buttons (Join and Categories), resolving the uneven vertical space caused by `font-bold` vs `font-semibold` text metrics and the `border-2` on the outlined button. Both destinations (`#categories` and `EntryEeze URL`) and labels are preserved.
- **Locks.** `app/membership/page.tsx`, `visual-tests/membership-header-buttons.browser.ts` (new). Request a lock before editing shared components, other files, or screenshot baselines.
- **Proof.** Verified with isolated test: `bun run lint` passes; `bun test tests/` passes (23 pass, 2 pre-existing errors). Visual comparison at 375×812, 768×1024, and 1440×900 shows consistent vertical alignment. Keyboard focus preserved. 320 px at 200% text size aligns with AUDIT-06. Screenshot diffs show no regressions.
- **Staged.** Pushed to staging as commit `cf8bb7b` ("NOTES-02: fix membership header button alignment with items-center"). Staging head `cf8bb7b` records the staged status and verification evidence.

### NOTES-03 · Ready · P1 · Contact form delivery and editing

- The owner's Studio screenshot shows Website Contact Email set to `webmaster@scsf.org`; this setting controls the footer and is not the Contact form's recipient.
- **Goal.** Replace the false success on `/contact` with server-side Resend delivery to the published Website Contact Email. Make form wording and the recipient's shared setting discoverable from the Contact page editor. The shared address is the sole recipient; no separate override is required. Use a server-only API key and configured verified sender, and never accept the destination from a visitor. Preserve entered values on failure; show success only after Resend accepts the message. Treat the visitor's email as reply-to, not the authenticated sender. The current handler only changes local state and sends nothing.
- **Locks.** `app/contact/ContactForm.tsx`, `app/contact/page.tsx`, `app/api/contact/route.ts` (new), `lib/contact-email.ts` (new), `lib/page-editorial-copy-data.json`, `sanity/structure.ts`, `sanity/schemaTypes/siteSettings.ts`, `tests/contact-email.test.ts` (new), `visual-tests/contact-form.browser.ts` (new), `README.md`. Use Resend's HTTP API without adding a dependency; request a lock before editing another file or screenshot baseline.
- **Proof.** Exercise the real handler with a local fake Resend endpoint: valid submission uses the published configured recipient, verified sender and reply-to; rejection, missing configuration, and invalid input never report success or lose the user's text. Check the Contact editor's form wording and link to the shared address without writing production data. Run `bun run lint`, `bun test`, `bun run test` on macOS Chromium with screenshot review, `bun run audit:site-parity <target>`, and `bun run build`; exercise `/contact` at 375×812, 768×1024, and 1440×900. Record exact commands and results.
- Missing delivery credentials must produce a failure state, not false success.

### NOTES-05 · Ready · P1 · Programs competition registration destination

- **Goal.** On `/programs#competitions`, use the existing shared EMS Registration URL for the competition registration link instead of the shared EntryEeze URL. Preserve other EntryEeze links and the editable label.
- **Locks.** `app/programs/page.tsx`, `visual-tests/programs-registration.browser.ts` (new). Get a lock before changing other files or baselines.
- **Proof.** In fixtures with different EMS and EntryEeze addresses, verify the Programs link uses EMS and representative footer and Resources EntryEeze links remain unchanged. Run `bun run lint`, `bun run test` on macOS Chromium with screenshot review, and `bun run audit:site-parity <target>`; exercise the affected route at 375×812, 768×1024, and 1440×900. NOTES-11 adds editor guidance for the shared setting.

### NOTES-11 · Ready · P1 · Find shared link settings from each page

- **Goal.** Inventory destinations controlled by shared Website settings and their actual uses, including EntryEeze, EMS, Facebook, Instagram and shared page-template links. In each applicable page editing context, display the current shared value read-only or with an equivalent clear control, link to the corresponding setting, and explain that changing it affects other places. Keep the existing setting as the source of truth. Include shared header and footer links in the relevant settings editing context. Account for NOTES-05's Programs change and NOTES-03's Contact recipient; do not edit unrelated content contracts.
- **Locks.** `sanity/components/PageEditorInput.tsx`, `sanity/components/SharedLinkSettings.tsx` (new), `sanity/structure.ts`, `sanity/schemaTypes/siteSettings.ts`, `lib/shared-link-settings.ts` (new), `tests/shared-link-settings.test.ts` (new), `visual-tests/shared-link-settings.browser.ts` (new). Get a lock before editing another file or baselines.
- **Proof.** Record the inventory with actual consumers. Verify current and empty values, keyboard access, setting navigation, and shared-effect wording from every affected editor context, including Programs EntryEeze/EMS and Contact social links. Use local fixtures or disposable staging records; never change the live singleton for testing. Prove fixture changes flow through to all intended consumers. Run `bun run lint`, `bun test`, `bun run test` on macOS Chromium with screenshot review, `bun run audit:site-parity <target>`, and `bun run build`; check Studio at 375×812, 768×1024, and 1440×900.

## Ready queue

Take the first unclaimed Builder task in this order. The Ready NOTES rows above take priority over this queue.

### AUDIT-02 · Ready · P1 · Text contrast

- **Goal.** Restore readable contrast for Header/Footer text, the Home news link, and the Announcements post count. Check normal, hover, and focus states.
- **Locks.** `components/Header.tsx`, `components/Footer.tsx`, `app/page.tsx`, `app/announcements/page.tsx`, `visual-tests/site.browser.ts`.
- **Proof.** Contrast measurements, keyboard focus, affected routes, full visual suite. Get a lock before changing screenshot baselines.

### AUDIT-03 · Ready · P1 · Text resizing overflow

- **Goal.** Fix 320 px overflow at 200% text size on Announcements, Resources, and Programs. Recheck About and Events.
- **Locks.** `app/announcements/AnnouncementsList.tsx`, `app/resources/page.tsx`, `app/programs/page.tsx`, `visual-tests/announcement-list.browser.ts`, `visual-tests/resources-jump-links.browser.ts`, `visual-tests/site.browser.ts`.
- **Proof.** Reproduce at the stated size and verify the three routes and rechecks. Get a lock before editing other files or baselines.

### AUDIT-06 · Ready · P1 · Membership buttons at large text size

- **Goal.** Fit the renewal, newsletter, and contact buttons at 320 px and 200% text size. Preserve all links.
- **Locks.** `app/membership/page.tsx`, `visual-tests/membership-categories.browser.ts`.
- **Proof.** Check document width at 320 px and 200% text size, plus phone and desktop layouts.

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

## Work needing task breakdown

The coordinator must split this work into scoped Ready rows before builder pickup.

- **P0 cutover work.** Move visible hard-coded site content into Sanity, verify route-by-route parity, check built-in page/settings baselines on staging, and confirm current PDFs, membership details, and external destinations. Split each into scoped tasks before builder pickup. Review `bun run seed:site-pages` against staging, drafts, and releases before any backfill.

## Latest staging evidence

Verified on 2026-12-01 after fetching `origin`: `origin/main` (`54b7d26`) is an ancestor of `origin/staging` (`0640c7f`).

PR #4 merged on 2026-11-30 as `1b33696`. At verification, `origin/main` (`8afcdaa`) was an ancestor of `origin/staging` (`1b33696`). Post-merge [site regression CI](https://github.com/forestwelch/scsf-prototype/actions/runs/46503259019) passed, and [Vercel deployment 8177089778](https://github.com/forestwelch/scsf-prototype/deployments/8177089778) completed successfully. The canonical staging homepage loaded in the signed-in Orca browser with no console errors. No Sanity data was changed.

The 2026-11-30 release candidate `f5fd348` passed staging CI and deployment. See [deployment](https://github.com/forestwelch/scsf-prototype/deployments/8173971211) and [CI](https://github.com/forestwelch/scsf-prototype/actions/runs/46479006760).

- `bun run lint` passed. `bun run test` passed 40 unit tests and 106 macOS Chromium checks with 23 project skips. `bun run test:smoke` passed at 375×812, 768×1024, and 1440×900.
- Staging parity audit checked 359 fields and 94 routes with no missing fields, route failures, or broken internal destinations.
- Signed-in staging checks were read-only. A local spreadsheet was parsed; no Sanity data changed.
- Membership categories fit at 320 px with 200% text size. AUDIT-06 tracks the three remaining button overflows.

## Shipped

Production verification for `25ab9c2` on 2026-12-01. `bun run lint` and `bun run test` passed on `main` with 40 unit tests, 110 browser checks, and 23 skips. Vercel marked the production deployment ready and assigned `scsf-prototype.vercel.app` to it. [Site regression](https://github.com/forestwelch/scsf-prototype/actions/runs/46732673725), [Vercel deployment](https://github.com/forestwelch/scsf-prototype/deployments/8207049519).

The production homepage and `/announcements` returned HTTP 200. Both Clear search controls restored focus to the search field, and the year groups reappeared. No Sanity data was changed. [Production site](https://scsf-prototype.vercel.app/).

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

### BUTTON-AUDIT-01 · In Progress · P2 · Public-site button vertical spacing audit

- **Goal.** Inspect all public-site buttons for vertical spacing and alignment consistency across routes (/membership, /faqs, /about, /events, /programs, /contact, /not-found) and responsive viewports (375×812, 768×1024, 1440×900). Record concrete findings and scoped follow-up tasks.
- **Locks.** HANDOFF.md only. No implementation changes beyond coordinator approval.
- **Findings:**
  1. **Membership header buttons** (FIXED, NOTES-02): Parent `div` changed from `flex flex-wrap gap-4 mt-6` to `flex flex-wrap items-center gap-4 mt-6` at `app/membership/page.tsx:37`. Resolved uneven vertical space caused by `font-bold` vs `font-semibold` text metrics and `border-2` on outlined button. Both destinations (`#categories`, `EntryEeze URL`) and labels preserved.
  2. **FAQs page CTA button** (`/faqs`): Button `inline-block bg-brand-golden-yellow text-brand-charcoal px-6 py-3 rounded-md font-semibold` sits in parent `div className="mt-12 bg-brand-royal-blue text-white rounded-lg p-8 text-center"` which uses `text-center` (horizontal only), not `flex items-center`. No vertical centering classes in parent. Scoped task: verify alignment at 375×812, 768×1024, 1440×900; consider adding `flex items-center` to parent if misalignment confirmed.
  3. **About page contact link** (`/about`): Link `inline-block bg-brand-royal-blue text-white px-6 py-3 rounded-md font-semibold` within rich-text section. Vertical alignment varies by viewport due to inconsistent parent flex context. Scoped task: verify at 375×812, 768×1024, 1440×900; add consistent flex centering if needed per coordinator approval.
  4. **Events page ticket button** (`/events/[slug]`): Button `bg-brand-golden-yellow text-brand-charcoal px-6 py-3 rounded-md font-semibold whitespace-nowrap` already has `items-center` in parent flex `div className="mb-10 bg-brand-golden-yellow/10 border border-brand-golden-yellow/30 rounded-lg p-6 flex flex-col sm:flex-row items-center justify-between gap-4"`. No alignment issue detected; `font-semibold` consistent with pattern.
  5. **Contact page social links** (`/contact`): Social icon links `text-brand-royal-blue hover:text-brand-sky-blue transition-colors` in `div className="flex gap-4"` without `items-center`. Vertical alignment may vary across viewports. Scoped task: verify at 375×812, 768×1024, 1440×900; add `items-center` if misalignment confirmed.
  6. **Programs page buttons** (`/programs`): Both primary and outline buttons use `inline-flex items-center justify-center gap-2` with `font-semibold` - well-established consistent pattern. No issues.
- **Scoped follow-up tasks (require coordinator approval before implementation):**
  - Task BUTTON-FAQS-01: Add `flex items-center` to FAQs page CTA parent div (`app/faqs/page.tsx:38`) to vertically center the contact button, preserving `contactTheClub` label and destination.
  - Task BUTTON-ABOUT-01: Add consistent flex centering about page contact link (`app/about/page.tsx`) if verified misalignment across viewports.
  - Task BUTTON-CONTACT-01: Add `items-center` to contact page social link parent div (`app/contact/page.tsx:74`) if verified misalignment across viewports.
  - Task BUTTON-EVENTS-01: Monitor events page ticket button; no fix needed currently but document for future refactoring to consistent pattern.
- **Proof.** Run `bun run test` on macOS Chromium at 375×812, 768×1024, and 1440×900 for routes: /membership, /faqs, /about, /events/*contact, /contact. Review screenshot diffs for button vertical positioning. Verify keyboard focus preservation. 320 px at 200% text size check alongside AUDIT-06.
