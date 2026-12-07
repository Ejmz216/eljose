// Shared, non-React state: knob values and per-chapter scroll progress.
// Animations read these every frame, so they live outside React renders.

export const K = {
  heroAmp: 0.5,
  heroFreq: 0.4,
  amp: 0.55,
  freq: 0.4,
  phase: 0.2,
  noise: 0.85,
  gain: 0.6,
  sweep: 0.45,
  tune: 0.3,
  valid: 0.8,
  amount: 0.4,
};

export const P = { c1: 0, c3: 0, c4: 0, c5: 0 };

const listeners = new Set();
export const onChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export const emit = (key, source) => listeners.forEach((fn) => fn(key, source));

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const reduceMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function setupCanvas(canvas) {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * ratio;
  canvas.height = h * ratio;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, w, h };
}
