import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const contract = JSON.parse(await readFile(join(root, "tests", "fixtures", "visual-contract.json"), "utf8"));

async function htmlFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await htmlFiles(path));
    else if (entry.name.endsWith(".html")) files.push(path);
  }
  return files;
}

function visibleText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(?:script|style)\b[^>]*>[\s\S]*?<\/\s*(?:script|style)\s*>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replaceAll("&rsquo;", "’")
    .replaceAll("&#8217;", "’")
    .replaceAll("&#x2019;", "’")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ");
}

test("approved visual contract remains intact", async () => {
  assert.equal(contract.baselineCommit, "54dcc41");
  const cssFiles = (await readdir(join(dist, "styles"))).filter(file => file.endsWith(".css"));
  assert.deepEqual(cssFiles, ["main.css"], "Work-only CSS must stay separate from the bundled site CSS");
  const css = await readFile(join(dist, "styles", "main.css"), "utf8");
  const compactCss = css.replace(/\s+/g, "").toLowerCase();
  assert.doesNotMatch(css, /@import\b/i);
  for (const [token, value] of Object.entries(contract.tokens)) {
    const normalized = value.replace(/\b0\.(?=\d)/g, ".").replace(/\s+/g, "");
    assert.ok(compactCss.includes(`${token}:${normalized}`), `${token} changed from ${value}`);
  }
  for (const pattern of contract.forbiddenCss) {
    assert.ok(!compactCss.includes(pattern), `forbidden CSS: ${pattern}`);
  }

  // Fonts and their roles live only in styles/tokens.css.
  assert.match(css, /--font-sans:\s*"Overused Grotesk"/);
  assert.doesNotMatch(css, /--font-mono|Geist|geist-sans|geist-mono/i);
  assert.doesNotMatch(css, /--(?:font-display|font-body|font-label|font-size-[\w-]+|editorial-display)\s*:/);
  const definedFonts = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(([, block]) => {
    const family = block.match(/font-family\s*:\s*(?:"([^"]+)"|'([^']+)'|([^;}]+))/i);
    assert.ok(family, "@font-face has no family");
    return (family[1] || family[2] || family[3]).trim();
  });
  const allowedFonts = new Set([...contract.fonts, "Material Symbols Outlined"]);
  for (const font of contract.fonts) assert.ok(definedFonts.includes(font), `${font} is not bundled`);
  for (const font of definedFonts) assert.ok(allowedFonts.has(font), `unapproved typeface: ${font}`);

  const home = await readFile(join(dist, "index.html"), "utf8");
  const homeText = visibleText(home);
  for (const phrase of contract.protectedCopy) assert.ok(homeText.includes(phrase), `protected homepage copy: ${phrase}`);
  const htmlPaths = await htmlFiles(dist);
  for (const path of htmlPaths) {
    const html = await readFile(path, "utf8");
    const text = visibleText(html);
    for (const phrase of contract.forbiddenCopy) {
      assert.ok(!text.toLowerCase().includes(phrase.toLowerCase()), `${path}: forbidden copy: ${phrase}`);
    }
    const stylesheets = [...html.matchAll(/<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi)];
    assert.equal(stylesheets.length, 1, `${path}: use the single bundled stylesheet`);
    assert.match(stylesheets[0][0], /href=["'](?:\/|\.\.\/)?styles\/main\.css["']/i, path);
  }
  // Assert exact authored footer selectors before build minification normalizes syntax.
  const mainSource = await readFile(join(root, "styles", "main.css"), "utf8");
  const sourceNames = [...mainSource.matchAll(/@import url\("([^"]+)"\)/g)].map(match => match[1]);
  const authoredCss = (await Promise.all(sourceNames.map(name =>
    readFile(join(root, "styles", name), "utf8")))).join("\n");
  assert.match(mainSource, /\.hero-signature::before/);
  assert.match(mainSource, /\.hero-signature\.is-enhanced::before/);
  assert.match(css, /\.hero-signature__canvas/);
  assert.match(home, /class="hero-signature"/);
  const footerMarkup = await readFile(join(root, "js", "render", "footer-markup.js"), "utf8");
  assert.doesNotMatch(footerMarkup, /site-footer__signature/);
});
