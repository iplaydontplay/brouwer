import React from "react";
import { prog, win } from "../lib/anim";
import { type V, len, lerpV, mul, rot, sub } from "../lib/math";
import { C } from "../lib/theme";
import { Arrow, Disk, Dot, Eq, plane, Svg, Txt, useScene } from "../lib/ui";

export const PL_FN = plane(560, 490, 310);
const PL = PL_FN;

export const GRID: V[] = (() => {
  const pts: V[] = [];
  for (let x = -1; x <= 1.001; x += 0.2)
    for (let y = -1; y <= 1.001; y += 0.2) if (Math.hypot(x, y) <= 0.95) pts.push([x, y]);
  return pts;
})();

export const A_PT: V = [0.45, 0.2];
export const rotQ = (p: V): V => [-p[1], p[0]];
export const pullA = (p: V): V => mul([p[0] + A_PT[0], p[1] + A_PT[1]], 0.5);

/** Shortened arrow from p toward f(p), drawn in pixels. */
export const FieldArrow: React.FC<{ p: V; d: V; opacity?: number; color?: string }> = ({
  p,
  d,
  opacity = 1,
  color = C.ink,
}) => {
  const L = len(d);
  if (L < 1e-4) return null;
  const shown = Math.min(L * 0.26, 0.16);
  const tip: V = [p[0] + (d[0] / L) * shown, p[1] + (d[1] / L) * shown];
  return <Arrow from={PL.P(p)} to={PL.P(tip)} color={color} width={2.5} head={11} opacity={opacity} />;
};

const dotColor = (p: V) => {
  const a = Math.atan2(p[1], p[0]);
  return a > 1.6 ? C.pink : a > 0 ? C.cyan : a > -1.6 ? C.lime : "#b7b2ff";
};

export const Functions: React.FC = () => {
  const { f, cue } = useScene();
  const one = win(f, cue(1), cue(3));
  const p0: V = [-0.45, 0.3];
  const fp0: V = [0.38, -0.25];
  const dotsA = win(f, cue(3), cue(4) + 40);
  const spin = prog(f, cue(3) + 30, 60);
  const field = prog(f, cue(4) + 20, 24);
  const morph = prog(f, cue(5) + 20, 40);
  const aA = prog(f, cue(5) + 10, 16);

  const mid = lerpV(PL.P(p0), PL.P(fp0), 0.5);
  const ctrl: V = [mid[0] + 40, mid[1] - 120];

  return (
    <>
      <Svg>
        <Disk pl={PL} />
        <g opacity={one}>
          <path
            d={`M${PL.P(p0)[0]},${PL.P(p0)[1]} Q${ctrl[0]},${ctrl[1]} ${PL.P(fp0)[0]},${PL.P(fp0)[1]}`}
            stroke={C.ink}
            strokeWidth={3}
            fill="none"
            strokeDasharray={`${prog(f, cue(1) + 30, 30) * 900} 900`}
          />
          <Dot at={PL.P(p0)} r={9} color={C.pink} glow={0.5} />
          <Dot at={PL.P(fp0)} r={9} color={C.cyan} glow={0.5} opacity={prog(f, cue(1) + 55, 12)} />
        </g>
        <g opacity={dotsA}>
          {GRID.map((p, i) => {
            const q = PL.P(rot(p, (spin * Math.PI) / 2));
            return <circle key={i} cx={q[0]} cy={q[1]} r={6} fill={dotColor(p)} opacity={0.9} />;
          })}
        </g>
        <g opacity={field}>
          {GRID.map((p, i) => {
            const d = lerpV(sub(rotQ(p), p), sub(pullA(p), p), morph);
            return <FieldArrow key={i} p={p} d={d} />;
          })}
        </g>
        <Dot at={PL.P(A_PT)} r={9} color={C.lime} glow={0.8} opacity={aA} />
      </Svg>
      <Eq tex="\pk{p}" x={PL.P(p0)[0] - 46} y={PL.P(p0)[1]} at={cue(1) + 10} out={cue(3)} size={44} />
      <Eq tex="\cy{f(p)}" x={PL.P(fp0)[0] + 20} y={PL.P(fp0)[1] + 40} at={cue(1) + 60} out={cue(3)} size={44} />
      <Eq tex="\lm{a}" x={PL.P(A_PT)[0] + 18} y={PL.P(A_PT)[1] - 26} at={cue(5) + 14} size={42} />

      <Eq tex="f : \pk{D^2} \to \cy{D^2}" x={1100} y={230} at={cue(2)} size={58} />
      <Eq tex="p \ \mapsto\ f(p)" x={1100} y={320} at={cue(2) + 30} size={50} />
      <Txt x={1100} y={385} at={cue(2) + 30} size={27}>
        {"inputs come from the first disk, outputs land in the second"}
      </Txt>

      <Eq tex="f(x, y) = (-y,\ x)" x={1100} y={500} at={cue(3) + 10} size={50} />
      <Txt x={1100} y={560} at={cue(3) + 10} size={27}>
        quarter turn counterclockwise
      </Txt>
      <Txt x={1100} y={630} at={cue(4) + 40} out={cue(5)} size={27} color={C.ink}>
        arrows point from p toward f(p), shortened
      </Txt>

      <Eq tex="f(p) = \tfrac{1}{2}\,(p + \lm{a})" x={1100} y={690} at={cue(5) + 30} size={50} />
      <Txt x={1100} y={750} at={cue(5) + 30} size={27}>
        halfway from p to a: the average of p and a
      </Txt>
    </>
  );
};
