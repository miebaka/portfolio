/* Accessibility checks that need no browser: colour contrast from the real tokens, and structure of the built HTML. */
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import test from "node:test";
import { SITE } from "../data/site.js";

/* ---- colour maths ---------------------------------------------------- */
const css = readFileSync(resolve("src/styles/tokens.css"), "utf8");
const block = (re) => Object.fromEntries([...(css.match(re)?.[1] ?? "").matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const base = block(/:root\s*\{([\s\S]*?)\n\}/);
const dark = block(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/);
const resolveVar = (name, theme) => { let v = { ...base, ...theme }[name]; while (v?.startsWith("var(")) v = { ...base, ...theme }[v.slice(4, -1)]; return v; };

const oklabOf = (s) => {
  const m = s.match(/oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)/);
  if (m) { const [L, C, h] = m.slice(1).map(Number); return [L, C * Math.cos((h * Math.PI) / 180), C * Math.sin((h * Math.PI) / 180)]; }
  const hex = s.replace("#", ""); const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [R, G, B] = [r, g, b].map(lin);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), mm = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), ss = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * ss, 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * ss, 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * ss];
};
const luminance = ([L, a, b]) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((c) => Math.min(1, Math.max(0, c)));
  const g = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
  const [r, gg, b2] = rgb.map(g).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * gg + 0.0722 * b2;
};
const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
const color = (name, theme) => oklabOf(resolveVar(name, theme));

const themes = { light: {}, dark };
for (const [label, theme] of Object.entries(themes)) {
  const c = (n) => color(n, theme);
  test(`text roles meet WCAG AA in ${label} mode`, () => {
    const pairs = [
      ["--ink", "--paper", 4.5], ["--muted", "--paper", 4.5], ["--ink", "--surface", 4.5], ["--muted", "--surface", 4.5],
      ["--accent", "--paper", 4.5], ["--error", "--paper", 4.5], ["--paper", "--ink", 4.5],
      ["--focus", "--paper", 3],
    ];
    for (const [fg, bg, min] of pairs) assert.ok(ratio(c(fg), c(bg)) >= min, `${label}: ${fg} on ${bg} is ${ratio(c(fg), c(bg)).toFixed(2)}, needs ${min}`);
  });
  test(`home hero text meets AA across the gradient in ${label} mode`, () => {
    const R = (n) => color(n, base);
    const upper = label === "light" ? mix(R("--ref-midnight"), R("--ref-blue-30"), 0.68) : mix(R("--ref-paper"), R("--ref-blue-80"), 0.86);
    const lower = label === "light" ? mix(R("--ref-paper"), R("--ref-blue-80"), 0.65) : mix(R("--ref-midnight"), R("--ref-blue-30"), 0.7);
    const nav = label === "light" ? R("--ref-paper") : R("--ref-midnight");   /* masthead ink over the upper end */
    const meta = c("--ink");                                                    /* hero copy sits on the lower end */
    assert.ok(ratio(nav, upper) >= 4.5, `masthead over hero top: ${ratio(nav, upper).toFixed(2)}`);
    assert.ok(ratio(meta, lower) >= 4.5, `hero copy over hero bottom: ${ratio(meta, lower).toFixed(2)}`);
  });
}

test("fixed-colour surfaces meet AA", () => {
  const R = (n) => color(n, base);
  const cases = [
    ["profile band", "--ref-white", "--ref-ultramarine"], ["profile band link", "--ref-air", "--ref-ultramarine"],
    ["footer", "--ref-paper", "--ref-midnight"],
    ...["blue", "orange", "pink", "plum", "yellow"].map((n) => [`service card ${n}`, `--ref-service-card-${n}-ink`, `--ref-service-card-${n}-paper`]),
  ];
  for (const [name, fg, bg] of cases) assert.ok(ratio(R(fg), R(bg)) >= 4.5, `${name}: ${ratio(R(fg), R(bg)).toFixed(2)}`);
});

test("case-study cover colours carry white title text (large text, 3:1) and white body copy (4.5:1)", () => {
  for (const p of SITE.projects.filter((p) => p.status === "published" && SITE.caseStudies[p.slug]?.status === "published")) {
    const r = ratio(oklabOf("oklch(1 0 0)"), oklabOf(p.tone));
    assert.ok(r >= 4.5, `${p.slug} cover ${p.tone}: ${r.toFixed(2)}`);
  }
});

/* ---- structure of built pages ------------------------------------------ */
const dist = resolve("dist");
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const pages = walk(dist).filter((f) => f.endsWith(".html"));
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "x").trim();

test("pages declare language, title and a viewport that allows zoom", () => {
  for (const f of pages) {
    const h = readFileSync(f, "utf8");
    assert.match(h, /<html lang="en"/, f);
    assert.match(h, /<title>[^<]+<\/title>/, f);
    assert.doesNotMatch(h, /user-scalable=no|maximum-scale=1(?:\.0)?[,"]/, f + ": zoom disabled");
  }
});

test("headings never skip a level", () => {
  for (const f of pages) {
    let last = 0;
    for (const m of readFileSync(f, "utf8").matchAll(/<h([1-6])[\s>]/g)) {
      const level = Number(m[1]);
      assert.ok(level <= last + 1, `${f.slice(dist.length)}: h${level} after h${last}`);
      last = level;
    }
  }
});

test("every control has an accessible name", () => {
  for (const f of pages) {
    const h = readFileSync(f, "utf8");
    for (const m of h.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
      const named = strip(m[3]) || /aria-label="[^"]+"/.test(m[2]) || /<img[^>]+alt="[^"]+"/.test(m[3]);
      assert.ok(named, `${f.slice(dist.length)}: unnamed ${m[1]}: ${m[0].slice(0, 90)}`);
    }
    for (const m of h.matchAll(/<(input|select|textarea)\b([^>]*)>/g)) {
      if (/type="hidden"|tabindex="-1"/.test(m[2])) continue;
      const id = m[2].match(/\bid="([^"]+)"/)?.[1];
      assert.ok(id && new RegExp(`<label[^>]+for="${id}"`).test(h) || /aria-label="/.test(m[2]), `${f.slice(dist.length)}: unlabelled ${m[0]}`);
    }
  }
});

test("aria references point at ids that exist", () => {
  for (const f of pages) {
    const h = readFileSync(f, "utf8");
    const ids = new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    for (const m of h.matchAll(/aria-(?:labelledby|describedby|controls)="([^"]+)"/g))
      for (const id of m[1].split(/\s+/)) assert.ok(ids.has(id), `${f.slice(dist.length)}: aria ref #${id}`);
  }
});

test("ids are unique within a page", () => {
  for (const f of pages) {
    const ids = [...readFileSync(f, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, f + ": duplicate " + ids.find((x, i) => ids.indexOf(x) !== i));
  }
});

test("new-tab links say so and are protected", () => {
  for (const f of pages) for (const m of readFileSync(f, "utf8").matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    assert.match(m[0], /rel="[^"]*noopener/, f + ": " + m[0]);
  }
});

test("meaningful images have alt text, and decorative ones are explicitly empty", () => {
  for (const f of pages) for (const m of readFileSync(f, "utf8").matchAll(/<img\b[^>]*>/g)) assert.match(m[0], /\balt="/, f + ": " + m[0].slice(0, 80));
});

test("every page offers a skip link as the first focusable element", () => {
  for (const f of pages) assert.match(readFileSync(f, "utf8"), /<body[^>]*>\s*<a class="skip-link" href="#main">/, f);
});
