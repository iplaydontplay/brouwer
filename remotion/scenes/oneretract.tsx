import React from "react";
import { prog } from "../lib/anim";
import type { V } from "../lib/math";
import { C } from "../lib/theme";
import { Dot, Eq, Path, Svg, Txt, useScene } from "../lib/ui";

const L = (x: number) => 260 + 1400 * x;
const LY = 300;
const XS = Array.from({ length: 17 }, (_, i) => i / 16).filter((x) => x < 0.4 || x > 0.6);
const pushRight = (x: number) => x < 0.5;

const GX = 1220;
const GY = 820;
const GS = 300;
const gq = (u: number, v: number): V => [GX + GS * u, GY - GS * v];

export const OneRetract: React.FC = () => {
  const { f, cue } = useScene();
  const line = prog(f, cue(0) + 20, 30);
  const arcs = prog(f, cue(1) + 30, 30);
  const slide = prog(f, cue(2) + 90, 50);
  const dotsA = prog(f, cue(2) + 30, 20);
  const ends = prog(f, cue(3) + 20, 20);
  const graph = prog(f, cue(5) + 20, 30);
  const jump = prog(f, cue(5) + 90, 16);
  const statement = prog(f, cue(6), 20);

  return (
    <>
      <Svg opacity={1 - 0.75 * statement}>
        <line x1={L(0)} y1={LY} x2={L(line)} y2={LY} stroke={C.cyan} strokeWidth={5} />
        <Dot at={[L(0), LY]} r={10} color={C.cyan} glow={ends} opacity={line} />
        <Dot at={[L(1), LY]} r={10} color={C.cyan} glow={ends} opacity={line} />
        <g opacity={arcs}>
          {XS.map((x, i) => {
            const fx = pushRight(x) ? Math.min(1, x + 0.13) : Math.max(0, x - 0.13);
            const x1 = L(x);
            const x2 = L(fx);
            const h = 60;
            const col = pushRight(x) ? C.pink : C.cyan;
            const dir = Math.sign(x2 - x1);
            return (
              <g key={i}>
                <path d={`M${x1},${LY - 8} Q${(x1 + x2) / 2},${LY - h} ${x2},${LY - 8}`} stroke={col} strokeWidth={3} fill="none" />
                <polygon points={`${x2},${LY - 8} ${x2 - dir * 14},${LY - 20} ${x2 - dir * 4},${LY - 24}`} fill={col} />
                <circle cx={x1} cy={LY} r={5} fill={C.ink} />
              </g>
            );
          })}
        </g>
        <g opacity={dotsA}>
          {XS.map((x, i) => {
            const target = pushRight(x) ? 0 : 1;
            const px = L(x + (target - x) * slide);
            return <circle key={i} cx={px} cy={LY + 90} r={8} fill={pushRight(x) ? C.pink : C.cyan} opacity={0.9} />;
          })}
          <line x1={L(0)} y1={LY + 90} x2={L(1)} y2={LY + 90} stroke={C.dim} strokeWidth={1.5} strokeDasharray="6 8" />
        </g>
        <g opacity={graph}>
          <rect x={GX} y={GY - GS} width={GS} height={GS} fill="none" stroke={C.dim} strokeWidth={2} />
          <Path pts={[gq(0, 0), gq(0.5, 0)]} color={C.pink} width={5} />
          <Path pts={[gq(0.5, 1), gq(1, 1)]} color={C.cyan} width={5} />
          <circle cx={gq(0.5, 0)[0]} cy={gq(0.5, 0)[1]} r={7} fill={C.bg} stroke={C.pink} strokeWidth={3} />
          <line x1={gq(0.5, 0)[0]} y1={gq(0.5, 0.05)[1]} x2={gq(0.5, 0.95)[0]} y2={gq(0.5, 0.95)[1]} stroke={C.coral} strokeWidth={4} strokeDasharray="8 8" opacity={jump} />
        </g>
      </Svg>
      <Eq tex="0" x={L(0)} y={LY + 40} at={cue(0) + 20} out={cue(6)} anchor="center" size={36} />
      <Eq tex="1" x={L(1)} y={LY + 40} at={cue(0) + 20} out={cue(6)} anchor="center" size={36} />
      <Eq tex="\pk{f(x) > x}" x={L(0.2)} y={LY - 110} at={cue(1) + 50} out={cue(6)} anchor="center" size={38} />
      <Eq tex="\cy{f(x) < x}" x={L(0.8)} y={LY - 110} at={cue(1) + 50} out={cue(6)} anchor="center" size={38} />
      <Eq tex="?" x={L(0.5)} y={LY - 50} at={cue(1) + 60} out={cue(6)} anchor="center" size={54} color={C.coral} />

      <Eq tex="\text{assume}\quad f(x) \ne x \ \ \text{for every } x" x={200} y={560} at={cue(1)} out={cue(6)} size={40} />
      <Eq
        tex="r(x) = \begin{cases} \pk{0} & \text{if } f(x) > x \\ \cy{1} & \text{if } f(x) < x \end{cases}"
        x={200}
        y={690}
        at={cue(2) + 30}
        out={cue(6)}
        size={40}
      />
      <Eq tex="r(0) = 0, \qquad r(1) = 1" x={200} y={820} at={cue(3) + 30} out={cue(6)} size={40} />
      <Txt x={200} y={890} at={cue(4) + 20} out={cue(6)} size={27}>
        {"r is constant near every x, so it is continuous"}
      </Txt>
      <Eq tex="r" x={GX - 40} y={GY - GS / 2} at={cue(5) + 20} out={cue(6)} size={38} />
      <Txt x={gq(0.5, 0.5)[0] + 24} y={gq(0.5, 0.5)[1]} at={cue(5) + 90} out={cue(6)} size={30} color={C.coral} weight={600}>
        a jump: impossible
      </Txt>

      <Txt x={960} y={480} at={cue(6)} size={50} anchor="center" color={C.ink} weight={600} maxWidth={1400}>
        {"You can't continuously squash a space onto its boundary while holding the boundary still."}
      </Txt>
    </>
  );
};
