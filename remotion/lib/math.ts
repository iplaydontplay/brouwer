export type V = [number, number];

export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
export const len = (a: V) => Math.hypot(a[0], a[1]);
export const norm = (a: V): V => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};
export const rot = (p: V, a: number): V => [
  p[0] * Math.cos(a) - p[1] * Math.sin(a),
  p[0] * Math.sin(a) + p[1] * Math.cos(a),
];
export const lerpV = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const polar = (r: number, a: number): V => [r * Math.cos(a), r * Math.sin(a)];
export const TAU = Math.PI * 2;

/** Radial squash that keeps outputs inside a disk of radius R (continuous). */
export const squash = (v: V, R = 0.97): V => {
  const l = len(v);
  return l <= R ? v : mul(v, R / l);
};

/** Point where the ray from `from` through `p` exits the unit disk. */
export const rayExit = (from: V, p: V): V => {
  const u = sub(p, from);
  const uu = dot(u, u);
  if (uu < 1e-12) return p;
  const pu = dot(p, u);
  const t = (-pu + Math.sqrt(Math.max(0, pu * pu + uu * (1 - dot(p, p))))) / uu;
  return add(p, mul(u, t));
};

/** Numerically locate a fixed point of a map of the unit disk (grid search + Newton). */
export const findFixed = (f: (p: V) => V, R = 1): V => {
  let best: V = [0, 0];
  let bestErr = Infinity;
  const n = 90;
  for (let i = 0; i <= n; i++) {
    for (let j = 0; j <= n; j++) {
      const p: V = [-R + (2 * R * i) / n, -R + (2 * R * j) / n];
      if (len(p) > R) continue;
      const e = len(sub(f(p), p));
      if (e < bestErr) {
        bestErr = e;
        best = p;
      }
    }
  }
  let p = best;
  const h = 1e-5;
  for (let k = 0; k < 30; k++) {
    const g = (q: V) => sub(f(q), q);
    const g0 = g(p);
    const gx = mul(sub(g([p[0] + h, p[1]]), g0), 1 / h);
    const gy = mul(sub(g([p[0], p[1] + h]), g0), 1 / h);
    const det = gx[0] * gy[1] - gy[0] * gx[1];
    if (Math.abs(det) < 1e-12) break;
    const dx = (g0[0] * gy[1] - gy[0] * g0[1]) / det;
    const dy = (gx[0] * g0[1] - g0[0] * gx[1]) / det;
    p = [p[0] - dx, p[1] - dy];
  }
  return p;
};

/** Winding number of a sampled closed curve around the origin (null if it passes too close). */
export const windingOf = (pts: V[], eps = 0.03): number | null => {
  let total = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    if (len(a) < eps) return null;
    let d = Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0]);
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    total += d;
  }
  return Math.round(total / TAU);
};

/** A deliberately "wild" continuous self-map of the unit disk. */
export const wildMap = (p: V): V => {
  const r2 = dot(p, p);
  const q = rot(p, 1.7 * (1 - r2) + 0.5);
  const warped: V = [
    0.78 * q[0] + 0.2 + 0.14 * Math.sin(2.6 * p[1] + 0.4),
    0.78 * q[1] - 0.12 + 0.14 * Math.cos(2.2 * p[0]),
  ];
  return squash(warped, 0.96);
};

export const sampleLoop = (fn: (t: number) => V, n = 240): V[] =>
  Array.from({ length: n }, (_, i) => fn(i / n));
