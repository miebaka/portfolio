import test from "node:test";
import assert from "node:assert/strict";
import { renderFooter } from "../js/render/footer.js";
import { renderFooter as renderStaticFooter } from "../scripts/render-partials.mjs";
import { navigation } from "../data/navigation.js";

function browserFooter(path = "/work/rivo.html", base = "../") {
  const previousDocument = globalThis.document;
  const previousLocation = globalThis.location;
  const element = { className: "", innerHTML: "" };
  globalThis.document = { body: { dataset: { base } }, querySelector: () => element };
  globalThis.location = { pathname: path };
  try { renderFooter(); return element.innerHTML; }
  finally { globalThis.document = previousDocument; globalThis.location = previousLocation; }
}

test("both footer paths preserve contact, all destinations and safe external links", () => {
  for (const html of [browserFooter(), renderStaticFooter({ base: "../" })]) {
    for (const route of navigation.footer) assert.ok(html.includes('href="../' + route.href + '"'), route.key);
    assert.match(html, /href="mailto:miebakakiki@gmail.com/);
    assert.match(html, /target="_blank" rel="noopener noreferrer"/);
    assert.match(html, /site-footer__signature/);
    assert.match(html, /Make the right idea <em>work\.<\/em>/);
    assert.equal((html.match(/class="site-footer__group /g) || []).length, 2);
  }
});

test("enhanced footer identifies the parent Work route and renders without a mount", () => {
  assert.match(browserFooter(), /href="\.\.\/work.html" aria-current="page"/);
  const previous = globalThis.document;
  globalThis.document = { querySelector: () => null };
  try { assert.doesNotThrow(() => renderFooter()); }
  finally { globalThis.document = previous; }
});
