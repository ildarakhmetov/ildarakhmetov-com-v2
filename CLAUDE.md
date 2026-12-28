# CLAUDE.md

This file provides context for AI assistants working on the ildar.dev personal website.

## Project Overview

Personal portfolio website for Ildar Akhmetov — educator, builder, and technology leader. Built with Deno + Lume (static site generator) and deployed to GitHub Pages at https://ildar.dev/.

## Tech Stack

- **Runtime:** Deno
- **Static Site Generator:** Lume 3.3.3
- **Templating:** Vento (`.vto` files)
- **Styling:** Tailwind CSS + `@tailwindcss/typography`
- **Testing:** Deno's native test runner
- **Deployment:** GitHub Pages (automated via GitHub Actions)

## Development Commands

```bash
deno task serve    # Local dev server with watch mode
deno task build    # Production build to _site/
deno task test     # Run BibTeX and tips parser tests
deno task lume     # Run Lume CLI directly
```

## Repository Structure

```
ildarakhmetov-com-v2/
├── _config.ts          # Lume site configuration (plugins, loaders, transforms)
├── deno.json           # Deno tasks, imports, compiler options
├── styles.css          # Tailwind theme, shared typography and page layouts
├── _data/              # YAML + BibTeX data files
│   ├── programming.yaml
│   ├── teaching.yaml
│   ├── running.yaml
│   ├── traveling.yaml
│   └── publications.bib
├── _includes/          # Shared Vento layout templates
│   ├── layout.vto      # Main HTML wrapper with nav
│   └── blog-post.vto   # Blog article layout
├── _lib/               # Custom TypeScript utilities
│   ├── bibtex-parser.ts
│   └── bibtex-parser_test.ts
├── assets/             # Static assets (images)
├── blog/               # Markdown blog posts (organized by year)
│   └── YYYY/slug.md
├── *.vto               # Top-level page templates
│   ├── index.vto
│   ├── blog.vto
│   ├── programming.vto
│   ├── publications.vto
│   ├── teaching.vto
│   ├── running.vto
│   └── traveling.vto
└── .github/workflows/  # CI/CD (deploy + dependency updates)
```

## Key Conventions

### File Naming
- Templates and pages: `kebab-case.vto`
- Blog posts: `blog/YYYY/kebab-case-title.md`
- TypeScript files: `kebab-case.ts`, test files: `kebab-case_test.ts`

### Blog Post Front Matter
Every blog post in `blog/YYYY/` requires this front matter:
```yaml
---
title: Post Title
date: YYYY-MM-DD
description: One-sentence summary for SEO and previews.
tags: [tag1, tag2]
categories: [Category]
thumbnail: /assets/img/blog/image-name.jpg
url: /blog/slug/
---
```

### Page Templates (Vento)
- All pages must use `layout: layout.vto` in front matter
- Pages access `_data/` files by variable name matching the file name (e.g., `programming.yaml` → `{{ programming }}`)
- Lume passes data files as template variables automatically

### Design System
Use the `ildar.dev` wordmark and `assets/mark.svg` in the shared header.
The theme in `styles.css` pairs locally hosted Manrope for text with Saira
for headlines. Homepage headings in `.work` pair light Manrope with semibold
Saira above a short fading line. Section pages use solid Saira with a colored
period in `.banner` and group entries with `.directory` and `.series`.

### Image Optimization
- Place blog images in `assets/img/blog/`
- Lume's `picture` plugin auto-generates responsive formats (avif, webp, jpg) at 480px and 768px widths
- Reference images in front matter as `thumbnail: /assets/img/blog/filename.jpg`

## Data Layer

### YAML Files (`_data/`)
Structured data powering non-blog pages. Edit these to update content:
- `programming.yaml` — Tech stack entries with name, icon, status
- `teaching.yaml` — University courses organized by semester
- `talks.yaml` — Talks, with a unique `featured` anchor for each homepage selection
- `running.yaml` — Race results (marathons, half-marathons)
- `traveling.yaml` — Countries visited with years

### Publications (`_data/publications.bib`)
BibTeX format. The custom loader in `_config.ts` parses this via `_lib/bibtex-parser.ts` and highlights the author's name ("Akhmetov, I." / "Akhmetov, Ildar") with bold styling.

## Custom BibTeX Parser (`_lib/bibtex-parser.ts`)
- Parses `.bib` files into structured `BibEntry[]` objects
- Formats author names: "LastName, F." style
- Highlights a target author name in the rendered HTML
- Sorts entries by year (descending)
- Tests in `_lib/bibtex-parser_test.ts` — run with `deno task test`

## Environment Variables

| Variable             | Default                      | Purpose                         |
|----------------------|------------------------------|---------------------------------|
| `SITE_URL`           | `https://ildar.dev/` | Full base URL for the site |

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which:
1. Builds the site with `deno task build`
2. Deploys `_site/` to GitHub Pages

The GitHub Pages custom domain is set in the repository's Pages settings.
Keep `CNAME` and the Lume base URL in sync with that setting. A custom
Actions deployment does not change the domain from the file.

## Domain routing

- The canonical domain is `https://ildar.dev/`. Cloudflare proxies the apex
  to GitHub Pages. The Worker `ildar-dev-redirects` handles `ildar.dev/*` and
  `www.ildar.dev/*`. It normalizes HTTP and www, keeps the `/yt`, `/gh`, `/li`
  and `/tips` shortcuts, and passes ordinary HTTPS requests to the origin.
  Deploy `_lib/ildar-dev-redirects.js` separately to update the Worker.
- Cloudflare Single Redirects on `ildarakhmetov.com` send the apex and www to
  `https://ildar.dev` with the original path and query string. Keep the
  two legacy 256 Tips rules ahead of the general redirect.
- Browsers may retain the former 301 from ildar.dev to ildarakhmetov.com.
  For browser navigations without a query, a rule before the general redirect
  sends an empty `?` to bypass that cache entry. The layout removes it from
  the address bar and refreshes the clean URL in the browser cache.
- **Email:** Cloudflare Email Routing forwards `hi@ildar.dev` → Gmail.
  SPF includes `_spf.google.com` (for Gmail send-as); DMARC is `p=none`.

## Lume Configuration (`_config.ts`)

Key behaviors configured here:
- **Plugins:** `tailwindcss`, `markdown`, `date`, `metas`, `picture`, `transformImages`
- **Custom loader:** `publications.bib` loaded via BibTeX parser
- **Image transforms:** responsive widths (480, 768), formats (avif, webp, jpg)
- **Site URL:** reads from `SITE_URL` env var

When adding new Lume plugins or loaders, modify `_config.ts`.

## Adding Content

### New Blog Post
1. Create `blog/YYYY/slug.md` with required front matter (see above)
2. Add thumbnail image to `assets/img/blog/` if needed
3. Run `deno task serve` to preview

### 256 Tips (moved)

The 256 Tips series lives in its own repo now: `~/sites/256tips.dev`
(https://github.com/ildarakhmetov/256tips.dev), live at https://256tips.dev.
Both personal domains redirect old `/256tipsdev/*` URLs there. `assets/img/og/tips/` is kept only for cached social shares — do not
add to it.

The homepage loads the latest three entries from the public index at build
time via `_lib/tips.ts`. The index exposes tip numbers and dates in publication
order. Keep the offline fallback in `_data/tips.ts` usable without a checkout
of the other project.

### New Publication
Add a BibTeX entry to `_data/publications.bib`. The parser handles rendering automatically.

### New Data Page Entry
Edit the relevant YAML file in `_data/` and update the corresponding `.vto` template if new fields are added.

## Open Graph Social Cards

Per-page social-share cards (LinkedIn, X, iMessage previews) are wired through Lume's `metas` plugin via `_data.yml`. The home page has a purpose-built **1200×630** card at `assets/img/og/home.jpg`, rendered from a source HTML template at `_og/home.html`.

**If you change the home page hero (name, headshot, tagline), you MUST regenerate the OG card:**

```bash
deno task og
```

The task screenshots `_og/home.html` via headless Chrome (oversized to 1200×720 to work around Chrome's headless-mode chrome reservation), crops to 1200×630, and writes an optimized JPG. The source HTML is the source of truth — edit `_og/home.html` if the design needs to change, then re-run `deno task og` and commit the resulting JPG.

Other pages currently get the default fallback description and no image; to give one a custom card, set `thumbnail:` in its front matter (Lume's metas plugin maps this to `og:image`).

## Dependency Management

Lume, Lume CMS and ssx are pinned as jsDelivr URLs in `deno.json` (the Lume
version appears twice: `imports` and `lint.plugins`). `deno outdated` and
`deno update` do not track URL imports, so use Lume's upgrade command.

`deno.lock` is frozen, so it has to be regenerated explicitly after a bump:

```bash
cp deno.lock /tmp/deno.lock.before
deno run -P=lume --frozen=false lume/cli.ts upgrade   # rewrite the pins
rm deno.lock
deno run -P=lume --frozen=false lume/cli.ts           # build
deno test --frozen=false --allow-read --allow-env --allow-net
deno cache --frozen=false <lint.ts URL from deno.json>
python3 .github/compare-lockfiles.py /tmp/deno.lock.before deno.lock
```

Deleting the lockfile drops stale entries; the last command checks that no
dependency present in both the old and new lockfile changed its hash. Then
confirm `deno fmt --check`, `deno lint`, `deno task test` and
`deno task build` all pass against the frozen lockfile.

`.github/workflows/update-dependencies.yml` runs the same steps weekly and
opens a PR. GitHub disables scheduled workflows after 60 days without a
commit; re-enable with `gh workflow enable "Update Dependencies"`.
The workflow can only open its PR if the repo setting "Allow GitHub Actions
to create and approve pull requests" (Settings → Actions → General) is on.
Dependabot (`.github/dependabot.yml`) covers GitHub Actions versions.
