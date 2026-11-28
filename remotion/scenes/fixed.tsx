import React from "react";
import { prog, win } from "../lib/anim";
import { type V, findFixed, lerpV, sub, wildMap } from "../lib/math";
import { C, FONT } from "../lib/theme";
import { Disk, Dot, Eq, Svg, Tag, Txt, useScene } from "../lib/ui";
import { A_PT, FieldArrow, GRID, PL_FN as PL, pullA, rotQ } from "./functions";

const refl = (p: V): V => [p[0], -p[1]];
export const WILD_FIXED = findFixed(wildMap);

export const Fixed: React.FC = () => {
  const { f, cue } = useScene();
  const m1 = prog(f, cue(3), 36);
  const m2 = prog(f, cue(4), 36);
  const m3 = prog(f, cue(6), 40);

  const disp = (p: V): V => {
    let d = lerpV(sub(rotQ(p), p), sub(pullA(p), p), m1);
    d = lerpV(d, sub(refl(p), p), m2);
    return lerpV(d, sub(wildMap(p), p), m3);
  };

  const fieldA = prog(f, cue(1), 20);
  const gRot = win(f, cue(2) + 10, cue(3));
  const gA = win(f, cue(3) + 30, cue(4));
  const gLine = win(f, cue(4) + 30, cue(6));
  const gWild = prog(f, cue(6) + 40, 20);
  const pulse = 1 + 0.3 * Math.sin(f / 6);
  const boxA = prog(f, cue(5) + 30, 20);

  return (
    <>
      <Svg>
        <Disk pl={PL} />
        <g opacity={fieldA}>
          {GRID.map((p, i) => (
            <FieldArrow key={i} p={p} d={disp(p)} />
          ))}
        </g>
        <Dot at={PL.P([0, 0])} r={10 * pulse} color={C.lime} glow={1.2} opacity={gRot} />
        <Dot at={PL.P(A_PT)} r={10 * pulse} color={C.lime} glow={1.2} opacity={gA} />
        <g opacity={gLine}>
          <line x1={PL.X(-1)} y1={PL.cy} x2={PL.X(1)} y2={PL.cy} stroke={C.lime} strokeWidth={14} opacity={0.15} />
          <line x1={PL.X(-1)} y1={PL.cy} x2={PL.X(1)} y2={PL.cy} stroke={C.lime} strokeWidth={4} />
        </g>
        <Dot at={PL.P(WILD_FIXED)} r={10 * pulse} color={C.lime} glow={1.4} opacity={gWild} />
      </Svg>

      <Eq tex="f(\lm{p}) = \lm{p}" x={1080} y={200} at={cue(0) + 30} size={76} />
      <Txt x={1080} y={280} at={cue(1)} out={cue(5)} size={28}>
        a fixed point: the arrow there has length zero
      </Txt>
      <Eq tex="f(x,y) = (-y,\ x)" x={1080} y={380} at={cue(2)} out={cue(3)} size={46} />
      <Txt x={1080} y={440} at={cue(2) + 20} out={cue(3)} size={28} color={C.lime}>
        fixed point: the origin
      </Txt>
      <Eq tex="f(p) = \tfrac12 (p + a), \qquad f(a) = \tfrac12(a + a) = a" x={1080} y={380} at={cue(3) + 20} out={cue(4)} size={46} />
      <Txt x={1080} y={440} at={cue(3) + 40} out={cue(4)} size={28} color={C.lime}>
        fixed point: a
      </Txt>
      <Eq tex="f(x, y) = (x,\ -y)" x={1080} y={380} at={cue(4) + 20} out={cue(5)} size={46} />
      <Txt x={1080} y={440} at={cue(4) + 40} out={cue(5)} size={28} color={C.lime}>
        fixed points: the whole mirror line
      </Txt>

      <div
        style={{
          position: "absolute",
          left: 1040,
          top: 470,
          width: 820,
          height: 300,
          border: `3px solid ${C.lime}`,
          borderRadius: 18,
          background: "rgba(230,245,106,0.05)",
          opacity: boxA,
          transform: `scale(${0.96 + 0.04 * boxA})`,
          fontFamily: FONT,
        }}
      />
      <Tag text="brouwer's fixed point theorem" x={1070} y={470} at={cue(5) + 30} size={34} />
      <Eq tex="f : D^2 \to D^2 \ \text{continuous}" x={1450} y={580} at={cue(5) + 60} size={46} anchor="center" />
      <Eq tex="\Longrightarrow\quad \exists\, \lm{p} \in D^2 \ \text{ with } \ f(\lm{p}) = \lm{p}" x={1450} y={680} at={cue(5) + 90} size={46} anchor="center" />
      <Txt x={1080} y={860} at={cue(6) + 50} size={28}>
        a wild continuous map — and its fixed point
      </Txt>
    </>
  );
};
