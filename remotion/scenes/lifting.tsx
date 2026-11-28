import React from "react";
import { prog, win } from "../lib/anim";
import { type V, polar, TAU } from "../lib/math";
import { C } from "../lib/theme";
import { Dot, Eq, Path, plane, Svg, useScene } from "../lib/ui";

const PL = plane(480, 500, 250);
const phi = (t: number) => TAU * t + 0.5 * Math.sin(2 * TAU * t);
const rad = (t: number) => 1 + 0.25 * Math.cos(3 * TAU * t);
const g = (t: number): V => polar(rad(t), phi(t));
const K = 8;
const PIECES = Array.from({ length: K }, (_, k) => [k / K, (k + 1) / K] as const);
const COLS = [C.pink, C.cyan, C.lime, "#b7b2ff"];

const GX = 1000;
const GW = 800;
const GY = 780;
const KY = 270 / TAU;
const gp = (t: number, th: number): V => [GX + GW * t, GY - KY * th];
const piecePts = (a: number, b: number, shift = 0): V[] =>
  Array.from({ length: 30 }, (_, i) => {
    const t = a + ((b - a) * i) / 29;
    return gp(t, phi(t) + shift);
  });

export const Lifting: React.FC = () => {
  const { f, cue } = useScene();
  const loopA = prog(f, cue(0) + 10, 30);
  const copies = win(f, cue(1) + 10, cue(2));
  const chop = prog(f, cue(2) + 20, 20);
  const wedges = prog(f, cue(2) + 60, 20);
  const graphA = prog(f, cue(3), 20);
  const built = Math.max(0, (f - cue(3) - 30) / 22);
  const shiftA = prog(f, cue(4) + 20, 30);

  const dir = phi(0.3);
  return (
    <>
      <Svg>
        {PIECES.map(([a, b], k) => {
          const pts = Array.from({ length: 40 }, (_, i) => PL.P(g(a + ((b - a) * i) / 39)));
          const col = chop > 0 ? COLS[k % 4] : C.pink;
          return <Path key={k} pts={pts} color={col} width={4.5} opacity={loopA} />;
        })}
        <g opacity={wedges * (1 - prog(f, cue(4), 20))}>
          {PIECES.map(([a, b], k) => {
            const a0 = phi(a);
            const a1 = phi(b);
            const R = 1.4;
            const steps = 20;
            const arc = Array.from({ length: steps + 1 }, (_, i) => PL.P(polar(R, a0 + ((a1 - a0) * i) / steps)));
            return <path key={k} d={`M${PL.cx},${PL.cy} L${arc.map((p) => p.join(",")).join(" L")} Z`} fill={COLS[k % 4]} opacity={0.08} />;
          })}
        </g>
        {PIECES.map(([a], k) => (
          <Dot key={k} at={PL.P(g(a))} r={6} color={C.ink} opacity={chop} />
        ))}
        <Dot at={[PL.cx, PL.cy]} r={7} color={C.ink} glow={0.5} />
        <g opacity={copies}>
          <Path pts={[[PL.cx, PL.cy], PL.P(polar(rad(0.3), dir))]} color={C.lime} width={3} />
          <Dot at={PL.P(g(0.3))} r={10} color={C.lime} glow={0.8} />
        </g>
        <g opacity={graphA}>
          <line x1={GX} y1={GY} x2={GX + GW} y2={GY} stroke={C.dim} strokeWidth={2} />
          <line x1={GX} y1={GY + 10} x2={GX} y2={GY - KY * 2 * TAU - 20} stroke={C.dim} strokeWidth={2} />
          {[1, 2].map((k) => (
            <line key={k} x1={GX} y1={GY - KY * k * TAU} x2={GX + GW} y2={GY - KY * k * TAU} stroke={C.dim} strokeWidth={1.5} strokeDasharray="6 8" opacity={0.6} />
          ))}
          {PIECES.map(([a, b], k) => (
            <g key={k} opacity={Math.min(1, Math.max(0, built - k))}>
              <Path pts={piecePts(a, b)} color={COLS[k % 4]} width={5} />
              <Path pts={piecePts(a, b, TAU)} color={COLS[k % 4]} width={3} opacity={0.5 * shiftA} />
            </g>
          ))}
        </g>
      </Svg>
      <Eq tex="\theta,\quad \theta + 2\pi,\quad \theta - 2\pi,\quad \theta + 4\pi,\ \ \ldots" x={1000} y={170} at={cue(1) + 20} out={cue(2)} size={42} />
      <Eq tex="\text{all describe the same direction}" x={1000} y={240} at={cue(1) + 40} out={cue(2)} size={34} color={C.dim} />
      <Eq tex="\min_{t}\ \|\gamma(t)\| = m > 0" x={1000} y={110} at={cue(2) + 30} out={cue(4)} size={40} />
      <Eq tex="|s - t| < \delta \ \Longrightarrow\ \|\gamma(s) - \gamma(t)\| < m" x={1000} y={175} at={cue(2) + 60} out={cue(4)} size={40} />
      <Eq
        tex="\big(\theta(1) + 2\pi k\big) - \big(\theta(0) + 2\pi k\big) = \theta(1) - \theta(0)"
        x={1000}
        y={120}
        at={cue(4) + 30}
        size={40}
      />
      <Eq tex="\theta(t)" x={GX + 12} y={GY - KY * 2 * TAU - 40} at={cue(3)} size={32} />
      <Eq tex="t" x={GX + GW + 20} y={GY} at={cue(3)} size={32} />
      <Eq tex="2\pi" x={GX - 14} y={GY - KY * TAU} at={cue(3)} size={28} anchor="right" />
      <Eq tex="4\pi" x={GX - 14} y={GY - KY * 2 * TAU} at={cue(3)} size={28} anchor="right" />
      <Eq tex="\text{each piece turns } < \tfrac{\pi}{2}" x={PL.cx} y={PL.cy + PL.s * 1.42} at={cue(2) + 70} out={cue(4)} size={34} anchor="center" />
      <Eq tex="\lm{\text{shifted by } 2\pi}" x={GX + GW - 10} y={GY - KY * 2 * TAU - 40} at={cue(4) + 40} size={30} anchor="right" />
    </>
  );
};
