# Motion architecture

## Current effects

The portfolio uses a **theme-responsive gradient homepage opening frame**, the interactive footer dot matrix, native-link Selected Work folders, a client marquee, native service-card transitions and the Experiments poster gallery. The previously integrated GPU water simulation has been extracted from the portfolio and preserved separately in the dedicated source snapshot on `archive/threejs-water-standalone` until repository transfer is complete.

## Principles

- **Content is visible by default.** Primary text, project links and case-study evidence must never wait for an animation controller.
- **Native scrolling owns the document.** Wheel, touch, anchor links and browser history continue to work without Lenis, GSAP or global scroll hijacking.
- **Motion preferences are authoritative.** The site's Reduce, System and Full choices apply to supported enhancements; System respects the operating system preference.
- **Each feature owns its own animation.** The poster gallery, project folders, client marquee and footer signature must manage their own lifecycles and cleanup.
- **Accessibility first.** Focus and touch expose the same content as hover; reduced motion never hides important information.
- **Static opening frame.** The homepage hero must work without canvas, WebGL2, shader bundles, generated water assets or JavaScript. The oversized name remains a semantic H1. The full-bleed opening counts the sticky masthead inside the first viewport. Four equal flexible gaps position the name, statement and native circular-arrow cue. The masthead and name share the inverse theme surface and foreground. The upper and lower content regions paint their own backgrounds, joined by a matching softly grained gradient. This creates a continuous, one-direction fade from the inverse masthead to the normal page surface. The supplied 32-stop OKLCH progression is normalized into three adjoining palette ramps so text remains legible across viewport sizes. A diffuse pointer-responsive tint is a progressive enhancement for fine pointers with full motion; one event-driven animation frame updates coordinates, and the tint disappears on exit, on hidden pages, or when reduced motion is active. Media entry uses optional CSS view timelines and small translation only; no content is opacity-gated. Essay progress measures the article rather than the entire document, with an equivalent geometry-based fallback.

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
