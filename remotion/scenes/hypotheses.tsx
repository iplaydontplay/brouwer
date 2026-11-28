import React from "react";
import { prog } from "../lib/anim";
import { type V, lerpV, rot } from "../lib/math";
import { C } from "../lib/theme";
import { Circle, Eq, plane, Svg, Tag, Txt, useScene } from "../lib/ui";

const P1 = plane(340, 420, 200);
const P2 = plane(960, 420, 200);
const P3 = plane(1580, 420, 200);

const pts = (rMin: number): V[] => {
  const out: V[] = [];
  for (let x = -1; x <= 1.001; x += 0.16)
    for (let y = -1; y <= 1.001; y += 0.16) {
      const r = Math.hypot(x, y);
      if (r <= 0.95 && r >= rMin) out.push([x, y]);
    }
  return out;
};
const DISK_PTS = pts(0);
const RING_PTS = pts(0.58);
const E: V = [1, 0];

export const Hypotheses: React.FC = () => {
  const { f, cue } = useScene();

  const a1 = prog(f, cue(1), 20);
  const t1 = prog(f, cue(1) + 60, 50);
  const a2 = prog(f, cue(2), 20);
  const hops = Math.max(0, (f - cue(2) - 50) / 40);
  const a3 = prog(f, cue(4), 20);
  const spin = Math.max(0, f - cue(4) - 30) * 0.012;
  const clue = prog(f, cue(5) + 20, 20);

  return (
    <>
      <Svg>
        <g opacity={a1}>
          <path d={`M${P1.cx},${P1.cy - P1.s} A${P1.s},${P1.s} 0 0 0 ${P1.cx},${P1.cy + P1.s} Z`} fill={C.pink} opacity={0.18} />
          <path d={`M${P1.cx},${P1.cy - P1.s} A${P1.s},${P1.s} 0 0 1 ${P1.cx},${P1.cy + P1.s} Z`} fill={C.cyan} opacity={0.15} />
          <Circle c={[P1.cx, P1.cy]} r={P1.s} color={C.cyan} width={3} />
          <line x1={P1.cx} y1={P1.cy - P1.s} x2={P1.cx} y2={P1.cy + P1.s} stroke={C.coral} strokeWidth={3 + 3 * t1} strokeDasharray="10 7" />
          {DISK_PTS.map((p, i) => {
            const target: V = p[0] < 0 ? [0.5, 0] : [-0.5, 0];
            const q = P1.P(lerpV(p, target, t1));
            return <circle key={i} cx={q[0]} cy={q[1]} r={4} fill={p[0] < 0 ? C.pink : C.cyan} opacity={0.85} />;
          })}
        </g>

        <g opacity={a2}>
          <circle cx={P2.cx} cy={P2.cy} r={P2.s} fill={C.pink} opacity={0.1} />
          <Circle c={[P2.cx, P2.cy]} r={P2.s} color={C.cyan} width={3} dash="9 11" />
          {DISK_PTS.map((p, i) => {
            const k = Math.min(hops, 6);
            const fr = Math.pow(0.5, k);
            const q = P2.P(lerpV(E, p, fr));
            return <circle key={i} cx={q[0]} cy={q[1]} r={4} fill={C.ink} opacity={0.75} />;
          })}
          <circle cx={P2.X(1)} cy={P2.cy} r={11} fill={C.bg} stroke={C.lime} strokeWidth={3} />
        </g>

        <g opacity={a3}>
          <circle cx={P3.cx} cy={P3.cy} r={P3.s * 0.78} fill="none" stroke={C.pink} strokeWidth={P3.s * 0.44} opacity={0.14} />
          <Circle c={[P3.cx, P3.cy]} r={P3.s} color={C.cyan} width={3} />
          <Circle c={[P3.cx, P3.cy]} r={P3.s * 0.56} color={C.cyan} width={3} />
          {RING_PTS.map((p, i) => {
            const q = P3.P(rot(p, spin));
            return <circle key={i} cx={q[0]} cy={q[1]} r={4} fill={i % 3 ? C.ink : C.pink} opacity={0.85} />;
          })}
          <circle cx={P3.cx} cy={P3.cy} r={P3.s * 0.56} fill={C.lime} opacity={0.12 * clue * (1 + 0.4 * Math.sin(f / 6))} />
          <Circle c={[P3.cx, P3.cy]} r={P3.s * 0.56} color={C.lime} width={5} opacity={clue} />
        </g>
      </Svg>

      <Tag text="continuous" x={P1.cx} y={160} at={cue(1)} size={36} anchor="center" rotate={-2} />
      <Tag text="closed" x={P2.cx} y={160} at={cue(2)} size={36} anchor="center" bg={C.cyan} rotate={1.5} />
      <Tag text="no holes" x={P3.cx} y={160} at={cue(4)} size={36} anchor="center" bg={C.pink} rotate={-1.5} />

      <Eq
        tex="f(p) = \begin{cases} (\tfrac12,\ 0) & x < 0 \\ (-\tfrac12,\ 0) & x \ge 0 \end{cases}"
        x={P1.cx}
        y={720}
        at={cue(1) + 20}
        size={36}
        anchor="center"
      />
      <Eq tex="\{\, p : \|p\| < 1 \,\}" x={P2.cx} y={700} at={cue(2) + 20} size={36} anchor="center" />
      <Eq tex="f(p) = \tfrac12\,(p + \lm{e}), \quad \lm{e} = (1, 0)" x={P2.cx} y={760} at={cue(2) + 40} size={34} anchor="center" />
      <Eq tex="\lm{e}" x={P2.X(1) + 22} y={P2.cy - 26} at={cue(2) + 30} size={38} />
      <Eq tex="\{\, p : \tfrac12 \le \|p\| \le 1 \,\}" x={P3.cx} y={700} at={cue(4) + 20} size={36} anchor="center" />
      <Txt x={P3.cx} y={760} at={cue(4) + 40} size={28} anchor="center">
        rotate the ring
      </Txt>

      <Txt x={P1.cx} y={850} at={cue(1) + 120} size={30} anchor="center" color={C.coral} weight={600}>
        no fixed point · tears the disk
      </Txt>
      <Txt x={P2.cx} y={850} at={cue(3) + 20} size={30} anchor="center" color={C.coral} weight={600}>
        no fixed point · edge missing
      </Txt>
      <Txt x={P3.cx} y={850} at={cue(4) + 90} size={30} anchor="center" color={C.coral} weight={600}>
        no fixed point · has a hole
      </Txt>
    </>
  );
};
