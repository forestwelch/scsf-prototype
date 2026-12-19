# Skating Club of San Francisco website

This is the Next.js site and its Sanity Studio. Vercel deploys the website.
Club editors can publish content from [Studio](https://scsf-prototype.vercel.app/studio).

## Make a change

Use the [feature request form](https://github.com/forestwelch/scsf-prototype/issues/new?template=feature.yml)
or work directly from a request in chat. Include the page and the result you
want. A contributor can implement it, run the relevant checks, and push a branch
for a Vercel preview. Merge verified changes into `main` to deploy to production.

```sh
bun install --frozen-lockfile
bun run dev:fixture
```

Open [localhost:3000](http://localhost:3000). The fixture server uses local
content and needs no Sanity credentials. To develop against Sanity, use
`bun dev` and set the following in `.env.local`:

```dotenv
NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1
NEXT_PUBLIC_SANITY_DATASET=staging
```

For draft preview, set the server-only `SANITY_API_READ_TOKEN` and add the site's
origin to the Sanity project's allowed CORS origins. Keep tokens out of Git.

| Command | What it checks |
| --- | --- |
| `bun run check` | Lint, unit tests, and a browser smoke check at three widths |
| `bun run test` | Unit tests and the full Chromium regression suite, including macOS screenshots |
| `bun run build` | Production build using the configured Sanity dataset |
| `bun run audit:site-parity <url>` | Published Sanity fields, page responses, and internal destinations |
| `bun run seed:site-pages` | Dry run for missing built-in page content and settings |

The pre-commit hook checks the staged diff. GitHub Actions runs the full
regression suite for pull requests and pushes to `main` or `staging`.

## Edit in Studio

Sign in at `/studio`. Open a public page's footer and select **Edit this page**
or append `/studio` to the page URL. **Edit visually** opens the draft preview.
Use **Go to page** in Studio to return to the public page.

| To change | Open in Studio |
| --- | --- |
| Page heading, wording, image, or search metadata | **Pages**, then the matching page |
| Home, Membership, Programs, or Resources section order | **Section order** on that page |
| About section order and inline images | **Page sections** on About |
| Add text, images, PDFs, or embeds | **Content blocks** on a built-in page or **Content** on a custom page |
| Replace the built-in sections with your own content | Enable **Use the content below as the page body** and fill **Content blocks** |
| Create a custom page | **Pages → Add a page** |
| Add, move, or remove a menu link | **Pages**, the menu branch, then **Move submenu links** |
| Contact email, rink address, social links, and shared registration URLs | **Website settings** |
| Show or hide a coach on both public directories | **Pages → Coaches directory**, then **Show in the public directory** |
| Current issue, newsletter archive, or signup link | **Pages → Newsletter Archive** |
| Newsletter signup or Instagram on News | **Pages → News → Page text & links** |
| News, events, membership categories, board members, and FAQs | The relevant collection under **Pages** |
| Test results or spreadsheet upload | **Pages → Tests → Tests Passed** |

Publish when the preview is correct. A published edit usually appears within
a minute. For a PDF, add a File block and upload the PDF through Studio.
For a Zeffy form or other embed, paste the embed URL from the provider.
Use the current issue's display control to choose a link or an inline frame.

To remove a coach, turn off the public listing and publish. The existing record
remains available in Studio. To take a custom page offline, unpublish it and
remove its navigation links.

### Analytics and contact delivery

Enter a GA4 Measurement ID in **Website settings → Analytics** if the club wants
tracking. The Measurement ID starts with `G-`. If the club uses Google Tag
Manager, enter its `GTM-` container ID there and configure analytics in the container.

Contact uses the published **Website Contact Email**. To enable web form
delivery, set the server-only `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in Vercel.
The sender must be verified with Resend. Without those credentials the page
shows the club's direct email link.

## Deployment and data

Use the matching Sanity dataset when auditing a deployment. Test editable
content with disposable staging records. For a backfill, inspect the dry run
with a token that can read drafts and releases before applying on staging.
Publish only the intended live changes.

The original WordPress import scripts and exports remain available at
[commit 8b5d0ba](https://github.com/forestwelch/scsf-prototype/tree/8b5d0ba/scripts).
