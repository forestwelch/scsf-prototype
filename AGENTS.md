# SCSF website

This site uses Next.js, React, TypeScript, Bun, and Sanity Studio at `/studio`.

Work on the requested change, verify it locally, and ship it when asked. Use the
repository's GitHub branch protection if it applies. Issues are optional context.
Use a staging deployment when it helps verify a change.

- Run `bun install --frozen-lockfile` to install dependencies and `bun dev` to start development.
- Run `bun run lint` and the relevant tests. Run `bun run test` for visual changes, and `bun run build` for build or route changes.
- Use `bun run audit:site-parity <url>` to check route and content coverage.
- Preserve existing public URLs and keep club copy, images, and links in Sanity. Verify editorial changes with staging data before making requested production content updates.
- Keep credentials server-side and out of Git. Use revision checks for Sanity migrations that touch existing records.
