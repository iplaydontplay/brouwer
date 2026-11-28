import React from "react";
import { prog } from "../lib/anim";
import { type V, TAU } from "../lib/math";
import { C } from "../lib/theme";
import { Dot, Eq, Path, partial, plane, Svg, useScene } from "../lib/ui";

type Ex = { fn: (t: number) => V; tex: string; w: string; col: string };
const EXS: Ex[] = [
  { fn: (t) => [Math.cos(TAU * t), Math.sin(TAU * t)], tex: "(\\cos 2\\pi t,\\ \\sin 2\\pi t)", w: "1", col: C.pink },
  {
    fn: (t) => {
      const r = 1 - 0.22 * Math.sin(Math.PI * t) ** 2;
      return [r * Math.cos(2 * TAU * t), r * Math.sin(2 * TAU * t)];
    },
    tex: "(\\cos 4\\pi t,\\ \\sin 4\\pi t)",
    w: "2",
    col: C.cyan,
  },
  { fn: (t) => [Math.cos(TAU * t), -Math.sin(TAU * t)], tex: "(\\cos 2\\pi t,\\ -\\sin 2\\pi t)", w: "-1", col: C.lime },
  { fn: (t) => [0.6 + 0.4 * Math.cos(TAU * t), 0.25 + 0.4 * Math.sin(TAU * t)], tex: "\\text{misses the origin}", w: "0", col: "#b7b2ff" },
  { fn: () => [0.5, 0.45], tex: "\\gamma(t) = q \\ \\text{for all } t", w: "0", col: C.coral },
];
const PLS = [210, 585, 960, 1335, 1710].map((x) => plane(x, 380, 125));

export const Examples: React.FC = () => {
  const { f, cue } = useScene();
  const starts = [cue(0) + 10, cue(1) + 10, cue(1) + 80, cue(2) + 10, cue(3) + 10];

  return (
    <>
      <Svg>
        {EXS.map((ex, i) => {
          const pl = PLS[i];
          const a = prog(f, starts[i], 16);
          const pass = prog(f, starts[i] + 10, 80);
          const t = f - starts[i] - 10 < 80 ? pass : (((f - starts[i] - 90) / 90) % 1 + 1) % 1;
          const pts = Array.from({ length: 200 }, (_, k) => pl.P(ex.fn(k / 199)));
          return (
            <g key={i} opacity={a}>
              <line x1={pl.X(-1.3)} y1={pl.cy} x2={pl.X(1.3)} y2={pl.cy} stroke={C.dim} strokeWidth={1.5} opacity={0.5} />
              <line x1={pl.cx} y1={pl.Y(-1.3)} x2={pl.cx} y2={pl.Y(1.3)} stroke={C.dim} strokeWidth={1.5} opacity={0.5} />
              <Path pts={partial(pts, pass)} color={ex.col} width={4} />
              <Path pts={[[pl.cx, pl.cy], pl.P(ex.fn(t))]} color={C.ink} width={1.5} opacity={0.5} />
              <Dot at={[pl.cx, pl.cy]} r={6} color={C.ink} glow={0.5} />
              <Dot at={pl.P(ex.fn(t))} r={9} color={ex.col} glow={0.8} />
            </g>
          );
        })}
      </Svg>
      {EXS.map((ex, i) => (
        <React.Fragment key={i}>
          <Eq tex={ex.tex} x={PLS[i].cx} y={590} at={starts[i] + 10} size={28} anchor="center" />
          <Eq tex={`w = ${ex.w}`} x={PLS[i].cx} y={665} at={starts[i] + 90} size={46} anchor="center" color={ex.col} />
        </React.Fragment>
      ))}
      <Eq
        tex="\gamma(t) = (\cos 2\pi t,\ \sin 2\pi t) \ \Longrightarrow\ \theta(t) = 2\pi t \ \Longrightarrow\ w = \dfrac{2\pi - 0}{2\pi} = 1"
        x={960}
        y={830}
        at={cue(4) + 20}
        size={44}
        anchor="center"
      />
    </>
  );
};
