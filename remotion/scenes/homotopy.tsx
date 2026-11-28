import React from "react";
import { lerp, prog, win } from "../lib/anim";
import { type V, add, len, polar, sampleLoop, TAU, windingOf } from "../lib/math";
import { C } from "../lib/theme";
import { Circle, Dot, Eq, Path, plane, Svg, Tag, Txt, useScene } from "../lib/ui";

const PL = plane(520, 470, 215);
export const H = (s: number, t: number): V => {
  const r = lerp(1, 0.86 + 0.38 * Math.cos(5 * TAU * t), s);
  return polar(r * (1 + 0.15 * s * Math.sin(TAU * t)), TAU * t + 0.4 * s * Math.sin(2 * TAU * t));
};
const loopPts = (s: number) => Array.from({ length: 220 }, (_, i) => PL.P(H(s, i / 219)));
const M = (() => {
  let m = Infinity;
  for (let i = 0; i <= 40; i++) for (let j = 0; j < 300; j++) m = Math.min(m, len(H(i / 40, j / 300)));
  return m;
})();
const GHOSTS = Array.from({ length: 11 }, (_, i) => i / 10);

export const Homotopy: React.FC = () => {
  const { f, cue } = useScene();
  const famA = win(f, cue(0), cue(7), 16);
  const osc = f < cue(4) ? (1 - Math.cos(Math.max(0, f - cue(0) - 20) / 45)) / 2 : 0.45;
  const s = osc;
  const ghostA = prog(f, cue(0) + 60, 30);
  const mA = prog(f, cue(3) + 30, 20);
  const stepA = win(f, cue(4) + 10, cue(6));
  const chain = Math.max(0, (f - cue(6) - 10) / 14);
  const s2 = s + 0.1;

  const slide = prog(f, cue(7) + 30, 110);
  const cc: V = [lerp(-0.1, 1.6, slide), 0.05];
  const circ = sampleLoop((t) => add(cc, polar(0.85, TAU * t)), 200);
  const wNow = windingOf(circ, 0.06);
  const crossA = prog(f, cue(7), 20);

  return (
    <>
      <Svg>
        <g opacity={famA}>
          {GHOSTS.map((g, i) => (
            <Path key={i} pts={loopPts(g)} color={C.pink} width={chain > i && chain < i + 2 ? 4 : 1.5} opacity={ghostA * (chain > i && chain < i + 2 ? 0.9 : 0.2)} close />
          ))}
          <Circle c={[PL.cx, PL.cy]} r={M * PL.s} color={C.lime} width={2.5} dash="6 7" opacity={mA} />
          <g opacity={stepA}>
            <Path pts={loopPts(Math.min(1, s2))} color={C.cyan} width={3.5} close />
            {Array.from({ length: 24 }, (_, k) => {
              const t = k / 24;
              return <Path key={k} pts={[PL.P(H(s, t)), PL.P(H(Math.min(1, s2), t))]} color={C.ink} width={2} />;
            })}
          </g>
          <Path pts={loopPts(s)} color={C.pink} width={4.5} close />
          <Dot at={[PL.cx, PL.cy]} r={8} color={C.lime} glow={1} />
          <line x1={220} y1={860} x2={820} y2={860} stroke={C.dim} strokeWidth={3} />
          <Dot at={[220 + 600 * s, 860]} r={12} color={C.pink} glow={0.6} />
        </g>
        <g opacity={crossA}>
          <line x1={PL.X(-1.4)} y1={PL.cy} x2={PL.X(2.5)} y2={PL.cy} stroke={C.dim} strokeWidth={1.5} opacity={0.4} />
          <Path pts={circ.map(PL.P)} color={wNow === null ? C.coral : C.cyan} width={4.5} close />
          <Dot at={[PL.cx, PL.cy]} r={9} color={wNow === null ? C.coral : C.lime} glow={wNow === null ? 2 : 1} />
        </g>
      </Svg>
      <Eq tex="s = 0" x={220} y={905} at={cue(0) + 20} out={cue(7)} size={30} anchor="center" />
      <Eq tex="s = 1" x={820} y={905} at={cue(0) + 20} out={cue(7)} size={30} anchor="center" />
      <Eq tex={`\\pk{\\gamma_{s}}, \\quad s = ${s.toFixed(2)}`} x={520} y={80} at={cue(0) + 20} out={cue(7)} size={36} anchor="center" />
      <Eq tex="w(\pk{\gamma_s}) = 1" x={PL.cx} y={790} at={cue(2)} out={cue(7)} size={46} anchor="center" color={C.lime} />
      <Eq tex="\lm{m}" x={PL.cx + M * PL.s * 0.72 + 10} y={PL.cy - M * PL.s * 0.72 - 10} at={cue(3) + 40} out={cue(7)} size={36} />
      <Eq
        tex={wNow === null ? "w = \\co{\\ ?}" : `w = ${wNow}`}
        x={PL.cx + 200}
        y={790}
        at={cue(7) + 10}
        size={50}
        anchor="center"
        color={C.cyan}
      />

      <Eq tex="H : [0,1] \times [0,1] \to \mathbb{R}^2 \setminus \{0\}\ \ \text{continuous}" x={1020} y={150} at={cue(1)} size={38} />
      <Eq tex="\pk{\gamma_s}(t) = H(s, t), \qquad H(s, 0) = H(s, 1)" x={1020} y={235} at={cue(1) + 50} size={38} />
      <Eq tex="\|H(s, t)\| \ \ge\ \lm{m} > 0" x={1020} y={330} at={cue(3) + 20} size={38} />
      <Eq tex="|s - s'| < \delta \ \Longrightarrow\ \|H(s, t) - H(s', t)\| < \lm{m}" x={1020} y={420} at={cue(4) + 20} size={38} />
      <Eq tex="\Longrightarrow\ w(\pk{\gamma_s}) = w(\cy{\gamma_{s'}}) \quad \text{(dog on a leash)}" x={1020} y={505} at={cue(5) + 20} size={38} />
      <Eq tex="w(\gamma_0) = w(\gamma_{s_1}) = w(\gamma_{s_2}) = \cdots = w(\gamma_1)" x={1020} y={600} at={cue(6) + 10} size={38} />
      <Txt x={1020} y={690} at={cue(7) + 10} size={28} color={C.coral} weight={600}>
        crossing the origin breaks everything
      </Txt>
      <Tag text="homotopy invariant" x={1020} y={790} at={cue(8)} size={40} />
      <Txt x={1020} y={860} at={cue(8) + 20} size={28}>
        {"deform without touching the origin → winding number unchanged"}
      </Txt>
    </>
  );
};
