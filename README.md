# Skating Club of San Francisco

For content changes, [open Studio](https://scsf-prototype.vercel.app/studio),
edit the page, and publish. No code deploy is needed.

## Ship code

On `main`, run `git pull --ff-only`. Make the edit and check what changed.
Stage the files you edited, commit, and run `git push`. Vercel builds and
deploys each push to `main`. Check the live page once the deployment finishes.

## Run locally

Use `bun install --frozen-lockfile` for setup and `bun run dev:fixture` for
[local development](http://localhost:3000) without credentials.
For Sanity, run `bun dev` with these values in `.env.local`.

```dotenv
NEXT_PUBLIC_SANITY_PROJECT_ID=xi18pbe1
NEXT_PUBLIC_SANITY_DATASET=staging
```

Draft previews require a server-only `SANITY_API_READ_TOKEN` and an allowed
CORS origin. Use the staging dataset for test writes.

Run a focused test with `bun test tests/<file>`. For broader changes,
`bun run check` runs lint, unit tests, and browser smoke tests. Run the full
suite with `bun run test` on macOS or start **Site regression** in GitHub Actions.

## Edit in Studio

Sign in at `/studio`. Open a public page's footer and select **Edit this page**
or append `/studio` to the page URL. **Edit visually** opens the draft preview.
Use **Go to page** in Studio to return to the public page.

| To change | Open in Studio |
| --- | --- |
| Homepage shortcut text, address, or visibility | **Pages → Home → Shortcuts below the slideshow** |
| Page heading, wording, image, or search metadata | **Pages**, then the matching page |
| Home, Membership, Programs, or Resources section order | **Section order** on that page |
| About section order and inline images | **Page sections** on About |
| Add text, images, PDFs, or embeds | **Content blocks** on a built-in page or **Content** on a custom page |
| Replace the built-in sections with your own content | Enable **Use the content below as the page body** and fill **Content blocks** |
| Create a custom page | **Pages → Add a page** |
| Add, move, or remove a menu link | **Pages**, the menu branch, then **Move submenu links** |
| Club name, contact email, rink address, social links, shared registration URLs, and newsletter signup address | **Website settings** |
| Show or hide a coach on both public directories | **Pages → Coaches directory**, then **Show in the public directory** |
| Current issue or newsletter archive link | **Pages → Newsletter Archive** |
| Show or hide newsletter signup or Instagram on News | **Pages → News → Page text & links** |
| News, events, membership categories, board members, and FAQs | The relevant collection under **Pages** |
| Test results or spreadsheet upload | **Pages → Tests → Tests Passed** |

Publish when the preview is correct. A published edit usually appears within
a minute. For a PDF, add a File block and upload the PDF through Studio.
For a Zeffy form or other embed, paste the embed URL from the provider.
Use the current issue's display control to choose a link or an inline frame.

To remove a coach, turn off the public listing and publish. The existing record
remains available in Studio. To take a custom page offline, unpublish it and
remove its navigation links.

### Check saved content and public routes

Run `bun run audit:site-parity https://scsf-prototype.vercel.app` to check
saved content, published pages, and internal links. Set
`NEXT_PUBLIC_SANITY_DATASET` to match the site being checked. With a
server-only `SANITY_TOKEN`, the audit also checks Sanity drafts and releases.

### Analytics and contact delivery

Enter a GA4 Measurement ID in **Website settings → Analytics** if the club wants
tracking. The Measurement ID starts with `G-`. If the club uses Google Tag
Manager, enter its `GTM-` container ID there and configure analytics in the container.

Contact uses the published **Website Contact Email**. To enable web form
delivery, set the server-only `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in Vercel.
The sender must be verified with Resend. Without those credentials the page
shows the club's direct email link.
