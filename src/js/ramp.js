/* The page-length colour ramp: pure maths, shared by the browser (shell.js), the
   generator (first-paint colours) and the tests (contrast at every scroll position). */
/* The deep and pale ends hold; the mid-tones, which only take black text, pass quickly between them. */
export const STOPS = [0, .26, .5, .66, .84, 1];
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
  /* Pale backgrounds take the page's own darkest colour as ink once it clears 5:1; the mid-tones need pure black. */
  const ink = luminance(channels(colors[0])) + .05;
  const soft = (parts) => parts.every((rgb) => (luminance(rgb) + .05) / ink >= 5);
  /* progress: 0 at the top of the page, 1 as the footer enters view. */
  const paint = (progress, dark = false) => {
    const t = dark ? 1 - progress : progress;
    /* The visible range narrows where the text colour changes polarity. */
    const span = Math.min(.095, 1 - progress, Math.abs(t - split) * .52);
    const low = sample(Math.max(0, t - span)), high = sample(Math.min(1, t + span));
    const drift = Math.min(.22, Math.abs(t - split) * .42, (1 - progress) * .6);
    const deep = t < split;
    const bloom = sample(deep ? Math.min(split - .01, t + drift) : Math.max(split + .01, t - drift));
    return {
      tone: deep ? "deep" : soft([low, high, bloom]) ? "soft" : "pale",
      top: dark ? high : low,
      bottom: dark ? low : high,
      bloom,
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

/* Bound the composite over any artwork. White behind light ink and black
   behind dark ink are the worst cases, since luminance is monotone in RGB. */
export function mastheadSurface(frame, scroll, height) {
  const lightInk = frame.tone === "deep";
  const ink = lightInk ? 255 : 0;
  const u = Math.max(0, Math.min(1, scroll / Math.max(1, height * 1.5)));
  const fade = u * u * (3 - 2 * u);
  const mid = 1 - Math.min(1, Math.abs(luminance(frame.top) - CROSSOVER) / .18);
  const alpha = Math.round(100 * (.72 + .06 * fade + .12 * mid)) / 100;
  const tint = mix => frame.top.map(c => Math.round(c + (255 - ink - c) * mix));
  const passes = mix => {
    // Cover both the glass over artwork and the opaque 8% ink highlight.
    const coverage = Math.min(alpha, .92);
    const y = luminance(tint(mix).map(c => coverage * c + (1 - coverage) * ink));
    return lightInk ? 1.05 / (y + .05) >= 7.1 : (y + .05) / .05 >= 7.1;
  };
  let lo = 0, hi = 0;
  if (!passes(0)) {
    hi = 1;
    for (let i = 0; i < 8; i++) {
      const m = (lo + hi) / 2;
      if (passes(m)) hi = m; else lo = m;
    }
  }
  return { tint: tint(hi), alpha, ink, blur: Math.round(fade * Math.min(20, height / 5)) };
}
