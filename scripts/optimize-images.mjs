#!/usr/bin/env node
/* ==========================================================================
   optimize-images.mjs — generate responsive AVIF / WebP / JPG variants.

   Run this whenever a source raster image is added or changed:

       npm install        # once, to get sharp
       npm run optimize:images

   Outputs <base>-<width>.{avif,webp,jpg} into assets/images/optimized/.
   SVGs (logos) need no processing.
   ========================================================================== */
import sharp from "sharp";
import { mkdir, access, readFile } from "node:fs/promises";
import { slugify } from "../src/lib.mjs";
import { join } from "node:path";

const OUT = "assets/images/optimized";
const WIDTHS = [540, 810, 1080];
/* Case-study media bands are full-bleed (100vw), so they need steps past the
   1080 the in-column imagery tops out at, or they soften on wide displays. */
const WIDTHS_BLEED = [540, 810, 1080, 1440, 1920];

/* Work imagery. One master per module lives in assets/images/work/<slug>/ and
   is never served directly — pages reference the optimized variants only.
   Masters are the highest resolution the source gallery offered. */
const work = (slug, names) =>
  names.map((n) => ({
    src: `assets/images/work/${slug}/${n}.jpg`,
    base: `${slug}-${n}`,
    widths: WIDTHS_BLEED,
  }));

/* Raster sources to optimize. Add project covers here as you create them. */
const SOURCES = [
  { src: "assets/images/miebaka-joshua-portrait.jpg", base: "miebaka-joshua-portrait" },
  { src: "assets/images/miebaka-glass-logo.png", base: "miebaka-glass-logo" },
  /* Article imagery. Originals live in assets/images/writing/ and are not
     served directly; the pages reference the optimized variants only. */
  { src: "assets/images/writing/swoosh-dream-crazy.jpg",  base: "swoosh-dream-crazy" },
  { src: "assets/images/writing/swoosh-nike-2021.jpg",    base: "swoosh-nike-2021" },
  { src: "assets/images/writing/swoosh-outlet-racks.png", base: "swoosh-outlet-racks" },
  { src: "assets/images/writing/disability-flying-stars.jpg", base: "disability-flying-stars" },
  { src: "assets/images/writing/disability-types.png",       base: "disability-types" },

  /* Every experiment image, named from its title. */
  ...JSON.parse(await readFile("assets/experiments/manifest.json", "utf8")).filter((e) => e.type === "image")
    .map((e) => ({ src: `assets/experiments/${e.file}`, base: `experiment-${slugify(e.title)}` })),

  ...work("rivo", ["wordmark", "palette", "stationery", "guidelines",
                   "in-use", "tote", "stage", "flag"]),
  ...work("chopbox", ["platter", "logo-lockups", "palette", "typeface",
                      "packaging", "apron", "campaign", "billboard"]),
  ...work("tedx-rsu", ["logomark", "palette", "pattern", "typeface",
                       "merch", "street-banner", "campus-banner", "event"]),
];

/* Existing files are kept; pass --force to rebuild them after replacing a master. */
const force = process.argv.includes("--force");

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

async function run() {
  await mkdir(OUT, { recursive: true });
  let count = 0;
  for (const { src, base, widths } of SOURCES) {
    if (!(await exists(src))) { console.warn("• skip (missing): " + src); continue; }
    const meta = await sharp(src).metadata();
    /* Never upscale; finish at the master's own width when it falls between two steps. */
    const steps = (widths || WIDTHS).filter((w) => w <= meta.width);
    if (widths && meta.width < widths.at(-1) && !steps.includes(meta.width)) steps.push(meta.width);
    for (const w of steps) {
      if (!force && await exists(join(OUT, `${base}-${w}.avif`))) continue;
      const pipe = sharp(src).resize({ width: w });
      await pipe.clone().avif({ quality: 48, effort: 6 }).toFile(join(OUT, `${base}-${w}.avif`));
      await pipe.clone().webp({ quality: 66, effort: 6 }).toFile(join(OUT, `${base}-${w}.webp`));
      await pipe.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(join(OUT, `${base}-${w}.jpg`));
      console.log(`✓ ${base}-${w}  (avif · webp · jpg)`);
      count++;
    }
  }
  console.log(`\nDone: ${count} new size(s) written to ${OUT}/.`);
}

run().catch((e) => { console.error(e); process.exit(1); });
