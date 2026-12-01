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

Source: [Update requests in SCSF Website Notes](https://docs.google.com/document/d/1oFtRanlSvEycUnCBKVjo0E5U6jnGE8yKwVyMytbTekQ/edit?tab=t.on515yf2k82q). These items are at the top of the backlog for owner review. Owner actions and unresolved requests are not builder-ready; do not change production content on their behalf.

### NOTES-01 · Owner action · Membership season on Home

- Check the Join or renew slide on both the current site and the new site. The document's comment says the current site already showed the 2026–27 season; that is not independent verification, and the correct season depends on the publication date.

### NOTES-02 · Needs clarification · Social media post button proportions

- The document asks whether a button's lower half is larger than its upper half, alongside an image. Identify the page, button, viewport and expected appearance from the original image or reporter; reproduce before assigning a fix. Record evidence and scope a builder task only if the imbalance persists.

### NOTES-03 · Needs task breakdown · Contact form and email

- The owner's Studio screenshot shows Website Contact Email set to `webmaster@scsf.org`; this setting controls the footer and is not the Contact form's recipient.
- The `/contact` form currently prevents submission and immediately displays success without sending or storing the message (`app/contact/ContactForm.tsx`). Confirm whether the form should be removed in favor of the footer email, or delivered to an approved recipient; then scope a builder task and verification. Do not imply messages are sent before delivery is implemented.
- The FAQ contact button has a separate `mailto:info@scsf.org` default in `lib/page-editorial-copy-data.json`; check the published value and have an editor update it if needed. This is distinct from the contact form.

### NOTES-04 · Owner action · Rename the home rink

- Change the home rink name to **Yerba Buena Ice Skating Arena**, then review other page copy for old names.

### NOTES-05 · Needs task breakdown · Programs competition registration destination

- The reported competition registration link should lead to `https://m.usfigureskating.org/ems`. On `/programs#competitions`, the link currently uses the shared EntryEeze URL even though the link text is separately editable. Changing that shared setting would also change other EntryEeze links.
- Coordinator: scope a builder task to give this specific link the correct independently editable destination or use an appropriate existing EMS setting, preserving other links. Confirm the intended content contract and exact locks; prove the Programs destination and unaffected shared EntryEeze links. Owner can edit the label in Programs page wording, but cannot safely change this destination alone with the current wiring.

### NOTES-06 · Owner action · Move WordPress-hosted PDFs

- Inventory the WordPress-hosted PDFs, beginning with `/ccia-calendar`; replace them with approved copies hosted in Sanity, preserving captions and ordering. Verify every replacement opens and displays before retiring any old hosting.

### NOTES-07 · Owner action · Website analytics answer

- Confirm the desired GA4 setup and verify tracking after the owner configures it.
- The supplied `GTM-NN5LH648` is a Google Tag Manager container ID, not a GA4 measurement ID, and cannot be entered in that field. If the owner specifically needs that existing GTM container, first confirm its configuration and whether GTM or direct GA4 is desired; scope implementation separately to avoid duplicate tracking. Do not paste the supplied script into unrelated content fields.

### NOTES-08 · Owner decision · Newsletter and Instagram on Announcements

- Confirm whether to add the Zeffy signup and Instagram card; the document presents this as a suggestion, not a final decision.

### NOTES-09 · Owner action · Editing and PDF questions

- Answer the Events wording, page-finding and PDF embed questions in the source document. EDITOR-03 already tracks testing editor shortcuts and field discovery; NOTES-06 tracks the PDF migration.
- **Unknown field warning:** the source says this is no longer relevant. If it recurs, record the document, field name and screenshot before creating a scoped investigation; do not delete unknown data blindly.

### NOTES-10 · Needs clarification · Unidentified document comment

- The source contains an unanchored `error?` comment and a bare PDF-embedder link. Check the original document's image/comment anchor and ask the reporter for the affected page and error if it is not apparent. Do not assume it is the same as the retired unknown-field warning.

## Ready queue

Take the first unclaimed Builder task in this order. A task that needs an owner action is listed below under **Owner actions**, not here.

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

## Owner actions and work needing task breakdown

These items cannot be picked up as ordinary builder tasks. The coordinator must arrange the owner/reviewer or split the work into scoped Ready rows.

- **STUDIO-09 · P0.** Finish the publish and image replacement check on a disposable built-in page. The implementation (`de19f80`, `d6606a5`, `9a85207`) and staging validation for Programs and Resources passed. The publish check needs an isolated Sanity workspace; the available datasets are staging and production. Do not write to production.
- **EDITOR-02 · P1.** Have two nontechnical board members independently complete the read-only [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md) in production. Record completion, hesitation, help, time, and screenshots.
- **P0 cutover work.** Move visible hard-coded site content into Sanity, verify route-by-route parity, check built-in page/settings baselines on staging, and confirm current PDFs, membership details, and external destinations. Split each into scoped tasks before builder pickup. Review `bun run seed:site-pages` against staging, drafts, and releases before any backfill.
- **P2 ownership.** Name an editor lead, code maintainer, and backup. Agree on content/code review, rollback, support, and go/no-go date.

## Latest staging evidence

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
