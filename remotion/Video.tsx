import React, { useEffect, useState } from "react";
import { AbsoluteFill, Html5Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { prog } from "./lib/anim";
import { Background, ChapterTag, Subtitles } from "./lib/chrome";
import { SceneCtx } from "./lib/ui";
import { H, W } from "./lib/theme";
import { SCENES } from "./timeline";
import { SCENE_COMPONENTS } from "./scenes";

const KATEX_FONTS = [
  "1em KaTeX_Main",
  "italic 1em KaTeX_Main",
  "bold 1em KaTeX_Main",
  "italic 1em KaTeX_Math",
  "1em KaTeX_AMS",
  "1em KaTeX_Size1",
  "1em KaTeX_Size2",
  "1em KaTeX_Size3",
  "1em KaTeX_Size4",
];

const useKatexFonts = () => {
  const [handle] = useState(() => delayRender("katex fonts"));
  useEffect(() => {
    Promise.all(KATEX_FONTS.map((f) => document.fonts.load(f)))
      .then(() => document.fonts.ready)
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

const SceneFade: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const a = prog(f, 0, 12) * (1 - prog(f, dur - 14, 14));
  return <AbsoluteFill style={{ opacity: a }}>{children}</AbsoluteFill>;
};

export const BrouwerVideo: React.FC = () => {
  useKatexFonts();
  return (
    <AbsoluteFill style={{ width: W, height: H, overflow: "hidden" }}>
      <Background />
      {SCENES.map((s) => {
        const Comp = SCENE_COMPONENTS[s.id];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
            <SceneCtx.Provider value={s}>
              <SceneFade dur={s.dur}>{Comp ? <Comp /> : null}</SceneFade>
              <ChapterTag tag={s.tag} dur={s.dur} />
              <Subtitles lines={s.lines} cues={s.cues} lineFrames={s.lineFrames} />
            </SceneCtx.Provider>
            {s.lines.map((_, i) => (
              <Sequence key={i} from={s.cues[i]} durationInFrames={s.lineFrames[i] + 2} name={`vo ${i}`}>
                <Html5Audio src={staticFile(`audio/${s.id}-${i}.wav`)} />
              </Sequence>
            ))}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** Same video, scaled down for quick low-resolution renders. */
export const BrouwerVideoScaled: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const k = Math.min(width / W, height / H);
  return (
    <AbsoluteFill style={{ background: "#06051a" }}>
      <div
        style={{
          position: "absolute",
          width: W,
          height: H,
          left: (width - W * k) / 2,
          top: (height - H * k) / 2,
          transform: `scale(${k})`,
          transformOrigin: "0 0",
        }}
      >
        <BrouwerVideo />
      </div>
    </AbsoluteFill>
  );
};
