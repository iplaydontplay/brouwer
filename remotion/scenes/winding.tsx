import React from "react";
import { prog } from "../lib/anim";
import { type V, polar, TAU } from "../lib/math";
import { C } from "../lib/theme";
import { Circle, Dot, Eq, Path, partial, plane, Svg, Txt, useScene } from "../lib/ui";

const PL = plane(500, 500, 230);
const phi = (t: number) => 2 * TAU * t + 1.2 * Math.sin(TAU * t);
const rad = (t: number) => 1 + 0.28 * Math.sin(3 * TAU * t + 0.5);
export const loop2 = (t: number): V => polar(rad(t), phi(t));
const LOOP: V[] = Array.from({ length: 401 }, (_, i) => PL.P(loop2(i / 400)));

const GX0 = 1000;
const GW = 800;
const GY0 = 850;
const KY = 400 / (2 * TAU);
const gpt = (t: number, th: number): V => [GX0 + GW * t, GY0 - KY * th];

export const Winding: React.FC = () => {
  const { f, cue } = useScene();
  const draw = prog(f, cue(1) + 20, 60);
  const origin = prog(f, cue(2), 20);
  const angleA = prog(f, cue(3) + 10, 20);
  const T = prog(f, cue(4) + 20, Math.max(120, cue(7) - cue(4) - 30));
  const graphA = prog(f, cue(4), 20);
  const p = loop2(T);
  const th = phi(T);
  const turns = th / TAU;

  const spiral: V[] = Array.from({ length: 160 }, (_, i) => {
    const a = (th * i) / 159;
    return PL.P(polar(0.2 + 0.035 * a, a));
  });
  const graph: V[] = Array.from({ length: 200 }, (_, i) => {
    const t = (T * i) / 199;
    return gpt(t, phi(t));
  });

  return (
    <>
      <Svg>
        <Path pts={partial(LOOP, draw)} color={C.pink} width={4} />
        <g opacity={origin}>
          <Dot at={[PL.cx, PL.cy]} r={7} color={C.ink} glow={0.6} />
        </g>
        <g opacity={angleA}>
          <Circle c={[PL.cx, PL.cy]} r={PL.s} color={C.dim} width={2} dash="6 8" />
          <Path pts={[[PL.cx, PL.cy], PL.P(p)]} color={C.lime} width={2.5} opacity={0.8} />
          <Dot at={PL.P(polar(1, th))} r={8} color={C.cyan} glow={0.6} />
          <Path pts={spiral} color={C.lime} width={3} />
        </g>
        <Dot at={PL.P(p)} r={10} color={C.pink} glow={0.8} opacity={draw} />

        <g opacity={graphA}>
          <line x1={GX0} y1={GY0} x2={GX0 + GW} y2={GY0} stroke={C.dim} strokeWidth={2} />
          <line x1={GX0} y1={GY0} x2={GX0} y2={GY0 - KY * 2 * TAU - 30} stroke={C.dim} strokeWidth={2} />
          {[1, 2].map((k) => (
            <line key={k} x1={GX0} y1={GY0 - KY * k * TAU} x2={GX0 + GW} y2={GY0 - KY * k * TAU} stroke={C.lime} strokeWidth={1.5} strokeDasharray="8 8" opacity={0.6} />
          ))}
          <Path pts={graph} color={C.lime} width={4} />
          <Dot at={gpt(T, th)} r={7} color={C.lime} glow={0.5} />
        </g>
      </Svg>
      <Eq tex="\pk{\gamma}" x={PL.P(loop2(0.12))[0] + 20} y={PL.P(loop2(0.12))[1] - 20} at={cue(1) + 40} size={44} />
      <Txt x={PL.cx + 14} y={PL.cy + 30} at={cue(2)} size={24}>
        origin
      </Txt>
      <Eq tex="\lm{\theta}" x={PL.cx + 60} y={PL.cy - 20} at={cue(3) + 20} size={36} />

      <Eq tex="\pk{\gamma} : [0,1] \to \mathbb{R}^2 \setminus \{0\}, \qquad \pk{\gamma}(0) = \pk{\gamma}(1)" x={1000} y={150} at={cue(1) + 30} size={42} />
      <Txt x={1000} y={210} at={cue(2) + 10} size={26}>
        {"ℝ² ∖ {0}: the plane with the origin removed"}
      </Txt>
      <Eq tex="\text{one full turn} = 2\pi \approx 6.28" x={1000} y={290} at={cue(3) + 10} out={cue(4)} size={40} />
      <Eq tex="(\cos\theta,\ \sin\theta) = \text{point of } S^1 \text{ at angle } \theta" x={1000} y={370} at={cue(3) + 90} out={cue(4)} size={38} />
      <Eq tex="\pk{\gamma}(t) = \|\pk{\gamma}(t)\|\,\big(\cos \lm{\theta(t)},\ \sin \lm{\theta(t)}\big)" x={1000} y={290} at={cue(4) + 10} size={40} />
      <Eq tex="w(\pk{\gamma}) = \dfrac{\lm{\theta(1)} - \lm{\theta(0)}}{2\pi} \ \in\ \mathbb{Z}" x={1000} y={390} at={cue(7)} size={42} />
      <Txt x={1520} y={390} at={cue(7) + 20} size={24}>
        {"ℤ = whole numbers … −2, −1, 0, 1, 2 …"}
      </Txt>

      <Eq tex="\lm{\theta(t)}" x={GX0 + 12} y={GY0 - KY * 2 * TAU - 46} at={cue(4)} size={32} />
      <Eq tex="t" x={GX0 + GW + 20} y={GY0} at={cue(4)} size={32} />
      <Eq tex="2\pi" x={GX0 - 16} y={GY0 - KY * TAU} at={cue(4)} size={30} anchor="right" />
      <Eq tex="4\pi" x={GX0 - 16} y={GY0 - KY * 2 * TAU} at={cue(4)} size={30} anchor="right" />
      <Txt x={PL.cx} y={PL.cy + PL.s * 1.45} at={cue(4) + 20} size={34} anchor="center" color={C.lime} weight={600}>
        {`turns so far: ${turns.toFixed(2)}`}
      </Txt>
    </>
  );
};
