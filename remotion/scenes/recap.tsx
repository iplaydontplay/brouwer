import React from "react";
import { prog } from "../lib/anim";
import { C } from "../lib/theme";
import { Arrow, Eq, Svg, Tag, useScene } from "../lib/ui";

const BOX = ({ x, a, color }: { x: number; a: number; color: string }) => (
  <div
    style={{
      position: "absolute",
      left: x - 260,
      top: 300,
      width: 520,
      height: 300,
      borderRadius: 18,
      border: `3px solid ${color}`,
      background: "rgba(255,255,255,0.03)",
      opacity: a,
      transform: `translateY(${(1 - a) * 20}px)`,
    }}
  />
);

export const Recap: React.FC = () => {
  const { f, cue } = useScene();
  const a1 = prog(f, cue(1), 20);
  const a2 = prog(f, cue(1) + 60, 20);
  const a3 = prog(f, cue(2), 20);
  return (
    <>
      <BOX x={330} a={a1} color={C.cyan} />
      <BOX x={960} a={a2} color={C.pink} />
      <BOX x={1590} a={a3} color={C.lime} />
      <Svg>
        <Arrow from={[600, 450]} to={[690, 450]} color={C.ink} width={4} head={18} opacity={a2} />
        <Arrow from={[1230, 450]} to={[1320, 450]} color={C.ink} width={4} head={18} opacity={a3} />
      </Svg>
      <Tag text="no fixed point" x={330} y={300} at={cue(1)} size={30} bg={C.cyan} anchor="center" />
      <Eq tex="f(p) \ne p \quad \forall\, p" x={330} y={410} at={cue(1) + 10} size={40} anchor="center" />
      <Eq tex="\text{ray from } f(p) \text{ through } p" x={330} y={500} at={cue(1) + 30} size={30} anchor="center" color={C.dim} />

      <Tag text="retraction" x={960} y={300} at={cue(1) + 60} size={30} bg={C.pink} anchor="center" />
      <Eq tex="r : D^2 \to S^1" x={960} y={410} at={cue(1) + 70} size={40} anchor="center" />
      <Eq tex="r(p) = p \ \text{ on } S^1" x={960} y={500} at={cue(1) + 80} size={32} anchor="center" color={C.dim} />

      <Tag text="homotopy" x={1590} y={300} at={cue(2)} size={30} anchor="center" />
      <Eq tex="\gamma_s(t) = r\big(s\,e(t)\big)" x={1590} y={400} at={cue(2) + 10} size={38} anchor="center" />
      <Eq tex="w(\gamma_1) = 1 \ \leadsto\ w(\gamma_0) = 0" x={1590} y={500} at={cue(2) + 40} size={34} anchor="center" />
      <Eq tex="e(t) = (\cos 2\pi t,\ \sin 2\pi t)" x={1590} y={650} at={cue(2) + 40} size={28} anchor="center" color={C.dim} />

      <Eq tex="\co{\text{winding number is a homotopy invariant}\ \Rightarrow\ \text{contradiction}}" x={960} y={760} at={cue(3)} size={40} anchor="center" />
      <Eq tex="\therefore\quad \exists\, p \in D^2 : \ f(p) = p" x={960} y={870} at={cue(3) + 60} size={56} anchor="center" color={C.lime} />
    </>
  );
};
