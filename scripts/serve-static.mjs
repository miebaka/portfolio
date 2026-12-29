import { createReadStream, realpathSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const types = { ".avif": "image/avif", ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".ttf": "font/ttf", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".xml": "application/xml", ".gif": "image/gif" };
const restricted = (path) => /(?:^|\/)(?:\.[^/]+|node_modules|scripts|tests|api|docs|reports)(?:\/|$)|(?:^|\/)(?:package(?:-lock)?\.json|vercel\.json|drafts\.js)$|\.(?:pem|key|p12|pfx|log|map|bak)$/i.test(path);
const stat = (file) => statSync(file, { throwIfNoEntry: false });

/* Shared by the CLI and browser suites; neither can serve files outside its root. */
export function staticServer(directory = ".") {
  const root = realpathSync(resolve(directory));
  const inside = (file) => file === root || file.startsWith(root + sep);
  return createServer((request, response) => {
    const notFound = () => response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    if (!["GET", "HEAD"].includes(request.method)) { response.writeHead(405, { Allow: "GET, HEAD" }).end(); return; }
    let pathname;
    try { pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname); }
    catch { response.writeHead(400).end(); return; }
    if (/[\\\0]/.test(pathname) || pathname.split("/").includes("..")) { response.writeHead(400).end(); return; }
    if (restricted(pathname)) { notFound(); return; }
    let file = resolve(root, "." + pathname);
    if (!inside(file)) { response.writeHead(403).end(); return; }
    try {
      if (!stat(file) && !extname(file) && stat(file + ".html")?.isFile()) file += ".html";
      if (stat(file)?.isDirectory()) file = join(file, "index.html");
      if (!stat(file)?.isFile()) { notFound(); return; }
      // Symlinks must obey the same boundary and source-file rules as URLs.
      file = realpathSync(file);
      if (!inside(file)) { response.writeHead(403).end(); return; }
      if (restricted(relative(root, file).split(sep).join("/"))) { notFound(); return; }
    } catch { notFound(); return; }
    response.writeHead(200, { "Content-Type": types[extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    if (request.method === "HEAD") { response.end(); return; }
    createReadStream(file).on("error", () => response.destroy()).pipe(response);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = process.argv[2] || ".";
  staticServer(root).listen(Number(process.argv[3] ?? 4173), "127.0.0.1", function () {
    console.log(`Serving ${resolve(root)} at http://127.0.0.1:${this.address().port}`);
  });
}
