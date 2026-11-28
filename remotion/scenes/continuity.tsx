import React from "react";
import { random } from "remotion";
import { lerp, prog, win } from "../lib/anim";
import { type V, add, mul, rot } from "../lib/math";
import { C } from "../lib/theme";
import { Circle, Disk, Dot, Eq, plane, Svg, Txt, useScene } from "../lib/ui";

const IN = plane(480, 400, 255);
const OUT = plane(1440, 400, 255);

const g = (p: V): V => add(add(mul(rot(p, 0.7), 0.72), [0.08, 0.04]), [0.07 * Math.sin(2 * p[1]), 0.07 * Math.cos(2 * p[0])]);
const step = (p: V): V => (p[0] < 0 ? [-0.45, 0.32] : [0.45, -0.3]);

const SAMPLES: V[] = Array.from({ length: 46 }, (_, i) => {
  const r = Math.sqrt(random(`r${i}`));
  const a = random(`a${i}`) * Math.PI * 2;
  return [r * Math.cos(a), r * Math.sin(a)];
});

export const Continuity: React.FC = () => {
  const { f, cue } = useScene();

  const gameA = win(f, cue(1), cue(7), 16);
  const stepA = prog(f, cue(7), 20);
  const epsA = prog(f, cue(2) + 40, 18);
  const delA = prog(f, cue(3) + 20, 18);
  const imgA = prog(f, cue(3) + 50, 24);
  const shrink = prog(f, cue(4) + 10, 60);
  const wander = prog(f, cue(5) + 10, Math.max(60, cue(6) - cue(5)));

  const eps = lerp(0.34, 0.14, shrink);
  const del = eps * 0.95;
  const ang = wander * Math.PI * 2;
  const p0: V = [0.15 + 0.3 * Math.sin(ang), 0.2 + 0.25 * (Math.cos(ang) - 1)];
  const fp = g(p0);

  /* step map */
  const sp: V = [0, 0.1];
  const sDel = lerp(0.3, 0.06, (Math.sin(f / 22) + 1) / 2);
  const stepImg = prog(f, cue(8) + 30, 20);

  return (
    <>
      <Svg>
        <Disk pl={IN} fill={1 - stepA} />
        <Disk pl={OUT} fill={1 - stepA} />
        <path
          d={`M${IN.cx + 150},${IN.cy - 300} Q960,${IN.cy - 420} ${OUT.cx - 150},${OUT.cy - 300}`}
          stroke={C.dim}
          strokeWidth={3}
          fill="none"
          opacity={prog(f, cue(1), 20)}
        />
        <polygon
          points={`${OUT.cx - 150},${OUT.cy - 300} ${OUT.cx - 175},${OUT.cy - 318} ${OUT.cx - 168},${OUT.cy - 290}`}
          fill={C.dim}
          opacity={prog(f, cue(1), 20)}
        />

        <g opacity={gameA}>
          <Circle c={OUT.P(fp)} r={eps * OUT.s} color={C.lime} width={3.5} fill="rgba(230,245,106,0.08)" opacity={epsA} />
          <Circle c={IN.P(p0)} r={del * IN.s} color={C.cyan} width={3.5} fill="rgba(92,225,247,0.08)" opacity={delA} />
          {SAMPLES.map((s, i) => {
            const q = add(p0, mul(s, del));
            return (
              <g key={i}>
                <circle cx={IN.P(q)[0]} cy={IN.P(q)[1]} r={4} fill={C.cyan} opacity={delA * 0.9} />
                <circle cx={OUT.P(g(q))[0]} cy={OUT.P(g(q))[1]} r={4} fill={C.pink} opacity={imgA * 0.9} />
              </g>
            );
          })}
          <Dot at={IN.P(p0)} r={8} color={C.ink} glow={0.4} />
          <Dot at={OUT.P(fp)} r={8} color={C.ink} glow={0.4} />
        </g>

        <g opacity={stepA}>
          <path d={`M${IN.cx},${IN.cy - IN.s} A${IN.s},${IN.s} 0 0 0 ${IN.cx},${IN.cy + IN.s} Z`} fill={C.pink} opacity={0.22} />
          <path d={`M${IN.cx},${IN.cy - IN.s} A${IN.s},${IN.s} 0 0 1 ${IN.cx},${IN.cy + IN.s} Z`} fill={C.cyan} opacity={0.18} />
          <line x1={IN.cx} y1={IN.cy - IN.s} x2={IN.cx} y2={IN.cy + IN.s} stroke={C.ink} strokeWidth={2} strokeDasharray="8 8" opacity={0.6} />
          <Dot at={OUT.P(step([-1, 0]))} r={12} color={C.pink} glow={0.8} />
          <Dot at={OUT.P(step([1, 0]))} r={12} color={C.cyan} glow={0.8} />
          <g opacity={prog(f, cue(8), 20)}>
            <Circle c={IN.P(sp)} r={sDel * IN.s} color={C.ink} width={3} fill="rgba(236,235,255,0.06)" />
            <Dot at={IN.P(sp)} r={7} color={C.ink} />
            <Circle c={OUT.P(step(sp))} r={0.2 * OUT.s} color={C.lime} width={3.5} fill="rgba(230,245,106,0.08)" opacity={stepImg} />
            <Circle c={OUT.P(step([-1, 0]))} r={30 + 6 * Math.sin(f / 5)} color={C.coral} width={4} opacity={stepImg} />
          </g>
        </g>
      </Svg>

      <Txt x={IN.cx} y={IN.cy + IN.s + 40} at={cue(1)} anchor="center" size={28}>
        input
      </Txt>
      <Txt x={OUT.cx} y={OUT.cy + OUT.s + 40} at={cue(1)} anchor="center" size={28}>
        output
      </Txt>
      <Eq tex="f" x={960} y={IN.cy - 390} at={cue(1)} anchor="center" size={46} />

      <Eq tex="\lm{\varepsilon}" x={OUT.P(fp)[0] + eps * OUT.s + 14} y={OUT.P(fp)[1] - 20} at={cue(2) + 50} out={cue(7)} size={44} />
      <Eq tex="\cy{\delta}" x={IN.P(p0)[0] + del * IN.s + 14} y={IN.P(p0)[1] - 20} at={cue(3) + 30} out={cue(7)} size={44} />
      <Eq tex="p" x={IN.P(p0)[0] - 30} y={IN.P(p0)[1] + 26} at={cue(2)} out={cue(7)} size={38} />
      <Eq tex="f(p)" x={OUT.P(fp)[0] - 30} y={OUT.P(fp)[1] + 30} at={cue(2)} out={cue(7)} size={38} anchor="right" />

      <Eq
        tex="\forall\, \lm{\varepsilon} > 0 \ \ \exists\, \cy{\delta} > 0 :\quad d(p, q) < \cy{\delta} \ \Longrightarrow\ d\big(f(p), f(q)\big) < \lm{\varepsilon}"
        x={960}
        y={790}
        at={cue(6)}
        out={cue(7)}
        size={50}
        anchor="center"
      />
      <Eq tex="\forall" x={520} y={880} at={cue(6) + 40} out={cue(7)} size={36} />
      <Txt x={560} y={880} at={cue(6) + 40} out={cue(7)} size={28}>
        for every
      </Txt>
      <Eq tex="\exists" x={840} y={880} at={cue(6) + 60} out={cue(7)} size={36} />
      <Txt x={880} y={880} at={cue(6) + 60} out={cue(7)} size={28}>
        there exists
      </Txt>
      <Eq tex="\Longrightarrow" x={1150} y={880} at={cue(6) + 80} out={cue(7)} size={36} />
      <Txt x={1220} y={880} at={cue(6) + 80} out={cue(7)} size={28}>
        guarantees that
      </Txt>

      <Eq
        tex="f(p) = \begin{cases} \pk{(-0.45,\ 0.32)} & x < 0 \\ \cy{(0.45,\ -0.3)} & x \ge 0 \end{cases}"
        x={960}
        y={800}
        at={cue(7) + 20}
        size={44}
        anchor="center"
      />
      <Txt x={OUT.P(step([-1, 0]))[0] - 40} y={OUT.P(step([-1, 0]))[1] - 60} at={cue(8) + 50} size={28} color={C.coral} weight={600} anchor="center">
        outside the target
      </Txt>
    </>
  );
};
