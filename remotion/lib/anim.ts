export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

/** Eased 0→1 progress starting at frame `start`, lasting `len` frames. */
export const prog = (f: number, start: number, len = 20) => easeInOut(clamp01((f - start) / len));
/** Linear 0→1 progress. */
export const lin = (f: number, start: number, len: number) => clamp01((f - start) / len);
/** Visible between `a` and `b` (fade in at a, fade out at b). */
export const win = (f: number, a: number, b = Infinity, len = 14) =>
  prog(f, a, len) * (1 - prog(f, b, len));
