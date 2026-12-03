# Portfolio positioning and visitor journey — 3 December 2026

## Decision
The portfolio is for hiring managers and teams who need brand identity, art direction and campaigns that remain usable after handoff. The chosen differentiator is creative judgement connected to practical production, not a new job title or a claim of business results.

Core proposition: I help teams turn unclear briefs into distinctive brands, campaigns and visual systems they can use with confidence.

## Implementation
- Homepage: audience-centred proposition, concrete experience, clearer route to experience and process.
- About: problem, approach and next step; existing career history, volunteering and authored headline retained.
- Work: clearer labels for unfinished work and related practice; existing case studies and their evidence remain intact.
- Services: outcome-led descriptions synchronized across source data and both authored fallbacks.
- Contact and process: distinct hiring/project prompts, lower brief-completion friction and a clear plan.
- Essays and experiments: clearer editorial framing and onward navigation.
- Footer: explicit hiring/project invitation in both static and enhanced renderers.
- Interaction: immediate press feedback on existing navigation/project links, no animation or typography change.
- Engineering: shared clipboard utility for email and section links, with honest failure feedback, focus restoration, fallback cleanup and regression tests; updated the homepage copy assertion to match the new proposition.

## Design and engineering constraints
Preserve existing typography, theme tokens, folder design, reduced motion, routes, privacy, case-study claims and contact validation. Do not add tracking, habit loops, unnecessary architecture or unsupported metrics. Public source skill framework summaries consulted: wondelai/skills (17 named frameworks; exact local versions and ponytail not available). Applied as lenses rather than claiming all diagnostic gates pass.

## Validation
Source changes are intentionally scoped. Verify npm test, npm run lint, npm run test:typography, npm run test:e2e and mobile/desktop visual inspection, including keyboard activation, both themes and reduced motion. No real-user conversion baseline is available. Treat improved positioning as a hypothesis: ask target reviewers to explain what Miebaka does, identify a relevant case and find contact without assistance. Do not invent analytics or usability scores.
