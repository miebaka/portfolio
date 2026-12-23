/* App icons from the logo. Run after changing it: npm run build:icons (needs sharp). */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const logo = await readFile("assets/images/miebaka-joshua-logo.svg", "utf8");
const fill = "fill: #151515;";
if (!logo.includes(fill)) throw new Error("The logo's fill rule changed; update scripts/build-icons.mjs.");
await mkdir("assets/icons", { recursive: true });
/* Tab icon: dark strokes on light browser chrome, light strokes on dark. */
await writeFile("assets/icons/favicon.svg", logo.replace("</style>", "@media (prefers-color-scheme: dark) { .cls-1 { fill: #fcf8f9; } }\n    </style>"));
const white = Buffer.from(logo.replace(fill, "fill: #fcf8f9;"));
for (const [name, size, share] of [["apple-touch-icon", 180, .68], ["icon-192", 192, .6], ["icon-512", 512, .6]]) {
  const mark = await sharp(white, { density: 300 }).resize(Math.round(size * share)).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 3, background: "#5d0423" } }).composite([{ input: mark }]).png({ palette: true }).toFile(`assets/icons/${name}.png`);
}
