import React from "react";
import { prog, win } from "../lib/anim";
import { type V, len, lerpV, mul, rayExit, sub } from "../lib/math";
import { C } from "../lib/theme";
import { Disk, Dot, Eq, Path, plane, Svg, Txt, useScene } from "../lib/ui";

const PL = plane(500, 500, 320);
const A2: V = [0.42, 0.3];
const fA = (p: V): V => mul([p[0] + A2[0], p[1] + A2[1]], 0.5);

const MANY: V[] = (() => {
  const out: V[] = [];
  for (let x = -0.9; x <= 0.91; x += 0.18)
    for (let y = -0.9; y <= 0.91; y += 0.18) {
      const p: V = [x, y];
      if (len(p) < 0.92 && len(sub(p, A2)) > 0.28) out.push(p);
    }
  return out;
})();

const ONE_P: V = [-0.28, -0.22];
const ONE_FP: V = [0.18, 0.26];
const BND_P: V = [Math.cos(3.6), Math.sin(3.6)];
const BND_FP: V = [-0.2, -0.05];

export const Construct: React.FC = () => {
  const { f, cue } = useScene();

  const one = win(f, cue(1), cue(2) + 10);
  const oneRay = prog(f, cue(1) + 50, 40);
  const many = win(f, cue(2), cue(4));
  const manyRay = prog(f, cue(2) + 20, 50);
  const fog = win(f, cue(2) + 30, cue(4));
  const slide = prog(f, cue(3) + 20, 50);
  const bnd = prog(f, cue(4) + 10, 20);
  const bndRay = prog(f, cue(4) + 40, 30);

  const rOne = rayExit(ONE_FP, ONE_P);
  const rB = rayExit(BND_FP, BND_P);

  return (
    <>
      <Svg>
        <Disk pl={PL} />
        <g opacity={one}>
          <Path pts={[PL.P(ONE_FP), PL.P(lerpV(ONE_FP, rOne, oneRay))]} color={C.lime} width={3.5} />
          <Dot at={PL.P(ONE_FP)} r={9} color={C.cyan} glow={0.5} />
          <Dot at={PL.P(ONE_P)} r={9} color={C.pink} glow={0.5} />
          <Dot at={PL.P(rOne)} r={10} color={C.lime} glow={1} opacity={prog(f, cue(1) + 85, 12)} />
        </g>
        <g opacity={many}>
          {MANY.map((p, i) => {
            const fp = fA(p);
            const r = rayExit(fp, p);
            const end = lerpV(p, r, manyRay);
            const mover = lerpV(p, r, slide);
            return (
              <g key={i}>
                <Path pts={[PL.P(p), PL.P(end)]} color={C.lime} width={1.6} opacity={0.45} />
                <circle cx={PL.P(mover)[0]} cy={PL.P(mover)[1]} r={4.5} fill={slide > 0.98 ? C.lime : C.pink} />
              </g>
            );
          })}
          <circle cx={PL.X(A2[0])} cy={PL.Y(A2[1])} r={0.27 * PL.s} fill="#0c0a26" opacity={0.92 * fog} />
          <circle cx={PL.X(A2[0])} cy={PL.Y(A2[1])} r={0.27 * PL.s} fill="none" stroke={C.dim} strokeWidth={2} strokeDasharray="5 7" opacity={fog} />
        </g>
        <g opacity={bnd}>
          <Path pts={[PL.P(BND_FP), PL.P(lerpV(BND_FP, rB, bndRay))]} color={C.lime} width={3.5} />
          <Dot at={PL.P(BND_FP)} r={9} color={C.cyan} glow={0.5} />
          <Dot at={PL.P(BND_P)} r={11} color={C.lime} glow={1.2} />
        </g>
      </Svg>

      <Eq tex="\cy{f(p)}" x={PL.P(ONE_FP)[0] + 18} y={PL.P(ONE_FP)[1] - 30} at={cue(1) + 10} out={cue(2) + 10} size={38} />
      <Eq tex="\pk{p}" x={PL.P(ONE_P)[0] + 16} y={PL.P(ONE_P)[1] + 34} at={cue(1) + 10} out={cue(2) + 10} size={38} />
      <Eq tex="\lm{r(p)}" x={PL.P(rOne)[0] - 20} y={PL.P(rOne)[1] + 40} at={cue(1) + 85} out={cue(2) + 10} size={38} anchor="right" />
      <Txt x={PL.X(A2[0])} y={PL.Y(A2[1])} at={cue(2) + 40} out={cue(4)} size={22} anchor="center" maxWidth={160}>
        {"(don't look)"}
      </Txt>
      <Eq tex="r(\lm{p}) = \lm{p}" x={PL.P(BND_P)[0] - 20} y={PL.P(BND_P)[1] + 50} at={cue(4) + 60} size={38} anchor="right" />
      <Eq tex="\cy{f(p)}" x={PL.P(BND_FP)[0] + 18} y={PL.P(BND_FP)[1] - 30} at={cue(4) + 20} size={36} />

      <Eq tex="f(p) \ne p \quad \text{for every } p \in D^2" x={1000} y={160} at={cue(0) + 30} size={42} />
      <Eq tex="r : D^2 \to S^1" x={1000} y={240} at={cue(3) + 20} size={42} />
      <Eq tex="u = p - f(p) \ \ne\ 0" x={1000} y={320} at={cue(5) + 10} size={42} />
      <Eq tex="r(p) = p + t\,u, \qquad t \ge 0, \qquad \|r(p)\| = 1" x={1000} y={400} at={cue(5) + 60} size={42} />
      <Eq tex="p \cdot u = p_x u_x + p_y u_y, \qquad \|u\|^2 = u \cdot u" x={1000} y={490} at={cue(6) + 10} size={40} />
      <Eq tex="\|p + t u\|^2 = 1 \iff \|u\|^2\, t^2 + 2\,(p \cdot u)\, t + \|p\|^2 - 1 = 0" x={1000} y={580} at={cue(7) + 10} size={38} />
      <Eq
        tex="t = \dfrac{-\,p \cdot u + \sqrt{(p \cdot u)^2 + \|u\|^2\,\big(1 - \|p\|^2\big)}}{\lm{\|u\|^2}}"
        x={1000}
        y={710}
        at={cue(7) + 70}
        size={44}
      />
      <Txt x={1000} y={830} at={cue(8) + 40} size={27} color={C.lime}>
        {"the denominator is never zero, because f(p) ≠ p"}
      </Txt>
      <Eq tex="\Longrightarrow\ r \ \text{is a continuous retraction} \ \ \checkmark" x={1000} y={900} at={cue(9)} size={42} />
    </>
  );
};
