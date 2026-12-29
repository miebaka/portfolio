import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { gzipSync } from "node:zlib";

test("production transfer budgets", async () => {
  const html = await readFile("dist/index.html", "utf8");
  const css = html.match(/href="(styles\/main\.[\w-]+\.css)"/)[1];
  const js = html.match(/src="(js\/[\w-]+)\/main\.js"/)[1];
  const scripts = (await readdir("dist/" + js)).filter(f => f.endsWith(".js")).map(f => js + "/" + f);
  const fonts = ["Light", "Medium"].map(w => "assets/fonts/BDOGrotesk-" + w + ".woff2");
  for (const [group, paths, limit] of [["styles", [css], 25], ["scripts", scripts, 75], ["fonts", fonts, 150]]) {
    const files = await Promise.all(paths.map(p => readFile("dist/" + p)));
    const bytes = files.reduce((sum, buf) => sum + (group === "fonts" ? buf.length : gzipSync(buf).length), 0);
    assert.ok(bytes <= limit * 1024, group + " exceeds " + limit + " KiB at " + bytes + " bytes");
  }
});
