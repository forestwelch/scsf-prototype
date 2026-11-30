# Backlog

Running list of requested changes, in priority order. Update this file so it
stays the source of truth across sessions. Move items to **Done** with the
date/commit when shipped; add new asks to **Open** as they come in, roughly
ordered by priority.

Priority: data integrity first, then foundational schema/model changes, then
editor workflow/discoverability, then net-new features.

## Open

- **P0 — Unblock Studio publishing for pages with existing card icons.**
  STUDIO-09 covers the staging failure on Programs and checks other pages
  that share the card schema. See the [OpenCode queue](HANDOFF.md#studio-queue).
- **P0 — Move all hard-coded website content into Sanity before cutover.**
  Sanity owns the text, headings, labels, links, images, alt text, file and
  embed destinations, and default or empty-state copy visitors can see
  anywhere on the site, including shared headers, footers, and detail pages.
  Use the current published site to seed real field values. Keep existing
  edits. After verifying the data, remove content fallbacks from runtime code
  so the app only templates Sanity content and implements site behavior.
- **P0 — Verify 1:1 parity across the full site after migration.** Walk every
  public route and menu destination on desktop and mobile, including detail
  pages and shared components. For each visible item, find its Sanity field,
  check that the field contains the displayed value, and verify a staging
  edit reaches the right place. Log and fix every gap before cutover.
- **P0 — Verify built-in page baselines in staging.** The staging dataset was
  seeded from production. Check built-in pages and Website settings for any
  missing fields. If backfill is needed, review `bun run seed:site-pages`
  against staging with existing drafts and releases in view before applying it.
- **P0 — Confirm transition content and destinations.** On November 28 the
  prototype showed 2026–27 membership, the rink reopening announcement, and
  seven board members. Confirm current CCIA and Grant Policy PDFs, move them
  off WordPress, and verify the Ice Theatre casting form link. The Events
  archive and current-season decision is deferred.
- **P1 — Run human editor acceptance testing.** After deployment, have at least
  two nontechnical board members independently walk through the
  [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md) in production with
  read-only checks. Log hesitation, help needed, completion time, and screenshots.
- **P1 — Verify publish and delete behavior end to end.** The site owner tests on staging:
  first publish, edit/undo against a published document, custom page duplicate
  and delete, and a page that has a draft or release version. Use only `QA TEST
  ONLY` records and remove those records at the end.
- **P1 — Address the editor testing feedback.** Keep editing highlights in
  Studio (STUDIO-05), give the Tests Passed uploader a wider review area
  (STUDIO-10), and show Membership benefits up front (PUBLIC-08).
  See the [Studio queue](HANDOFF.md#studio-queue) and the
  [public-site tasks](HANDOFF.md#idea-and-critique-backlog).
- **P2 — Simplify image navigation and run the next design passes.** Use the
  existing Image library (STUDIO-11), then review Studio editor workflows and
  the public site with Impeccable (STUDIO-12 and AUDIT-05).
- **P2 — Assign ongoing ownership and the go/no-go date.** Name an editor lead,
  code maintainer, and backup; agree how code/content changes are reviewed,
  published, rolled back, and supported if Forest is unavailable.

## Done

- **2026-11-29 — Prepare a safe staging environment.** The persistent
  `staging` branch and canonical Vercel Preview use a separate Sanity dataset
  seeded from production. The local default remains `production`. EDITOR-PREP
  tracks tester access to the protected Preview. See [staging readiness](HANDOFF.md#staging-readiness--2026-11-29).
- **2026-10-31 — Studio controls visibility and editor navigation.** Removed
  public site chrome from Studio, flattened the built-in Pages list, grouped
  People and Website settings, moved spreadsheet import into Tests Passed,
  and removed developer/redundant top-level tabs. Publish now disables when
  draft content matches published content. Added unit tests and browser-checked
  the new Pages and Tests Passed navigation locally. Detailed findings are in
  [docs/EDITOR_PROBLEMS_README.md](docs/EDITOR_PROBLEMS_README.md).
- **2026-10-23 — Disposable-dataset workflow validation.** Browser-tested
  Pages and Tests Passed create, edit, publish, and delete flows against a
  disposable Sanity dataset, including a record with an unpublished draft.
  Tested spreadsheet parsing, row exclusion, distinctions, date selection,
  import, and repeat-import deduplication. Removed synthetic documents.
- **2026-10-23 — Manage Pages and Manage Tests Passed tools.** Added page and
  test-record create/edit/delete workflows, with search and full-editor links.
- **2026-10-23 — README audit and content settings.** Exposed existing Zeffy
  URLs in Site Settings, corrected setup/content/import guidance, and documented
  refresh timing.
- **2026-09-14 — Tests Passed cleanup.** Removed duplicate 2026-06-30 records;
  consolidated test categories and month/year passed dates; added upload
  timestamps, type filters, and a Studio view sorted by recent import.
