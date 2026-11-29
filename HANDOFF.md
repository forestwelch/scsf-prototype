# Handoff

## GOAL
Make the SCSF site easy to take over. Editors should find page content in Sanity and use click-to-edit from the website preview.

## DONE
- Local `main` has release candidate `e1b0818`. Sanity’s page structure, Visual Editing, image library, and reusable cards work locally.
- `components/HeaderNav.tsx` fixes the mobile menu. Lint, 11 unit tests, 41 browser tests, and the 94-route content audit passed.
- GitHub account `forestwelch` has push access. GitHub records a successful Vercel Production deployment of remote `main` at `26d8df3`. The Git integration can deploy without the Vercel CLI.
- 2026-11-28: pushed `e1b0818` to `review/scsf-editor`. Vercel Preview deployed that exact commit at `https://scsf-prototype-r6y56vxby-forests-projects-99e1a069.vercel.app` (deployment `7SyXTyhbDhPyzosyhXeBq4Ab4oF5`).
- Read-only preview smoke test passed: Home and Membership render, mobile menu opens, no editor links signed out, no page errors. Signed in via Zen, "Website editor"/"Edit this page" appear; "Edit visually" does not. Membership Categories focuses `membershipCategoriesTitle`; Home Latest News fields hold the expected values but have no auto-focus. Preview host added to Sanity CORS with credentials. No content was changed.
- 2026-11-29: committed docs as `036b628` and pushed `main`. Vercel Production deployment succeeded (GitHub deployment `8141099647`, sha `036b628b288b018e1312a60c41f3f80c1f83363c`): https://vercel.com/forests-projects-99e1a069/scsf-prototype/9RbmGc6bSSV5gMkYuomceifLeW7T. `https://scsf-prototype.vercel.app/` returns 200. Working tree clean; all branches/tags pushed.

## REVIEW FLOW (preview vs production)
- A Vercel Preview runs the **candidate commit** but reads the **production Sanity dataset**. It tests unreleased code against real content; it is not the same as the live production site (older commit) and not a staging write test. Keep every preview check read-only.
- Push the candidate to a non-production branch; find the URL via GitHub's Vercel commit status/deployment records. Use the existing browser session if Vercel Deployment Protection asks for login.
- If Studio shows "Connect this studio to your project", add the preview URL as a Sanity CORS origin with credentials (or Add development host). This is a host allowlist, not a second Studio or dataset.
- When reusing Zen cookies in headless Chromium, copy `cookies.sqlite`, preserve `SameSite=None` on `sanitySession`, and strip the leading dot from cookie domains. Use the signed-in Zen browser itself for any UI check that must reflect the real session.

## NEXT STEP
1. Re-run the read-only smoke test against the live production deployment `https://scsf-prototype.vercel.app/` (commit `036b628`): Home, Membership, mobile menu, no editor links signed out, signed-in editor links, and the two Studio focus checks. Use the existing Zen session; keep all checks read-only.
2. Then fix the two review gaps if wanted: add a Viewer token so "Edit visually" appears, and make Home's Latest News pane auto-focus its fields. Re-check on a preview before shipping again.
3. Staging write-flow and human editor testing remain separate: needs a non-production dataset and board-member feedback. See `BACKLOG.md` and `docs/HUMAN_REVIEW_CHECKLIST.md`.

## BROKEN / UNFINISHED
- Preview Studio has no Viewer token, so "Edit visually" is absent for signed-in editors.
- Home's "Homepage text & links" pane does not auto-focus the Latest News fields (Membership Categories does focus `membershipCategoriesTitle`).
- `docs/HUMAN_REVIEW_CHECKLIST.md` is the separate staging write-flow and usability review. A staging dataset and board-member feedback are needed for that review. They do not block the read-only technical check above.
- The draft for Home slide `hero-slide-1` has used a Google Drive viewer link that cannot render as a photo.
