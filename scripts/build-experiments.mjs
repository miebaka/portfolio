import { readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const directory = join(root, "assets", "experiments");
const supported = new Set([".avif", ".webp", ".jpg", ".jpeg", ".png", ".gif", ".mp4", ".webm"]);
const video = new Set([".mp4", ".webm"]);
const titleFromFile = file => file.replace(extname(file), "").replace(/[-_]+/g, " ").replace(/\b\w/g, letter => letter.toUpperCase());

let metadata = {};
try {
  metadata = JSON.parse(await readFile(join(directory, "metadata.json"), "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw new Error(`Invalid experiments metadata: ${error.message}`);
}
if (!metadata || Array.isArray(metadata) || typeof metadata !== "object") throw new Error("Experiments metadata must be an object keyed by filename.");

const optionalText = ["title", "category", "alt", "href"];
const validateOverride = (file, override) => {
  for (const key of optionalText) {
    if (override[key] != null && typeof override[key] !== "string") throw new Error(`${file}: ${key} must be text.`);
  }
};

const files = (await readdir(directory)).filter(file => supported.has(extname(file).toLowerCase())).sort();
/* Intrinsic size of a WebP, so pages can reserve space before it loads. */
function webpSize(b) {
  if (b.toString("latin1", 0, 4) !== "RIFF" || b.toString("latin1", 8, 12) !== "WEBP") return {};
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8X") return { w: b.readUIntLE(24, 3) + 1, h: b.readUIntLE(27, 3) + 1 };
  if (kind === "VP8 ") return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (kind === "VP8L") { const bits = b.readUInt32LE(21); return { w: (bits & 0x3fff) + 1, h: ((bits >>> 14) & 0x3fff) + 1 }; }
  return {};
}

const entries = await Promise.all(files.map(async file => {
  const authored = metadata[file];
  if (authored != null && (Array.isArray(authored) || typeof authored !== "object")) throw new Error(`${file}: metadata must be an object.`);
  const override = authored || {};
  validateOverride(file, override);
  return {
    file,
    type: video.has(extname(file).toLowerCase()) ? "video" : "image",
    title: override.title || titleFromFile(file),
    category: override.category || "Experiment",
    alt: override.alt || "",
    href: override.href || "",
    ...webpSize(await readFile(join(directory, file)))
  };
}));

await writeFile(join(directory, "manifest.json"), `${JSON.stringify(entries, null, 2)}\n`);
console.log(`Indexed ${entries.length} experiment asset${entries.length === 1 ? "" : "s"}.`);
