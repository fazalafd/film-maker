export const CARTOON_FPS = 30;
export const CARTOON_SECONDS = 15;
export const CARTOON_FRAMES = CARTOON_FPS * CARTOON_SECONDS;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

/** Piecewise keyframe track with smoothstep easing between keys. */
export const track = (t: number, keys: [number, number][]): number => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return v0 + (v1 - v0) * smooth((t - t0) / (t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
};

/** 0 before start, 1 inside, 0 after end (with short fades). */
export const window01 = (t: number, start: number, end: number, fade = 0.35) =>
  smooth((t - start) / fade) * (1 - smooth((t - (end - fade)) / fade));

export const captionFor = (t: number): string => {
  if (t < 3) return "Chintu aur Billi park mein aaye…";
  if (t < 6) return "“Namaste! Main Chintu hoon, ye meri dost Billi hai!”";
  if (t < 10) return "Laal ball ke peeche bhaago!";
  if (t < 13) return "Ab dance time!";
  return "Phir milenge, doston!";
};

/** Character palette: one place, every scene imports it (no drift) */
export const CHINTU = {
  skin: '#f2c49b',
  hair: '#2b1b12',
  shirt: '#f7c948', // yellow t-shirt
  pants: '#2f6fb3', // blue pants
  shoe: '#1d1d1d',
  eye: '#1b1b1b',
  mouth: '#7a2b2b',
};

export const BILLI = {
  fur: '#f08a24', // orange cat
  furDark: '#d97214',
  belly: '#ffe2bd',
  eye: '#2e8b3e', // green eyes
  nose: '#e26a6a',
  whisker: '#3a2a1a',
};

export const PARK = {
  skyTop: '#8fd3ff',
  skyBottom: '#e6f7ff',
  sun: '#ffe37a',
  grassFar: '#7fc47a',
  grass: '#5fae5a',
  grassDark: '#4a9046',
  path: '#e3c99a',
  trunk: '#7a5230',
  leaf: '#3f8f45',
  leaf2: '#58a95c',
  bench: '#a6713f',
  benchDark: '#7d5229',
  cloud: '#ffffff',
};
