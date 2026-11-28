import React from "react";
import { prog } from "../lib/anim";
import { type V, add, len, polar, TAU } from "../lib/math";
import { C } from "../lib/theme";
import { Circle, Dot, Eq, Path, plane, Svg, Txt, useScene } from "../lib/ui";

const PL = plane(540, 490, 225);
const person = (t: number): V => polar(1.05 + 0.2 * Math.sin(2 * TAU * t), TAU * t + 0.25 * Math.sin(TAU * t));
const dog = (t: number): V => {
  const p = person(t);
  const l = 0.62 * len(p) * (0.6 + 0.4 * Math.sin(5 * TAU * t));
  return add(p, polar(l, 7 * TAU * t));
};

const unwrapTurns = (fn: (t: number) => V, T: number) => {
  const n = Math.max(2, Math.round(600 * T));
  let total = 0;
  let prev = Math.atan2(fn(0)[1], fn(0)[0]);
  for (let i = 1; i <= n; i++) {
    const q = fn((T * i) / n);
    const a = Math.atan2(q[1], q[0]);
    let d = a - prev;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    total += d;
    prev = a;
  }
  return total / TAU;
};

export const Leash: React.FC = () => {
  const { f, cue } = useScene();
  const appear = prog(f, cue(0) + 10, 20);
  const T = prog(f, cue(0) + 40, Math.max(240, cue(5) - cue(0) - 60));
  const diskA = prog(f, cue(2), 20);
  const p = person(T);
  const d = dog(T);
  const R = 0.62 * len(p);
  const alpha = Math.asin(Math.min(0.999, R / len(p)));
  const base = Math.atan2(p[1], p[0]);
  const trailP = Array.from({ length: 200 }, (_, i) => PL.P(person((T * i) / 199)));
  const trailD = Array.from({ length: 500 }, (_, i) => PL.P(dog((T * i) / 499)));
  const tp = unwrapTurns(person, T);
  const td = unwrapTurns(dog, T);

  return (
    <>
      <Svg opacity={appear}>
        <Path pts={trailP} color={C.pink} width={3.5} opacity={0.8} />
        <Path pts={trailD} color={C.cyan} width={2} opacity={0.55} />
        <g opacity={diskA}>
          <Circle c={PL.P(p)} r={R * PL.s} color={C.cyan} width={2} dash="6 7" fill="rgba(92,225,247,0.06)" />
          <Path pts={[[PL.cx, PL.cy], PL.P(polar(len(p) * 1.25, base + alpha))]} color={C.lime} width={1.8} opacity={0.6} />
          <Path pts={[[PL.cx, PL.cy], PL.P(polar(len(p) * 1.25, base - alpha))]} color={C.lime} width={1.8} opacity={0.6} />
        </g>
        <Path pts={[[PL.cx, PL.cy], PL.P(p)]} color={C.pink} width={1.5} opacity={0.4} dash="5 6" />
        <Path pts={[PL.P(p), PL.P(d)]} color={C.ink} width={2.5} />
        <Dot at={[PL.cx, PL.cy]} r={11} color={C.lime} glow={1.4} />
        <Dot at={PL.P(p)} r={11} color={C.pink} glow={0.7} />
        <Dot at={PL.P(d)} r={8} color={C.cyan} glow={0.7} />
      </Svg>
      <Txt x={PL.cx + 20} y={PL.cy + 34} at={cue(0) + 20} size={24} color={C.lime}>
        lamppost (origin)
      </Txt>

      <Eq tex="\pk{\gamma(t)} \ \text{person}, \qquad \cy{\eta(t)} \ \text{dog}" x={1060} y={160} at={cue(0) + 40} size={40} />
      <Eq tex="\|\cy{\eta(t)} - \pk{\gamma(t)}\| \ < \ \|\pk{\gamma(t)}\| \qquad \forall\, t" x={1060} y={260} at={cue(1) + 40} size={42} />
      <Eq tex="\big|\,\theta_{\cy{\eta}}(t) - \theta_{\pk{\gamma}}(t)\,\big| < \frac{\pi}{2}" x={1060} y={370} at={cue(3)} size={42} />
      <Eq tex="\big|\,2\pi\, w(\cy{\eta}) - 2\pi\, w(\pk{\gamma})\,\big| \ < \ \frac{\pi}{2} + \frac{\pi}{2} = \pi" x={1060} y={480} at={cue(4) + 10} size={42} />
      <Eq tex="\Longrightarrow\quad w(\cy{\eta}) = w(\pk{\gamma})" x={1060} y={580} at={cue(4) + 90} size={46} color={C.lime} />

      <Txt x={1060} y={700} at={cue(0) + 60} size={32} color={C.pink} weight={600}>
        {`person turns: ${tp.toFixed(2)}`}
      </Txt>
      <Txt x={1060} y={750} at={cue(0) + 60} size={32} color={C.cyan} weight={600}>
        {`dog turns: ${td.toFixed(2)}`}
      </Txt>
      <Txt x={1060} y={830} at={cue(2) + 30} size={26}>
        {"the dog stays in a disk that misses the post: within a quarter turn"}
      </Txt>
    </>
  );
};
