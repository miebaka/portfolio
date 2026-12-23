# Design

The design record for the portfolio. It states what is fixed, what is free, and where each decision lives in code. The full rebuild of December 2026 replaced the earlier 1,400-line constitution; its history is in git.

## Locked: change only with the owner's approval

1. **The dot-matrix signature.** The script name is drawn as dots in the home hero. It ripples on pointer, touch, Enter or Space and falls back to a static dotted mask. `src/js/signature.js`, `src/styles/signature.css`. **Not mounted since 23 December 2026**, when the owner centred the promise in the hero; the module is kept in the source but not published.
2. **The folder rack.** Portrait folders stand in a dark drawer. Hover, focus or a first tap opens one and slides the rest aside. A click or second tap enters the case study. Folders are native links. `src/components/rack.mjs`, `src/js/rack.js`, `.rack` and `.folder` in `components.css`.
3. **The page gradient.** One ramp per page, from deep to pale as the visitor scrolls (reversed in dark mode), with two slow blooms. Without JavaScript or in forced colours, pages are plain paper and ink.
4. **Authored content.** Case-study copy, claims and evidence live in `data/`. Nothing in a template may invent outcomes. Where a fact is unknown, the page says so.

## Voice

Plain, first person, specific. Sentence case. A button names what happens. No filler, no superlatives. Errors say what to fix.

## Tokens (`src/styles/tokens.css`)

- Page gradient: one six-stop ramp per page, sampled by scroll position in `src/js/ramp.js`. `tests/ramp.test.mjs` proves AA contrast at every position. The first frame is written into the HTML so nothing flashes.
- Palette: `--ref-*` OKLCH values, mapped to roles `--paper --surface --ink --muted --line --accent --accent-soft --focus --error --signature`. Dark roles override the same names, by system preference and by `[data-theme="dark"]`.
- Type: BDO Grotesk 400 and 500 only. Scale `--t-small --t-body --t-lead --t-h3 --t-h2 --t-h1 --t-display`, fluid with `clamp()`.
- Space: `--s1` to `--s10`, `--page` gutter, `--section` rhythm, `--content` 120rem measure.
- Motion: `--ease`, `--open` (.55s), `--reveal` (.2s). The page gradient and logo marquee move by themselves; everything else answers the visitor.

## Pages

| Page | Shape |
| --- | --- |
| Home | Hero that names the designer, plates (real project images, visible on the first screen), folder rack, client marquee, challenge, five service cards, profile, Beyond client work, closing call, footer |
| Work | Page head, full rack, projects in progress, link to Experiments |
| Case study | Solid project-colour cover with a fitted title, Year/Deliverables/Credits, sticky chapter rail, six authored chapters each followed by its own plate-captioned images, image viewer, next project with its cover, end actions |
| About | Statement, portrait and CV, what I do, how I work, ledgers of experience and volunteering with earlier roles folded away |
| Process | Four steps linked to the case study that shows each |
| Experiments | Scroll-snap poster strip with arrows, keys and an index dialog |
| Essays | List, RSS feed, and two essays with a contents rail and a next-essay link |
| Contact | Brief form, email fallback, honeypot, draft kept on failure |
| Privacy, Accessibility, 404 | Short authored pages |

There is no Community page.

## Behaviour contracts

- Every page works without JavaScript: links, forms (mailto fallback), the rack (native links), the poster strip (native scroll).
- Light and dark follow the system. There is no theme picker. Motion has three choices, in the Index and in every footer: follow device, full, reduce.
- Keyboard: visible focus ring, skip link, native `<dialog>` for the Index, viewer and experiment index. Targets are at least 2.75rem.
- Reduced motion stops the marquee, folder transitions, signature ripples and smooth scrolling.
- The marquee has a pause control.

## Change process

A change to anything under "Locked" needs the owner's written approval in the pull request. Anything else: change it, run `npm test`, and look at the pages at 1440 and 390 px in both themes.
