# Test strategy

Approved all-page implementation, 3 December 2026. Pin affected behavior before structural changes. Publish directly to GitHub main; verify each commit and its CI result.

## Safety Net Map

| Module | Pinned behaviors | Test files | Gaps |
| --- | --- | --- | --- |
| Footer and build partials | Contact, route completeness, nested paths, safe external links, missing mount | tests/footer-markup.test.mjs; tests/navigation.test.mjs | Static and enhanced layouts currently differ; deliberate parity change follows extraction |
| Case data and renderer | Narrative, media, publication state, escaping | tests/case-study.test.mjs; tests/content-schema.test.mjs | Copy revisions require source/fallback parity review |
| Contact | Validation, failure preservation, email fallback, API security | tests/contact-form.test.mjs; tests/contact-fallback.test.mjs; tests/contact-api.test.mjs | Real message delivery is not exercised |
| All 18 routes and typography | Navigation, one heading, narrow widths, enlarged text, no-JS | tests/route-matrix.spec.mjs; tests/e2e/typography-audit.spec.mjs | Visual review in both themes required |
| Homepage | Gradient, visible name, layout, reduced motion | tests/e2e/gradient-hero.spec.mjs | Obsolete copy and fixed line-count expectations identified |

## Characterization Backlog

- [ ] Run footer characterization before extraction (Codex, P1).
- [ ] Reconcile obsolete homepage assertions with current copy; preserve paint and geometry assertions (Codex, P1).
- [ ] Run final route matrix and theme review after typography changes (Codex, P1).
