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

Select the lane for the running model. The **Locked files** column is the current write grant.

| Lane | Model | Owns by default | Active task and worktree | Locked files |
| --- | --- | --- | --- | --- |
| Codex High | GPT-6.2 Sol, high | Staging integration, release blockers, architecture, and Sanity contracts. | STAGING-01 · `codex-high/staging-01-integration` | See STAGING-01 file locks below |
| Codex Low | GPT-5.6 Luna, medium | Editor QA preparation, scoped UI polish, and Playwright checks. | **Available** · None | None |
| OpenCode | `opencode/deepseek-v4.1-flash-free` | Interactive pages, scoped implementation, and content checks. | Available | None |
| Antigravity | Scoped UI and Playwright QA. | PUBLIC-07 · `antigravity/public-07-home-spotlight` | `visual-tests/fixtures/content.ts`, `visual-tests/home-spotlight.browser.ts` |

## Self-Serve Pickup Protocol (Read First)

When told to pick up your next task, execute this exact sequence without scanning unrelated files:

1. **Identify Your Lane & Claim One `Ready` Task:**
   - Check the **Idea and critique backlog** for the highest-priority Ready task in your lane. Take `P0` before `P1` before `P2`.
   - Skip any `Blocked` or `Active` tasks. If no `Ready` task exists for your lane, stop immediately and report `"No Ready tasks in my lane."`
   - Update `HANDOFF.md` immediately: set your lane's **Active task and worktree** and **Locked files**, and change the backlog row status from `Ready` to `Active`.

2. **Isolate & Respect File Locks:**
   - Work in a dedicated git branch and worktree (`<lane>/<task-id-slug>`), and pick an unused local port if starting a dev server.
   - **Hard Lock Rule:** Only create or modify files listed in your task's **Exact file locks** (plus `HANDOFF.md` for status updates). Never touch files locked by another lane or listed under **Shared design and architecture locks**.

3. **Execute with Minimal Context:**
   - Read only `AGENTS.md`, `DESIGN.md`, `PRODUCT.md`, and the specific files in your **Exact file locks**. Do not crawl the repository.
   - Apply `$shadcn` and `$impeccable` rules for UI work, and `$poteto-mode` (`pstack`) for logic/debugging.

4. **Run the Targeted Verification Gate:**
   - Run `bun run lint` and `bun run test:smoke` (plus your task's new `*.browser.ts` spec) across `375x812`, `768x1024`, and `1440x900`.
   - Only claim or update PNG screenshot baselines if your task explicitly requires an intentional visual change.

5. **Close Out & Update `HANDOFF.md`:**
   - Commit your work to your task branch.
   - Update `HANDOFF.md`: move the task to **Done** (with branch/commit hash, changed files, and exact test results), set your lane back to `Available` / `None`, and stop.

## Idea and critique backlog

Codex leads feature discovery and `$impeccable critique`. Each lane can submit a proposal with the affected route, evidence, exact write paths, and acceptance checks. The coordinator grants locks when a lane claims a task.

The public-site proposals are ready to claim. Use published content read-only and local fixtures for acceptance. The listed paths are proposed write locks. Claim the matching PNG paths below only when the screenshot diff is intentional.

| ID | Lane and status | Routes and proposed change | Exact file locks | Acceptance checks |
| --- | --- | --- | --- | --- |
| EDITOR-01 | Antigravity · Ready | `/studio`. Run the [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md) with disposable records. | None (human review only) | Verify photo reuse, publish/unpublish, undo, submenu moves, and deletion on a non-production dataset. |
| EDITOR-02 | OpenCode · Blocked on human editor review | `/studio` in the reviewed Preview. Confirm that an editor can follow the updated Studio help. | None until review is unblocked | Ask the editor to use the help to find the intended field and report where they needed guidance. |
| PUBLIC-02 | Codex · **Active** · P2 | `/about#history`. Break the history text into distinct chapters around the club’s existing New Iceland, Sutro Baths and Yerba Buena stories. Let editors attach an optional credited photo to each history item using the existing website photo fields and preview markers. | `app/about/page.tsx`, `sanity/schemaTypes/sitePage.ts`, `lib/sanity.queries.ts`, `visual-tests/about-history.browser.ts` (new) | Existing records render every heading, paragraph and source credit in saved order without a migration. Keep history prose within a 75ch column. A disposable fixture with an optional photo renders its alt text and caption and exposes the keyed field marker in draft preview. `#history` lands below the sticky header at 375 px. No new photo is needed to ship. |
| PUBLIC-03 | OpenCode · Ready · P1 | `/membership#categories`. Put the nine fee choices within easy reach and make them comparable. Keep the in-page category link first for new members and keep renewal visible. Align the category name, eligibility and price, with details in a disclosure that uses the existing category label. | `app/membership/page.tsx`, `app/membership/MembershipCategories.tsx` (new), `visual-tests/membership-categories.browser.ts` (new) | On a 375 px phone a visitor can reach categories directly from the opening section and compare two names and prices without opening details or scrolling sideways. Keyboard disclosure exposes the existing benefits. Preserve category IDs, stored prices and eligibility, renewal checklist and EntryEeze destination. Verify on the fixture and with published categories read-only. |
| PUBLIC-04 | OpenCode · Ready · P1 | `/events`, including the existing link from `/programs#tests`. Add a shareable event-type view for test sessions, competitions and galas using the existing event labels and records. Keep past events findable when upcoming is empty and link past entries to their existing detail routes. | `app/events/page.tsx`, `app/events/EventsAgenda.tsx` (new), `visual-tests/events-agenda.browser.ts` (new) | A direct `/events?type=testSession` visit, refresh and Back preserve the intended view. Show upcoming events by date. When there are no matches, retain the existing empty message and give a path back to unfiltered events or the past list. Past event links open the correct detail and location text reaches 4.5:1 contrast. Test a populated fixture and the read-only empty-upcoming state at 375 px. |
| PUBLIC-05 | Antigravity · Ready · P2 | `/announcements`. Polish the announcement list. At 375 px a long headline clips and the search clear button measures 12 × 24 px. Let titles wrap, place the date underneath at narrow widths, and enlarge the clear control. | `app/announcements/AnnouncementsList.tsx`, `visual-tests/announcement-list.browser.ts` (new) | The full “USFS Graduating Seniors Program” title is readable on a 375 px phone without sideways scrolling. Dates and the search placeholder reach 4.5:1 contrast. Search has a programmatic name using the existing copy, the result count is announced, and the clear button is at least 44 × 44 px with visible focus. Search and post links still work at 768 and 1440 px. |
| PUBLIC-06 | Codex Low · **Done** · P2 | `/resources`. Make the six existing jump links visible in a wrapped layout on phones. The current 678 px list sits in a 343 px scrollport at 375 px and hides Coaches, Ice Time and Club Jackets off-screen. | `app/resources/page.tsx`, `visual-tests/resources-jump-links.browser.ts` (new), `visual-tests/site.browser.ts-snapshots/resources-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/resources-mobile-darwin.png` | Implemented in `9b8dbfe` on `codex-low/public-06-resources-jump-links`. Jump links wrap, keep 44 px targets and visible focus, preserve URLs, and offset all section headings below sticky chrome. `bun run lint` passed. `bun run test` passed 18 unit + 42 browser checks, 4 skipped, including the focused spec at 375, 768, and 1440 px. Refreshed the two intentional Resources baselines. `bun run test:smoke` is unavailable on this staging-base branch because the script is not defined. |
| PUBLIC-07 | Antigravity · **Active** · P1 | `/`. Add lasting Playwright coverage and review the Home and open-menu screenshots. Start from `1842092` on `codex/public-01-home-spotlight`. | `visual-tests/fixtures/content.ts`, `visual-tests/home-spotlight.browser.ts` (new) | At 375, 768, and 1440 px, verify a stable headline and link after six seconds, 44 × 44 px controls below the copy, keyboard and touch selection, wrapping, and the correct responsive crop. Cover a single slide without controls and a multi-slide draft whose image edit marker follows selection. Review and refresh only the affected macOS Chromium baselines below. |

| Task | Conditional screenshot locks |
| --- | --- |
| PUBLIC-07 | `visual-tests/site.browser.ts-snapshots/home-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/home-mobile-darwin.png`, `visual-tests/site.browser.ts-snapshots/desktop-menu-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/mobile-menu-mobile-darwin.png` |
| PUBLIC-02 | `visual-tests/site.browser.ts-snapshots/about-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/about-mobile-darwin.png` |
| PUBLIC-03 | `visual-tests/site.browser.ts-snapshots/membership-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/membership-mobile-darwin.png` |
| PUBLIC-04 | `visual-tests/site.browser.ts-snapshots/events-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/events-mobile-darwin.png` |
| PUBLIC-05 | `visual-tests/site.browser.ts-snapshots/announcements-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/announcements-mobile-darwin.png` |
| PUBLIC-06 | `visual-tests/site.browser.ts-snapshots/resources-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/resources-mobile-darwin.png` |

## Verification gate

- For UI or behavior changes, run `bun run test:smoke` and exercise the affected route and interaction at 375×812, 768×1024, and 1440×900. Check document overflow, menu or control state, keyboard behavior, and browser errors. Add a focused assertion when the existing suite misses the changed behavior.
- For visual changes, also run `bun run test` on macOS Chromium and review any screenshot diffs. For Sanity or routing changes, run the site parity audit and check the affected editor workflow when applicable. Use staging for write flows.
- Record the tested commit, exact commands, routes, results, and any remaining blocker. Keep a task in review when a required check is blocked. For documentation or strategy alone, record why browser checks do not apply.

## Done

| Task ID | Lane | Commit or PR | Verification and follow-up |
| --- | --- | --- | --- |
| PUBLIC-06 | Codex Low | `9b8dbfe` on `codex-low/public-06-resources-jump-links` | Updated `app/resources/page.tsx`, added `visual-tests/resources-jump-links.browser.ts`, and refreshed the two Resources macOS Chromium baselines. `bun run lint` passed; `bun run test` passed 18 unit + 42 browser checks with 4 skipped. Focused coverage passed at 375×812, 768×1024, and 1440×900. |
| PUBLIC-01 | Codex | `1842092` on `codex/public-01-home-spotlight` | Home spotlight implementation in `app/page.tsx` and `components/HeroCarousel.tsx`. `bun run lint` passed. Home-only `bun run test:smoke` in a temporary fixture checkout passed 6 checks with one slide (9.5 s) and 9 with multiple slides and draft preview (11.9 s). Checked 375×812, 768×1024, and 1440×900 in Chromium and reviewed the fixture captures. PUBLIC-07 owns the committed Playwright coverage and baseline review. |

## Editor project history

The previous editor handoff is preserved below. Use the latest status in its final entry and the active board above when picking up work.

<details>
<summary>Editor handoff through 2026-11-29</summary>

## How to work this handoff

Pick up the items below and do them without stopping until they are as complete as possible. If you can honestly answer "yes" to "If I stopped here and the user simply said 'keep going', I would be able to keep acting on the list," then keep going before stopping. Do independent local/code/test/audit work before reporting access blockers. Keep all Sanity **production** checks read-only.

## Goal

A board member can start on a public page, find the content in Studio, change it, and predict what visitors will see. One visible item should have one clear editing home. Use the same page, section, and field names in Studio, Visual Editing, and editor help.

## Starting point

- Work in `~/Projects/scsf-prototype`. Read `AGENTS.md`, then run `git status --short --branch` and check the latest GitHub/Vercel deployment. Use the latest reviewed commit/branch state; do not clobber unrelated local changes.
- Current known state (2026-11-28 session): `main` has `db80ca9` "Add Latest News shortcut in Home Studio pane" pushed and deployed to Vercel Production (deployment `8141427220`, success). Live `GET /api/draft-mode/enable` now returns **401 Invalid secret** (no preview secret), confirming `SANITY_API_READ_TOKEN` is present in Production. Home/Membership/Studio return 200; signed-out HTML has no editor links.
- Worktree may contain unrelated local modifications (`AGENTS.md`, `HANDOFF.md`) and uncommitted image-placement/schema/README/checklist changes from this session. Inspect before committing. Do not revert user changes.
- Signed-in Studio/Visual Editing browser checks have **not** been run in this CLI environment. The existing Zen sign-in session must be reused for those checks.
- Home slide `hero-slide-1` draft uses a Google Drive viewer URL that fails as an image; published slide uses a Vercel blob URL. Confirmed read-only; replacement must be tested on staging/disposable record, not production.

## 1. Live/read-only checks and access blockers

1. Read-only smoke: Home, Membership, Studio return 200; mobile hamburger opens; signed-out editor links hidden. Verify on desktop and mobile where possible.
2. Reuse existing signed-in Studio browser session. Verify **Edit this page** opens correct page; verify **Edit visually** and click-to-field behavior when available. If session expired, finish signed-out checks and continue with code/tests.
3. Visual Editing gate: `GET /api/draft-mode/enable` without secret should be **401** now. If it regresses to 503, start at `app/api/draft-mode/enable/route.ts` and `components/FooterEditorLinks.tsx`; check Production `SANITY_API_READ_TOKEN` and redeploy only with authorization/user request as appropriate.
4. GitHub/Vercel: `gh auth status` is available; push to non-production review branch for code checks unless user explicitly requests production deploy. Report specific missing setting/sign-in only after completing independent work.

## 2. Home Latest News shortcut — verify/fix

- Status: code added in `db80ca9` (`sanity/structure.ts`) — Pages → Home → Latest News opens `Section heading, link & empty text` focused at `homeNewsHeading`, with News posts nearby. `PageEditorInput` field focus pattern is already used.
- Remaining: verify in signed-in Studio that the entry lands on saved heading with news link text/destination nearby; when Visual Editing available, clicking Latest News in preview reaches same field. Add regression coverage if a practical test target exists (structure/config or focus behavior). Keep existing content.

## 3. Image upload and placement — verify/fix

- Status: schema/help text updated in `sanity/schemaTypes/websitePhoto.ts`, `sitePage.ts`, `page.ts`, `pageSections.ts`, `heroSlide.ts`, `contentCard.ts`; README and `docs/HUMAN_REVIEW_CHECKLIST.md` updated. Changes may be uncommitted — inspect and commit as appropriate.
- Remaining: walk actual Studio flows before further label changes. Confirm placement help is visible next to Page image, custom Content Insert, About Page sections image, slide/card image fields. Ensure alt text guidance is present. Confirm `hero-slide-1` draft Google Drive URL is handled only as read-only finding; do not replace in production.
- Pass when an editor can upload/reuse a photo and tell where it will appear without help.

## 4. 1:1 parity pass — keep going through all areas

- Start with Home, Membership, Programs. Then Resources, About, News, Events, navigation, shared header/footer content. For each visible item record Studio path and any missing/indirect target; fix obvious gaps in code.
- For each page, check text, images, button wording/destination, and order where editors can move items. Check both **Pages** and **Edit visually** entry points where possible. Keep item fields together; show where shared changes apply; make lists movable where needed. Reuse existing card/section patterns.
- Verify editor jobs are possible: change a fee, upload a photo, replace a slide, post news, add/unpublish a page, move a submenu link. Document task answers next to relevant Studio controls and in README.
- `docs/HUMAN_REVIEW_CHECKLIST.md` task 9 already updated to include `Pages → [menu section] → Move submenu links`; keep it accurate as you verify.

## 5. Verify and hand back

- Production checks read-only (localhost/Preview included when using production dataset). Upload/publish/undo/move/delete exercises only on separate staging dataset with disposable records.
- After changes: run `bun run lint`, `bun run test`, and `bun run audit:site-parity http://localhost:3000` (start dev server if needed). Review screenshot diffs before updating baselines; only update for intentional visual changes.
- Cover new focus/placement behavior with regression tests where practical.
- Commit logical units, push to review branch (or main only if explicitly requested), report commit/preview URL, which workflows passed, and any specific remaining access blocker. Leave a clear final handoff note in this file with done/remaining/blockers.

## Final handoff (2026-11-29)

**Branch / PR:** `review/editor-handoff` pushed to origin. Commits: `b04ffdc` (Home field focus), `1b97769` (image and copy help), `056acb5` (coach and event parity). PR: https://github.com/forestwelch/scsf-prototype/pull/1. Vercel Preview passed: https://scsf-prototype-git-review-edit-42a655-forests-projects-99e1a069.vercel.app (check: https://vercel.com/forests-projects-99e1a069/scsf-prototype/7NfiKCcXgR1ofsf9cGGJUhzjQ4mS). Both GitHub regression checks passed. No production deploy was requested or performed; production Sanity content was only read.

**Done**
- Read-only live smoke: Home, Membership, Studio returned 200; `GET /api/draft-mode/enable` without a secret stayed 401; signed-out HTML exposed no editor links; desktop and mobile Playwright regressions passed.
- Signed-in Studio with the reused Zen session: editor links appear only when signed in; **Edit this page** opens the Home editor focused on saved `homeNewsHeading`; the Pages → Home → Latest News deep link focuses the same field; Visual Editing click-to-field on the Latest News heading focuses `homeNewsHeading`. No page errors.
- Added a shared pane-id helper and regression test for top-level and nested field focus; added Visual Editing markers for Home headings, news link, empty text, and quick links.
- Clarified image placement in Studio and README: Page image appears only on routes that render it; About Page sections, custom Content inserts, slides, cards, and alt text now say where images appear. Moved the Google Drive warning to the legacy image address field and left the `hero-slide-1` production draft untouched.
- Fixed reviewer checklist task 9 to name the real navigation path; added membership order guidance and exact-path descriptions for Home/Announcements/Events card copy and split Membership link fields.
- Closed parity gaps: Rink and PSA Ratings are editable fields with legacy Bio fallback and Visual Editing markers; Events have an editable Card image; event badges are described as card-and-detail copy.
- Verification after final code: `bun run lint` clean; `bun run test` 18 unit + 41 visual pass, 3 skipped; `bun run audit:site-parity http://localhost:3000` 359 fields, 94 routes, 0 missing fields, 0 route failures, 0 broken internal destinations. Screenshot baselines were not changed.

**Remaining**
- Run the human checklist on a separate staging dataset with disposable records: upload/reuse a photo, publish/unpublish, undo, move a submenu link, and delete a test record/page.
- Have an editor confirm the updated Studio help text in the deployed Preview and complete the human review checklist.
- Replace the `hero-slide-1` Google Drive draft URL only on a staging/disposable record, never in production.

**Blockers**
- No staging dataset, disposable records, or write token were available in this environment, so write/publish/undo/move/delete flows could not be exercised. This is the only outstanding access blocker; all local code, tests, audit, and available signed-in read-only checks are complete.

</details>

## Staging readiness — 2026-11-29

**Branch / commit:** `staging` at `dc04333` ("docs: document stable staging preview").
**Stable URL:** https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app
**Vercel deployment:** `dpl_3Zdtb1CivtqtKqp29XMJjAA88Krk` — Ready.
**Sanity dataset:** `staging`; production was read-only throughout.

**Done**
- Created the persistent `staging` branch and seeded the `staging` dataset from a
  production export with assets. It matches production's 1,955 content documents,
  including 33 image assets and 13 drafts, with identical type counts and the same
  `siteSettings` and `hero-slide-1` published/draft records.
- Scoped `NEXT_PUBLIC_SANITY_DATASET=staging` and a working server-only
  `SANITY_API_READ_TOKEN` to the `staging` branch. The earlier failed deployment
  caused by an empty token was replaced by a Ready deployment.
- Added the canonical staging URL to Sanity CORS with credentials and removed stale
  per-preview origins. Localhost, production, and the canonical staging URL are the
  only allowed origins; do not add origins for temporary Vercel previews.
- Documented the stable URL, dataset, and one-origin rule in `README.md` and
  `docs/HUMAN_REVIEW_CHECKLIST.md`. EDITOR-01 is Ready.
- Verification at `dc04333`: `bun run lint` passed; `bun run build` passed;
  `SCSF_PLAYWRIGHT_PORT=3143 bun run test` passed 18 unit + 44 visual/smoke checks
  with 3 skipped (the pre-commit hook used port 3144 to avoid another lane);
  `bun run audit:site-parity http://localhost:3000` checked 359 fields and 94
  routes with 0 missing fields, 0 route failures, and 0 broken internal destinations.
- Browser checks on the stable staging URL at 375×812, 768×1024, and 1440×900:
  Home and Membership returned 200, no horizontal overflow, no signed-out editor
  links, and `GET /api/draft-mode/enable` returned 401 "Invalid secret". Signed-in
  Studio loaded `/studio/structure` with the Visual editing pane and no CORS or
  permission prompt.

**Remaining**
- Run EDITOR-01 with two editors using `QA TEST ONLY` records and disposable pages.
- EDITOR-02 still waits for that human editor review.
- Replace the `hero-slide-1` Google Drive draft URL only on a staging/disposable
  record, never in production.
