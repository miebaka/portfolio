# Changelog

## 2026-12-29: rack and services inside the page margins

- The folder rack and the services accordion, side by side and stacked, now share the left and right margins of the rest of the page, with rounded outer corners.

## 2026-12-29: services accordion, fullscreen rack and reveals

- Page transitions: clip reveal replaces the diagonal sweep. A project opens out of the cover that was chosen.
- Folder rack: the drawer fills the screen edge to edge. An open folder reads as its own page, with a display title, the idea, the deliverables already listed in the case study, and a larger cover. Tablets now get the stacked tray, whose folders were slivers before.
- Services: a fullscreen accordion of five numbered panels with display titles and large plates. Each panel now also shows who the service fits, copy already written in `data/services.js`.
- Index: reveal navigation. The page is cut back to uncover links that were lying under it, instead of a drawer sliding over.
- Fixed: after Escape or Close, the Index kept the keyboard and blocked the page for 0.6s. It now lets go at once, and the four failing browser checks pass unchanged.
- Fixed: some page changes showed a blank screen in Chrome instead of the transition, an older fault. Everything on the page now holds still while pages change.
- Fixed: the masthead jumped instead of moving with the page when the Index opened.

## 2026-12-29: visual polish

No authored copy changed. The hero layout is untouched.

- Services: the drawn icons and pill tags are gone. Each service now shows a plate from the case study its link opens (`evidenceImage` in `data/services.js`), and the whole row is the link.
- Colour: the page gradient holds its deep and pale ends longer and crosses the mid-tones faster, on every page. AA is still proven at every scroll position.
- Home: the method reads as heading and ruled steps, like About. The arrow badges no longer cover the artwork under Beyond client work.
- About: the statement and portrait share the first screen.
- Case studies: the next project's cover has no bars at its sides, chapters without images close sooner, and captions read "Plate 01".
- Folder rack: an open folder shows its whole cover on the folder paper, without dark bars around it. Changed at the owner's request.
- Fixed: Index links typed in their own sizes, which failed `npm test`.

## 2026-12-24: footer line

- The footer on every page now closes with the same line as Home: "Let’s make your next good idea work".

## 2026-12-24: one system on every page

No copy changed.

- Type: eleven sizes became seven, plus the closing call. Each size has one job, one tracking and one leading. Page titles on Experiments and section headings on Privacy and Accessibility now match every other page.
- Colour: buttons, text and footer share the page's own deep colour instead of mixing it with pure black. The image viewer takes the project's colour.
- Case studies read down one axis. Privacy and Accessibility use the same ruled rows as Process and About.
- Fixed: the About opening was squeezed into slivers on phones; image-viewer captions ran the plate number into the title; a service icon touched its text on phones.
- Touch targets: the logo and every standalone link are at least 44px.
- Tablets: the Index view button no longer covers the Work heading.
- 24 unused colour tokens removed. A test now rejects typed-in sizes, tracking, leading, corners and hex colours.
- Git history rewritten to remove a revoked API key. Commit IDs changed; the files did not.

## 2026-12-24: simpler home, tighter type

- Hero: one size larger, a one-line introduction by name, and a single action. Contact stays in the masthead.
- Home: the full-size project images under the folders are gone, as are the descriptions under Visual Experiments and Essays.
- Type: tighter tracking everywhere, one smaller size for every section heading, headings on one line where they fit, no closing full stops, and more space between a heading and its content.
- Service sheets: the last one no longer slides over the other titles. All five leave the screen together.
- Closing call: set on two lines, with its text and button on the same left edge.
- Social cards regenerated from the new headlines.

## 2026-12-24: copy edit

- Every page cut to what it needs: about 10,000 words became 6,000, essays included. Images, sources and links kept. The Nike essay lost its year-by-year share falls and the second Elliott Hill quote.
- Each case study states once what is proposed or unproduced, instead of in every chapter.
- Removed sections that repeated the navigation or the footer: the closers on Work, Experiments and About, and the second call to action on Home and Contact.
- Privacy: now says that Kiki-Joshua's images also load from Behance in the project folders, and that an unfinished message is kept for the browser session.
- Tests: every stylesheet must close each block it opens.

## 2026-12-24: layout and type rebuild

The home hero is unchanged, and so is the copy apart from the removed "gap" section. Everything else was laid out again.

Changed
- One twelve-column grid with two reading axes on every page, and a type scale with real distance between its steps.
- Home: the "gap" section was removed at the owner's request, so the work follows the hero directly. Project images run at full size. Service cards are sheets that stack. The closing call now closes the page.
- Folder rack: open folders show the project cover. Layout is CSS only. Small screens get a stacked tray instead of a sideways scroller. The index view no longer inherits the folder seam, and Kiki-Joshua shows its real cover.
- Case studies: full-bleed covers, a sticky chapter bar in place of the side rail, images at full content width.
- About, Process, Contact, Essays, Experiments, legal pages and footer follow the same grid.

Fixed
- The background blooms showed a hard diagonal edge as their layer rotated.
- The "Motion" label was invisible in the footer until the end of the page.
- Six image masters were damaged by an export that flattened transparency. ChopBox logo lockups, packaging and apron were cleaned from the original pixels. The ChopBox palette and DM Sans specimen were set again from the values and characters in the damaged files. Two Rivo tints that had snapped to web-safe colours are back on the even 20% steps.

## 2026-12-23: work first, and repairs

Fixed
- About: the biography was squeezed into a 12rem column on desktop, and role and description printed over each other on phones. Section headings are visible again, so work and volunteering can be told apart.
- First paint: pages flashed the plain theme before the gradient script loaded. The first frame is now in the HTML.
- `npm test` failed on every fresh checkout (and so in CI) because one test read `dist/` before the build.
- The motion choice could not be reached on desktop. It is now in every footer, and "Full" overrides a device set to reduce.
- The saved-draft row in the contact form had no styles. Printing a case study now waits for its images and uses black on white.
- The Google Docs sync script imported a renderer deleted in the rebuild. It now uses the generator.
- Privacy and accessibility pages described fonts and a hero signature the site no longer uses.

Changed
- Case studies show each chapter's images with that chapter. The hero is no longer shown twice, and the next project shows its cover.
- Home shows five real project images after the folders. Client logos moved up; service cards form a two-and-three grid.
- Essays have a contents rail and an RSS feed. Every page has its own link-preview image; the site has app icons.
- Scripts and styles have content-hashed URLs cached for a year. Unused modules are no longer published.

Removed: unused Overused Grotesk and Material Symbols font files.

## 2026-12-12: full rebuild

- Replaced the hand-written HTML, runtime renderers and 23 CSS files (297 KB) with a zero-dependency generator (`src/`). Pages are finished HTML; CSS is 4 files, about 38 KB minified; scripts are small ES modules.
- Kept the dot-matrix signature, the folder rack and the gradient hero. The rack was rebuilt earlier the same week to open one portrait folder at a time.
- Removed: Community page, page loader, reading-position memory, section permalinks, route-transition script (now CSS `@view-transition`), DOM contract checker, Material Symbols font.
- Case studies, essays and static pages are generated from `data/` and `src/content/`. The sitemap comes from the route registry.
- Tests: replaced the markup-coupled unit, CSS-contract and Playwright suites with `scripts/site-integrity.test.mjs` (links, anchors, structure, sitemap, no inline script). Content, contact, security and SEO tests kept.
- Review fixes: the logo now shows in dark mode; long case titles wrap and fit instead of clipping.
- Added `scripts/a11y-static.test.mjs` (WCAG contrast computed from the real tokens, heading order, accessible names, labels, aria references, unique ids, alt text, skip link) and `scripts/browser-check.mjs` (14 pages x 4 widths x 2 themes: sideways scroll, content outside the viewport, 24px targets, broken images, console errors; keyboard, focus rings, Index dialog, rack, form errors, reduced motion). The browser check is run by CI.
- Trimmed dev tooling to `playwright-core` and `sharp`; removed Playwright Test, Lighthouse CI, axe, htmlhint, stylelint, prettier, esbuild, their configs and the typography workflow. The Quality workflow now runs `npm test` and the browser check.
- Not run: Lighthouse (removed), Vercel preview.

## 2026-11-30 — Current implementation and documentation reconciliation

- Restored the native vertical theme-sensitive gradient after reverting the diagonal 32-stop experiment; retained ambient motion, existing layout and fitted heading.
- Restored the footer's theme-specific coral interaction ink and retained spring/ripple motion.
- Deleted the standalone case-study Evidence block and its proof data/controller/styles; preserved authored chapters.
- Removed obsolete listening-widget and manual theme-picker styles; repaired selected outdated test expectations.
- Removed surname-specific typography overrides; both homepage name spans inherit the same semibold type treatment and fitted sizing.
- Added a report-only rendered typography audit across 18 routes, six viewport widths, both themes and enlarged text.
- Updated active documentation and marked historical reference studies as superseded. Documentation changes do not change the website's visual implementation.
- Verification: typography gates and 13 homepage browser tests passed; 18 route audit tests ran with reported findings requiring review. Broader quality remains failing; no full release sign-off claimed.

## 2026-11-22 — PR #49, regression repair (in review)

- Preserve the approved Three.js water renderer while avoiding forced probe context loss; recover a visible fallback after GPU context loss.
- Overlap letter-file Work folders and homepage service cards with native links and sticky scrolling.
- Reintroduce a genuine server-backed Last.fm listening pill after the logo; invert the central Index button against the page theme; no hard-coded song or exposed API key.
- Remove three unwanted footer phrases and enlarge the interactive dot matrix.
- Fix the previously invisible PR #46 case-study headings and descriptors and repair old fallback chapter fragments.
- Add targeted unit and browser regressions; verify on the PR rather than merging untested changes.

## 2026-11-22 — PR #48, folder realism and verified cleanup

### Changed
- Rebuilt Work as full-width, physical letter-file folders (47:38), with third-cut numbered tabs, five blank paper layers, real cardstock edges and more restrained surface shading; preserved native links, dark/light themes and no-JavaScript fallbacks.
- Reconciled the README, engineering contract and active design studies with the current code, build budgets, privacy disclosures and release requirements.
- Corrected the documented `CONTACT_ALLOWED_ORIGINS` example to the canonical Vercel host.

### Removed
- Deleted an unreachable Last.fm browser widget, serverless route and its styles/configuration; removed dead dependent color tokens.
- Deleted unused Archivo, Finlandica and Host Grotesk font binaries/licences, superseded 3D cabinet research notes, obsolete navigation/embossed-footer CSS, and a redundant mail wrapper.

### Verification
- On cleanup baseline commit `11c02137`: typography and quality checks succeeded; **240 Playwright executions passed with zero skips**, CSS budgets passed, Lighthouse completed and the shipped dependency audit found zero vulnerabilities.
- A final SHA-matched Vercel preview, real-device accessibility/performance review and live contact delivery remain release checks, not implied by CI.

## 2026-11-18

- Consolidated design tokens into `styles/foundations.css` and retired `styles/tokens.css`; 22 of its 30 tokens had no consumers.
- Removed 43 further dead tokens and merged ten synonym aliases (`--bg`, `--text`, `--primary`, …) onto the names the CSS actually uses. Root tokens 208 → 130; every surviving value is unchanged in light, dark-media and dark-attribute modes.
- Defined the missing `--s5` spacing step used by the menu overlay, and pointed the Work/Essays archive rows at `--line`, `--ink` and `--muted` instead of three undefined `--home-shader-*` properties.
- Removed dead `.about-annotations` and `.experiment-object` rules.
- Added `scripts/token-integrity.test.mjs` so an undefined or dead token, or drift between the two dark blocks, fails the build.
- Removed `audit/`, `docs/`, `specs/`, `.claude/` and `.impeccable/` and the documentation-registry workflow that depended on them.

## 2026-11-16

- Replaced the tentative “Senior-leaning” label with a direct brand and marketing design position.
- Reframed the homepage around turning complicated briefs into clear, usable brands and campaigns.
- Replaced the five-card process pitch with a concise current-practice proof section grounded in the confirmed Rise role and six-team context.

## 2026-11-13

- Shipped Hedvig Letters Serif for editorial display type and Finlandica Text for body, navigation and interface copy.
- Unified the public destination names as Work, About, Experiments, Essays and Contact from the shared route registry.
- Replaced the Work index's narrow thumbnail triptychs with one deliberately cropped project image per case.
- Removed the 404 page's decorative Three.js field and retained its static identity mark.
- Restored Behance to the rendered footer and aligned ChopBox naming across every project view.

## 2026-11-11

- Rebuilt the typography foundation around Ogaranya for display and Atkinson Hyperlegible Next for all supporting text.
- Added the Tabs design-system typography and button tokens as reusable CSS custom properties.
- Reworked Work cards into a consistent 48px inset with one aligned title, rule, description, year and fixed-ratio cover.
- Replaced the ambiguous Pull/Print control with an accessible Print/Screen segmented switch.
- Added a clear active navigation underline and a restrained 280ms blur-and-fade card reveal with reduced-motion and no-JavaScript fallbacks.
- Reduced the space above the first project so selected work appears within the opening viewport.

## [1.2.2] - 2026-10-24

### Changed
- Rebuilt Experiments as an art-only spatial field with a denser editorial composition, direct two-axis panning, drag momentum, responsive framing and keyboard navigation.
- Removed every visible interface label from Experiments except “Drag or Scroll To Explore,” while retaining accessible artwork names.
- Replaced the unowned `miebaka.design` metadata with the public `miebaka-portfolio.vercel.app` host and documented the ownership constraint.

### Fixed
- Scoped navigation and heading integrity rules to allow the intentionally immersive Experiments shell without runtime contract warnings.

## [1.2.1] - 2026-10-24

### Changed
- Added a checked critical-document workflow and replaced the stale engineering archive with the current implementation contract.
- Converted Experiment artwork from oversized PNGs to high-quality WebP assets, cutting their combined transfer size by more than 90%.
- Made Vercel the single deployment configuration and tightened the production allow-list.

### Removed
- Removed historical reports, exported mockups, publication tooling, superseded plans, unused fonts, unreferenced image variants, generated vendor files and dead collection code.
- Untracked local design working files while preserving the owner's files outside Git.

## [1.2.0] - 2026-10-23

### Added
- Added an Oyin-inspired, focus-trapped full-screen mobile Index and a persistent five-item mobile bottom navigation.
- Added a full-viewport Experiments spatial archive with drag, wheel, arrow-key and tab navigation for image and video work.
- Added a dedicated `assets/experiments/` source folder and build-time manifest generator with optional metadata overrides.

### Changed
- Standardized global navigation as Work, About, Experiments, Essays and Contact across mastheads, footers and no-JavaScript fallbacks.
- Renamed the public Explorations destination to Experiments and Writing to Essays while retaining stable file URLs.
- Updated the build and development commands to generate the Experiments manifest before serving or publishing.

### Fixed
- Preserved safe-area spacing, visible current-page state and accessible labels in the mobile bottom navigation.
- Kept the Experiments canvas readable in both themes and exposed a truthful empty state before owner assets are added.
- Kept source and built footer fallbacks aligned with the five approved destinations when JavaScript is unavailable.
- Validated experiment metadata during builds, encoded media filenames safely and removed false button semantics from non-linked images.

## [1.1.3] - 2026-10-11

### Fixed
- Restored the footer's Based in and Social information inside the current horizontal information architecture.
- Standardized every primary action on the contact form's single `.btn` interaction contract.
- Added safe-area, mobile viewport, touch, form zoom, compact navigation, and narrow-screen layout safeguards across every route.

### Refactored
- Removed the empty global kinetic initializer and retired primary-button modifier markup.
- Added regression coverage for footer content, scheme-aware browser colours, mobile viewport behavior, safe areas, and button ownership.

## [1.1.2] - 2026-09-22

### Added
- Added a clear role-first availability line, print and production design services, and authorship details for every published case study.
- Added a production build that emits complete case-study HTML and validates public links, assets, metadata, CSP hashes, and sitemap integrity.

### Changed
- Made remote roles the primary conversion path while retaining selected independent projects as a secondary offer.
- Differentiated the homepage project index from the cinematic Work page and improved project identification, service-page rhythm, mobile touch targets, logo balance, and Now Playing restraint.
- Rewrote generic experience and case-study copy with clearer responsibilities, constraints, decisions, and delivered scope.
- Bundled production CSS and restricted deployment output to referenced imagery, fonts, published writing, and active JavaScript modules.

### Fixed
- Preserved useful navigation and project links when JavaScript fails, removed inaccurate sitemap dates, and kept the production CSP synchronized with the shared theme bootstrap.

### Removed
- Removed unpublished Poster A Week content from production, placeholder testimonials, decorative pseudo-metrics, obsolete reveal and scene systems, unused Three.js code, and other dead runtime assets.

## [1.1.1] - 2026-09-16

### Fixed
- Restored the About biography to its readable responsive portrait-and-copy layout and removed the rejected perspective crawl.
- Made project navigation single-flight, immediate for keyboard users, and capped pointer transitions at 420ms.
- Prevented intentional full-bleed homepage artwork from creating a horizontal document scroll range.
- Completed sitemap coverage for Services, Contact, Playground, and both writing articles.
- Replaced year-long immutable caching on stable asset filenames with bounded revalidation.
- Clarified that the contact form opens the visitor's local email application.
- Upgraded Sharp to 0.35.4, resolving the current high-severity development dependency advisory.

### Refactored
- Gated page behaviours by actual page/feature presence and isolated initializer failures so optional enhancements cannot stop unrelated UI.
- Removed the Three.js snake page-transition implementation and its stylesheet.

## [1.1.0] - 2026-07-02

### Fixed
- 404.html: dark-theme persistence now applied on the error page (prevented flash of light mode for users with dark mode saved)
- 404.html: added missing `librebaskerville-regular.woff2` preload (matches all other pages)
- about.html, contact.html: `mailto:` href added as baseline on email links (works without JS)
- index.html: `hero-noir__media-label` span is now `hidden` before JS runs (prevents raw placeholder text flash)
- work cards: `kiki-joshua-notepad` and `kigoma-hotels` no longer link to non-existent pages (`caseReady: false` guard)
- data/site.js: removed placeholder testimonial content and Rivo outcome placeholder note from live site data

### Changed
- All pages: added `twitter:image:alt` meta tag (accessibility for Twitter/X card images)
- writing pages: added `og:image:alt`; article dates now use semantic `<time>` elements
- work/ case pages: removed stale `data-nav-theme="dark"` (case pages use paper background, not dark hero)
- playground.html: removed empty "Design explorations" section (static placeholder, no content)
- about.html: added `aria-label="Mission"` to mission section landmark

### Refactored
- js/core/menu.js: removed dead `.site-menu__cta` selector (class never rendered)
- js/render/footer.js, js/render/writing.js: `rel="noopener noreferrer"` on all `target="_blank"` links
- data/site.js: `city` and `timezone` fields annotated as reserved for planned nav clock feature
