import React from "react";
import { Composition } from "remotion";
import { BrouwerVideo, BrouwerVideoScaled } from "./Video";
import { FPS, H, W } from "./lib/theme";
import { TOTAL_FRAMES } from "./timeline";

export const Root: React.FC = () => (
  <>
    <Composition id="Brouwer" component={BrouwerVideo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
    <Composition
      id="Brouwer480"
      component={BrouwerVideoScaled}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={854}
      height={480}
      defaultProps={{ width: 854, height: 480 }}
    />
  </>
);
