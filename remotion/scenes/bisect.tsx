import React from "react";
import { prog } from "../lib/anim";
import type { V } from "../lib/math";
import { C, FONT } from "../lib/theme";
import { Dot, Eq, Path, Svg, useScene } from "../lib/ui";
import { g1 } from "./oned";

const X0 = 160;
const WD = 1100;
const YC = 450;
const YS = 290;
const gp = (x: number, y: number): V => [X0 + WD * x, YC - YS * y];
const CURVE: V[] = Array.from({ length: 400 }, (_, i) => gp(i / 399, g1(i / 399)));

const STEPS: [number, number][] = (() => {
  const out: [number, number][] = [[0, 1]];
  let a = 0;
  let b = 1;
  for (let n = 0; n < 9; n++) {
    const m = (a + b) / 2;
    if (g1(m) >= 0) a = m;
    else b = m;
    out.push([a, b]);
  }
  return out;
})();
const C_STAR = (STEPS[STEPS.length - 1][0] + STEPS[STEPS.length - 1][1]) / 2;

export const Bisect: React.FC = () => {
  const { f, cue } = useScene();
  const curve = prog(f, cue(1), 40);
  const s1 = prog(f, cue(2) + 40, 30);
  const k = 1 + Math.max(0, (f - cue(3) - 10) / 28);
  const kk = Math.min(k, STEPS.length - 1);
  const ki = Math.floor(kk);
  const kt = kk - ki;
  const [a0, b0] = STEPS[Math.max(0, ki)];
  const [a1, b1] = STEPS[Math.min(ki + 1, STEPS.length - 1)];
  const stepFrac = f < cue(3) ? 0 : kt;
  const showStep = f < cue(3) ? s1 : 1;
  const a = f < cue(3) ? STEPS[0][0] + (STEPS[1][0] - STEPS[0][0]) * s1 : a0 + (a1 - a0) * stepFrac;
  const b = f < cue(3) ? STEPS[0][1] + (STEPS[1][1] - STEPS[0][1]) * s1 : b0 + (b1 - b0) * stepFrac;
  const rowsShown = f < cue(2) + 40 ? 1 : f < cue(3) ? 2 : Math.min(STEPS.length, ki + 2);
  const cGlow = prog(f, cue(4) + 20, 20);
  const pulse = 1 + 0.3 * Math.sin(f / 6) * cGlow;

  return (
    <>
      <Svg>
        <line x1={X0} y1={YC} x2={X0 + WD} y2={YC} stroke={C.dim} strokeWidth={2} opacity={0.7} />
        <rect
          x={gp(a, 0)[0]}
          y={YC - 330}
          width={Math.max(2, (b - a) * WD)}
          height={660}
          fill={C.lime}
          opacity={0.08 * prog(f, cue(2), 20)}
        />
        <Path pts={CURVE.slice(0, Math.round(CURVE.length * curve))} color={C.pink} width={5} />
        <g opacity={prog(f, cue(2), 20)}>
          <line x1={gp(a, 0)[0]} y1={YC - 330} x2={gp(a, 0)[0]} y2={YC + 330} stroke={C.cyan} strokeWidth={2.5} />
          <line x1={gp(b, 0)[0]} y1={YC - 330} x2={gp(b, 0)[0]} y2={YC + 330} stroke={C.coral} strokeWidth={2.5} />
          <Dot at={gp(a, g1(a))} r={9} color={C.cyan} glow={0.6} />
          <Dot at={gp(b, g1(b))} r={9} color={C.coral} glow={0.6} />
          <Dot at={gp((a + b) / 2, 0)} r={6} color={C.ink} opacity={showStep * 0.8} />
        </g>
        <Dot at={gp(C_STAR, 0)} r={11 * pulse} color={C.lime} glow={1.4} opacity={cGlow} />
      </Svg>
      <Eq tex="0" x={X0} y={YC + 30} at={cue(1)} anchor="center" size={32} />
      <Eq tex="1" x={X0 + WD} y={YC + 30} at={cue(1)} anchor="center" size={32} />
      <Eq tex="\pk{g}" x={gp(0.06, g1(0.06))[0]} y={gp(0.06, g1(0.06))[1] - 40} at={cue(1) + 20} size={42} />
      <Eq tex="\lm{c}" x={gp(C_STAR, 0)[0] + 16} y={YC + 40} at={cue(4) + 20} size={42} />

      <div
        style={{
          position: "absolute",
          left: 1350,
          top: 150,
          fontFamily: FONT,
          fontSize: 28,
          color: C.ink,
          opacity: prog(f, cue(2), 20),
          lineHeight: 1.55,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <div style={{ display: "flex", gap: 40, color: C.dim }}>
          <span style={{ width: 40 }}>n</span>
          <span style={{ width: 150, color: C.cyan }}>aₙ (left)</span>
          <span style={{ width: 150, color: C.coral }}>bₙ (right)</span>
        </div>
        {STEPS.slice(0, rowsShown).map(([x, y], n) => (
          <div key={n} style={{ display: "flex", gap: 40 }}>
            <span style={{ width: 40, color: C.dim }}>{n}</span>
            <span style={{ width: 150 }}>{x.toFixed(4)}</span>
            <span style={{ width: 150 }}>{y.toFixed(4)}</span>
          </div>
        ))}
      </div>

      <Eq
        tex="[a_0, b_0] \supset [a_1, b_1] \supset [a_2, b_2] \supset \cdots, \qquad b_n - a_n = \frac{1}{2^n} \ \longrightarrow\ 0"
        x={960}
        y={830}
        at={cue(4)}
        out={cue(5)}
        size={42}
        anchor="center"
      />
      <Eq
        tex="\cy{g(a_n) \ge 0},\ \ \co{g(b_n) \le 0},\ \ a_n, b_n \to c \ \ \Longrightarrow\ \ \cy{g(c) \ge 0} \ \text{and}\ \co{g(c) \le 0} \ \Longrightarrow\ g(\lm{c}) = 0"
        x={960}
        y={830}
        at={cue(5) + 10}
        size={38}
        anchor="center"
      />
      <Eq tex="\text{so}\ \ f(\lm{c}) = \lm{c} \qquad \blacksquare" x={960} y={905} at={cue(6)} size={40} anchor="center" />
    </>
  );
};
