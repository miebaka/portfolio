/* Checks the built site in dist/: every internal link resolves, pages are structurally sound, nothing unsafe ships. */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import test from "node:test";

const dist = resolve("dist");
const walk = (dir) => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
const pages = walk(dist).filter((f) => f.endsWith(".html"));

test("the build produced pages", () => assert.ok(pages.length >= 15));

test("every page has one h1, one main, a skip link and no inline script or handler", () => {
  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, file);
    assert.equal((html.match(/<main[\s>]/g) || []).length, 1, file);
    assert.match(html, /class="skip-link"/, file);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)/, file + ": inline script");
    assert.doesNotMatch(html, /\son[a-z]+\s*=\s*["']/i, file + ": inline handler");
  }
});

test("every internal href, src and srcset target exists", () => {
  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    const urls = [];
    for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) urls.push(m[1]);
    for (const m of html.matchAll(/\bsrcset="([^"]+)"/g)) for (const part of m[1].split(",")) urls.push(part.trim().split(/\s+/)[0]);
    for (const raw of urls) {
      if (/^(?:https?:|mailto:|data:|#)/.test(raw) || !raw) continue;
      const [path] = raw.split(/[?#]/);
      const target = path.startsWith("/") ? join(dist, path) : resolve(dirname(file), path);
      assert.ok(existsSync(decodeURIComponent(target)), `${file.slice(dist.length)} -> ${raw}`);
    }
  }
});

test("in-page anchors point at existing ids", () => {
  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const m of html.matchAll(/\shref="#([^"]+)"/g)) assert.ok(ids.has(m[1]), `${file.slice(dist.length)} #${m[1]}`);
  }
});

test("sitemap lists only pages that exist and never the 404", () => {
  const xml = readFileSync(join(dist, "sitemap.xml"), "utf8");
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  for (const p of urls) assert.ok(existsSync(join(dist, p === "/" ? "index.html" : p)), p);
  assert.ok(!urls.includes("/404.html"));
});

test("no source, config or credential files are published", () => {
  for (const f of walk(dist)) assert.doesNotMatch(f, /\.(?:env|pem|key|map|mjs)$|package\.json|vercel\.json/, f);
});

test("every page has its own 1200 x 630 link preview", () => {
  for (const file of pages) {
    const image = readFileSync(file, "utf8").match(/property="og:image" content="https?:\/\/[^/]+\/([^"]+)"/)?.[1];
    assert.ok(image?.startsWith("assets/images/social/"), file);
    const b = readFileSync(join(dist, image));
    let i = 2;   /* walk the JPEG segments to the frame header */
    while (i < b.length && !(b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2)) i += 2 + b.readUInt16BE(i + 2);
    assert.deepEqual([b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)], [1200, 630], image);
  }
});

test("scripts and styles have content-hashed URLs, because vercel.json caches them for a year", () => {
  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    assert.match(html, /styles\/main\.[0-9a-f]{10}\.css"/, file);
    assert.match(html, /js\/[0-9a-f]{10}\/main\.js"/, file);
  }
  const rules = JSON.parse(readFileSync("vercel.json", "utf8")).headers;
  for (const source of ["/js/(.*)", "/styles/(.*)"]) assert.match(rules.find((r) => r.source === source).headers[0].value, /immutable/);
});

test("the essay feed lists every essay", () => {
  const feed = readFileSync(join(dist, "feed.xml"), "utf8");
  const essays = pages.filter((f) => f.includes("/essays/"));
  assert.equal((feed.match(/<item>/g) || []).length, essays.length);
});

test("every stylesheet closes each block it opens", () => {
  for (const name of readdirSync("src/styles")) {
    const css = readFileSync(join("src/styles", name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    assert.equal(css.split("{").length, css.split("}").length, name);
  }
});

test("type, corners and colour come from tokens, never typed in", () => {
  const tokens = readFileSync("src/styles/tokens.css", "utf8");
  const allowed = {
    "font-size": /^(?:var\(--t-|min\(var\(--t-)/,
    "letter-spacing": /^(?:inherit$|var\(--tracking-)/,
    "line-height": /^var\(--leading-/,
    "border-radius": /^(?:0$|50%$|(?:(?:0|var\(--(?:radius|pill)\))\s*)+$)/,
  };
  for (const name of ["base.css", "components.css", "pages.css", "motion.css"]) {
    const css = readFileSync(join("src/styles", name), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [property, pattern] of Object.entries(allowed))
      for (const [, value] of css.matchAll(new RegExp(`[{;\\s]${property}:\\s*([^;}]+)`, "g"))) assert.match(value.trim(), pattern, `${name}: ${property}: ${value}`);
    for (const [, token] of css.matchAll(/var\((--(?:t-|tracking-|leading-|ref-|s\d)[\w-]*)/g)) assert.ok(tokens.includes(`${token}:`), `${name}: ${token} is not defined`);
    if (name !== "base.css") assert.doesNotMatch(css.replace(/var\([^()]*\)/g, ""), /#[0-9a-f]{3,8}\b(?=[^{}]*[;}])/i, `${name}: a raw hex colour`);
  }
});

test("the seven approved sound assets are versioned, small and opt-in on every page", () => {
  for (const file of pages) {
    const html = readFileSync(file, "utf8");
    const modulePath = html.match(/js\/([0-9a-f]{10})\/main\.js/)?.[1];
    const cues = ["select", "open", "close", "transition", "switch", "success", "signature"];
    let bytes = 0;
    for (const cue of cues) {
      const asset = join(dist, "js", modulePath, "sound", cue + ".mp3");
      assert.ok(existsSync(asset), cue);
      assert.deepEqual(readFileSync(asset), readFileSync(join("assets", "sounds", cue + ".mp3")));
      bytes += statSync(asset).size;
    }
    assert.ok(bytes < 50_000, file);
    assert.equal((html.match(/data-sound-toggle\b[^>]*aria-pressed="false"[^>]*hidden/g) || []).length, 3, file);
    assert.doesNotMatch(html, /(?:<audio|autoplay|as="audio")/i, file);
  }
});

test("both portrait uses retain their accessible text, real fallbacks and loading priority", () => {
  const portrait = (page) => readFileSync(join(dist, page), "utf8").match(/<picture>(?:(?!<\/picture>)[\s\S])*<img[^>]+miebaka-joshua-profile[^>]+><\/picture>/)?.[0];
  const home = portrait("index.html"), about = portrait("about.html");
  assert.ok(home && about);
  for (const markup of [home, about]) {
    assert.match(markup, /type="image\/avif"/);
    assert.match(markup, /<img[^>]+src="[^"]+miebaka-joshua-profile-600\.webp"/);
    assert.match(markup, /srcset="[^"]+miebaka-joshua-profile-600\.webp 600w, [^"]+miebaka-joshua-profile-1200\.webp 1200w"/);
    assert.match(markup, /width="1200" height="1500"/);
    assert.doesNotMatch(markup, /miebaka-joshua-profile[^"]*\.jpg/);
  }
  assert.match(home, /alt="Miebaka Joshua"[^>]+loading="lazy"/);
  assert.match(about, /alt="Miebaka Joshua, brand and visual designer, photographed in Lagos\."[^>]+loading="eager"[^>]+fetchpriority="high"/);
});
