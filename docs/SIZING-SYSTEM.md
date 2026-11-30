# Portfolio sizing system

**Updated:** 30 November 2026. This records the current implementation, not the unmodified Belonwus reference. See [TYPOGRAPHY-SYSTEM.md](TYPOGRAPHY-SYSTEM.md) for type roles.

## Sources of truth

- `styles/tokens.css`: typography, responsive font roles and font faces.
- `styles/foundations.css`: spacing, colours, content width, control geometry and motion.
- `styles/layout.css`: shared container and grid.
- `js/core/responsive.js` and `scripts/stylelint-sizing.mjs`: responsive queries and sizing constraints.

## Implemented geometry

The 4px base is `--spacing-unit: .25rem`. The primitive spacing scale `--s1` through `--s13` is .25, .5, .75, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8 and 10rem. At a 16px root these are 4, 8, 12, 16, 24, 32, 40, 48, 64, 80, 96, 128 and 160px.

| Semantic role | Nominal compact → wide |
| --- | --- |
| Outer gutter | 20–56px |
| Content maximum | 100rem |
| Grid gutter / supporting gap | 16–24px |
| Heading-to-content | 24–32px |
| Captions / controls | 12–16px |
| Card interior | 24–40px |
| Opening / subsection | 40–64px |
| Section gap | 64–96px |
| Major section break | 96–144px |
| Paragraph gap | 24px |
| Metadata / icon gap | 8px |
| Masthead height | 4.5rem / 6rem |
| Minimum control target | max(44px, 2.75rem) |
| Editorial reading measure | 65ch |

Use the semantic tokens rather than local competing scales. The fluid spacing intervals interpolate between 320 and 1440px. A section relationship has one spacing owner; avoid doubled margins.

## Responsive behavior

The shared container is `min(calc(100% - 2 * var(--page)), var(--content))`. The generic grid starts with four tracks, expands to eight at 48.0625em and twelve at 64em. The shared viewport queries distinguish compact (max-width 48em), desktop (min-width 48.0625em), extra-small (max-width 23.4375em), and small (max-width 26.5625em). Components may use their existing specialized geometry; do not infer a new global breakpoint from a component rule.

Root-relative rem sizes support text enlargement; em remains appropriate for relative component sizing and media queries. Percentages, ch, fr, viewport and container units are used where their semantics require them. Preserve the fitted-name exception and existing folder dimensions. Painting primitives are not a competing spacing system.

## Verification

Run sizing, typography and browser geometry checks at 320, 390, 768, 1024, 1440 and 1920px, both themes and enlarged text; also review actual zoom, reading measure and controls. The historical measured reference is retained in [BELONWUS-REFERENCE-AUDIT.md](BELONWUS-REFERENCE-AUDIT.md). Do not resize the site to match the reference measurements.
