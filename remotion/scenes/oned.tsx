import React from "react";
import { prog, win } from "../lib/anim";
import type { V } from "../lib/math";
import { C } from "../lib/theme";
import { Dot, Eq, Path, partial, Svg, Txt, useScene } from "../lib/ui";

export const f1 = (x: number) => 0.48 + 0.42 * Math.sin(6.5 * x + 0.5);
export const g1 = (x: number) => f1(x) - x;

export const CROSSINGS: number[] = (() => {
  const out: number[] = [];
  const n = 2000;
  for (let i = 0; i < n; i++) {
    const a = i / n;
    const b = (i + 1) / n;
    if (g1(a) * g1(b) <= 0) {
      let lo = a;
      let hi = b;
      for (let k = 0; k < 40; k++) {
        const m = (lo + hi) / 2;
        if (g1(lo) * g1(m) <= 0) hi = m;
        else lo = m;
      }
      out.push((lo + hi) / 2);
    }
  }
  return out;
})();

const X0 = 200;
const Y0 = 820;
const S = 640;
const sq = (u: number, v: number): V => [X0 + S * u, Y0 - S * v];
const GRAPH: V[] = Array.from({ length: 300 }, (_, i) => sq(i / 299, f1(i / 299)));

export const OneD: React.FC = () => {
  const { f, cue } = useScene();
  const interval = prog(f, cue(0) + 20, 30);
  const box = prog(f, cue(1), 24);
  const draw = prog(f, cue(1) + 30, 70);
  const diag = prog(f, cue(2) + 10, 30);
  const cross = prog(f, cue(2) + 60, 20);
  const walls = win(f, cue(3) + 10, cue(4) + 20);
  const gbars = prog(f, cue(4) + 30, 30);
  const final = prog(f, cue(7), 20);
  const pulse = 1 + 0.3 * Math.sin(f / 6) * final;

  return (
    <>
      <Svg>
        <g opacity={box}>
          <rect x={X0} y={Y0 - S} width={S} height={S} fill="rgba(245,143,217,0.06)" stroke={C.dim} strokeWidth={2} />
        </g>
        <line x1={X0} y1={Y0} x2={X0 + S * interval} y2={Y0} stroke={C.cyan} strokeWidth={6} />
        <Dot at={sq(0, 0)} r={9} color={C.cyan} opacity={interval} />
        <Dot at={sq(1, 0)} r={9} color={C.cyan} opacity={interval} />
        <Path pts={[sq(0, 0), sq(diag, diag)]} color={C.ink} width={2.5} dash="10 9" opacity={0.8} />
        <g opacity={gbars}>
          {Array.from({ length: 33 }, (_, i) => {
            const x = i / 32;
            const v = g1(x);
            return (
              <line
                key={i}
                x1={sq(x, x)[0]}
                y1={sq(x, x)[1]}
                x2={sq(x, f1(x))[0]}
                y2={sq(x, f1(x))[1]}
                stroke={v >= 0 ? C.cyan : C.coral}
                strokeWidth={4}
                opacity={0.6}
              />
            );
          })}
        </g>
        <Path pts={partial(GRAPH, draw)} color={C.pink} width={5} />
        {CROSSINGS.map((c, i) => (
          <Dot key={i} at={sq(c, c)} r={9 * pulse} color={C.lime} glow={0.8 + final} opacity={cross} />
        ))}
        <g opacity={walls}>
          <Dot at={sq(0, f1(0))} r={11} color={C.cyan} glow={1} />
          <Dot at={sq(1, f1(1))} r={11} color={C.coral} glow={1} />
        </g>
      </Svg>
      <Eq tex="0" x={X0} y={Y0 + 34} at={cue(0) + 20} anchor="center" size={34} />
      <Eq tex="1" x={X0 + S} y={Y0 + 34} at={cue(0) + 20} anchor="center" size={34} />
      <Eq tex="1" x={X0 - 30} y={Y0 - S} at={cue(1)} anchor="center" size={34} />
      <Eq tex="\pk{f}" x={sq(0.5, f1(0.5))[0] + 10} y={sq(0.5, f1(0.5))[1] - 40} at={cue(1) + 80} size={42} />
      <Eq tex="y = x" x={X0 + S + 14} y={Y0 - S + 20} at={cue(2) + 30} size={34} />

      <Eq tex="[0,1] = \{\, x \in \mathbb{R} : 0 \le x \le 1 \,\}" x={1000} y={170} at={cue(0) + 20} size={42} />
      <Txt x={1000} y={225} at={cue(0) + 30} size={25}>
        {"ℝ is the real number line"}
      </Txt>
      <Eq tex="\pk{f} : [0,1] \to [0,1] \ \text{ continuous}" x={1000} y={300} at={cue(1) + 10} size={42} />
      <Eq tex="\text{fixed point:}\quad \pk{f}(x) = x" x={1000} y={385} at={cue(2)} size={42} />
      <Eq tex="g(x) = \pk{f}(x) - x" x={1000} y={475} at={cue(4)} size={42} />
      <Eq tex="g(0) = \pk{f}(0) \ \cy{\ge 0}" x={1000} y={560} at={cue(5) + 10} size={42} />
      <Eq tex="g(1) = \pk{f}(1) - 1 \ \co{\le 0}" x={1000} y={640} at={cue(5) + 80} size={42} />
      <Eq
        tex="\cy{g(0) \ge 0} \ \text{and}\ \co{g(1) \le 0} \ \Longrightarrow\ \exists\, c \in [0,1] : g(c) = 0"
        x={1000}
        y={735}
        at={cue(6) + 30}
        size={38}
      />
      <Txt x={1000} y={790} at={cue(6) + 60} size={25}>
        the intermediate value theorem
      </Txt>
      <Eq tex="g(\lm{c}) = 0 \iff \pk{f}(\lm{c}) = \lm{c}" x={1000} y={870} at={cue(7)} size={44} />
    </>
  );
};
