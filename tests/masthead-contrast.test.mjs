import {createRamp, mastheadSurface, luminance, HOUSE} from '../src/js/ramp.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { ramps } from '../src/pages/case.mjs';

test("masthead maintains contrast over artwork as every page changes colour", () => {
  for (const palette of [HOUSE, ...Object.values(ramps)]) {
    const ramp = createRamp(palette);
    for (const dark of [false, true]) {
      for (let i = 0; i <= 1000; i++) {
        const frame = ramp.paint(i / 1000, dark);
        for (const height of [72, 96]) {
          const nav = mastheadSurface(frame, i * 4, height);
          assert.equal(nav.ink, frame.tone === "deep" ? 255 : 0);
          for (const backdrop of [0, 255]) {
            const surface = nav.tint.map(c => Math.round(nav.alpha * c + (1 - nav.alpha) * backdrop));
            for (const hover of [0, .08]) {
              const y = luminance(surface.map(c => Math.round(c * (1 - hover) + nav.ink * hover)));
              const ratio = nav.ink ? 1.05 / (y + .05) : (y + .05) / .05;
              assert.ok(ratio >= (hover ? 4.5 : 7), "Contrast " + ratio);
            }
          }
        }
      }
    }
  }
});
