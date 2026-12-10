> **Historical reference — reviewed 30 November 2026.** The measurements, experiments and decisions below record their original date, not the current production contract. For implementation, follow the current governing decision at the top of [DESIGN.md](DESIGN.md), [typography](docs/TYPOGRAPHY-SYSTEM.md), [sizing](docs/SIZING-SYSTEM.md) and [motion](MOTION-LANGUAGE.md). The live text family is Overused Grotesk (400/600); colour follows the OS, the homepage uses a native CSS gradient, and the footer uses theme-specific coral interaction ink. Do not restore retired water, font, navigation, Evidence or folder experiments from these notes. Historical observations are not new implementation requests.

# EDITORIAL DESIGN SYSTEM — NOVEMBER 2026

> **Status (22 November):** Reference and grid research. Current implementation is governed by the latest decisions in [DESIGN.md](DESIGN.md), [engineering-specification.md](engineering-specification.md), and [docs/TYPOGRAPHY-SYSTEM.md](docs/TYPOGRAPHY-SYSTEM.md). The historical embossed signature and centered nav have been replaced by the interactive dot matrix and centered Index.

## Source study

For Living: https://www.for-living.it/ (inspected with Firecrawl, live DOM and computed styles on November 20, 2026).

Measured from a ~1905px desktop viewport (these are *reference measurements*, not copied website CSS):

| Role | Font used on reference | Measured size | Leading | New portfolio role |
|---|---|---:|---:|---|
| Main headline | PP Fragment | 81px | 89.1px (1.1) | Geist Sans / display XXL |
| Section heading | PP Fragment | 54px | 59.4px (1.1) | Geist Sans / display L |
| Paragraph | Instrument Sans | 18px | 27px (1.5) | Geist Sans / body M |
| Navigation | Instrument Sans | 18px | 27px | Geist Mono / navigational labels |
| Handwritten accent | Adobe Handwriting Ernie | 22.5–24.75px | 19.8–36px | Existing personal script SVG, not a substitute typeface |

Reference centered nav measured 771.02 × 63px on a 1905px viewport; its centered inner group sits 18px from the top. That is a proportional reference—not a reason to hard-code a 771px pill on a 390px phone.

The original reference footer is about 742px tall on the measured desktop and uses a large embossed SVG (directional drop shadows and opposing inner highlights). This remains reference evidence, **not** a current footer instruction: the portfolio uses its original script SVG as an interactive, accessible dot matrix with a static dotted fallback, rather than an embossed surface.

## Historical proposed type roles

- **Headline/display:** Geist Sans, 400. Use the shared sans-serif family with responsive display sizes, disciplined leading, and tracking rather than a separate serif face.
- **Body:** Geist Sans, regular 400 and semibold 600, 1.5–1.65 line height.
- **Metadata/labels/navigation:** Geist Mono regular 400 and semibold 600, 0.69–0.875rem, uppercase where appropriate.
- Fonts sourced from Vercel's official `geist@1.9.2` distribution, using pinned WOFF2 URLs. The intended complete font family roles always include accessible system fallbacks.
- Typography is driven by semantic tokens, not multiple per-page hard-coded font families.
- Preserved uppercase display behavior from the existing system; no forced uppercase for essays or normal body paragraphs.

## Historical grid proposal

An authored **12-column, 24px baseline editorial grid** (an 8px micro-row system), reduced to 8 columns for tablets and 4 for phones.

| Size | Columns | Edge margin | Gutter | Content width |
|---|---:|---|---|---|
| Desktop ≥ 992px | 12 | clamp(20px,4.667vw,84px) | clamp(14px,1.5vw,24px) | max 1600px |
| Tablet 768–991px | 8 | responsive | responsive | page width |
| Mobile below 768px | 4 | 20px | 14–24px | page width |

Composition archetypes:
1. **Lead spread** — large sans-serif headline and quiet mono location labels. Centered headline when appropriate, not uniformly center-aligned prose.
2. **Asymmetric portrait editorial** — copy occupying 6/12 columns and portrait 4/12, with a planned one-column negative space interval.
3. **Work and project indices** — Home keeps typographic project rows with image treatment. The separate Work archive uses full-width physical folders, number-only third-cut tabs, five blank sheets, and title-only front covers.
4. **Case-study gallery** — alternating 7+5, 6+6, and full-span image modules, preserving reading order and author-supplied image aspect ratios.
5. **Long-form** — 7-column readable 60–68ch measure, supporting a 3-column sticky chapter index on desktop; no cramped sidebar on phone.
6. **Footer** — 7/5 statement/navigation spread above the original script rendered as an interactive dot matrix, with a static dotted no-JavaScript fallback. Contrast and spacing remain tied to `--paper` and `--ink`.

References examined: Clemson University magazine grid guidance, Design Instruction's editorial baseline/grid system, Affinity's grid guidance, and contemporary editorial spread patterns. The goal is disciplined asymmetry rather than decorative complexity.

## Retired water / light transport proposal

The GPU solver remains a persistent *2.5D water-surface simulation*; it is not incorrectly claimed to be volumetric fluid dynamics.

- **High-noon mode:** directional sunlight near the surface normal, high caustic transmission through shallow water, clear blue-green water and bright white specular accents.
- **Full-moon mode:** colder and substantially weaker transmitted light, darker depth tint, more focused silver specular glints, cooler sky reflection.
- The fragment shader now estimates angle-dependent Fresnel reflection separately from refracted caustic intensity. Theme controls the lighting environment rather than merely adding a dark overlay.
- GPU detection, reduced-motion and software fallback remain mandatory for performance.

## Historical acceptance checks (superseded)

- Confirm all page headings use Geist Sans, bodies use Geist Sans, labels use Geist Mono; ensure external font files actually resolve, or system fallbacks are clearly disclosed.
- Check the logo-left, mathematically centered Index and right-side liquid theme toggle without overflow; verify fullscreen Index, keyboard Escape and no-JavaScript navigation.
- Compare light/dark footer colors, dotted SVG fallback and pointer/touch/keyboard ripples; verify every HTML route preserves working footer links.
- Validate work/case/writing/contact layouts across mobile 390px, tablet 768px and desktop 1440px, including keyboard focus and 200% zoom.
- Run Node.js 24 quality workflow, browser tests, accessibility and Lighthouse performance before release.

**Sources:** https://www.for-living.it/ ; https://vercel.com/font ; https://www.clemson.edu/brand/design-elements/grid-systems.html ; https://designinstruction.info/Editorial-Design/grids.html ; https://www.affinity.studio/blog/grid-design-for-editorial-and-web-layouts
