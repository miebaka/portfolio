import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { SITE } from "../data/site.js";

const html = (path) => readFileSync("dist/" + path, "utf8");
const home = html("index.html");
const hero = home.match(/<section class="hero"[\s\S]*?<\/section>/)?.[0] || "";
test("home keeps the original promise and one native action, without artwork in the hero", () => {
  assert.match(hero, /<h1 id="hero-title">Your ideas deserve to work in the real world<\/h1>/);
  assert.match(hero, /Hi, I’m Miebaka Joshua\. I help teams turn clear ideas into brands, campaigns and visual systems\./);
  assert.match(hero, /href="#selected-work"><span>View selected work<\/span>/);
  assert.equal([...hero.matchAll(/<a\b/g)].length, 1);
  assert.doesNotMatch(hero, /hero__work|hero__tile|<picture|<img|<video|<iframe/);
});

test("archive previews share the exact case cover asset identity", () => {
  const links = [...html("work.html").matchAll(/<a class="folder__link" data-art="([^"]+)" href="work\/([^"]+)\.html"/g)];
  assert.ok(links.length >= 3);
  for (const [, art, slug] of links) {
    assert.equal(art, SITE.caseStudies[slug].hero);
    assert.ok(html(`work/${slug}.html`).includes(`class="cover" id="top" data-art="${art}"`));
  }
});

test("shared artwork names are assigned only for the navigation in progress", () => {
  const source = readFileSync("src/js/boot.js", "utf8");
  assert.match(source, /transition\.skipTransition\(\)/);
  assert.match(source, /pageswap/);
  assert.match(source, /pagereveal/);
  assert.match(source, /transition\.finished\.then\(finish, finish\)/);
  assert.doesNotMatch(home, /view-transition-name:art-/);
  assert.doesNotMatch(html("work/rivo.html"), /view-transition-name:art-/);
});
