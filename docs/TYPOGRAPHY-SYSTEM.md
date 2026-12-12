# Unified portfolio typography

**Updated:** 12 December 2026  
**Authority:** `styles/tokens.css` and the latest owner-approved decisions in [DESIGN.md](../DESIGN.md).  
**Status:** Current implementation contract; not a proposal to resize the website.

## Typeface and ownership

All typography CSS belongs in `styles/tokens.css`, imported once after the structural styles in the `typography` cascade layer of `styles/main.css`. Overused Grotesk Regular (400) and Semibold (600) are the only text faces; Material Symbols Outlined is the icon face. Use self-hosted fonts, swap and the existing fallback stack. Do not synthesize intermediate weights or add page-specific type scales.

## Canonical sizes

The implemented Belonwus-informed scale uses root-relative `rem`. Values below assume the normal 16px root. Desktop starts at `48.0625em` (769px at the default browser font size).

| Token | Compact | Desktop | Purpose |
| --- | --- | --- | --- |
| `--type-body` | 1rem (16px) | 1rem (16px) | Body |
| `--type-label` | body | body | Labels and metadata |
| `--type-caption` | body | body | Captions |
| `--type-body-lg` | 1.125rem | 1.125rem | Longer copy |
| `--type-input` | 1rem | 1rem | Inputs and fixed readable UI text |
| `--type-heading-sm` | body | body | Smaller headings |
| `--type-heading-lg` | 1.5rem (24px) | 2rem (32px) | Primary editorial headings |
| `--type-heading-md` | heading-lg | heading-lg | Section headings |
| `--type-lead` | heading-lg | heading-lg | Lead copy |
| `--type-record` | 1.375rem | 1.375rem | Existing token; not a listening-widget requirement |
| `--type-name` | clamp(1.5rem, calc((100vw - 2 * var(--page)) * .1325), 19rem) | same | Fitted display name |
| `--type-signature` | clamp(2rem, 5vw, 4.5rem) | same | Decorative signature |
| `--type-signature-vw` | 5vw | 5vw | Signature geometry |
| `--type-signature-wide-vw` | 5.8vw | 5.8vw | Wide signature geometry |
| `--type-inline-mark` | .35em | .35em | Proportional ornament |
| `--type-display-xl` | clamp(2.5rem, 6.2vw, 6rem) | same | Interior display headlines |
| `--type-display-lg` | clamp(2rem, 4vw, 3.75rem) | same | About and essay headlines |
| `--type-display-md` | clamp(1.625rem, 2.6vw, 2.5rem) | same | Case chapter headings and editorial leads |

Do not replace these values with the older Knowhere scale or impose its retired 3em ceiling on the fitted display name. Print-specific type rules remain in the same stylesheet.

## Leading and tracking

| Role | Value |
| --- | --- |
| Tight leading | 1.25 |
| Heading leading | 1.15 |
| UI leading | 1.3 |
| Body leading | 1.5 |
| Reading leading | 1.6 |
| Introduction leading | 1.35 |
| Metadata leading | 1.4 |
| Display leading | 1.02 |
| Display tracking | -.035em |
| Tight / heading tracking | -.015em |
| Normal tracking | 0 |
| UI / label tracking | -.005em |
| Wide label tracking | .08em |

Preserve existing authored casing and semantic uppercase labels where specified. Do not globally change text case, weight, size or spacing to match a reference.

## Approved display exception

The homepage H1 and case covers use Overused Grotesk Semibold, .96 leading and -.055em tracking. The title-fitting controller in `js/main.js` measures the live text and fits it to 98.5% of the available heading width. The homepage name is now the handwritten dot-matrix signature with its semantic H1 and static mask fallback. Case covers retain the fitted text title and can wrap. Keep the approved fit, container and hierarchy unchanged unless the owner explicitly requests a change.

The homepage personal statement uses the body role on compact viewports and lead on desktop, with balanced wrapping and introduction leading. The next-content link uses the heading-lg role, not the oversized name treatment. The hero signature is original artwork with a dotted fallback, not an additional editorial text hierarchy.

## Verification and change control

Run `npm run lint:typography`, `npm run test:typography`, `npm run test:tokens` and the dedicated browser tests:

```sh
npx playwright test tests/e2e/gradient-hero.spec.mjs --project=desktop
npx playwright test tests/e2e/typography-audit.spec.mjs --project=desktop
```

The rendered audit covers the route registry and case/essay HTML at widths 320, 390, 768, 1024, 1440 and 1920, both OS themes and 200% root-text enlargement. It reports potential differences for investigation rather than automatically rewriting the design. A successful audit execution is not proof that every reported discrepancy is resolved; validate its measurement before making changes. Check actual loaded fonts, both name spans, visible hierarchy, wrapping, overflow and focus. Root-text enlargement is not a substitute for a real browser zoom and device review.

On 30 November, the typography lint and contract checks and 13 dedicated homepage browser tests passed. The sitewide audit ran 18 route tests; it reported no horizontal overflow in its sampled configurations, but its token-size comparison flagged expected sizes too. Those findings require measurement validation, not a type-scale migration. The broader quality suite still has unresolved failures.

**Scope rule:** implement the owner's requested change only. Suggestions that would alter an approved visual treatment or system require separate owner approval before implementation.
