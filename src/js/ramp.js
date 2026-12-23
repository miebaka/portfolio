/* The page-length colour ramp: pure maths, shared by the browser (shell.js), the
   generator (first-paint colours) and the tests (contrast at every scroll position). */
export const STOPS = [0, .24, .42, .72, .9, 1];
export const HOUSE = ["#240000", "#5d0423", "#880c39", "#f7b0be", "#fee8ec", "#fcf8f9"];

const channels = (hex) => hex.slice(1).match(/../g).map((pair) => parseInt(pair, 16));
export const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => (v <= 10 ? v / 3294.6 : ((v / 255 + .055) / 1.055) ** 2.4));
  return .2126 * r + .7152 * g + .0722 * b;
};
/* Relative luminance at which black and white text contrast equally. */
const CROSSOVER = .1791;

export function createRamp(colors = HOUSE) {
  const stops = colors.map((hex, i) => [STOPS[i], channels(hex)]);
  const sample = (t) => {
    const i = stops.findIndex(([at]) => at >= t);
    if (i <= 0) return stops[i < 0 ? stops.length - 1 : 0][1];
    const [from, a] = stops[i - 1], [to, b] = stops[i];
    return a.map((v, k) => Math.round(v + (b[k] - v) * (t - from) / (to - from)));
  };
  let split = 0, right = 1;
  for (let i = 0; i < 20; i++) {
    const mid = (split + right) / 2;
    if (luminance(sample(mid)) < CROSSOVER) split = mid; else right = mid;
  }
  /* progress: 0 at the top of the page, 1 as the footer enters view. */
  const paint = (progress, dark = false) => {
    const t = dark ? 1 - progress : progress;
    /* The visible range narrows where the text colour changes polarity. */
    const span = Math.min(.095, 1 - progress, Math.abs(t - split) * .52);
    const low = sample(Math.max(0, t - span)), high = sample(Math.min(1, t + span));
    const drift = Math.min(.22, Math.abs(t - split) * .42, (1 - progress) * .6);
    const deep = t < split;
    return {
      tone: deep ? "deep" : "pale",
      top: dark ? high : low,
      bottom: dark ? low : high,
      bloom: sample(deep ? Math.min(split - .01, t + drift) : Math.max(split + .01, t - drift)),
    };
  };
  return { sample, split, paint };
}

export const css = (rgb) => `rgb(${rgb.join(" ")})`;
/* "tone;top;bottom;bloom": what boot.js applies before the first paint. */
export const firstPaint = (colors, dark) => {
  const p = createRamp(colors).paint(0, dark);
  return [p.tone, css(p.top), css(p.bottom), css(p.bloom)].join(";");
};

const mix = (a, b, t) => `#${channels(a).map((v, i) => Math.round(v + (channels(b)[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
/* A project without an authored ramp gets one from its cover tone. */
export const rampFromTone = (tone) => [mix(tone, "#000000", .55), mix(tone, "#000000", .15), mix(tone, "#ffffff", .12), mix(tone, "#ffffff", .68), mix(tone, "#ffffff", .89), mix(tone, "#ffffff", .97)];
export const onColor = (hex) => (luminance(channels(hex)) < CROSSOVER ? "#ffffff" : "#000000");
