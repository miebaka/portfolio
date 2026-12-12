# Motion architecture

**Updated:** 12 December 2026. Preserve the current effects unless the owner specifically approves a change.

## Current effects

The portfolio uses a **theme-responsive gradient homepage opening frame**, the interactive hero dot matrix, native-link Selected Work folders, a client marquee, native service-card transitions and the Experiments poster gallery. The previously integrated GPU water simulation has been extracted from the portfolio and preserved outside the production portfolio.

## Principles

- **Content is visible by default.** Primary text, project links and authored case-study content must never wait for an animation controller.
- **Native scrolling owns the document.** Wheel, touch, anchor links and browser history continue to work without Lenis, GSAP or global scroll hijacking.
- **Motion preferences are authoritative.** The site's Reduce, System and Full choices apply to supported enhancements; System respects the operating system preference.
- **Each feature owns its own animation.** The poster gallery, project folders, client marquee and hero signature must manage their own lifecycles and cleanup.
- **Accessibility first.** Focus and touch expose the same content as hover; reduced motion never hides important information.
- **Static opening frame.** The homepage hero must work without canvas, WebGL2, shader bundles, generated water assets or JavaScript. The oversized name remains a semantic H1. The full-bleed opening counts the sticky masthead inside the first viewport. Four equal flexible gaps position the name, statement and native circular-arrow cue. The masthead and name share the inverse theme surface and foreground. A single perceptual gradient paints the entire hero from the inverse masthead to the normal page surface. Two responsive transition stops place the mid-tones between the title and statement. The nested grids only arrange content. A single 4.5-second ambient color pass runs only with full motion; the hero does not respond to the pointer. The signature uses time-stepped damped springs and traveling tap/keyboard waves. Rest ink is black in light mode and white in dark; active ink uses coral-30 and coral-75 respectively. Theme updates refresh colours without rebuilding the particle grid. Media entry uses optional CSS view timelines and small translation only; no content is opacity-gated. Essay progress measures the article rather than the entire document, with an equivalent geometry-based fallback.

## Opening parallax (phase 1)

`styles/parallax.css` owns the native exit timelines for the homepage and four published case-study covers. The homepage's continuous gradient and copy translate together to preserve contrast; its native scroll cue counter-translates by the same distance. The case title recedes inside the existing solid-colour cover while the back link and metadata remain in normal flow. Both effects begin at zero displacement, use bounded responsive travel, and require a supported CSS view timeline, explicit resolved Full motion, an unrestricted OS preference and a sufficiently tall viewport. No-JS, reduced motion, short viewports, print and unsupported engines retain the approved static opening. Focus within an opening suspends its motion. No type, layout, colour, scroll-controller or dependency changes. The dedicated browser tests cover both homepage themes, all four covers, anchor stability and reduced-motion fallback; run them before visual sign-off.

## Editorial and tactile parallax (phases 2–3)

The same module adds clipped, scroll-linked image movement to the Home and About portraits and 17 explicitly opted-in photographic or physical-application case-study plates. The original image frame, caption, inspector button and source file stay unchanged. Only a small temporary overscan (3–8%, depending on viewport and subject) supplies travel; the full-resolution inspector remains uncropped, and keyboard focus restores the static image. Adjacent photo plates use different amplitudes on desktop. Logo lockups, specimens, palettes, illustration and text-heavy posters remain static. The older generic entry translation now applies only to essay figures.

Five individual folder sheets settle on entry while the tab, front, back, links, rotations and folder ordering remain untouched. The service-card SVG motif layers move at different amplitudes using the individual CSS translate property, leaving existing hover transforms intact. The new effects are screen-only, bounded, and enabled only for supported native timelines with resolved Full motion and an OS preference allowing motion. Mobile travel is lower. The marquee, Experiments gallery, footer, reading interfaces, contact and utility pages receive no additional movement. The optional archive-wide compression and Beyond the Brief text motion are not used, avoiding duplicate movement and interference with native links.

## Release tests

Test native scrolling, semantic heading and case content, keyboard project navigation, reduced motion, responsive overflow and the absence of unwanted runtime dependencies. The old water shader, ripple and GPU fallback tests were extracted along with the feature; they must not run against the portfolio.

## Interaction craft standard (November 2026)

Based on the supplied Emil Kowalski / Icons on Craft reference, adapted to an editorial portfolio rather than a high-frequency productivity app.

- Feedback: immediate state and focus; ordinary pointer motion 120–240ms. Repeated navigation and keyboard commands must not wait for animation. Preserve the folder lift and signature as deliberate, low-frequency brand experiences.
- Easing: strong ease-out for entry, exit and hover feedback; ease-in-out for moving between established positions. Use the existing motion tokens, never a new competing token system.
- Navigation: native links and history; no timer-gated route navigation. A short native cross-document transition is progressive enhancement; keyboard and reduced-motion navigation skip it where supported.
- Loading: no fake percentages, minimum display time or wait for all images. A branded cue is only shown while fonts are pending; it releases on readiness, interaction, or a short safety deadline.
- Gestures: pointer capture after horizontal intent, one paint per frame, direct drag position, bounded time-based settling, no stale flick velocity; keyboard selection is immediate. No parent-level per-frame CSS variables.
- Prefer transform and opacity for moving surfaces. Discrete paint changes are acceptable for editorial colour and poster shape. Compositing is not guaranteed: profile real devices before claiming frame-rate gains.
- Respect OS and explicit reduced motion; preserve focus, native vertical scrolling, and accessible names. Suspend offscreen/hidden effects using existing marquee and signature lifecycles.
- Review pointer, keyboard, touch, interrupted interactions, reduced motion, hidden tabs, and 2–5x slowed playback before release. No additional motion libraries.

## Playbook 02 — editorial project index

The Home and Work folders no longer overlap. Their native links, role and project context remain visible at rest, at zoom, on touch and without JavaScript. Preserve the paper identity and existing signature interaction. Avoid hover-dependent reveals and new animation dependencies. Reader tests and performance comparison remain release gates.

Chapter-adjacent images retain the existing opt-in photographic motion, intrinsic dimensions and static reduced-motion path. No new dependency or route gate. Keep keyboard/touch feedback immediate; project index content remains fully exposed.
