import React from "react";
import { prog, win } from "../lib/anim";
import { type V, polar, TAU } from "../lib/math";
import { C } from "../lib/theme";
import { Arrow, Dot, Eq, Path, plane, Svg, useScene } from "../lib/ui";

const BALL: V = [470, 470];
const BR = 240;

const shapes: ((a: number) => number)[] = [
  () => 0.92,
  (a) => 0.78 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))),
  (a) => {
    const k = (((a - Math.PI / 2) % (TAU / 3)) + TAU / 3) % (TAU / 3);
    return (1.0 * Math.cos(Math.PI / 3)) / Math.cos(k - Math.PI / 3);
  },
  (a) => 0.82 + 0.14 * Math.sin(3 * a) + 0.07 * Math.cos(5 * a + 1),
];
const KPL = plane(380, 470, 220);
const DPL = plane(1000, 470, 170);

export const Further: React.FC = () => {
  const { f, cue } = useScene();
  const ballA = win(f, cue(0), cue(3), 18);
  const spin = f * 0.01;
  const loopLat = prog(f, cue(1) + 60, 90);
  const morphA = prog(f, cue(3), 20);
  const m = Math.max(0, Math.min(3, (f - cue(3) - 30) / 50));
  const mi = Math.min(2, Math.floor(m));
  const mt = m - mi;
  const radius = (a: number) => shapes[mi](a) * (1 - mt) + shapes[mi + 1](a) * mt;
  const shape = Array.from({ length: 181 }, (_, i) => KPL.P(polar(radius((i / 180) * TAU), (i / 180) * TAU)));
  const mapA = prog(f, cue(4), 20);
  const pulse = 1 + 0.3 * Math.sin(f / 6);

  const lon = (th: number, n = 120): V[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const phi = -Math.PI / 2 + (i / n) * Math.PI;
      const x = Math.cos(phi) * Math.cos(th + spin);
      return [BALL[0] + BR * x, BALL[1] - BR * Math.sin(phi)] as V;
    });
  const loopPhi = 0.25 + loopLat * (Math.PI / 2 - 0.27);

  return (
    <>
      <Svg opacity={ballA}>
        <defs>
          <radialGradient id="ballg" cx="38%" cy="34%" r="70%">
            <stop offset="0%" stopColor="#f6c4ff" stopOpacity={0.55} />
            <stop offset="45%" stopColor={C.pink} stopOpacity={0.22} />
            <stop offset="100%" stopColor="#3b2a8f" stopOpacity={0.15} />
          </radialGradient>
        </defs>
        <circle cx={BALL[0]} cy={BALL[1]} r={BR} fill="url(#ballg)" />
        {[-1, -0.5, 0, 0.5, 1].map((p, i) => (
          <ellipse key={`la${i}`} cx={BALL[0]} cy={BALL[1] - BR * Math.sin(p)} rx={BR * Math.cos(p)} ry={BR * Math.cos(p) * 0.22} fill="none" stroke={C.cyan} strokeWidth={1.5} opacity={0.4} />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <Path key={`lo${k}`} pts={lon((k * Math.PI) / 4)} color={C.cyan} width={1.5} opacity={0.35} />
        ))}
        <circle cx={BALL[0]} cy={BALL[1]} r={BR} fill="none" stroke={C.cyan} strokeWidth={4} />
        <g opacity={prog(f, cue(1) + 30, 20)}>
          <ellipse
            cx={BALL[0]}
            cy={BALL[1] - BR * Math.sin(loopPhi)}
            rx={BR * Math.cos(loopPhi)}
            ry={BR * Math.cos(loopPhi) * 0.22}
            fill="none"
            stroke={C.lime}
            strokeWidth={4}
          />
          <Dot at={[BALL[0], BALL[1] - BR]} r={6} color={C.lime} glow={loopLat} />
        </g>
      </Svg>

      <Eq tex="D^n = \{\, x \in \mathbb{R}^n : \|x\| \le 1 \,\}" x={1000} y={160} at={cue(0) + 20} out={cue(3)} size={42} />
      <Eq tex="S^{n-1} = \{\, x \in \mathbb{R}^n : \|x\| = 1 \,\}" x={1000} y={240} at={cue(0) + 60} out={cue(3)} size={42} />
      <Eq tex="\text{every loop on } S^2 \text{ shrinks:}\ \ \pi_1(S^2) = 0" x={1000} y={350} at={cue(1) + 40} out={cue(3)} size={38} />
      <Eq tex="H_{n-1}(S^{n-1}) \cong \mathbb{Z}, \qquad H_{n-1}(D^n) = 0 \qquad (n \ge 2)" x={1000} y={450} at={cue(1) + 150} out={cue(3)} size={40} color={C.lime} />
      <Eq tex="f : D^n \to D^n \ \text{continuous} \ \Longrightarrow\ \exists\, x \in D^n : f(x) = x" x={1000} y={600} at={cue(2) + 20} out={cue(3)} size={40} />

      <Svg opacity={morphA}>
        <Path pts={shape} color={C.pink} width={4} fill="rgba(245,143,217,0.1)" close />
        <circle cx={DPL.cx} cy={DPL.cy} r={DPL.s} fill="rgba(245,143,217,0.1)" stroke={C.cyan} strokeWidth={4} opacity={mapA} />
        <g opacity={mapA}>
          <Arrow from={[650, 400]} to={[800, 400]} color={C.ink} width={3} head={16} />
          <Arrow from={[800, 540]} to={[650, 540]} color={C.ink} width={3} head={16} />
          <Dot at={DPL.P([0.3, 0.2])} r={8 * pulse} color={C.lime} glow={1.2} />
          <Dot at={KPL.P([0.3 * 0.85, 0.2 * 0.85])} r={8 * pulse} color={C.lime} glow={1.2} />
        </g>
      </Svg>
      <Eq tex="K" x={KPL.cx} y={KPL.cy + 280} at={cue(3) + 10} size={44} anchor="center" />
      <Eq tex="h" x={725} y={360} at={cue(4)} size={40} anchor="center" />
      <Eq tex="h^{-1}" x={725} y={590} at={cue(4)} size={40} anchor="center" />
      <Eq tex="D^2" x={DPL.cx} y={DPL.cy + 230} at={cue(4)} size={44} anchor="center" />
      <Eq tex="\lm{q}" x={DPL.X(0.3) + 16} y={DPL.Y(0.2) - 26} at={cue(4) + 20} size={36} />
      <Eq tex="h : K \to D^2 \ \text{ continuous, with continuous inverse}" x={1260} y={250} at={cue(3) + 60} size={32} />
      <Eq tex="g = h \circ f \circ h^{-1} : D^2 \to D^2" x={1260} y={380} at={cue(4) + 10} size={40} />
      <Eq tex="g(\lm{q}) = \lm{q} \ \Longrightarrow\ f\big(h^{-1}(\lm{q})\big) = h^{-1}(\lm{q})" x={1260} y={490} at={cue(4) + 80} size={40} />
      <Eq tex="\text{fixed point property is topological}" x={1260} y={620} at={cue(4) + 140} size={36} color={C.lime} />
    </>
  );
};
