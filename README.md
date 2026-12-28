# ildar.dev

My personal website lives at [ildar.dev](https://ildar.dev/).
Links to [ildarakhmetov.com](https://ildarakhmetov.com/) redirect to the same
path on ildar.dev, including any query string.

This repo is public as part of "building in public" - feel free to browse the code or use it as inspiration for your own site!

## Tech Stack

Built with [Deno](https://deno.com/) and [Lume](https://lume.land/) static site generator:

- **Deno** - Modern JavaScript/TypeScript runtime
- **Lume** - Static site generator
- **Vento** - Templating engine
- **Tailwind CSS** - Styling
- **BibTeX** - Academic publications management

## What's Inside

- The three most recent articles from [256 Tips for Junior Devs](https://256tips.dev/)
- 📝 Blog with markdown posts
- 📚 Publications page (parsed from BibTeX)
- 💻 Programming projects showcase
- 🏃 Running log
- 🌍 Travel log
- 👨‍🏫 Teaching materials

## Project Structure

```
├── _config.ts          # Lume configuration
├── _data/              # YAML data files
├── _includes/          # Vento templates
├── _lib/               # Custom utilities (e.g., BibTeX parser)
├── assets/             # Static assets (images, etc.)
├── blog/               # Blog posts (markdown)
├── *.vto               # Page templates
├── styles.css          # Tailwind CSS styles
└── deno.json           # Deno configuration and tasks
```

## Development

Run `deno task serve` for local development and `deno task build` to generate
`_site/`. Run `deno task test` for the parser tests.

The homepage reads the latest semester from `_data/teaching.yaml` and selected
talks from `_data/talks.yaml`. The `featured` value is a unique fragment ID for
each selected talk. Use `short_title` for a shorter homepage title.

Each build refreshes the three tips from the public 256tips.dev index, which
includes the tip numbers omitted from RSS. If it cannot load or parse the index,
the build logs a warning and uses the saved entries in `_data/tips.ts`.

Manrope and Saira are self-hosted with their licenses in `assets/fonts/`.
After changing the homepage identity or speaker photo, update `_og/home.html`
and run `deno task og` to refresh the social preview.

## Blog Thumbnail Convention

- In blog post front matter, `thumbnail` should reference the original source image in `assets/img/blog/...`.
- The `/blog/` cards automatically generate optimized variants from this source (`avif`, `webp`, `jpg`) at responsive widths.
- Keep using the same `thumbnail` field; no extra thumbnail files are required in post metadata.

## License

See [LICENSE.md](LICENSE.md)
