import {createRamp, mastheadSurface, luminance, HOUSE} from '../src/js/ramp.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { ramps } from '../src/pages/case.mjs';

import { readFileSync } from 'node:fs';

test("navbar controls keep 7:1 contrast at rest, hovered, focused and inverted", () => {
  const css = readFileSync(new URL('../src/styles/components/navigation.css', import.meta.url), 'utf8');
  assert.match(css, /--nav-highlight: color-mix\(in srgb, var\(--ink\) 8%, var\(--paper\)\)/);
  for (const selector of ['.masthead__links a:hover', '.masthead__cv:is(:hover', '.masthead__brand:is(:hover', '.masthead .sound-toggle:is(:hover']) {
    assert.ok(css.split(selector)[1]?.split('}')[0].includes('var(--nav-highlight)'), selector);
  }
  for (const palette of [HOUSE, ...Object.values(ramps)]) {
    const ramp = createRamp(palette);
    for (const dark of [false, true]) {
      for (let i = 0; i <= 1000; i++) {
        const frame = ramp.paint(i / 1000, dark);
        for (const height of [72, 96]) {
          for (const scroll of [0, height * .75, i * 4]) {
            const nav = mastheadSurface(frame, scroll, height);
            assert.equal(nav.ink, frame.tone === "deep" ? 255 : 0);
            const highlight = nav.tint.map(c => Math.round(c * .92 + nav.ink * .08));
            const glass = [0, 255].map(bg => nav.tint.map(c => Math.round(nav.alpha * c + (1 - nav.alpha) * bg)));
            for (const surface of [highlight, nav.tint, ...glass]) {
              const y = luminance(surface);
              const ratio = nav.ink ? 1.05 / (y + .05) : (y + .05) / .05;
              assert.ok(ratio >= 7, "Contrast " + ratio);
            }
          }
        }
      }
    }
  }
});
