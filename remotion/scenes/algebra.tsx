import React from "react";
import { prog, win } from "../lib/anim";
import { type V, add, mul, polar, TAU } from "../lib/math";
import { C } from "../lib/theme";
import { Disk, Dot, Eq, Path, partial, plane, Svg, Tag, Txt, useScene } from "../lib/ui";

const PL = plane(450, 480, 200);
const loopA = (t: number): V => polar(0.85, TAU * t);
const loopB = (t: number): V => add([0.35, 0], polar(0.5, TAU * t));
const concat = (t: number): V => (t < 0.5 ? loopA(2 * t) : loopB(2 * t - 1));
const blob = (t: number): V => polar(0.7 + 0.18 * Math.sin(3 * TAU * t), TAU * t);

export const Algebra: React.FC = () => {
  const { f, cue } = useScene();
  const vizA = win(f, cue(1), cue(4));
  const loopsA = win(f, cue(1), cue(3));
  const T = prog(f, cue(1) + 30, 110);
  const diskA = win(f, cue(3), cue(4));
  const shrink = prog(f, cue(3) + 40, 80);

  const A = Array.from({ length: 120 }, (_, i) => PL.P(loopA(i / 119)));
  const B = Array.from({ length: 120 }, (_, i) => PL.P(loopB(i / 119)));
  const both = Array.from({ length: 240 }, (_, i) => PL.P(concat(i / 239)));
  const shrunk = Array.from({ length: 160 }, (_, i) => PL.P(mul(blob(i / 159), 1 - shrink)));

  return (
    <>
      <Svg opacity={vizA}>
        <g opacity={loopsA}>
          <Path pts={A} color={C.pink} width={2} opacity={0.35} />
          <Path pts={B} color={C.cyan} width={2} opacity={0.35} />
          <Path pts={partial(both, T)} color={T < 0.5 ? C.pink : C.cyan} width={4.5} />
          <Path pts={partial(both, Math.min(T, 0.5))} color={C.pink} width={4.5} />
          <Dot at={PL.P(concat(Math.min(T, 0.999)))} r={9} color={C.lime} glow={0.8} />
          <Dot at={PL.P([0.85, 0])} r={6} color={C.ink} />
          <Dot at={[PL.cx, PL.cy]} r={6} color={C.ink} glow={0.6} />
        </g>
        <g opacity={diskA}>
          <Disk pl={PL} />
          <Path pts={shrunk} color={C.lime} width={4} close />
          <Dot at={[PL.cx, PL.cy]} r={7} color={C.lime} glow={shrink} />
        </g>
      </Svg>
      <Tag text="where's the algebra?" x={960} y={160} at={cue(0)} out={cue(1)} size={56} anchor="center" rotate={-2} />
      <Eq tex="\pk{\gamma}" x={PL.X(-0.85) - 40} y={PL.cy} at={cue(1) + 10} out={cue(3)} size={40} />
      <Eq tex="\cy{\eta}" x={PL.X(0.85) + 24} y={PL.cy - 60} at={cue(1) + 10} out={cue(3)} size={40} />

      <Eq tex="w(\pk{\gamma} * \cy{\eta}) = w(\pk{\gamma}) + w(\cy{\eta}) = 1 + 1 = 2" x={950} y={180} at={cue(1) + 40} out={cue(4)} size={42} />
      <Txt x={950} y={240} at={cue(1) + 40} out={cue(4)} size={26}>
        {"γ ∗ η means: run γ, then run η"}
      </Txt>
      <Txt x={950} y={330} at={cue(2)} out={cue(4)} size={30} color={C.ink} maxWidth={880}>
        {"a group: things you can combine, a do-nothing element, and an undo for each"}
      </Txt>
      <Eq tex="\pi_1(S^1) \ \cong\ \mathbb{Z}" x={950} y={430} at={cue(2) + 150} out={cue(4)} size={54} color={C.lime} />
      <Txt x={1330} y={430} at={cue(2) + 160} out={cue(4)} size={26}>
        {"the fundamental group of the circle"}
      </Txt>
      <Eq tex="H(s, t) = (1 - s)\,\gamma(t)" x={950} y={560} at={cue(3) + 20} out={cue(4)} size={42} />
      <Eq tex="\pi_1(D^2) \ =\ 0" x={950} y={650} at={cue(3) + 70} out={cue(4)} size={54} color={C.lime} />

      <Eq tex="X \xrightarrow{\ \ g\ \ } Y \quad \leadsto \quad \pi_1(X) \xrightarrow{\ \ g_*\ \ } \pi_1(Y), \qquad (h \circ g)_* = h_* \circ g_*" x={960} y={200} at={cue(4)} size={42} anchor="center" />
      <Eq tex="S^1 \xrightarrow{\ \ i\ \ } D^2 \xrightarrow{\ \ r\ \ } S^1, \qquad r \circ i = \mathrm{id}" x={960} y={400} at={cue(5)} size={58} anchor="center" />
      <Eq tex="\mathbb{Z} \xrightarrow{\ \ i_*\ \ } \lm{0} \xrightarrow{\ \ r_*\ \ } \mathbb{Z}, \qquad r_* \circ i_* = \mathrm{id}_{\mathbb{Z}}" x={960} y={550} at={cue(5) + 90} size={58} anchor="center" />
      <Eq tex="1 \ \longmapsto\ \lm{0} \ \longmapsto\ 0 \ \co{\ne\ 1}" x={960} y={720} at={cue(6)} size={64} anchor="center" />
      <Txt x={960} y={850} at={cue(7) + 30} size={32} anchor="center" color={C.ink} weight={600}>
        a question about shapes, answered by numbers
      </Txt>
    </>
  );
};
