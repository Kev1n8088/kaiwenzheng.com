# kaiwenzheng.com

Personal site, built with [Hugo](https://gohugo.io) and deployed on Cloudflare Workers (static assets).
Every push to `main` goes live in about a minute.

## Editing

| What | Where |
|---|---|
| Home page "Now" / "Previously" lists, Notes box, tagline | `content/_index.md` |
| Home banner image | `content/banner.jpg` (or `.png`/`.webp`); striped placeholder until it exists |
| A project | `content/projects/<name>/index.md`, images in the same folder |
| A blog post | `content/blog/<name>/index.md` |
| About page | `content/about/index.md` |
| Contact footer (location, GitHub, LinkedIn, YouTube, X, Turnstile site key), project group order, nav menu | `hugo.toml` |
| Colours and fonts | `assets/css/main.css` (variables at the top); font loading in `layouts/partials/head.html` |

Any page with an empty body, or with `status: construction` in its front matter,
shows "In construction."

The home page shows up to 6 project cards: every project with `highlighted: true` first
(newest first), then the newest other projects to fill the remaining slots.

### Project front matter

```yaml
---
title: "TeleMega Clone"
date: 2025-10-03        # ordering only, newest first
period: "Oct 2025 – Feb 2026"   # shown on the page
group: "Avionics"     # must match projectGroups in hugo.toml
tags: ["RF", "PCB"]
summary: ""             # optional one-liner on the project card
github: https://github.com/Kev1n8088/REPO   # optional: GitHub logo on the card and page
highlighted: true       # optional: shown first in the home page's project grid
cover:                  # optional framing of cover.jpg on the card
  x: 50                 # % from left of the point to keep in view (default 50)
  y: 35                 # % from top (default 50)
  zoom: 1.3             # 1 = fill; >1 crops in on (x, y); <1 zooms out
specs:                  # optional key-numbers box
  - label: Board size
    value: 17 × 35 mm
links:                  # optional links at the bottom
  - label: Source
    url: https://github.com/...
---
```

### Images, captions, math

- Put `cover.jpg` (or `.png`/`.webp`) in a project folder to use it as the card thumbnail.
  Frame it with `cover: {x, y, zoom}` (above). The home banner works the same way:
  `content/banner.jpg`, framed with `banner: {x, y, zoom}` in `content/_index.md`.
- Hide unfinished text with `{{% comment %}} ... {{% /comment %}}`: it is left out of the
  built site entirely. `content/projects/bldc-test-article/index.md` has a hidden reference of every
  formatting feature (links, images, video, math, code, tables, footnotes).
- `![alt text](photo.jpg "Caption")` on its own line becomes a captioned figure. Large
  images are resized automatically; clicking one opens the original. Single images are at
  most 30rem (480px) tall, shrinking to whichever of width or height is the tighter limit.
- Side by side: put images on consecutive lines with no blank line between. They form one
  row, scaled to equal height:
  ```
  ![left](a.jpg "Left caption")
  ![right](b.jpg "Right caption")
  ```
  A blank line between images stacks them instead.
- Crop an image in a page like a cover: `![alt](photo.jpg?crop=16:9&x=40&y=60&zoom=1.3)`.
  `crop` is the frame shape (`16:9`, `1:1`, `1.5`; default the image's own), `x`/`y`/`zoom`
  work as for covers. Only for images in the page folder.
- Math: `\( inline \)` and `$$ block $$` (LaTeX), rendered at build time with no JavaScript.
- Raw HTML works too, e.g. `<video src="flight.mp4" controls></video>`.

### New pages

```
hugo new projects/my-project/index.md
hugo new blog/my-post/index.md      # starts as draft: true
```

## Local preview

```
hugo server
```

Then open http://localhost:1313. Drafts: `hugo server -D`.

## Deployment (Cloudflare Workers Builds)

Connected under Workers & Pages → Create → Import a repository.

| Setting | Value |
|---|---|
| Build command | `hugo --minify --gc` |
| Deploy command | `npx wrangler deploy` |
| Non-production branch deploy command | Cloudflare's default |
| Build variable | `HUGO_VERSION` = `0.172.4` (Settings → Build → Variables and secrets) |

`wrangler.jsonc` sets the Worker script, the output folder (`public/`), the 404 page, and the custom domains
(`kaiwenzheng.com`, `www.kaiwenzheng.com`), which are attached on every deploy.
`static/_headers` sets response headers.

## Contact form

The footer form posts to `/api/contact`, handled by `worker/index.js`: it checks a
Cloudflare Turnstile token (spam protection), then emails the message through Cloudflare
Email Routing. No address is published on the site.

One-time Cloudflare setup:

1. **Turnstile**: dashboard → Turnstile → Add widget. Hostnames `kaiwenzheng.com` and
   `www.kaiwenzheng.com`, mode Managed. Put the **site key** in `hugo.toml`
   (`turnstileSiteKey`). The form is hidden on the live site until this is set.
2. **Email Routing**: enabled on the domain, with the inbox you want messages in added
   and verified under Destination addresses.
3. **Worker secrets**: Workers & Pages → `kaiwenzheng-com` → Settings → Variables and
   Secrets → Add, type **Secret** (not plain text, which deploys overwrite):
   - `TURNSTILE_SECRET` = the Turnstile widget's secret key
   - `CONTACT_TO` = the verified destination address

Messages arrive from `website@kaiwenzheng.com`; Reply goes straight to the sender.

### Testing the form locally

`hugo server` can't run the Worker. To test the whole flow:

1. Create `.dev.vars` (git-ignored) with Cloudflare's always-pass test secret:
   ```
   TURNSTILE_SECRET=1x0000000000000000000000000000000AA
   CONTACT_TO=test@example.com
   ```
2. `hugo -e development` (uses the Turnstile test site key), then `npx wrangler dev`.
3. Open http://localhost:8787. Sent messages are saved as `.eml` files under `.wrangler/`
   instead of being emailed.

Note: Cloudflare rejects any single file over 25 MiB. Compress large videos (or host them on
YouTube) before adding them to a page folder.
