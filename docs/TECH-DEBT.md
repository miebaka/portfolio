# Technical debt

## Debt Ledger

| Item | Location | Type | Risk | Effort | Priority | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Historical Last.fm key in two commits | Git history | Security | Revocation cannot be established from repository | External account check | P1 | Open; never suppress the finding or rewrite history without a separate decision |
| Footer markup maintained twice | js/render/footer.js and scripts/render-partials.mjs | Duplication | Static/enhanced drift | Small | P1 | Characterization added |
| Homepage test expects obsolete copy and two lines | tests/e2e/gradient-hero.spec.mjs | Test drift | Blocks later checks | Small | P1 | Repair before UI verification |
| Mobile prose starts at 14px | styles/tokens.css | Readability | Reading effort | Small | P1 | Approved repair |
| Conflicting repeated narrative | Kiki-Joshua case | Content | Credit accuracy | Small | P1 | Verify original attribution before rewrite |

## Smell Inventory

| Smell | Location | Refactoring | Status |
| --- | --- | --- | --- |
| Duplicate knowledge | Footer renderers | Extract pure markup function | Planned |
| Repeated narrative | Case data | Editorial consolidation, not structural refactoring | Planned |

## Adopted Conventions

Use existing static-first renderers and canonical typography tokens. Keep URL validation and escaping. Separate structural and behavioral commits. No new framework or speculative abstractions.

## Sprout / Wrap Register

None proposed.

## Debt Budget & Broken-Windows Policy

Fix failures in touched paths during this pass. Track unrelated issues explicitly with evidence; never weaken security checks for a green badge.
