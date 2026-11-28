import React from "react";
import { prog } from "../lib/anim";
import { polar, TAU } from "../lib/math";
import { C } from "../lib/theme";
import { Arrow, Circle, Dot, Eq, Path, plane, Svg, Tag, useScene } from "../lib/ui";

const PL = plane(600, 560, 290);
const RINGS = Array.from({ length: 7 }, (_, i) => 0.14 + (0.86 * i) / 6);
const SPOKES = Array.from({ length: 20 }, (_, i) => (i / 20) * TAU);

export const Retraction: React.FC = () => {
  const { f, cue } = useScene();
  const mesh = prog(f, cue(1), 30);
  const tau = 0.88 * prog(f, cue(2) + 40, 80);
  const hole = prog(f, cue(2) + 60, 30);
  const push = (rho: number) => rho + tau * (1 - rho);
  const plan = prog(f, cue(3), 20);

  return (
    <>
      <Svg>
        <circle cx={PL.cx} cy={PL.cy} r={PL.s} fill={C.pink} opacity={0.12 * mesh} />
        <g opacity={mesh}>
          {RINGS.map((r, i) => (
            <Circle key={i} c={[PL.cx, PL.cy]} r={push(r) * PL.s} color={C.pink} width={2} opacity={0.7} />
          ))}
          {SPOKES.map((a, i) => (
            <Path key={i} pts={[PL.P(polar(tau, a)), PL.P(polar(1, a))]} color={C.pink} width={2} opacity={0.6} />
          ))}
        </g>
        <circle cx={PL.cx} cy={PL.cy} r={tau * PL.s} fill={C.bg} opacity={hole} />
        <g opacity={hole}>
          <path
            d={
              "M" +
              Array.from({ length: 61 }, (_, i) => {
                const a = (i / 60) * TAU;
                const rr = tau * PL.s * (1 + 0.05 * Math.sin(i * 2.7) * Math.cos(i * 1.3));
                return `${PL.cx + rr * Math.cos(a)},${PL.cy + rr * Math.sin(a)}`;
              }).join("L")
            }
            stroke={C.coral}
            strokeWidth={4}
            fill="none"
          />
          {SPOKES.filter((_, i) => i % 2 === 0).map((a, i) => (
            <Arrow key={i} from={PL.P([0, 0])} to={PL.P(polar(Math.max(0.05, tau * 0.8), a))} color={C.coral} width={2} head={10} opacity={0.7} />
          ))}
          <Dot at={PL.P([0, 0])} r={8} color={C.coral} glow={1} />
        </g>
        <Circle c={[PL.cx, PL.cy]} r={PL.s} color={C.cyan} width={5} />
      </Svg>
      <Eq
        tex="r : D^2 \to \cy{S^1} \ \text{continuous}, \qquad r(p) = p \ \ \text{for every } p \in \cy{S^1}"
        x={960}
        y={150}
        at={cue(0) + 30}
        size={48}
        anchor="center"
      />
      <Eq tex="\text{push outward:}\quad p \mapsto \dfrac{p}{\|p\|}" x={PL.cx} y={PL.cy + PL.s + 70} at={cue(2) + 20} out={cue(3)} size={40} anchor="center" />
      <Eq tex="\co{\tfrac{0}{0}\ ?}" x={PL.cx + 36} y={PL.cy - 40} at={cue(2) + 90} size={40} />

      <div style={{ position: "absolute", left: 1080, top: 300, width: 780, height: 200, borderRadius: 16, border: `3px solid ${C.cyan}`, opacity: plan, background: "rgba(92,225,247,0.05)" }} />
      <Tag text="step 1" x={1100} y={300} at={cue(3)} size={32} bg={C.cyan} />
      <Eq tex="f \ \text{has no fixed point} \ \Longrightarrow\ \text{a retraction exists}" x={1470} y={410} at={cue(3) + 30} size={38} anchor="center" />

      <div style={{ position: "absolute", left: 1080, top: 560, width: 780, height: 160, borderRadius: 16, border: `3px solid ${C.pink}`, opacity: prog(f, cue(4), 20), background: "rgba(245,143,217,0.05)" }} />
      <Tag text="step 2" x={1100} y={560} at={cue(4)} size={32} bg={C.pink} />
      <Eq tex="\text{no retraction } D^2 \to S^1 \ \text{exists}" x={1470} y={650} at={cue(4) + 20} size={38} anchor="center" />
      <Eq tex="\Longrightarrow\quad \text{every continuous } f \ \text{has a fixed point}" x={1470} y={810} at={cue(4) + 70} size={40} anchor="center" color={C.lime} />
    </>
  );
};
