# SCSF website

The club website uses Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, and Sanity Studio 4. Studio is embedded at `/studio`. Use Bun and its lockfile. The active checkout is `~/Projects/scsf-prototype`.

## Commands

- `bun install --frozen-lockfile` installs dependencies.
- `bun dev` starts the website and Studio at `http://localhost:3000`.
- `bun run build` builds the production site.
- `bun test` runs unit tests. `bun run test` adds desktop and mobile Playwright regressions.
- `bun run lint` checks lint. `bun run audit:site-parity http://localhost:3000` checks saved content, routes, and links.

## Editing and verification

- Keep visible club copy, images, and links editable in Sanity. Keep layout code reusable. Match Studio labels and page groups to what editors see on the site.
- Preserve published content and existing drafts in migrations. Backfill missing values from current content. Use stable IDs for links and reordering.
- Keep Visual Editing and editor links scoped to authenticated editors. Keep the Viewer token server-side and `.env.local` out of Git. Check the dataset before editing content because localhost can use production data.
- A Vercel Preview tests unreleased code against the production dataset; it is not the live production build and not a staging write test. Use a non-production branch and keep preview checks read-only. If Studio blocks the preview host, allow it in Sanity CORS/development hosts rather than registering a second Studio.
- Run `bun run test` after visual changes. Playwright uses fixtures and macOS Chromium baselines. Change baselines only for intentional visual changes after reviewing the diffs.
- Keep the pre-commit hook enabled with `git config --local core.hooksPath .githooks`. GitHub Actions runs on pushes and pull requests.
