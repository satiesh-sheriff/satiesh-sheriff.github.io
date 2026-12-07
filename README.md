# Personal site

Astro, static, no tracking. Pages: home, Thoughts (markdown posts), Work (graph), Clients, About.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static files in dist/
```

## Editing

- **A new post:** add `src/content/thoughts/<slug>.md` with `title`, `description`, optional `date`, `series`, `seriesNumber`, `draft`.
- **A new piece of work:** add an entry to `src/data/work.json`. Its tools, problems, industry and who-it-helped become linked nodes on `/work`.
- **Your photo:** put it at `public/images/me.jpg` and change `photo` at the top of `src/pages/about.astro`.
- **Email / LinkedIn:** set in `src/layouts/Base.astro` and the CTA lines.
- **Domain:** set `site` in `astro.config.mjs`.

Fonts: Gloock (headings), Newsreader (text), Familjen Grotesk (labels), self-hosted via Fontsource.
