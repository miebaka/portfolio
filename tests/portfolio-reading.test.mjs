import test from "node:test";
import assert from "node:assert/strict";
import { casePage, ramps } from "../src/pages/case.mjs";
import { HOUSE, createRamp, luminance } from "../src/js/ramp.js";

for (const [slug, colors] of Object.entries({ home: HOUSE, ...ramps })) {
  test(slug + " has contrasting chapter endpoints and legible gradient stops", () => {
    const ramp = createRamp(colors);
    const dark = luminance(ramp.sample(0)) + .05;
    assert.ok((luminance(ramp.sample(1)) + .05) / dark >= 8);
    for (const inverted of [false, true]) {
      for (let step = 0; step <= 1000; step++) {
        const { tone, top, bottom, bloom } = ramp.paint(step / 1000, inverted);
        for (const color of [top, bottom, bloom]) {
          const bg = luminance(color) + .05;
          const ratio = tone === "deep" ? 1.05 / bg : bg / (tone === "soft" ? dark : .05);
          assert.ok(ratio >= 4.5, slug + " at " + step + ": " + ratio);
        }
      }
    }
  });
  if (slug === "home") continue;
  test(slug + " chapter destinations and supporting evidence", () => {
    const html = casePage(slug).body("../");
    const links = Array.from(html.matchAll(/<li><a href="#([^"]+)"/g), m => m[1]);
    assert.equal(links.length, 6);
    for (const id of links) assert.equal(html.split('id="' + id + '"').length, 2);
    const proof = html.indexOf("chapter--proof");
    if (slug === "kiki-joshua-notepad") assert.equal(proof, -1);
    else assert.ok(proof > html.indexOf('id="decision"') && proof < html.indexOf('id="system"'));
    const images = Array.from(html.matchAll(/<img [^>]*?src="([^"]+)"/g), m => m[1]);
    assert.ok(images.length > 1);
    assert.equal(images.length, new Set(images).size);
  });
}
