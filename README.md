# rozariyomartin.me

Source for [rozariyomartin.me](https://rozariyomartin.me) — Martin Rozariyo's
portfolio.

Next.js 16, App Router, statically exported to GitHub Pages. No database, no
CMS: every fact on the site lives in `src/data/`.

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export -> ./out
npm run lint
npm run writeups   # regenerate src/data/writeups.json from content/writeups
```

`npm run build` writes a static site to `./out`, which is what the deploy
workflow uploads. It is not served by `next start`; use any static file server
against `./out` to check a build locally.

## Layout

```
content/writeups/     vendored markdown, copied verbatim from the writeup repos
scripts/              build-time generators
src/app/              routes: / and /writeups/[slug]
src/components/       sections and chrome (nav, rail, cursor, preloader)
src/components/visuals/  canvas and SVG visualisations
src/data/content.ts   every fact on the site
src/data/writeups.json  generated — do not edit by hand
src/lib/bus.ts        single rAF tick bus shared by all animation
```

## Writeups

The 18 markdown writeups in `content/writeups/` are the originals from
`CTF_Writeups` and `L3m0nCTF2025-Writeups`. They are converted to sanitised
HTML by `scripts/generate-writeups.mjs`, which also strips anything executable —
no `<script>`, `<iframe>`, `<form>`, inline `on*` handlers or `javascript:`
URLs — before writing `src/data/writeups.json`. Edit the markdown, then run
`npm run writeups`.

Two further writeups (SecLeaf Q2 CTF 2026, RAMunchers CTF) are published on
Notion. Notion only serves that content to a logged-in browser session, so they
are listed with a link rather than reproduced here.

## Deploying

Pushes to `main` run `.github/workflows/pages.yml`: build the static export,
upload it as an artifact, deploy to GitHub Pages. The custom domain comes from
`CNAME` (also copied into `public/` so it lands in the export).

## Notes on the content

Nothing on this site is invented. CTF placements, ratings and writeup contents
come from CTFtime and the writeup repositories. Two L3m0nCTF challenges and
their solutions are credited as authored, because the writeups say so.