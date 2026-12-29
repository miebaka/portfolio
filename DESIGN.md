# Design

The design record for the portfolio. It states what is fixed, what is free, and where each decision lives in code. The full rebuild of December 2026 replaced the earlier 1,400-line constitution; its history is in git.

## Locked: change only with the owner's approval

1. **The dot-matrix signature.** The script name is drawn as dots in the home hero. It ripples on pointer, touch, Enter or Space and falls back to a static dotted mask. `src/js/signature.js`, `.signature` in `src/styles/pages.css`. **Not mounted since 23 December 2026**, when the owner centred the promise in the hero; the module is kept in the source but not published.
2. **The folder rack.** Folders stand side by side in a drawer and trade width as they open; on small screens the same folders are stacked in a tray and open downwards. Hover, focus or a first tap opens one. A click or second tap enters the case study. Folders are native links. Opening always adds the same width, so the folder under the pointer never moves away. `src/components/rack.mjs`, `src/js/rack.js`, `.rack` and `.folder` in `components.css`. Rebuilt on 24 December 2026 at the owner's request.
3. **The home hero.** Centred promise at `--t-display`, one line of introduction, one action ("View selected work"), masthead above. A responsive contact sheet below uses existing case covers and one experiment, with direct native links and the original image proportions on desktop. Contact lives in the masthead. Revised on 24 December 2026 at the owner's request.
4. **Authored content.** Case-study copy, claims and evidence live in `data/`. Nothing in a template may invent outcomes. Where a fact is unknown, the page says so.

## Voice

Plain, first person, specific. Sentence case. A button names what happens. Headings are not sentences: no closing full stop. No filler, no superlatives. Errors say what to fix.

## Tokens (`src/styles/tokens.css`)

- Page gradient: one six-stop ramp per page, sampled by scroll position in `src/js/ramp.js`. `tests/ramp.test.mjs` proves AA contrast at every position. The first frame is written into the HTML so nothing flashes.
- Palette: `--ref-*` OKLCH values, mapped to roles `--paper --surface --ink --muted --line --accent --accent-soft --focus --error --signature`. Dark roles override the same names, by system preference and by `[data-theme="dark"]`.
- Type: BDO Grotesk 400 and 500 only. Scale `--t-small --t-body --t-lead --t-h3 --t-h2 --t-h1 --t-display --t-finale`, fluid with `clamp()`. `--t-h2` is the one size for every section heading; `--t-h1` opens inner pages; `--t-display` is the hero and case titles; `--t-finale` is the closing call only. Set tight. Tracking and leading belong to the size, and a test fails the build if a stylesheet types its own size, tracking, leading or corner.
- Ink: white on the deep end of a page, the page's own darkest colour on the pale end, and pure black only across the mid-tones where nothing else clears AA. `ramp.js` decides.
- Shape: one corner, `--radius`; one capsule, `--pill`; circles for arrow buttons only.
- Grid: twelve columns with two reading axes. Section headings sit on one line at column 1 with `--head-gap` below them; where a heading stands beside its text, the text starts on column 7; case studies read down column 1, with the text above or beside its images; images take the full width. The list of grid containers is in `base.css`.
- Space: `--s1` to `--s10`, `--gap` between columns, `--page` gutter, `--section` rhythm, `--content` 120rem measure.
- Motion: `--ease`, `--open` (.55s), `--reveal` (.2s). Motion answers the visitor's own action.

## Pages

| Page | Shape |
| --- | --- |
| Home | Hero with contact sheet, folder rack, client marquee, five service sheets that stack with every title showing and leave together, method, profile, Beyond client work, closing call, footer without its own call |
| Work | Page head, full rack with an index view |
| Case study | Title fitted to the width, full-bleed cover, Year/Deliverables/Credits, sticky chapter bar, six authored chapters each followed by its own plate-captioned images, image viewer, next project with its cover, end actions |
| About | Statement and portrait, ledgers of experience and volunteering, what I do, how I work |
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

## Optional sound

The owner-approved Tactile Archive cues live in `assets/sounds/` (MP3). They are published with the content-hashed JavaScript bundle, not fetched when sound is off. Sound is initially off; the labelled speaker toggle in the masthead, Index and footer persists an explicit opt-in independently of motion. Activation plays the Convergence signature; folder taps and viewer/Index openings use Open, explicit closures use Close, deliberate media/poster steps use Select, view changes use Switch, and a same-tab case-study navigation hands Transition to the arriving document. Enquiry Success follows an actual HTTP 202 acceptance only, never a draft or an error. Hero case-study thumbnails share the same Transition cue. Hover, focus, scrolling, and ordinary page loads stay silent. No interaction awaits audio; unsupported, blocked, stale or failed playback is silent. A page being hidden or muted stops the current cue.

## Visual continuity

Native cross-document view transitions keep ordinary links and history intact. A diagonal page reveal carries the selected local cover, identified by its authored asset ID, between the hero, folder rack, case cover and next-work link. Only the visible selected artwork receives a transition name. The hero contact sheet uses existing assets, with optional pointer-local ambient colour and restrained image movement. The experiment strip visibly marks its current poster and supports Home and End in addition to arrows. All enhancements leave content and routes available without JavaScript and follow the motion preference.
