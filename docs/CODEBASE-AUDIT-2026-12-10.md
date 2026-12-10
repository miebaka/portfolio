# Codebase audit, 10 December 2026

Scope: whole repository at 456312f (static site, `api/contact.js`, build/test tooling, CI, docs).
Method: static review plus scripted reachability scans (JS imports, assets, exports, CSS classes). Node 22 was available but `esbuild` and `sharp` were not installable, so build-dependent suites (`build`, `site-integrity`, `seo-audit`, `visual-contract`, sizing/typography contract, Playwright, Lighthouse, `npm audit`) were **not** run. Nothing here is a penetration test.

## Fixed in this change

| Area | Change |
| --- | --- |
| Dead code | Deleted `js/core/footer-overflow.js` (never imported). Removed unused `navigateToCase` and `isCompactViewport`. |
| Stale comments | Removed Last.fm / listening-pill wording from `styles/portfolio-refinement.css` (feature retired 2026-11-26). |
| Rate limiting | `requestAddress` now prefers platform-set `x-vercel-forwarded-for` / `x-real-ip` over a caller-supplied `X-Forwarded-For`; added a unit test. |
| CI | `sync-google-docs.yml` aligned with other workflows (`checkout@v7`, `setup-node@v7`, Node from `.nvmrc`). Security job `dependency-review` renamed `dependency-audit` (it runs `npm audit`, not GitHub dependency review). Quality step no longer names retired "Geist Unified" typography. |
| Stale tests | `professional-evidence` and `project-folders` tests asserted retired copy, a removed About capability block, a non-existent `renderServiceFallbackMarkup`, and a hard-coded 3 published folders (now 4). Updated to current behaviour. |

Verified after the change (Node 22): security, contact-api, contact-form, contact-fallback, content-schema (except 6 that need `esbuild`), navigation, quality-of-life, cms-sync, motion-language, footer-markup, now-playing, professional-evidence, project-folders.

## Open: security

1. **P1 – Last.fm API key in Git history** (data/site-config.js at 3263e12, data/site.js at 096d7d6, per `SECURITY-AUDIT-FOLLOWUP-2026-11-26.md`). Treat as compromised: revoke at Last.fm and delete any remaining `LASTFM_API_KEY` Vercel env vars. Not re-verified here. History rewrite is a separate decision.
2. **Security workflow is permanently red by design**: `npm audit --audit-level=low` (all deps) blocks, and 20 dev-tool advisories (LHCI and transitives) are known. Keep the shipped-only gate blocking; report dev-tool advisories non-blockingly or upgrade LHCI so a real regression is not buried.
3. **Actions are pinned by tag, not commit SHA** (only gitleaks is digest-pinned). `sync-google-docs.yml` has `contents: write` + `id-token: write` and runs every 30 minutes, pushing to `main`; pin its actions by SHA.
4. **CSP `style-src 'unsafe-inline'`** exists only for `style="--i:…"`-style custom-property attributes emitted by `js/render/*` and prerendered HTML. Low risk (no inline script, `script-src 'self'`, `script-src-attr 'none'`), but could be removed by setting properties through CSSOM.
5. **HSTS** lacks `includeSubDomains`/`preload`. Consider once a custom domain replaces `*.vercel.app`.
6. `security workflow` uses `chmod 777` on the gitleaks report dir; use a dedicated uid or `chmod 1777`.

Confirmed good: every `innerHTML` sink interpolates through `esc`/`safeURL` or `textContent`; external links carry `rel="noopener noreferrer"`; contact API has strict origin allow-list, JSON-only, body cap, field validation with control-character rejection, HMAC-hashed rate-limit keys, fail-closed limiter, header-injection-safe subject; no runtime dependencies; `.env*` ignored.

## Open: stale or hidden code worth a decision

- `data/drafts.js` – exported `DRAFTS` is imported nowhere (documented as source-only). Delete it, or move it to `docs/`.
- **Dead CSS**: ~100 selectors in `styles/` have no match in HTML/JS/data (for example `.swiss-section-head`, `.site-nav__links`, `.experience-ledger*`, `.service-panel*`, `.editorial-grid`/`.editorial-col-*`, `.about-*`, `.closing-cta`, `.site-footer__start`, `.case-opening__statement`, `.service-journey__arrow`, `.home-close__email`, plus `.site-system-disabled` / `.design-audit-disabled` hooks). Several live in `tokens.css`, `pages-v4.css`, `components-v4.css`, `visitor-journey.css`. Not removed here because the CSS/typography contract tests need a build to verify; prune with the full suite available. `*-v4.css` filenames also encode history, not purpose.
- **Material Symbols**: the subset font, `@font-face` and `.material-symbols-outlined` rule ship, but no markup uses the class. Contract tests and docs currently *require* it (`site-integrity`, `visual-contract`, `DESIGN.md`). Decide whether to retire it and those assertions together.
- Unused-but-exported helpers kept: internal-only exports (`LIMIT`, `WINDOW_MS`, `renderFolderStack`, `readReadingPosition`, etc.) are harmless.
- Root `sitemap.xml` is hand-committed while `build-site.mjs` regenerates it; one source of truth would prevent drift.
- 23 e2e specs with overlapping intent (`portfolio-audit`, `portfolio-followup`, `portfolio-spacing-polish`, `ux-refinement`, `editorial-redesign` …) – consolidate once they pass.

## Open: quality and hygiene

- Documentation sprawl: seven design/spec Markdown files at the root plus 13 in `docs/`, several describing superseded work (Geist, Three.js water renderer, "Belonwus" reference studies). Archive or delete superseded ones; keep README, DESIGN, engineering-specification, TECH-DEBT.
- `.nvmrc` and `.node-version` duplicate each other; `lint:typography` is identical to `lint:css`.
- `engines.node` is `24.x`; this review ran on 22 and tests that need `esbuild`/`sharp` cannot run without `npm ci`.
- Repo weight: `assets/images/work` (16 MB originals) beside `optimized` (17 MB); several single files exceed 1.4 MB (`work/rivo/in-use.jpg`, `miebaka-glass-logo.png`, `miebaka-joshua-portrait.jpg`, `miebaka-joshua.webp`). Confirm each is still referenced or shrink.
- Baseline suites that failed before this change and still need a full environment to judge: `site-integrity` (32), `seo-audit` (4), `token-integrity` (2), `em-sizing` (2), `sizing-contract`, `typography-contract`, `visual-contract`, `case-study` (all depend on `dist/` or `sharp`).

## Visual polish pass (Hallmark polish depth)

Depth chosen by the owner: **polish**, keeping the folder stacks and the dot-matrix signature. Hallmark's linter went from 38 FAIL to 28 FAIL.

Changed: image-bearing grid tracks use `minmax(0, 1fr)` (About, case pages, Experiments, mobile footer); `.media-inspector` no longer uses `100vw`; the no-JS Experiments page uses `100svh`; the "next case" label is sentence case instead of uppercase; images no longer scale on hover (the link carries the feedback); the About headline column is wider (22ch instead of 16ch), so the headline sets in three lines instead of four beside the portrait; the Experiments hint is three spans instead of a middle-dot string.

Left on purpose (waived or owner-locked):
- `print.css` colour literals: print is black on white by design.
- Inline project colours on folders and case covers come from `data/projects.js`: the authentic project colours DESIGN.md requires.
- `home-profile` keeps `repeat(12, 1fr)` because `site-integrity.test.mjs` asserts it.
- "Selected work" eyebrow on Work, "unlocking" and rebuttal cadence in the two essays, and straight quotes inside case-study data: authored copy, which DESIGN.md says not to rewrite; the Google Docs sync would also overwrite quote changes.
- Pure-white ink on dark surfaces (`--ref-white`, 119 REFLEX 7b findings) and zero-chroma neutrals: a token-level change that needs the token and contrast tests run.
- Layout pile-up: the About hero is declared in five files (`pages-v4`, `portfolio-refinement`, `visitor-journey`, `tokens`, plus `.site-system-disabled` and `.design-audit-disabled` guards that match no markup). Consolidating them into one rule set is the next worthwhile cleanup, but needs the Playwright suite to verify.
