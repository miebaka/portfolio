import test from 'node:test';
import assert from 'node:assert/strict';
import { HOUSE, createRamp, luminance } from '../src/js/ramp.js';
import { ramps } from '../src/pages/case.mjs';

test('page text stays above 7:1 on all gradient stops and interaction fills', () => {
  for (const palette of [HOUSE, ...Object.values(ramps)]) {
    const ramp = createRamp(palette);
    for (const dark of [false, true]) for (let step = 0; step <= 1000; step++) {
      const frame = ramp.paint(step / 1000, dark);
      const ink = frame.tone === 'deep' ? [255,255,255] : frame.tone === 'soft' ? ramp.sample(0) : [0,0,0];
      for (const rgb of [frame.top, frame.bottom, frame.bloom]) for (const alpha of [0, .08]) {
        const fg = luminance(ink) + .05;
        const bg = luminance(rgb.map((c,i) => Math.round(c*(1-alpha) + ink[i]*alpha))) + .05;
        assert.ok(Math.max(fg/bg, bg/fg) >= 7, JSON.stringify({palette,dark,step,fg,bg}));
      }
    }
  }
});
