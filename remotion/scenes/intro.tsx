import React from "react";
import { prog, win } from "../lib/anim";
import { type V, add, findFixed, lerpV, mul, rot, TAU } from "../lib/math";
import { C } from "../lib/theme";
import { Circle, Dot, Eq, Path, plane, Svg, Tag, Txt, useScene } from "../lib/ui";

const PL = plane(960, 470, 330);

/* ---------- coffee stir: a continuous self-map of the disk, reached gradually ---------- */
const SHIFT: V = [0.09, 0.06];
const stir = (p: V, tau: number): V => {
  const r2 = p[0] * p[0] + p[1] * p[1];
  const a = tau * (TAU * 0.9 * (1 - r2) + 0.7);
  return add(mul(rot(p, a), 1 - 0.12 * tau), mul(SHIFT, tau));
};
const STIR_FIXED = findFixed((p) => stir(p, 1));

const N = 320;
const GOLD = Math.PI * (3 - Math.sqrt(5));
const PARTICLES: V[] = Array.from({ length: N }, (_, i) => {
  const r = 0.97 * Math.sqrt((i + 0.5) / N);
  return [r * Math.cos(i * GOLD), r * Math.sin(i * GOLD)];
});
const pcolor = (i: number) => [C.pink, C.cyan, "#b7b2ff", C.pink, "#8fd3ff"][i % 5];

/* ---------- crumpled map: a continuous map of a rectangle into itself ---------- */
const MPL = plane(960, 470, 290);
const crumple = (p: V): V => {
  const q = rot(p, 0.55);
  return [0.36 + 0.42 * q[0] + 0.05 * Math.sin(4 * p[1]), -0.1 + 0.42 * q[1] + 0.05 * Math.cos(3.5 * p[0])];
};
const MAP_FIXED: V = (() => {
  let p: V = [0, 0];
  for (let k = 0; k < 200; k++) p = crumple(p);
  return p;
})();
const crumpleAt = (p: V, t: number): V => {
  const target = crumple(p);
  const wob: V = [0.12 * Math.sin(6 * p[1] + 2 * p[0]), 0.12 * Math.cos(5 * p[0] - p[1])];
  const bump = Math.sin(Math.PI * t);
  return add(lerpV(p, target, t), mul(wob, bump * 0.6));
};
const streets = (() => {
  const lines: V[][] = [];
  for (let x = -1.5; x <= 1.501; x += 0.25) lines.push(Array.from({ length: 25 }, (_, i) => [x, -0.9 + (1.8 * i) / 24]));
  for (let y = -0.9; y <= 0.901; y += 0.225) lines.push(Array.from({ length: 33 }, (_, i) => [-1.5 + (3 * i) / 32, y]));
  // a river and a main avenue for character
  lines.push(Array.from({ length: 40 }, (_, i) => [-1.5 + (3 * i) / 39, 0.35 * Math.sin(2.2 * (-1.5 + (3 * i) / 39)) - 0.1]));
  return lines;
})();
const border: V[] = [
  [-1.5, -0.9],
  [1.5, -0.9],
  [1.5, 0.9],
  [-1.5, 0.9],
];

export const Intro: React.FC = () => {
  const { f, cue } = useScene();

  /* coffee */
  const coffeeA = win(f, 0, cue(2), 16);
  const tau = prog(f, cue(0) + 20, Math.max(60, cue(1) + 30 - cue(0)));
  const hi = prog(f, cue(1) + 40, 20);
  const trail: V[] = Array.from({ length: 60 }, (_, i) => PL.P(stir(STIR_FIXED, (tau * i) / 59)));

  /* map */
  const mapA = win(f, cue(2), cue(4), 16);
  const mt = prog(f, cue(2) + 30, 70);
  const mapHi = prog(f, cue(3) + 20, 20);

  /* title */
  const titleA = win(f, cue(4), cue(6), 18);
  const rays = Array.from({ length: 28 }, (_, i) => i);
  const spin = f * 0.002;

  return (
    <>
      <Svg opacity={coffeeA}>
        <Circle c={[PL.cx, PL.cy]} r={PL.s + 18} color="#3a2f7a" width={10} />
        <Circle c={[PL.cx, PL.cy]} r={PL.s} color={C.cyan} width={4} />
        {PARTICLES.map((p, i) => (
          <circle key={i} cx={PL.P(stir(p, tau))[0]} cy={PL.P(stir(p, tau))[1]} r={4.5} fill={pcolor(i)} opacity={0.75 - 0.35 * hi} />
        ))}
        <Path pts={trail} color={C.lime} width={3} opacity={0.5 * prog(f, cue(0) + 20, 20)} />
        <Circle c={PL.P(STIR_FIXED)} r={16} color={C.lime} width={2.5} dash="5 6" opacity={prog(f, cue(0) + 10, 15)} />
        <Dot at={PL.P(stir(STIR_FIXED, tau))} r={8} color={C.lime} glow={0.4 + hi} />
      </Svg>
      <Txt x={PL.P(STIR_FIXED)[0] + 40} y={PL.P(STIR_FIXED)[1] - 50} at={cue(1) + 50} out={cue(2)} color={C.lime} size={30} weight={600}>
        back where it started
      </Txt>

      <Svg opacity={mapA}>
        <Path pts={border.map(MPL.P)} close color={C.dim} width={3} />
        {streets.map((l, i) => (
          <Path key={i} pts={l.map(MPL.P)} color={C.dim} width={1.5} opacity={0.45} />
        ))}
        <g opacity={prog(f, cue(2) + 10, 20)}>
          <Path pts={border.map((p) => MPL.P(crumpleAt(p, mt)))} close color={C.cyan} width={4} fill="rgba(92,225,247,0.08)" />
          {streets.map((l, i) => (
            <Path key={i} pts={l.map((p) => MPL.P(crumpleAt(p, mt)))} color={i === streets.length - 1 ? C.pink : C.cyan} width={i === streets.length - 1 ? 3 : 1.6} opacity={0.8} />
          ))}
        </g>
        <Circle c={MPL.P(MAP_FIXED)} r={22 + 10 * Math.sin(f / 8)} color={C.lime} width={3} opacity={mapHi * 0.8} />
        <Dot at={MPL.P(MAP_FIXED)} r={9} color={C.lime} glow={1.2} opacity={mapHi} />
      </Svg>
      <Txt x={MPL.P(MAP_FIXED)[0] + 46} y={MPL.P(MAP_FIXED)[1] + 52} at={cue(3) + 30} out={cue(4)} color={C.lime} size={28} weight={600}>
        map point directly above the place it shows
      </Txt>
      <Txt x={MPL.X(-1.5)} y={MPL.Y(0.9) - 36} at={cue(2) + 5} out={cue(4)} size={26}>
        the city
      </Txt>

      <Svg opacity={titleA}>
        {rays.map((i) => {
          const a0 = (i / rays.length) * TAU + spin;
          const a1 = a0 + 0.07 + 0.05 * Math.sin(i * 1.7);
          const R = 1500;
          const c: V = [1380, 470];
          const col = [C.cyan, C.pink, C.lime, "#7b6cff"][i % 4];
          return (
            <polygon
              key={i}
              points={`${c[0]},${c[1]} ${c[0] + R * Math.cos(a0)},${c[1] + R * Math.sin(a0)} ${c[0] + R * Math.cos(a1)},${c[1] + R * Math.sin(a1)}`}
              fill={col}
              opacity={0.06 + 0.04 * Math.sin(i * 2.3 + f / 30)}
            />
          );
        })}
        <Dot at={[1380, 470]} r={18} color="#ffffff" glow={2.2} />
      </Svg>
      <Tag text="brouwer's" x={180} y={330} at={cue(4) + 10} out={cue(6)} size={92} rotate={-3} />
      <Tag text="fixed point" x={230} y={470} at={cue(4) + 20} out={cue(6)} size={92} bg={C.cyan} rotate={1.5} />
      <Tag text="theorem" x={200} y={610} at={cue(4) + 30} out={cue(6)} size={92} rotate={-2} />
      <Tag text="algebraic topology" x={240} y={750} at={cue(5) + 30} out={cue(6)} size={44} bg={C.pink} rotate={1} />
      <Eq tex="f(p) = p" x={1380} y={640} at={cue(4) + 40} out={cue(6)} size={96} anchor="center" />

      <Tag text="1" x={560} y={340} at={cue(6) + 10} size={56} bg={C.cyan} anchor="center" />
      <Txt x={620} y={340} at={cue(6) + 10} size={52} color={C.ink} weight={600}>
        define every word
      </Txt>
      <Tag text="2" x={560} y={470} at={cue(6) + 45} size={56} bg={C.pink} anchor="center" />
      <Txt x={620} y={470} at={cue(6) + 45} size={52} color={C.ink} weight={600}>
        see why each assumption matters
      </Txt>
      <Tag text="3" x={560} y={600} at={cue(6) + 80} size={56} anchor="center" />
      <Txt x={620} y={600} at={cue(6) + 80} size={52} color={C.ink} weight={600}>
        prove it, step by step
      </Txt>
      <Txt x={960} y={760} at={cue(7)} size={34} anchor="center">
        no background needed
      </Txt>
    </>
  );
};
