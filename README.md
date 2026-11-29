# SCSF Website

The Skating Club of San Francisco's website. Built with Next.js and Sanity CMS,
replacing the old scsf.org WordPress site. Deployment is managed through Vercel.

This README is written for two audiences: developers setting up the project,
and non-technical editors (board members, coaches) who just need to update
content. If you only need to update content, skip to
**["What lives in Sanity vs. what lives in code"](#what-lives-in-sanity-vs-what-lives-in-code)**
and the **[FAQ](#faq)** below — you don't need to touch the code at all.

---

## What lives in Sanity vs. what lives in code

Open Studio at `/studio`. Editors can also append `/studio` to a page URL (for
example, `/about/studio`) to open Studio for that page's Sanity document when
the route is linked to a document. Studio opens as a full-screen editor without
the public site header/footer covering its controls.
Sanity still requires the editor to sign in and have permission to publish.
Fixed page layouts and interactive features remain implemented in the app.

### Lives in Sanity (edit at `/studio`, no code, no deploy needed)

| What | Where in Studio |
|---|---|
| Site-wide settings: address, phone, website contact email, social links, **Zeffy donation/newsletter embed URLs**, EntryEeze/EMS links | **Website settings** |
| Google Analytics 4 tracking ID (optional) | **Website settings** (requires the club's `G-...` measurement ID) |
| The navigation menu — order, labels, links, dropdowns, the Donate button | **Pages → choose a menu branch → Move submenu links** |
| Custom pages such as Ice Theatre and policy pages, including rich text, images, PDF uploads, and embeds | **Pages** → **All custom pages** |
| News posts | **Pages → News → News posts** |
| Events (gala, competitions, test sessions) | **Pages → About → Events → Event listings** or **Pages → Home → Upcoming Events** |
| Tests passed records, incl. Honors/Distinction | **Pages → Tests → Tests Passed → All test records** |
| Coaches directory | **Pages → About → SCSF Coaches → Coaches directory** |
| Board members | **Pages → About → Board & Contacts → Board members** |
| FAQs | **Pages → FAQs → Questions & answers** |
| Homepage hero slides | **Pages → Home → Home page slides** |
| Built-in page headings and intros; additional rich text, images, PDFs, and embeds | **Pages** → choose a page |
| Membership renewal wording and related page copy | **Pages** → **Membership**; category names and prices are under **Pages → Membership → Membership Categories → Categories & fees** |
| Announcements newsletter/Instagram visibility and page-specific links | **Pages → News → Page text & links** |
| Donation form embed URL | **Pages** → **Donate** |
| Tests Passed photos | **Pages → Tests → Tests Passed → Page text & links** |
| Site-wide address, contact information, links, embeds, analytics | **Website settings** |

**Pages** follows the published site menu. Use **All built-in pages** or
**All custom pages** to reach a page outside the menu. Built-in URLs and layouts
are fixed parts of the site. Custom pages can be created, duplicated, and
deleted. Layouts, interactive features, and some section copy still require a
code change. The additional content field adds a section to a built-in page.

### Lives in code (requires a developer + deploy)

- Page layout/design — how things are arranged and styled on screen
- The list of *what fields* a content type has (e.g. adding a totally new
  field to "Events" that doesn't exist yet)
- Routing — how URLs map to pages (`app/` folder)
- One-time data migrations/imports from the old WordPress site (`scripts/`)
- Anything not listed in the Sanity table above

If it's not obvious which bucket something falls into, check the FAQ below —
most of the "where do I..." questions from testing this with the board are
already answered there.

---

## FAQ

**Q: Where do I edit the navigation menu (add/remove/reorder items)?**
Studio → **Pages** → choose a menu branch → **Move submenu links**.
It's one document with a list of menu items. Drag the handle on the left of
each item to reorder. Click into an item to edit its label or link, or to
add/remove dropdown sub-items. Changes go live as soon as you publish — no
code or deploy. The site may take up to about a minute to refresh published
content.

**Q: Where do I find the part of the website I want to change?**
Open **Pages**. The main branches use the published website menu’s labels and
order. **Pages → Home → Latest News → Section heading, link & empty text** edits
those words and the link next to them. **Pages → Membership → Membership Categories** holds
the fees and section text. **Pages → About** lists the site’s About links.
Use **All custom pages** for pages outside the menu.

**Go to page** opens a page's public address in a new tab. Website Settings
applies across the site. Current wording is saved in the page fields.

**Q: How do I move a link to another submenu?**
Open **Move submenu links** under its branch in **Pages**.
Choose the link, choose its new menu under **Move to**, and click **Move link**.
Review the draft, then use **Publish** to update the public menu. The page
keeps its address.

**Q: How do I add a page and put it in the menu?**
In Studio, choose **Pages → Add a page → Create page**. Enter a title, choose
**Generate** next to **Page address**, and add the content. Select **Publish**
at the bottom, then use **Go to page** to open the public site in a new tab.
To put the page in the main menu, open **Pages** and choose **Move submenu links** under a menu branch,
then add an item, choose **Custom page**, select the page, and publish the menu.

**Q: How do I take a page down or make a copy?**
Open **Pages → All custom pages**, select the page, and open the document menu
(three dots). Choose **Delete** to remove it from Studio or **Duplicate** to
make a copy. To take a page offline and keep a draft, select **Published** at
the top of the editor, then **Unpublish** at the bottom. Before taking a page
down, remove its links from the navigation menu, publish the menu, and check
for other pages that link to it. Built-in pages such as About and Membership
are protected from deletion and duplication.

**Q: How do I add or edit a page or a Tests Passed record?**
Use **Pages** for built-in page copy and custom pages. Use **All built-in pages** or **All custom pages** to find pages outside the website menu.
Use **Pages → Tests → Tests Passed → All test records** for individual results, or choose a
discipline. **Upload a spreadsheet** is in the same Tests Passed menu.

**Q: Can I open an editor from the page I'm looking at?**
Yes. Open `/studio` and sign in first. Then scroll to the public site footer and choose **Edit this page** to open that page’s
editor, or **Website editor** to open the Pages list. Sign in with the
account the club invited to Sanity. The links appear after you sign in to Sanity on this site. In Studio, use **Go to page** to return to the public page.

You can also open `/studio` directly, or add `/studio` to a page URL, such as
`/events/studio`, to open the matching editor.

**Q: Can I edit by clicking on the site?**
Sign in at `/studio` and choose **Visual editing**, or open the page on the
website and choose **Edit visually** in the footer. In the preview, click a
highlighted heading, photo, or section to open its Sanity field. Your changes
appear in the draft preview. Use **Publish** to update the public site. Use
the **Pages** menu to add new content or edit fields that aren't visible in
the preview.

**Q: How do I put a new image on a page?**
Open **Pages** and choose a page that shows **Page image**. Click **Upload**
for a new file, or **Select** to reuse one from the Image library. Add alt
text when the image conveys information, then publish. The page image appears
below the opening section. Pages without a page image do not show this field.

For a custom page, open **Content**, place the cursor where the image should
go, and use **Insert (+) → Image**. For About, open **Page sections → Add
item → Image** and drag the image into place. For a slide or card icon, open
the image field on that slide or card.

Uploading to the **Image library** makes a file available to pick later. It
appears on the website only after you attach it to a field and publish.
**Images in use** lists the logo, page images, card images, quick links, and
slides that are currently attached.

**Q: How do I edit a team card?**
Open **Programs → Cards on this page → Teams** and choose a card. Its
heading, subtitle, image, description, callout, and optional button are
together. Drag the cards to reorder them or choose **Add item** to add one.
The same card editor is used for test disciplines, Skate SF, and the
Resources support cards. On Home, use **Edit slide image** in Visual Editing
to change the active slide photo.

**Q: How do I move or add About sections?**
Under **Page sections**, drag rows to change the order. Add an image or
text section and drag it into place. The About jump links follow the order
of the existing sections.

**Q: Where's the Zeffy donation/newsletter embed link?**
The Donate form URL is under Pages → Donate. The Announcements
newsletter signup and Instagram card are under Pages →
Announcements. The newsletter archive signup URL remains under Website settings.
Paste the `src` URL from Zeffy's embed code (not the full `<iframe>` HTML).
For an embed inside another page, add an Embed block to that page's Content
field instead.

**Q: How do I add or replace a PDF on a page such as CCIA Calendar?**
Open the page in Studio → Pages and edit its Content. Add a **File** block and
upload a PDF, or add an **Embed** block with a public PDF URL. The PDF appears
in an on-page viewer with a link to open it separately. Older WordPress PDF
Embedder shortcodes are also rendered as PDF viewers for compatibility.

**Q: Where do I update Membership or Events wording?**
Open **Pages** and follow the menu to **Membership**, **About → Events**, or **News**, then choose **Page text & links**. Empty optional fields keep the current site wording.
Membership category names, prices, eligibility, and benefits remain separate
records under **Pages → Membership → Membership Categories → Categories & fees**.

**Q: How do I add the Tests Passed photos?**
Open **Pages → Tests → Tests Passed → Page text & links**.
Add each photo, write its alt text, optionally add a caption, and publish the
page. Existing Site Settings photos continue to display until the new page
record has photos.

**Q: How do I enable Google Analytics?**
Ask the club's Google Analytics administrator for the GA4 Measurement ID
(format `G-XXXXXXXXXX`), then enter it in Studio → **Website settings** →
**Contact, social links & analytics**
and publish. Tracking remains off while that field is blank.

**Q: Where is the website contact email?**
Studio → **Website settings** → Website Contact Email.
The footer uses `webmaster@scsf.org` unless another address is entered.

**Q: Where is Publish, and when should changes show up?**
In Studio's document editor, look in the pinned action bar at the bottom of the
editor. Publish is enabled only when the draft differs from the published
content; editing and then undoing back to the published content should leave it
disabled. Studio is
full-screen so the public site header and footer do not cover this bar. If
you're editing a release, publish the release from the release controls. A
validation error or insufficient Sanity permissions can also prevent
publishing. Publishing content does not require a code deploy. Pages that use
Sanity content refresh in the background about once a minute. If the published
change is still missing after that, check that the correct document or release
was published, then ask a developer to inspect the deployment/cache.

**Q: How does "With Honors" / "With Distinction" work on Tests Passed?**
Each test record is available from Studio → **Pages → Tests → Tests Passed → All test records**
and has a "Distinction" field: None,
With Honors (`*`), or With Distinction (`**`). Set it per record. The
`/tests-passed` page automatically shows the marker next to the test level and
a legend key, but only for years/records that actually have one set — no
legend clutter on records with nothing to flag.

**Q: How do bulk imports of Tests Passed work?**
Studio → **Import Tests Passed** accepts `.xlsx` and `.xls` spreadsheets with
Skater and Test Name columns. Review the parsed rows, correct test types or
exclude rows as needed, choose the session month/year, then import. Re-importing
the same rows with the same types and session month/year updates those imported
records. The
historical `scripts/migrate-tests-passed.mjs` script imports data from the old
WordPress site; it is not the normal workflow for new batches.

**Q: What if a page is missing images that the old WordPress site had?**
Run `scripts/backfill-page-images.mjs <page-slug>` — it pulls every image off
the *live* WordPress page at that same slug, uploads them to Sanity, and adds
them to the bottom of that page's content (it won't touch or reorder existing
text). Then go into Studio and drag the new images into position. Safe to
re-run; it won't create duplicates.

**Q: Something changed in code — how do I see it live?**
Any code change needs to be committed, pushed, and deployed (see Deployment
below for how to check the Vercel setup). Published Sanity content usually
appears on the site within about a minute — no code deploy is needed.

---

## Getting started (developers)

### Prerequisites

- [Bun](https://bun.sh) and Node.js 20.9 or newer (required by Next.js 16)
- Use Bun for installs and scripts. The repository has both `bun.lock` and
  `package-lock.json`; avoid mixing package managers in one checkout.
- A Sanity account with access to this project (ask an existing collaborator
  to invite you at [sanity.io/manage](https://sanity.io/manage))

### Setup

```bash
git clone <this-repo-url>
cd scsf-prototype
bun install
```

Create `.env.local` in the project root with:

```
NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_TOKEN=<your Sanity API token, Editor role; used by migration and seed scripts>
SANITY_API_READ_TOKEN=<Sanity Viewer token for Visual Editing>

# Only needed by selected migration scripts
WP_USERNAME=<only if you need to pull unpublished/archived WP content>
WP_APP_PASSWORD=<same>
BLOB_READ_WRITE_TOKEN=<Vercel Blob token, same>
```

Get a Sanity API token at `sanity.io/manage` → this project → API → Tokens →
Add API token. Use a **Viewer** token for `SANITY_API_READ_TOKEN`. Set it in
`.env.local` for local testing, or as a server-only environment variable in
Vercel for the deployment you want to preview. Add that site's origin to the
Sanity project's CORS origins with credentials allowed if Studio can't
connect. The Editor token is only needed for migration and seed scripts.

### Run it

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) for the site, and
[http://localhost:3000/studio](http://localhost:3000/studio) for Sanity
Studio. Local Studio uses the configured dataset; the example above points to
`production`, so edits and published changes affect live content. Use the
`staging` dataset described below for write testing. Studio sign-in uses your
Sanity account; the API token above is for scripts, not browser sign-in.

### Browser regression tests

Install Chromium once with `bunx playwright install chromium`. Run
`bun run test:visual` to compare desktop and phone layouts against the
macOS baselines in `visual-tests`. The suite builds an isolated copy of the
site with fixture content. It covers every built-in route, sample custom
and detail pages, draft cards, menu interactions, and the smoke checks
below. Reports and image diffs are saved in `playwright-report` and
`test-results`.

After a scoped UI change, run `bun run test:smoke`. It starts the fixture
site in dev mode and runs without screenshot baselines at 375×812,
768×1024, and 1440×900. It checks Home, Membership, and FAQs for document
overflow, tests opened menus and FAQ answers, and fails on browser console
errors or uncaught exceptions. Exercise the changed route separately if
it falls outside those flows. Use the human review checklist for signed-in
Studio and staging write flows.

If another lane is using port 3141, set `SCSF_PLAYWRIGHT_PORT` to a free
port in your worktree, for example `SCSF_PLAYWRIGHT_PORT=3142 bun run test:smoke`.

The GitHub workflow runs on every push and pull request. To run tests
automatically before local commits in a new checkout, set
`git config --local core.hooksPath .githooks`. For intentional design changes,
run `bun run test:visual --update-snapshots` on macOS, inspect the image
changes, and commit the baselines with the code.

### Other commands

```bash
bun run build   # production build — catches type errors, run before pushing
bun run lint    # eslint
bun run test    # unit tests, screenshot regressions, and browser smoke checks
bun run test:unit   # unit tests only
bun run seed:site-pages           # preview missing published pages and fields
bun run seed:site-pages -- --apply  # fill missing values (explicit project, dataset, and SANITY_TOKEN required)
bun run audit:site-parity http://localhost:3000  # check saved fields, routes, and internal links
bun run start   # serve the production build locally
```

For the issue-by-issue history, causes, fixes, and validation notes, see
[docs/EDITOR_PROBLEMS_README.md](docs/EDITOR_PROBLEMS_README.md).
For a safe, task-based board member review with pass criteria, see
[docs/HUMAN_REVIEW_CHECKLIST.md](docs/HUMAN_REVIEW_CHECKLIST.md).

---

## Working with this codebase using an AI coding assistant

You can use an AI coding assistant to make code or content-model changes.

1. **Get the code onto your machine.** Either clone the repo yourself
   (`git clone <repo-url>`), or open the project folder if it's already been
   shared with you (e.g. via Cowork's folder selection).
2. **Open your coding assistant in this folder.** For example, start Claude
   Code from the terminal or open the folder in Codex.
3. **Describe what you want in plain English.** You don't need to know how
   to code. Examples that work well:
   - *"Add a field to the coach schema for their PSA certification level."*
   - *"The membership page is missing a photo, can you pull one over from the
     old wordpress site?"*
   - *"Why does the donate page look broken?"*
4. **Review the proposed changes.** The assistant should explain what it
   changed and why. If it's proposing a code change, it's a good
   idea to run `bun run build` (or ask Claude to) to confirm nothing broke
   before pushing.
5. **Commit and push** — either ask your assistant to do it, or do it yourself:
   ```bash
   git add -A
   git commit -m "describe the change"
   git push
   ```
   Check the Deployment section below to confirm whether the `main` branch is
   connected to automatic deploys.

If a request is really a Sanity content change (see the table above), your
assistant will usually point you to Studio instead of changing code —
that's expected, not a limitation.

---

## Deployment

This repository does not contain a deployment workflow, so deployment behavior
depends on the external Vercel project configuration. Check the Vercel project
to confirm whether pushes to `main` deploy automatically and to view build
status or logs. Run `bun run build` locally before pushing to catch build and
TypeScript errors.

### Stable staging preview

Use one canonical staging site for editor write tests:

- URL: https://scsf-prototype-git-staging-forests-projects-99e1a069.vercel.app
- Git branch: `staging`
- Sanity dataset: `staging`

The `staging` dataset is seeded from published and draft production content,
including images. Keep writes there, and name disposable records
`QA TEST ONLY`. The `staging` branch has its own server-side
`SANITY_API_READ_TOKEN` so Visual Editing works there; the variable is never
exposed to the browser.

Do not add Sanity CORS origins for individual Vercel preview URLs. Keep only
the stable origins (`localhost:3000`, `localhost:3333`, production, and the
staging URL above) with credentials allowed. Commit-specific preview URLs are
temporary; treat them as read-only against the production dataset unless they
are the canonical staging deployment. If Studio reports a connection problem,
add or repair the canonical origin rather than registering another Studio.

---

## Project structure

```
app/                    Routes (Next.js App Router) — one folder per URL path
  [slug]/               Catch-all route for generic Sanity "page" documents
  studio/                Sanity Studio, mounted at /studio
components/             Shared React components (Header, Footer, PortableText renderer, etc.)
lib/sanity.queries.ts   All GROQ queries + TypeScript types for Sanity data — start here
                        to see what data is available and how it's shaped
sanity/schemaTypes/     Content type definitions — this is what determines what fields
                        show up for editors in Studio
sanity/structure.ts     Controls the Studio sidebar layout/ordering
scripts/                One-off migration/import scripts (WordPress → Sanity, image
                        backfills, etc.) — see inline comments in each for usage
```

---

## Open items (reviewed 2026-11-28)

- **Confirm Vercel deployment settings** — the repository does not define the
  external Vercel project or its production branch settings.
- **Site-wide old-vs-new content audit** — systematically compare every page
  against the old scsf.org to catch anything else missing beyond images
  (Ice Theatre was the first one found and fixed).
- **Run the parity audit after content changes**. It checks saved content
  fields, public routes, and internal link destinations. Use the human editor
  checklist for editing and publishing on staging.
- **Verify links and files before the transition**. The prototype already
  shows 2026–27 Membership wording, the rink reopening announcement, and seven
  board members. Move the active CCIA and grant PDFs off WordPress, verify the
  Grant Policy application link, and make the Ice Theatre casting form clickable.
- **Test editor workflows with nontechnical editors** — use the task-based
  [human review checklist](docs/HUMAN_REVIEW_CHECKLIST.md) in a staging dataset
  before treating the new editor as easier to maintain than WordPress.
- **Optional integrations and content choices** — get the club's GA4
  measurement ID and confirm any privacy/consent requirements before turning
  tracking on; replace the current Instagram hashtag URL with the official
  profile and explicitly enable the Announcements link; confirm whether the
  existing 2026 CCIA PDFs are still current before replacing them.
