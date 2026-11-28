import narration from "./narration.json";
import timing from "./timing.json";
import type { SceneInfo } from "./lib/ui";
import { FPS } from "./lib/theme";

export type Line = { t: string; s?: string };
export type SceneDef = { id: string; tag: string; lines: Line[] };

const LEAD = 15;
const GAP = 10;
const TAIL = 28;

const timings = timing as Record<string, (number | null)[]>;

const estimate = (text: string) => text.split(/\s+/).length / 2.7;

export const SCENES: (SceneInfo & { lines: Line[] })[] = (() => {
  let from = 0;
  return (narration as SceneDef[]).map((sc) => {
    const lineFrames = sc.lines.map((l, i) =>
      Math.ceil((timings[sc.id]?.[i] ?? estimate(l.t)) * FPS),
    );
    const cues: number[] = [];
    let t = LEAD;
    for (const lf of lineFrames) {
      cues.push(t);
      t += lf + GAP;
    }
    const dur = t - GAP + TAIL;
    const info = { id: sc.id, tag: sc.tag, from, dur, cues, lineFrames, lines: sc.lines };
    from += dur;
    return info;
  });
})();

export const TOTAL_FRAMES = SCENES.reduce((a, s) => a + s.dur, 0);
