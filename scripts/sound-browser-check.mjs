/* Real browser regression: opt-in, real MP3 decoding/playback, meaningful
   gestures, native navigation handoff, and success-only contact feedback. */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { chromium } from "playwright-core";

const dist = resolve("dist");
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2", ".mp3": "audio/mpeg" };
const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = join(dist, path);
  if (!file.startsWith(dist + sep) || !existsSync(file) || !statSync(file).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" }); createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const origin = "http://127.0.0.1:" + server.address().port;
const executablePath = process.env.CHROME_PATH || ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(existsSync);
let browser;
const key = "test-audio-events";
const records = (page) => page.evaluate((key) => JSON.parse(sessionStorage.getItem(key) || "[]"), key);
const sources = async (page) => (await records(page)).filter(e => e.kind === "start");
const waitCount = (page, want) => page.waitForFunction(({ key, want }) => JSON.parse(sessionStorage.getItem(key) || "[]").filter(x => x.kind === "start").length >= want, { key, want }, { timeout: 5000 });
const exact = (d, want) => assert.ok(Math.abs(d - want) < .09, `Expected ${want}s, got ${d}s`);

try {
  browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
  for (const [width,height] of [[1440,900],[390,844]]) {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: width < 800, reducedMotion: "reduce", colorScheme: "dark" });
    await ctx.addInitScript(({ key }) => {
      const log = (entry) => { const state = JSON.parse(sessionStorage.getItem(key) || "[]"); state.push(entry); sessionStorage.setItem(key, JSON.stringify(state)); };
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) { const result = start.apply(this,args); log({ kind:"start", duration:this.buffer?.duration }); return result; };
      const stop = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.stop = function (...args) { log({ kind:"stop" }); return stop.apply(this,args); };
      const mediaPlay = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function (...args) {
        const url = this.currentSrc || this.src; log({ kind:"arrival", url });
        const result = mediaPlay.apply(this,args);
        result?.then(() => log({kind:"arrival-played",url}), () => log({kind:"arrival-blocked",url}));
        return result;
      };
    }, { key });
    const page = await ctx.newPage(); page.setDefaultTimeout(9000); const requests = [];
    page.on("request", r => { if (/\/sound\/.*\.mp3$/.test(r.url())) requests.push(r.url()); });
    await page.goto(origin + "/work.html");
    const toggle = page.locator(".masthead [data-sound-toggle]");
    await toggle.waitFor({state:"visible"});
    assert.equal(await toggle.getAttribute("aria-pressed"), "false");
    await page.locator(".view-toggle").click(); await page.waitForTimeout(150);
    assert.equal(requests.length, 0, "off must not download audio");
    assert.equal((await sources(page)).length, 0);
    await page.evaluate(() => scrollTo({top:0,behavior:"instant"}));
    await page.waitForFunction(() => !document.querySelector(".masthead").classList.contains("is-tucked"));
    await toggle.click(); await waitCount(page,1);
    assert.equal(await toggle.getAttribute("aria-pressed"),"true");
    exact((await sources(page))[0].duration,.88);
    assert.equal(await page.evaluate(() => localStorage.getItem("portfolio-sound-v1")), "on");
    await page.waitForTimeout(150);
    await page.locator(".view-toggle").click(); await waitCount(page,2);
    exact((await sources(page))[1].duration,.16);
    await page.waitForTimeout(120);
    // Focus and hover may change the visual rack but may not play sound.
    await page.locator(".folder__link").nth(1).focus();
    if (width >= 800) await page.locator(".folder__link").nth(2).hover();
    await page.waitForTimeout(160); assert.equal((await sources(page)).length,2);
    // Actual navigation must not be prevented; the selected destination consumes its cue once.
    // Select a fixed, published project: the active folder can change while
    // the pointer crosses the rack, including to a non-link coming-soon card.
    const folder = page.locator('a.folder__link[href="work/rivo.html"]');
    await folder.focus();
    await folder.click(); await page.waitForURL("**/work/rivo.html");
    await page.waitForFunction(key => JSON.parse(sessionStorage.getItem(key) || "[]").some(x=>x.kind==="arrival"),key);
    assert.equal((await records(page)).filter(x => x.kind==="arrival").length,1);
    assert.equal(await toggle.getAttribute("aria-pressed"),"true");
    await page.reload(); await page.waitForTimeout(250);
    assert.equal((await records(page)).filter(x => x.kind==="arrival").length,1,"refresh must not replay transition");
    // Viewer actions are explicit and use the approved clips.
    const button = page.locator(".shot__inspect").first();
    await button.click(); await waitCount(page,3); exact((await sources(page))[2].duration,.275);
    await page.waitForTimeout(120);
    await page.locator("[data-media-next]").click(); await waitCount(page,4); exact((await sources(page))[3].duration,.19);
    await page.waitForTimeout(120);
    await page.keyboard.press("Escape"); await waitCount(page,5); exact((await sources(page))[4].duration,.17);
    // A real successful response is simulated locally, without submitting a real message.
    await page.goto(origin+"/contact.html");
    await page.route("**/api/contact", route => route.fulfill({status:503, contentType:"application/json", body:'{"ok":false,"code":"PROVIDER_UNAVAILABLE"}'}));
    await page.locator('[name="name"]').fill("Browser test");
    await page.locator('[name="email"]').fill("browser-test@example.com");
    await page.locator('[name="message"]').fill("Local automated test only.");
    await page.locator(".contact__submit button").click();
    await page.waitForFunction(() => document.querySelector(".contact__form")?.dataset.state === "unavailable");
    assert.equal((await sources(page)).length,5,"failed enquiry must not play success");
    await page.unroute("**/api/contact");
    await page.route("**/api/contact", route => route.fulfill({status:202, contentType:"application/json", body:'{"ok":true}'}));
    await page.locator(".contact__submit button").click(); await waitCount(page,6);
    exact((await sources(page))[5].duration,.215);
    await page.locator(".site-footer [data-sound-toggle]").click();
    assert.ok((await page.locator("[data-sound-toggle]").evaluateAll(bs=>bs.map(b=>b.getAttribute("aria-pressed")))).every(v=>v==="false"));
    await page.goto(origin+"/index.html");
    await page.locator(".view-toggle").click(); await page.waitForTimeout(180);
    assert.equal((await sources(page)).length,6,"mute persists across pages");
    const arrival = (await records(page)).find(e=>e.kind==="arrival-played"||e.kind==="arrival-blocked");
    console.log(`Sound checks passed at ${width}px; native transition ${arrival?.kind || "attempted"}.`);
    await ctx.close();
  }
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage(); await page.goto(origin+"/index.html");
  assert.equal(await page.locator(".masthead [data-sound-toggle]").isVisible(),false);
  await ctx.close();
  console.log("Sound checks passed: opt-in, no initial media downloads, real audio decoding, persistence, navigation, viewer, contact, mute and no JS.");
} finally { await browser?.close(); server.close(); }
