# Miebaka Joshua: portfolio

Static portfolio for a brand and visual designer in Lagos. Live at <https://miebaka-portfolio.vercel.app/>.

A zero-dependency Node generator in `src/` writes the whole site to `dist/`. There is no framework, no bundler and no runtime renderer: pages arrive as finished HTML, and a dozen small scripts add behaviour.

## Run it

```sh
npm run dev      # build, then serve dist/ at http://localhost:4000
npm run build    # validate content, then write dist/
npm test         # unit tests, build, integrity and static accessibility checks
npm run check:browser   # real-browser checks: needs Chrome and `npm ci`
npm run build:social    # link-preview images, after changing a headline, cover or palette
npm run build:icons     # app icons, after changing the logo
```

Node 24 (see `.nvmrc`). Building and `npm test` need no installs. `check:browser` needs `playwright-core` (dev dependency) and a Chrome or Chromium; set `CHROME_PATH` if it is not found. Image optimisation needs `sharp`.

## Layout

```
data/         authored content: projects, case studies and their presentation, services, writing, clients, navigation
src/
  build.mjs   generator: renders pages, concatenates CSS, hashes and copies assets, writes the sitemap and essay feed
  layout.mjs  head, masthead, Index dialog, footer
  pages/      one module per page type (home, work, case, about, info, essays, experiments)
  components/ rack, services, clients, ledger, writing list, responsive pictures
  content/    meta.json (per-page SEO and JSON-LD) and the two essay bodies
  styles/     tokens, base, components, pages -> dist/styles/main.<hash>.css
  js/         behaviour modules -> dist/js/<hash>/; ramp.js is the gradient maths
public/       robots.txt, llms.txt, manifest.webmanifest
assets/       images, fonts, experiments
api/          contact endpoint (Vercel function)
scripts/      content validation, image optimisation, dev server, integrity tests
```

## Editing

- **Copy and facts:** edit `data/`. `npm run build` validates it first.
- **A page's title, description or structured data:** `src/content/meta.json`.
- **Layout or markup:** the page module in `src/pages/`.
- **Styles:** `src/styles/`. Colours and sizes come from `tokens.css`.
- **New case study:** add the project and case study to `data/`, its title and description to `src/content/meta.json`, run `npm run build:social`, then build. The build stops and says what is missing. Colours come from the project's `tone` unless `data/case-presentation.js` sets them. The page, rack folder, sitemap entry and next-project link follow.
- **New essay:** add the entry to `data/writing.js`, the body to `src/content/essays/`, and the title and description to `meta.json`.
- **Images:** drop the original in `assets/images/`, register it in `scripts/optimize-images.mjs`, run `npm run optimize:images` (needs `sharp`). Add `-- --force` after replacing an existing original. Experiments need no registering.
- **CV:** add the file and set `cv` in `data/site-config.js`; every "Request my CV" link becomes a download.

## Contact form

`api/contact.js` sends mail through Resend with a keyed, rate-limited, honeypotted endpoint. If the six environment variables in `scripts/contact-config.mjs` are missing on Vercel, the build switches the form to an email draft instead of advertising delivery it cannot do. Never commit keys.

## Deploy

Vercel runs `npm run build` and serves `dist/`. Headers, redirects and the CSP are in `vercel.json`. Scripts and styles have content-hashed URLs and are cached for a year; pages always revalidate. The CSP allows only same-origin scripts, so there are no inline scripts anywhere.

See [DESIGN.md](DESIGN.md) for what is locked and [CHANGELOG.md](CHANGELOG.md) for history.
