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
   - Apply `$shadcn` and `$impeccable` rules for UI work, and `$poteto-mode` (`pstack`) for logic/debugging.

4. **Run the Targeted Verification Gate:**
   - Run `bun run lint` and `bun run test:smoke` (plus your task's new `*.browser.ts` spec) across `375x812`, `768x1024`, and `1440x900`.
   - Only claim or update PNG screenshot baselines if your task explicitly requires an intentional visual change.

5. **Close Out & Update `HANDOFF.md`:**
   - Execute the claimed task end-to-end in one run: claim → implement → test → commit → mark `Done`. Do not stop after claiming or after any partial step.
   - Commit your work to your task branch.
   - Update `HANDOFF.md`: move the task to **Done** (with branch/commit hash, changed files, and exact test results), set your lane back to `Available` / `None`, and stop.

## Idea and critique backlog

Before new public features land, integrate the completed public branches and the smoke-test harness through STAGING-01. Editor access prep and work on independent public tasks can start in parallel. The coordinator grants locks when a lane claims a task.

Use published content read-only and local fixtures for public-site acceptance. Claim matching PNG paths below only for intentional screenshot diffs.

On 2026-11-29, PR #2 merged to `staging` as `1ffc35f`, bringing in PUBLIC-01, PUBLIC-02, PUBLIC-07, and smoke tests. The branch also includes editor PR #1's `056acb5`. PR #1 remains open against `main`. The site owner signs in to the canonical staging preview for EDITOR-01.

| ID | Lane and status | Routes and proposed change | Exact file locks | Acceptance checks |
| --- | --- | --- | --- | --- |
| PROD-01 | Codex High · Ready · P0 | Promote verified `staging` features (`PUBLIC-01` through `PUBLIC-07` and editor parity updates) to `main` (production) and verify live deployment. | `HANDOFF.md` (merge `staging` → `main`) | `bun run lint`, `bun run test:smoke`, and `bun run audit:site-parity` pass; `main` pushes cleanly and Vercel Production deployment succeeds with 200 on `/`, `/about`, `/events`, `/membership`, `/announcements`, `/resources`. |
| EDITOR-PREP | OpenCode · **Done** · P0 | Verify access to the canonical staging Preview and prepare the [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md) for two nontechnical board members. | None (record access and prep in `HANDOFF.md`) | Prep complete. The Orca browser had no signed-in Vercel session: both the stable Preview root and `/studio/structure` redirected to `https://vercel.com/login`; therefore Studio’s dataset label and tester roles could not be verified. No invitation or write was attempted. See the dated outcome below for the exact two-editor plan and blocker. |
| EDITOR-01 | Site owner · Ready · P1 | Run the write cases in the [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md) on the canonical staging preview. Staging access is reserved for the site owner. | None (human review only) | Record photo reuse, publish/unpublish, undo, submenu moves, and deletion results for disposable records. List any release blockers. |
| EDITOR-02 | OpenCode · Blocked on production deployment · P1 | Collect independent read-only checklist walkthroughs from two board members on production. | None until review identifies a fix | Record how reviewers find the intended pages and fields and where they need help. |
| PUBLIC-04 | OpenCode · **Done** · P1 | `/events`, including the existing link from `/programs#tests`. Add a shareable event-type view for test sessions, competitions and galas using the existing event labels and records. Keep past events findable when upcoming is empty and link past entries to their existing detail routes. | `app/events/page.tsx`, `app/events/EventsAgenda.tsx` (new), `visual-tests/events-agenda.browser.ts` (new) | A direct `/events?type=testSession` visit, refresh and Back preserve the intended view. Show upcoming events by date. When there are no matches, retain the existing empty message and give a path back to unfiltered events or the past list. Past event links open the correct detail and location text reaches 4.5:1 contrast. Test a populated fixture and the read-only empty-upcoming state at 375 px. |
| PUBLIC-05 | OpenCode · **Done** · P2 | `/announcements`. Polish the announcement list. At 375 px a long headline clips and the search clear button measures 12 × 24 px. Let titles wrap, place the date underneath at narrow widths, and enlarge the clear control. | `app/announcements/AnnouncementsList.tsx`, `visual-tests/announcement-list.browser.ts` (new) | Implemented in `d27347f` on `codex-low/public-05-announcements`. Titles wrap, dates move below titles on narrow screens, secondary text and placeholders meet contrast, search has an accessible name and live result status, and the clear control is 44 × 44 px with visible focus. `bun run lint` passed. `bun run test` passed 18 unit + 43 browser checks, 3 skipped, including the focused spec at 375, 768, and 1440 px. `bun run test:smoke` is unavailable on this staging-base branch because the script is not defined. No screenshot baselines changed. |

| Task | Conditional screenshot locks |
| --- | --- |
| PUBLIC-03 | `visual-tests/site.browser.ts-snapshots/membership-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/membership-mobile-darwin.png` |
| PUBLIC-04 | `visual-tests/site.browser.ts-snapshots/events-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/events-mobile-darwin.png` |
| PUBLIC-05 | `visual-tests/site.browser.ts-snapshots/announcements-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/announcements-mobile-darwin.png` |

### STAGING-01 file locks

- Smoke harness after shared-path review: `package.json`, `playwright.config.ts`, `visual-tests/server.sh`, `visual-tests/fixtures/sanity.cjs`, `visual-tests/fixtures/browser.ts`, `visual-tests/site.browser.ts`, `visual-tests/smoke.browser.ts`.
- Home commits `1842092` and `a485468`: `app/page.tsx`, `components/HeroCarousel.tsx`, `visual-tests/fixtures/content.ts`, `visual-tests/home-spotlight.browser.ts`, `visual-tests/home-spotlight.browser.ts-snapshots/home-spotlight-desktop-darwin-desktop-darwin.png`, `visual-tests/home-spotlight.browser.ts-snapshots/home-spotlight-mobile-darwin-mobile-darwin.png`, `visual-tests/site.browser.ts-snapshots/home-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/home-mobile-darwin.png`, `visual-tests/site.browser.ts-snapshots/desktop-menu-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/mobile-menu-mobile-darwin.png`.
- About commit `944f328`: `app/about/page.tsx`, `sanity/schemaTypes/sitePage.ts`, `lib/sanity.queries.ts`, `visual-tests/about-history.browser.ts`, `visual-tests/site.browser.ts-snapshots/about-desktop-darwin.png`, `visual-tests/site.browser.ts-snapshots/about-mobile-darwin.png`.

## Verification gate

- For UI or behavior changes, run `bun run test:smoke` and exercise the affected route and interaction at 375×812, 768×1024, and 1440×900. Check document overflow, menu or control state, keyboard behavior, and browser errors. Add a focused assertion when the existing suite misses the changed behavior.
- For visual changes, also run `bun run test` on macOS Chromium and review any screenshot diffs. For Sanity or routing changes, run the site parity audit and check the affected editor workflow when applicable. Use staging for write flows.
- Record the tested commit, exact commands, routes, results, and any remaining blocker. Keep a task in review when a required check is blocked. For documentation or strategy alone, record why browser checks do not apply.

## Done

| Task ID | Lane | Commit or PR | Verification and follow-up |
| --- | --- | --- | --- |
| STAGING-01 | Codex High | [PR #2 → staging](https://github.com/forestwelch/scsf-prototype/pull/2) · `codex-high/staging-01-integration` · `4544990` | Integrated the smoke harness, Home spotlight and tests, and About history in the [23 locked paths](#staging-01-file-locks). Reviewed Home, About, and menu screenshots. The six refreshed Home and menu baselines changed only in the slide controls. `bun run lint` passed. `SCSF_PLAYWRIGHT_PORT=3161 bun run test:smoke` passed 3 checks at 375×812, 768×1024, and 1440×900. `SCSF_PLAYWRIGHT_PORT=3161 bun run test` passed 18 unit and 74 macOS Chromium checks with 9 project-specific skips. The initial CI timeout in the About photo test was resolved by using the shared fixture server. [Push CI](https://github.com/forestwelch/scsf-prototype/actions/runs/46288077740), [PR CI](https://github.com/forestwelch/scsf-prototype/actions/runs/46288082409), [Vercel Preview](https://vercel.com/forests-projects-99e1a069/scsf-prototype/DYe5JGcCceppLdZcLDafGFXnCwPf), and Vercel Preview Comments passed. The read-only `bun run audit:site-parity http://127.0.0.1:3162` checked 359 fields and 94 routes with zero issues. Schema extraction confirmed the optional chapter photo fields. Merged to `staging` at `1ffc35f`. Post-merge CI and the Vercel deployment passed. |
| PUBLIC-01 | Codex | `1842092` on `codex/public-01-home-spotlight` | Home spotlight implementation in `app/page.tsx` and `components/HeroCarousel.tsx`. `bun run lint` passed. Home-only `bun run test:smoke` in a temporary fixture checkout passed 6 checks with one slide (9.5 s) and 9 with multiple slides and draft preview (11.9 s). Checked 375×812, 768×1024, and 1440×900 in Chromium and reviewed the fixture captures. PUBLIC-07 owns the committed Playwright coverage and baseline review. |
| PUBLIC-02 | Codex | `944f328` on `codex/public-02-about-history` | `/about#history` renders saved chapters in order with a 75ch column and optional photos. Changed `app/about/page.tsx`, `sanity/schemaTypes/sitePage.ts`, `lib/sanity.queries.ts`, and `visual-tests/about-history.browser.ts`. Reviewed and updated `visual-tests/site.browser.ts-snapshots/about-desktop-darwin.png` and `visual-tests/site.browser.ts-snapshots/about-mobile-darwin.png`. `bun run lint` passed. With the active checkout’s smoke harness in a temporary checkout, `bun run test:smoke` passed 3 checks and the pre-commit `bun run test` passed 18 unit and 48 browser checks, with 7 skipped. Chromium verified 375×812, 768×1024, and 1440×900, including the sticky-header offset. The disposable photo fixture verified alt text, caption, and the keyed draft preview marker. `bun run audit:site-parity http://127.0.0.1:3153` checked 359 saved fields and 94 routes with zero issues. Read-only comparison confirmed all 3 published chapter headings, 4 paragraphs, and the source credit in order. Studio schema extraction confirmed the optional photo fields. The standalone `bunx tsc --noEmit` command reported type errors in existing unit tests. |
| PUBLIC-07 | Antigravity | `a485468` on `antigravity/public-07-home-spotlight` | Added `visual-tests/home-spotlight.browser.ts` and fixture slides for stable headline/CTA, responsive overflow and image checks, control sizing and keyboard/touch selection, draft image-edit marker movement, and home screenshots. Refreshed the PUBLIC-07 home and menu macOS Chromium baselines. `bun --cwd=/Users/chicken/Projects/scsf-public-07 run lint` passed using Bun’s supported `--cwd=...` syntax. The commit hook’s `bun run test` passed 18 unit and 69 browser checks, with 5 skipped. |
| PUBLIC-05 | OpenCode | `d27347f` on `codex-low/public-05-announcements` | Updated `app/announcements/AnnouncementsList.tsx` and added `visual-tests/announcement-list.browser.ts`. `bun run lint` passed. `bun run test` passed 18 unit + 43 browser checks, with 3 skipped; focused announcement coverage passed at 375×812, 768×1024, and 1440×900. `bun run test:smoke` is unavailable because this branch has no such script. Screenshot baselines were not changed. |
| PUBLIC-04 | OpenCode | `opencode/public-04-events-agenda` (commit `2e3458f`) | Shareable `/events?type=` view built in `app/events/EventsAgenda.tsx`; `app/events/page.tsx` now reads `searchParams` and validates the type. Filter nav uses existing event labels (All Events, Annual Gala, Competition, Test Session, Event). Upcoming events stay by date; empty state keeps the existing message with paths back to all events and the past list. Past cards now link to `/events/[slug]`, location text is gray-700 (10.3:1 contrast), and the whole card is a keyboard-focusable link. Added 4 fixture events to `visual-tests/fixtures/content.ts` (maintainer-approved narrow lock extension). `visual-tests/events-agenda.browser.ts` covers direct/refresh/Back, no-match, empty-upcoming with past link, past detail + contrast, and the Programs test-session link at 375×812, 768×1024 and 1440×900. Updated `events-desktop-darwin.png`/`events-mobile-darwin.png` baselines for the new past section. Production read-only check (one past competition, no upcoming) confirmed the empty message, past link, 10.31:1 contrast, and `/events?type=testSession` empty state at 375×812 with no browser errors. `bun run lint` passed; `bun run test` passed 18 unit + 87 browser checks, 22 skipped; `bun run test:smoke` passed 3 checks. |
| PUBLIC-06 | OpenCode | `9b8dbfe` on `codex-low/public-06-resources-jump-links` | Wrapped all six Resources jump links with 44 px targets and visible keyboard focus. Offset headings below the sticky header. Added Playwright coverage at 375×812, 768×1024, and 1440×900 and updated the two Resources snapshots. Lint passed. The task suite passed 18 unit and 42 browser checks, with 4 skips. |
| PUBLIC-03 | OpenCode | `b985aa6` on `opencode/public-03-membership` | `/membership#categories` puts the in-page categories link first in the opening actions and renders the nine fee choices in a two-column phone grid. Each disclosure summary aligns the category name, eligibility and price with the existing category label; benefits stay in the keyboard-accessible disclosure body. Category IDs, stored prices and eligibility, the renewal checklist, and the EntryEeze destination are unchanged. Changed `app/membership/page.tsx`, added `app/membership/MembershipCategories.tsx` and `visual-tests/membership-categories.browser.ts`, and reviewed/updated the two membership macOS Chromium baselines. `bun run lint` passed; `bun test` passed 18 unit tests; focused Playwright passed 4 checks at 375×812, 768×1024, and 1440×900; the pre-commit `bun run test` passed 18 unit and 45 browser checks with 3 skipped. A read-only production query confirmed all nine published categories, and a disposable nine-category fixture verified two-column comparison, no sideways overflow, and keyboard disclosure at 375 px. |

## Consolidation — 2026-11-29

**Branch / commit:** `staging` at `b09cda2` plus merge commits for every completed feature branch. `main` and `review/editor-handoff` were already ancestors of `staging`.

**Done**
- Merged `main`, `review/editor-handoff`, and every completed feature branch into `staging`: `codex/public-01-home-spotlight`, `codex/public-02-about-history`, `antigravity/public-07-home-spotlight`, `opencode/public-03-membership`, `opencode/public-04-events-agenda`, `codex-low/public-05-announcements`, and `codex-low/public-06-resources-jump-links`. Feature content was already integrated through equivalent staging commits; merge conflicts were resolved in favor of `staging` (the superset).
- Verified the extra worktrees `~/Projects/scsf-public-02` (`944f328`) and `~/Projects/scsf-public-07` (`a485468`) are now ancestors of `staging`; removed both worktrees and folders.
- Retired Codex Low: all active/future Codex Low lanes, `codex-low/` branches, and backlog rows (`EDITOR-02`, `PUBLIC-05`, etc.) now belong to OpenCode. AGENTS.md defines Codex High as a lightweight coordinator/release approver and OpenCode as the sole builder.
- Verification: `bun run lint` passed; `SCSF_PLAYWRIGHT_PORT=3161 bun run test:smoke` passed 3 checks (mobile, tablet, desktop).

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
  `docs/HUMAN_REVIEW_CHECKLIST.md`. The staging setup cleared the dataset dependency for EDITOR-01.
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
- The site owner runs EDITOR-01 on staging with `QA TEST ONLY` records and disposable pages. Collect EDITOR-02 findings on production after deployment.
- Replace the `hero-slide-1` Google Drive draft URL only on a staging/disposable
  record, never in production.

## EDITOR-PREP outcome — 2026-11-29

**Read-only access check:** In the Orca browser, the stable staging Preview root
(`https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app`) and
`/studio/structure` both redirected to Vercel’s `Log in to Vercel` page. No
signed-in Vercel session was available in this worktree, so Studio could not be
opened to confirm the visible `staging` dataset label, and tester invitations or
roles could not be verified. No sign-in attempt, invitation, Sanity write, or
editor acceptance session was performed.

**Two-editor session preparation:** Once the owner supplies signed-in access and
confirms each board member has the required edit/publish role, give Editor A and
Editor B the unchanged `docs/HUMAN_REVIEW_CHECKLIST.md` independently. Start
each session at the stable Preview, confirm Studio says `staging`, and record
the timestamp, tester, browser, and any first hesitation before offering help.
Use only disposable records whose titles begin with `QA TEST ONLY`; do not
touch real pages, events, announcements, or production-connected localhost.

**QA TEST ONLY record plan:** Prepare one disposable announcement, one future
event, one custom page with a heading/paragraph/PDF or embed, one duplicate page,
one Tests Passed record, and one disposable image/photo reuse case. The two
editors independently exercise the checklist’s tasks 1–9, including publish,
unpublish, undo to the published value, menu/submenu move, duplicate/address
change, photo reuse, and deletion. Capture the finished state for each task and
record `Pass`, `Pass with help`, or `Fail`, elapsed time, hesitation/wrong turn,
and screenshot or issue link. Verify after each publish/unpublish that the
staging Preview changes while drafts remain private, then remove only the
`QA TEST ONLY` records and links.

**Session log (to complete after access is restored):**

| Tester | Tasks | Result | Time | Hesitation / help | Screenshot or issue |
| --- | --- | --- | --- | --- | --- |
| Editor A | 1–9 | Blocked — Vercel sign-in required | — | No session available | — |
| Editor B | 1–9 | Blocked — Vercel sign-in required | — | No session available | — |

## Updated review plan — 2026-11-29

- The site owner is the sole staging reviewer and runs the write checks with disposable records. Board members run the production walkthrough after deployment. Earlier staging access requests for those reviewers are superseded.
- [PR #2](https://github.com/forestwelch/scsf-prototype/pull/2) was approved and merged to `staging` at `1ffc35f`. [Vercel](https://vercel.com/forests-projects-99e1a069/scsf-prototype/AQir8TBEr2kkVoFMBPpPca9XZv9i) reported a successful deployment. The [canonical staging preview](https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app) is the review destination.
