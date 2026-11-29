# Handoff

## GOAL
Make the SCSF site easy to take over. Editors should find page content in Sanity and be able to change it from the website preview.

## DONE
- `sanity/structure.ts`, `sanity/schemaTypes/`, and `lib/site-content-backfill.ts` organize pages and preserve existing content in new fields.
- `sanity/presentation.ts`, `sanity/lib/`, and `app/api/draft-mode/enable/route.ts` enable signed-in Visual Editing. Home and Membership click-to-edit worked locally.
- `components/ContentCards.tsx`, `components/FeaturedPageImage.tsx`, and page templates support reusable cards, page photos, and movable About sections. Studio has an image library.
- `components/HeaderNav.tsx` fixes the mobile menu and desktop overflow. `visual-tests/`, `.githooks/`, and `.github/workflows/regression.yml` run fixture-based checks.
- Localhost runs from `~/Projects/scsf-prototype` with its original ignored `.env.local`. Lint passed, with 11 unit and 41 browser tests passing.

## BROKEN / UNFINISHED
- The site code has yet to be deployed from this checkout. GitHub CI and authenticated Visual Editing on a deployed preview are unverified.
- Home slide `hero-slide-1` has used a Google Drive viewer URL in its draft. The preview can load, but that URL does not render a photo. Select a real image in Studio.
- Some built-in page sections still have fixed layouts. The browser suite checks representative templates and uses fixture content.

## NEXT STEP
Open `docs/HUMAN_REVIEW_CHECKLIST.md` and run the signed-in Home and Membership review on a deployment preview before releasing.
