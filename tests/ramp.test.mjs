import assert from "node:assert/strict";
import test from "node:test";
import { HOUSE, createRamp, firstPaint, luminance } from "../src/js/ramp.js";
import { ramps } from "../src/pages/case.mjs";

const contrast = (tone, rgb) => (tone === "deep" ? 1.05 / (luminance(rgb) + .05) : (luminance(rgb) + .05) / .05);

for (const [name, colors] of Object.entries({ house: HOUSE, ...ramps }))
  test(`${name}: text meets WCAG AA on every colour, at every scroll position, in both themes`, () => {
    const ramp = createRamp(colors);
    for (const dark of [false, true]) for (let i = 0; i <= 1000; i++) {
      const p = ramp.paint(i / 1000, dark);
      for (const part of ["top", "bottom", "bloom"])
        assert.ok(contrast(p.tone, p[part]) >= 4.5, `${dark ? "dark" : "light"} ${i / 10}% ${part}: ${contrast(p.tone, p[part]).toFixed(2)}`);
    }
  });

test("light pages open deep and end pale; dark pages do the reverse", () => {
  const ramp = createRamp();
  assert.deepEqual([ramp.paint(0).tone, ramp.paint(1).tone, ramp.paint(0, true).tone, ramp.paint(1, true).tone], ["deep", "pale", "pale", "deep"]);
});

test("first paint is serialised as the four parts boot.js expects", () => assert.match(firstPaint(undefined, false), /^deep(?:;rgb\(\d+ \d+ \d+\)){3}$/));
