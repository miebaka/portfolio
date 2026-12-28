import assert from "node:assert/strict";
import test from "node:test";
import { SOUND_FILES, createSoundEngine } from "../src/js/sound.js";

const flush = () => new Promise(resolve => setImmediate(resolve));
function fixture({ fetchClip, state = "running", failContext = false } = {}) {
  const calls = { fetched: [], created: 0, resumed: 0, starts: [], stops: [] };
  let time = 1000, visible = true;
  const context = {
    state,
    destination: {},
    createGain() { return { gain: {}, connect() {} }; },
    resume() { calls.resumed++; context.state = "running"; return Promise.resolve(); },
    decodeAudioData(data) { return Promise.resolve({ marker: new Uint8Array(data)[0] }); },
    createBufferSource() {
      return { buffer: null, connect() {}, disconnect() {}, start() { calls.starts.push(this.buffer.marker); }, stop() { calls.stops.push(this.buffer.marker); } };
    }
  };
  const keys = Object.keys(SOUND_FILES);
  const engine = createSoundEngine({
    createContext: () => { calls.created++; if (failContext) throw Error("unavailable"); return context; },
    fetchClip: (name) => { calls.fetched.push(name); return fetchClip ? fetchClip(name) : Promise.resolve(Uint8Array.of(keys.indexOf(name)).buffer); },
    now: () => time,
    visible: () => visible,
  });
  return { engine, calls, keys, context, advance: (ms) => { time += ms; }, hide: () => { visible = false; } };
}

test("sound is off by default: disabled actions never fetch, create or play audio", async () => {
  const { engine, calls } = fixture();
  engine.play("open", { gesture: true }); engine.unlock();
  await flush();
  assert.deepEqual(calls, { fetched: [], created: 0, resumed: 0, starts: [], stops: [] });
});

test("opt-in primes only the seven assets, but neither preloading nor unlocking plays sound", async () => {
  const { engine, calls, keys } = fixture({ state: "suspended" });
  engine.setEnabled(true); await flush();
  assert.deepEqual(calls.fetched, keys); assert.equal(calls.created, 0);
  engine.unlock(); await flush();
  assert.equal(calls.created, 1); assert.equal(calls.resumed, 1); assert.deepEqual(calls.starts, []);
  engine.play("signature"); assert.deepEqual(calls.starts, [keys.indexOf("signature")]);
});

test("mute stops current audio and ignores new requests; repeat actions never overlap", async () => {
  const { engine, calls, keys, advance } = fixture();
  engine.setEnabled(true); engine.unlock(); await flush();
  engine.play("open"); engine.play("select");
  assert.deepEqual(calls.starts, [keys.indexOf("open")]);
  advance(100);
  engine.play("select"); assert.deepEqual(calls.stops, [keys.indexOf("open")]);
  assert.deepEqual(calls.starts, [keys.indexOf("open"), keys.indexOf("select")]);
  engine.setEnabled(false); engine.play("close", { gesture: true });
  assert.deepEqual(calls.stops, [keys.indexOf("open"), keys.indexOf("select")]);
  assert.equal(calls.starts.length, 2);
});

test("slow cues are discarded after mute, expiration, tab hiding or replacement", async (t) => {
  for (const reason of ["mute", "expired", "hidden", "replaced"]) await t.test(reason, async () => {
    const resolvers = new Map();
    const { engine, calls, advance, hide, keys } = fixture({ fetchClip: name => new Promise(resolve => resolvers.set(name, resolve)) });
    engine.setEnabled(true); engine.unlock(); engine.play("open");
    await flush();
    if (reason === "mute") engine.setEnabled(false);
    if (reason === "expired") advance(451);
    if (reason === "hidden") { hide(); engine.stop(); }
    if (reason === "replaced") engine.play("select");
    for (const [name, resolve] of resolvers) resolve(Uint8Array.of(keys.indexOf(name)).buffer);
    await flush();
    assert.deepEqual(calls.starts, reason === "replaced" ? [keys.indexOf("select")] : []);
  });
});

test("unsupported context or a failed fetch never throws or plays", async () => {
  const bad = fixture({ failContext: true, fetchClip: async () => { throw Error("offline"); } });
  bad.engine.setEnabled(true); bad.engine.play("signature", { gesture: true });
  await flush();
  assert.deepEqual(bad.calls.starts, []);
});
