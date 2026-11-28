import katex from "katex";
import "katex/dist/katex.min.css";
import React, { createContext, useContext, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { prog } from "./anim";
import type { V } from "./math";
import { C, FONT, H, W } from "./theme";

/* ---------------- scene timing context ---------------- */

export type SceneInfo = {
  id: string;
  tag: string;
  from: number;
  dur: number;
  cues: number[];
  lineFrames: number[];
};

export const SceneCtx = createContext<SceneInfo | null>(null);

export const useScene = () => {
  const s = useContext(SceneCtx);
  const f = useCurrentFrame();
  if (!s) throw new Error("useScene outside scene");
  const cue = (i: number) => s.cues[Math.min(i, s.cues.length - 1)] ?? 0;
  const cueEnd = (i: number) => cue(i) + (s.lineFrames[i] ?? 0);
  return { f, cue, cueEnd, dur: s.dur };
};

/* ---------------- math typesetting ---------------- */

const macros = {
  "\\cy": "\\textcolor{#5ce1f7}{#1}",
  "\\pk": "\\textcolor{#f58fd9}{#1}",
  "\\lm": "\\textcolor{#e6f56a}{#1}",
  "\\co": "\\textcolor{#ff6b7a}{#1}",
  "\\dm": "\\textcolor{#8f8bc4}{#1}",
};

export const Tex: React.FC<{ tex: string; size?: number; color?: string }> = ({
  tex,
  size = 46,
  color = C.ink,
}) => {
  const html = useMemo(
    () => katex.renderToString(tex, { throwOnError: false, displayMode: false, macros: { ...macros } }),
    [tex],
  );
  return (
    <span
      style={{ fontSize: size, color, whiteSpace: "nowrap", lineHeight: 1.2 }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

type Anchor = "left" | "center" | "right";
const anchorX = (a: Anchor) => (a === "left" ? "0%" : a === "center" ? "-50%" : "-100%");

/** Absolutely positioned equation that fades/slides in at `at` and out at `out`. */
export const Eq: React.FC<{
  tex: string;
  x: number;
  y: number;
  at: number;
  out?: number;
  size?: number;
  anchor?: Anchor;
  color?: string;
}> = ({ tex, x, y, at, out = Infinity, size = 46, anchor = "left", color }) => {
  const f = useCurrentFrame();
  const a = prog(f, at, 18) * (1 - prog(f, out, 14));
  if (a <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: a,
        transform: `translate(${anchorX(anchor)}, calc(-50% + ${(1 - a) * 16}px))`,
      }}
    >
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Plain text caption (sans), positioned and animated like Eq. */
export const Txt: React.FC<{
  children: React.ReactNode;
  x: number;
  y: number;
  at: number;
  out?: number;
  size?: number;
  anchor?: Anchor;
  color?: string;
  weight?: number;
  maxWidth?: number;
}> = ({ children, x, y, at, out = Infinity, size = 30, anchor = "left", color = C.dim, weight = 400, maxWidth }) => {
  const f = useCurrentFrame();
  const a = prog(f, at, 18) * (1 - prog(f, out, 14));
  if (a <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: a,
        transform: `translate(${anchorX(anchor)}, calc(-50% + ${(1 - a) * 12}px))`,
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        color,
        maxWidth,
        textAlign: anchor === "center" ? "center" : "left",
        lineHeight: 1.3,
      }}
    >
      {children}
    </div>
  );
};

/** Bold highlighted label box, in the style of hand-made math channel thumbnails. */
export const Tag: React.FC<{
  text: string;
  x: number;
  y: number;
  at: number;
  out?: number;
  bg?: string;
  color?: string;
  size?: number;
  rotate?: number;
  anchor?: Anchor;
}> = ({ text, x, y, at, out = Infinity, bg = C.lime, color = C.navy, size = 40, rotate = 0, anchor = "left" }) => {
  const f = useCurrentFrame();
  const a = prog(f, at, 16) * (1 - prog(f, out, 14));
  if (a <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity: a,
        transform: `translate(${anchorX(anchor)}, -50%) rotate(${rotate}deg) scale(${0.85 + 0.15 * a})`,
        background: bg,
        color,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        padding: `${size * 0.12}px ${size * 0.38}px`,
        borderRadius: 6,
        letterSpacing: -0.5,
        whiteSpace: "nowrap",
        lineHeight: 1.15,
      }}
    >
      {text}
    </div>
  );
};

/* ---------------- SVG primitives ---------------- */

export const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg
    width={W}
    height={H}
    viewBox={`0 0 ${W} ${H}`}
    style={{ position: "absolute", inset: 0, opacity, overflow: "visible" }}
  >
    {children}
  </svg>
);

export type Plane = {
  P: (p: V) => V;
  X: (u: number) => number;
  Y: (v: number) => number;
  s: number;
  cx: number;
  cy: number;
};

export const plane = (cx: number, cy: number, s: number): Plane => ({
  P: (p) => [cx + p[0] * s, cy - p[1] * s],
  X: (u) => cx + u * s,
  Y: (v) => cy - v * s,
  s,
  cx,
  cy,
});

export const pathOf = (pts: V[], close = false) =>
  pts.length === 0
    ? ""
    : "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L") + (close ? "Z" : "");

export const Path: React.FC<{
  pts: V[];
  color?: string;
  width?: number;
  close?: boolean;
  fill?: string;
  opacity?: number;
  dash?: string;
}> = ({ pts, color = C.ink, width = 3, close = false, fill = "none", opacity = 1, dash }) => (
  <path
    d={pathOf(pts, close)}
    stroke={color}
    strokeWidth={width}
    fill={fill}
    opacity={opacity}
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeDasharray={dash}
  />
);

export const Arrow: React.FC<{
  from: V;
  to: V;
  color?: string;
  width?: number;
  head?: number;
  opacity?: number;
}> = ({ from, to, color = C.ink, width = 3, head = 14, opacity = 1 }) => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const l = Math.hypot(dx, dy);
  if (l < 0.5) return null;
  const ux = dx / l;
  const uy = dy / l;
  const h = Math.min(head, l * 0.6);
  const bx = to[0] - ux * h;
  const by = to[1] - uy * h;
  const nx = -uy * h * 0.5;
  const ny = ux * h * 0.5;
  return (
    <g opacity={opacity}>
      <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <polygon points={`${to[0]},${to[1]} ${bx + nx},${by + ny} ${bx - nx},${by - ny}`} fill={color} />
    </g>
  );
};

/** Dot with a soft halo (cheap: concentric translucent circles, no filters). */
export const Dot: React.FC<{ at: V; r?: number; color?: string; glow?: number; opacity?: number }> = ({
  at,
  r = 8,
  color = C.ink,
  glow = 0,
  opacity = 1,
}) => (
  <g opacity={opacity}>
    {glow > 0 && (
      <>
        <circle cx={at[0]} cy={at[1]} r={r * (1 + 3.2 * glow)} fill={color} opacity={0.07} />
        <circle cx={at[0]} cy={at[1]} r={r * (1 + 1.8 * glow)} fill={color} opacity={0.14} />
        <circle cx={at[0]} cy={at[1]} r={r * (1 + 0.8 * glow)} fill={color} opacity={0.25} />
      </>
    )}
    <circle cx={at[0]} cy={at[1]} r={r} fill={color} />
  </g>
);

export const Circle: React.FC<{
  c: V;
  r: number;
  color?: string;
  width?: number;
  fill?: string;
  opacity?: number;
  dash?: string;
}> = ({ c, r, color = C.cyan, width = 4, fill = "none", opacity = 1, dash }) => (
  <circle
    cx={c[0]}
    cy={c[1]}
    r={Math.max(0, r)}
    stroke={color}
    strokeWidth={width}
    fill={fill}
    opacity={opacity}
    strokeDasharray={dash}
  />
);

/** The unit disk in a plane: translucent pink fill with a glowing cyan rim. */
export const Disk: React.FC<{ pl: Plane; opacity?: number; rim?: number; fill?: number; dashed?: boolean }> = ({
  pl,
  opacity = 1,
  rim = 1,
  fill = 1,
  dashed = false,
}) => (
  <g opacity={opacity}>
    <circle cx={pl.cx} cy={pl.cy} r={pl.s} fill={C.pink} opacity={0.12 * fill} />
    <circle cx={pl.cx} cy={pl.cy} r={pl.s} fill="none" stroke={C.cyan} strokeWidth={14} opacity={0.12 * rim} />
    <circle
      cx={pl.cx}
      cy={pl.cy}
      r={pl.s}
      fill="none"
      stroke={C.cyan}
      strokeWidth={4}
      opacity={rim}
      strokeDasharray={dashed ? "10 12" : undefined}
    />
  </g>
);

export const Axes: React.FC<{ pl: Plane; ext?: number; opacity?: number }> = ({ pl, ext = 1.35, opacity = 1 }) => (
  <g opacity={opacity}>
    <line x1={pl.X(-ext)} y1={pl.cy} x2={pl.X(ext)} y2={pl.cy} stroke={C.dim} strokeWidth={2} opacity={0.6} />
    <line x1={pl.cx} y1={pl.Y(-ext)} x2={pl.cx} y2={pl.Y(ext)} stroke={C.dim} strokeWidth={2} opacity={0.6} />
  </g>
);

/** Partial polyline for draw-on animations. */
export const partial = (pts: V[], t: number) => pts.slice(0, Math.max(0, Math.round(pts.length * t)));
