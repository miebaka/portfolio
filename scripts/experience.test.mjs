import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { SITE } from "../data/site.js";

const html = (path) => readFileSync("dist/" + path, "utf8");
const home = html("index.html");
const hero = home.match(/<section class="hero"[\s\S]*?<\/section>/)?.[0] || "";
const tiles = [...hero.matchAll(/<a class="hero__tile[^"]*"([^>]*)>([\s\S]*?)<\/a>/g)];

test("home keeps the original promise and offers four native visual paths", () => {
  assert.match(hero, /<h1 id="hero-title">Your ideas deserve to work in the real world<\/h1>/);
  assert.match(hero, /Hi, I’m Miebaka Joshua\. I help teams turn clear ideas into brands, campaigns and visual systems\./);
  assert.match(hero, /href="#selected-work"><span>View selected work<\/span>/);
  assert.equal(tiles.length, 4);
  assert.match(tiles.at(-1)[1], /href="experiments\.html".*aria-label="Visual Experiments"/);
  for (const [, attrs, contents] of tiles) {
    assert.match(attrs, /href="[^"]+".*aria-label="[^"]+"/);
    assert.match(contents, /<img[^>]*alt=""/);
    assert.match(contents, /<picture>/);
    assert.doesNotMatch(contents, /<video|<iframe/);
  }
});

test("hero and archive previews share the exact case cover asset identity", () => {
  for (const [, attrs] of tiles.slice(0, -1)) {
    const slug = attrs.match(/href="work\/([^"]+)\.html"/)[1];
    const art = attrs.match(/data-art="([^"]+)"/)[1];
    assert.equal(art, SITE.caseStudies[slug].hero);
    assert.match(html("work.html"), new RegExp(`data-art="${art}" href="work/${slug}\\.html"`));
    assert.match(html(`work/${slug}.html`), new RegExp(`class="cover" id="top" data-art="${art}"`));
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
