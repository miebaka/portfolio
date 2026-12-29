import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, symlink, rm } from "node:fs/promises";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { staticServer } from "./serve-static.mjs";

test("static server serves only permitted files and always relinquishes its listening port", async (t) => {
  const parent = await mkdtemp(join(tmpdir(), "portfolio-static-"));
  const root = join(parent, "site");
  await mkdir(root);
  let server;
  t.after(async () => {
    if (server?.listening) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
    await rm(parent, { recursive: true, force: true });
  });
  await Promise.all([
    writeFile(join(root, "index.html"), "home"),
    writeFile(join(root, "page.html"), "page"),
    writeFile(join(root, "sound.mp3"), "sound"),
    writeFile(join(root, "feed.xml"), "feed"),
    writeFile(join(root, "font.woff2"), "font"),
    writeFile(join(root, "image.webp"), "image"),
    writeFile(join(root, ".env"), "secret"),
    writeFile(join(root, "package.json"), "secret"),
    writeFile(join(parent, "outside.txt"), "outside"),
  ]);
  await mkdir(join(root, "scripts"));
  await writeFile(join(root, "scripts", "hidden.js"), "secret");
  await symlink(join(parent, "outside.txt"), join(root, "external.txt"));
  await symlink(join(root, ".env"), join(root, "hidden.txt"));
  server = staticServer(root);
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  const port = server.address().port;
  const get = (path, method = "GET") => new Promise((resolve, reject) => {
    const req = request({ hostname: "127.0.0.1", port, path, method, agent: false }, res => {
      const chunks = [];
      res.on("data", data => chunks.push(data));
      res.on("end", () => resolve({ status: res.statusCode, type: res.headers["content-type"], allow: res.headers.allow, body: Buffer.concat(chunks).toString() }));
    });
    req.on("error", reject); req.end();
  });
  assert.deepEqual(await get("/"), { status: 200, type: "text/html; charset=utf-8", allow: undefined, body: "home" });
  assert.equal((await get("/page")).body, "page");
  const head = await get("/sound.mp3", "HEAD");
  assert.equal(head.status, 200); assert.equal(head.type, "audio/mpeg"); assert.equal(head.body, "");
  for (const [path, type] of [["/sound.mp3", "audio/mpeg"], ["/feed.xml", "application/xml"], ["/font.woff2", "font/woff2"], ["/image.webp", "image/webp"]]) {
    const response = await get(path); assert.equal(response.status, 200); assert.equal(response.type, type);
  }
  for (const path of ["/missing", "/.env", "/%2eenv", "/package.json", "/scripts/hidden.js", "/hidden.txt"]) assert.equal((await get(path)).status, 404, path);
  for (const path of ["/%zz", "/%00", "/..%2foutside.txt", "/%5c..%5coutside.txt"]) assert.equal((await get(path)).status, 400, path);
  assert.equal((await get("/external.txt")).status, 403);
  const post = await get("/", "POST"); assert.equal(post.status, 405); assert.equal(post.allow, "GET, HEAD");
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  assert.equal(server.listening, false);
});
