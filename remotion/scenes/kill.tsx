import React from "react";
import { lerp, prog, win } from "../lib/anim";
import { type V, polar, TAU } from "../lib/math";
import { C } from "../lib/theme";
import { Arrow, Circle, Disk, Dot, Eq, Path, partial, plane, Svg, Tag, Txt, useScene } from "../lib/ui";

const IN = plane(420, 420, 250);
const OUT = plane(1060, 420, 230);
const R0_ANGLE = 0.7;
const circlePts = (pl: typeof OUT, r = 1): V[] => Array.from({ length: 200 }, (_, i) => pl.P(polar(r, (TAU * i) / 199)));

export const Kill: React.FC = () => {
  const { f, cue } = useScene();

  const sweep = f >= cue(1) + 20 && f < cue(3) ? 0.65 + 0.35 * Math.cos((f - cue(1) - 20) / 40) : 1;
  const s1A = win(f, cue(3), cue(4));
  const s1Trace = prog(f, cue(3) + 40, 70);
  const s0A = win(f, cue(4), cue(6));
  const radial = prog(f, cue(6) + 30, Math.max(90, cue(7) - cue(6) - 50));
  const radialA = win(f, cue(6), Infinity);

  let s = sweep;
  if (s0A > 0.5) s = 0;
  if (radialA > 0) s = lerp(1, 0, radial);
  const center = s < 0.02;
  const tracer = (f / 40) % 1;

  return (
    <>
      <Svg>
        <Disk pl={IN} />
        <Circle c={[IN.cx, IN.cy]} r={s * IN.s} color={C.lime} width={4} opacity={prog(f, cue(1), 20) * (center ? 0 : 1)} />
        <Dot at={[IN.cx, IN.cy]} r={9} color={center && radialA > 0 ? C.coral : C.lime} glow={center ? 1.5 : 0.3} opacity={s0A + (radialA > 0 && center ? 1 : 0)} />
        <Arrow from={[IN.cx + IN.s + 40, IN.cy - 120]} to={[OUT.cx - OUT.s - 40, OUT.cy - 120]} color={C.dim} width={3} head={16} opacity={prog(f, cue(1), 20)} />

        <Circle c={[OUT.cx, OUT.cy]} r={OUT.s} color={C.cyan} width={2.5} opacity={0.5} />
        <Dot at={[OUT.cx, OUT.cy]} r={6} color={C.ink} opacity={0.6} />
        <g opacity={win(f, cue(1) + 30, cue(3))}>
          <Path pts={circlePts(OUT)} color={C.pink} width={4} dash="4 14" />
        </g>
        <g opacity={s1A}>
          <Path pts={partial(circlePts(OUT), s1Trace)} color={C.pink} width={6} />
          <Dot at={OUT.P(polar(1, TAU * s1Trace))} r={10} color={C.pink} glow={0.8} />
        </g>
        <g opacity={s0A}>
          <Dot at={OUT.P(polar(1, R0_ANGLE))} r={12} color={C.pink} glow={1.2} />
        </g>
        <g opacity={radialA}>
          {!center && <Path pts={circlePts(OUT)} color={C.pink} width={6} />}
          {!center && <Dot at={OUT.P(polar(1, TAU * tracer))} r={10} color={C.pink} glow={0.8} />}
          {!center && <Dot at={IN.P(polar(s, TAU * tracer))} r={8} color={C.lime} />}
        </g>
      </Svg>
      <Eq tex="r" x={(IN.cx + OUT.cx) / 2} y={IN.cy - 160} at={cue(1)} size={40} anchor="center" />
      <Eq tex="\text{circle of radius } \lm{s}" x={IN.cx} y={IN.cy + IN.s + 50} at={cue(1) + 10} out={cue(6)} size={32} anchor="center" />
      <Eq tex="\pk{\gamma_s} \subset S^1" x={OUT.cx} y={OUT.cy + OUT.s + 50} at={cue(1) + 40} out={cue(6)} size={34} anchor="center" />
      <Eq tex={center && radialA > 0 ? "\\co{r(0) = \\ ?}" : "p \\mapsto \\dfrac{p}{\\|p\\|}"} x={IN.cx} y={IN.cy + IN.s + 55} at={cue(6) + 10} size={36} anchor="center" />
      <Eq tex={center && radialA > 0 ? "\\co{\\text{no consistent direction}}" : "w = 1"} x={OUT.cx} y={OUT.cy + OUT.s + 55} at={cue(6) + 10} size={36} anchor="center" />

      <Eq tex="\text{suppose } r : D^2 \to S^1 \text{ is a retraction}" x={1400} y={150} at={cue(0) + 20} size={34} />
      <Eq tex="\|H(s,t)\| = 1 \ne 0" x={1400} y={230} at={cue(2) + 20} size={36} />
      <Eq tex="s = 1:\ \ \pk{\gamma_1}(t) = (\cos 2\pi t,\ \sin 2\pi t)" x={1400} y={330} at={cue(3) + 30} size={34} />
      <Eq tex="w(\pk{\gamma_1}) = 1" x={1440} y={395} at={cue(3) + 110} size={38} color={C.lime} />
      <Eq tex="s = 0:\ \ \pk{\gamma_0}(t) = r(0)" x={1400} y={480} at={cue(4) + 30} size={34} />
      <Eq tex="w(\pk{\gamma_0}) = 0" x={1440} y={545} at={cue(4) + 80} size={38} color={C.lime} />

      <Eq tex="H(s, t) = r\big(\lm{s}\cos 2\pi t,\ \lm{s}\sin 2\pi t\big)" x={960} y={790} at={cue(1) + 60} out={cue(6)} size={44} anchor="center" />
      <Eq tex="1 = w(\pk{\gamma_1}) = w(\pk{\gamma_0}) = 0 \qquad \co{\text{impossible}}" x={960} y={880} at={cue(5) + 20} out={cue(6)} size={44} anchor="center" />
      <Tag text="no retraction exists" x={1400} y={660} at={cue(5) + 80} size={36} bg={C.coral} />
      <Tag text="brouwer's theorem: proved" x={960} y={850} at={cue(7)} size={44} anchor="center" />
      <Txt x={960} y={790} at={cue(6) + 20} out={cue(7)} size={28} anchor="center">
        the natural candidate: push straight outward
      </Txt>
    </>
  );
};
