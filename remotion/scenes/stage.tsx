import React from "react";
import { prog, win } from "../lib/anim";
import type { V } from "../lib/math";
import { C } from "../lib/theme";
import { Axes, Disk, Dot, Eq, Path, plane, Svg, Txt, useScene } from "../lib/ui";

const PL = plane(600, 500, 300);
const P: V = [0.62, 0.48];
const Q: V = [-0.55, -0.35];

export const Stage: React.FC = () => {
  const { f, cue } = useScene();
  const axes = prog(f, cue(0) + 10, 30);
  const pA = prog(f, cue(1) + 30, 18);
  const proj = prog(f, cue(1) + 60, 30);
  const tri = win(f, cue(3) + 10, cue(5));
  const lenA = win(f, cue(4) + 5, cue(5) + 40);
  const disk = prog(f, cue(5) + 10, 30);
  const rimGlow = prog(f, cue(7) + 10, 20);
  const pp = PL.P(P);
  const qq = PL.P(Q);
  const corner: V = PL.P([P[0], Q[1]]);
  const pulse = 1 + 0.25 * Math.sin(f / 7) * rimGlow;

  return (
    <>
      <Svg>
        <g opacity={axes}>
          <Axes pl={PL} ext={1.45 * axes} />
        </g>
        {disk > 0 && (
          <g opacity={disk}>
            <Disk pl={PL} rim={0.5 + 0.5 * rimGlow} />
          </g>
        )}
        {rimGlow > 0 && (
          <circle cx={PL.cx} cy={PL.cy} r={PL.s} fill="none" stroke={C.cyan} strokeWidth={22 * pulse} opacity={0.1 * rimGlow} />
        )}
        <Dot at={[PL.cx, PL.cy]} r={6} color={C.ink} opacity={axes} />
        <g opacity={proj * (1 - disk * 0.7)}>
          <Path pts={[pp, [pp[0], PL.cy]]} color={C.pink} width={2.5} dash="8 8" />
          <Path pts={[pp, [PL.cx, pp[1]]]} color={C.cyan} width={2.5} dash="8 8" />
        </g>
        <g opacity={tri}>
          <Path pts={[pp, corner, qq]} color={C.dim} width={2.5} dash="6 7" />
          <Path pts={[qq, pp]} color={C.lime} width={4} />
          <Dot at={qq} r={9} color={C.ink} />
        </g>
        <g opacity={lenA}>
          <Path pts={[[PL.cx, PL.cy], pp]} color={C.lime} width={5} />
        </g>
        <Dot at={pp} r={9} color={C.ink} glow={0.5} opacity={pA} />
      </Svg>

      <Txt x={PL.cx - 18} y={PL.cy + 30} at={cue(1) + 10} out={cue(5)} anchor="right" size={26}>
        origin
      </Txt>
      <Eq tex="\pk{x}" x={(pp[0] + PL.cx) / 2} y={PL.cy + 30} at={cue(1) + 70} out={cue(5)} anchor="center" size={40} />
      <Eq tex="\cy{y}" x={PL.cx - 30} y={(pp[1] + PL.cy) / 2} at={cue(1) + 70} out={cue(5)} anchor="center" size={40} />
      <Eq tex="p" x={pp[0] + 22} y={pp[1] - 26} at={cue(1) + 30} size={44} />
      <Eq tex="q" x={qq[0] - 40} y={qq[1] + 10} at={cue(3) + 10} out={cue(5)} size={44} />
      <Eq tex="\lm{\|p\|}" x={(pp[0] + PL.cx) / 2 - 70} y={(pp[1] + PL.cy) / 2 - 20} at={cue(4) + 10} out={cue(5) + 40} size={38} />

      <Eq tex="p = (\pk{x},\ \cy{y})" x={1120} y={200} at={cue(2)} size={54} />
      <Eq
        tex="d(p, q) = \sqrt{(x_1 - x_2)^2 + (y_1 - y_2)^2}"
        x={1120}
        y={315}
        at={cue(3) + 30}
        size={46}
      />
      <Txt x={1120} y={385} at={cue(3) + 40} out={cue(5)} size={26}>
        {"with p = (x₁, y₁) and q = (x₂, y₂)"}
      </Txt>
      <Eq tex="\lm{\|p\|} = d(p, 0) = \sqrt{x^2 + y^2}" x={1120} y={460} at={cue(4) + 10} size={46} />
      <Eq tex="\pk{D^2} = \{\, p \in \mathbb{R}^2 \;:\; \|p\| \le 1 \,\}" x={1120} y={590} at={cue(5) + 30} size={50} />

      <Eq tex="p \in \mathbb{R}^2" x={1160} y={690} at={cue(6) + 10} out={cue(7)} size={38} />
      <Txt x={1400} y={690} at={cue(6) + 10} out={cue(7)} size={28}>
        p is a point of the plane
      </Txt>
      <Eq tex=":" x={1160} y={750} at={cue(6) + 50} out={cue(7)} size={38} />
      <Txt x={1400} y={750} at={cue(6) + 50} out={cue(7)} size={28}>
        such that
      </Txt>
      <Eq tex="\|p\| \le 1" x={1160} y={810} at={cue(6) + 80} out={cue(7)} size={38} />
      <Txt x={1400} y={810} at={cue(6) + 80} out={cue(7)} size={28}>
        length at most one
      </Txt>

      <Eq tex="\cy{S^1} = \{\, p \in \mathbb{R}^2 \;:\; \|p\| = 1 \,\}" x={1120} y={720} at={cue(7) + 30} size={50} />
      <Txt x={1120} y={800} at={cue(7) + 40} size={28}>
        the boundary circle of the disk
      </Txt>

      <Eq tex="\pk{D^2}" x={PL.X(-0.35)} y={PL.Y(0.2)} at={cue(8)} size={54} anchor="center" />
      <Eq tex="\cy{S^1}" x={PL.X(0.82)} y={PL.Y(0.92)} at={cue(8)} size={54} />
    </>
  );
};
