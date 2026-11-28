import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { prog } from "./anim";
import { C, FONT, H, W } from "./theme";
import type { Line } from "../timeline";

export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const gx = Array.from({ length: Math.ceil(W / 60) + 1 }, (_, i) => i * 60);
  const gy = Array.from({ length: Math.ceil(H / 60) + 1 }, (_, i) => i * 60);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 42%, ${C.bg2} 0%, ${C.bg} 62%, #06051a 100%)`,
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${30 + 8 * Math.sin(t * 0.05)}% ${30 + 6 * Math.cos(t * 0.04)}%, rgba(92,225,247,0.07), transparent 38%),
            radial-gradient(circle at ${72 + 7 * Math.cos(t * 0.045)}% ${68 + 6 * Math.sin(t * 0.05)}%, rgba(245,143,217,0.06), transparent 40%)`,
        }}
      />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {gx.map((x) => (
          <line key={`x${x}`} x1={x} y1={0} x2={x} y2={H} stroke="rgba(170,160,255,0.045)" strokeWidth={1.5} />
        ))}
        {gy.map((y) => (
          <line key={`y${y}`} x1={0} y1={y} x2={W} y2={y} stroke="rgba(170,160,255,0.045)" strokeWidth={1.5} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const ChapterTag: React.FC<{ tag: string; dur: number }> = ({ tag, dur }) => {
  const f = useCurrentFrame();
  if (!tag) return null;
  const a = prog(f, 4, 16) * (1 - prog(f, dur - 14, 12));
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        top: 46,
        opacity: a,
        transform: `translateX(${(1 - a) * -20}px) rotate(-1.5deg)`,
        background: C.lime,
        color: C.navy,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 30,
        padding: "4px 14px",
        borderRadius: 6,
      }}
    >
      {tag}
    </div>
  );
};

/** Split a narration line into short subtitle chunks, timed proportionally to length. */
const chunk = (text: string): string[] => {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    const breakSoft = cur.length > 38 && /[,.:;?!]$/.test(cur);
    if ((next.length > 66 || breakSoft) && cur) {
      out.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
};

export const Subtitles: React.FC<{ lines: Line[]; cues: number[]; lineFrames: number[] }> = ({
  lines,
  cues,
  lineFrames,
}) => {
  const f = useCurrentFrame();
  let text = "";
  for (let i = 0; i < lines.length; i++) {
    const start = cues[i];
    const end = start + lineFrames[i];
    if (f >= start && f < end + 6) {
      const parts = chunk(lines[i].t);
      const total = parts.reduce((a, p) => a + p.length, 0);
      let acc = start;
      text = parts[parts.length - 1];
      for (const p of parts) {
        const span = (p.length / total) * lineFrames[i];
        if (f < acc + span) {
          text = p;
          break;
        }
        acc += span;
      }
    }
  }
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 34,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: 34,
          color: "#f4f3ff",
          background: "rgba(6,5,24,0.62)",
          padding: "6px 20px",
          borderRadius: 10,
          maxWidth: 1500,
          textAlign: "center",
          letterSpacing: 0.2,
        }}
      >
        {text}
      </div>
    </div>
  );
};
