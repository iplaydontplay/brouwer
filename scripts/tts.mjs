// Generates one Kokoro voiceover clip per narration line and records durations.
// Usage: node scripts/tts.mjs   (re-runs only regenerate lines whose text changed)
import { KokoroTTS } from "kokoro-js";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const VOICE = process.env.VOICE ?? "af_heart";
const root = process.cwd();
const outDir = join(root, "public", "audio");
const timingPath = join(root, "remotion", "timing.json");
const manifestPath = join(outDir, "manifest.json");
mkdirSync(outDir, { recursive: true });

const narration = JSON.parse(readFileSync(join(root, "remotion", "narration.json"), "utf8"));
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const timing = existsSync(timingPath) ? JSON.parse(readFileSync(timingPath, "utf8")) : {};

const spoken = (line) =>
  (line.s ?? line.t).replace(/Brouwer/g, "Brower").replace(/\bL\. E\. J\. /g, "");

const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
  dtype: "q8",
  device: "cpu",
});

let total = 0;
for (const scene of narration) {
  timing[scene.id] = timing[scene.id] ?? [];
  timing[scene.id].length = scene.lines.length;
  for (let i = 0; i < scene.lines.length; i++) {
    const text = spoken(scene.lines[i]);
    const key = `${scene.id}-${i}`;
    const hash = createHash("sha1").update(VOICE + text).digest("hex");
    const file = join(outDir, `${key}.wav`);
    if (manifest[key] === hash && existsSync(file) && timing[scene.id][i]) {
      total += timing[scene.id][i];
      continue;
    }
    const audio = await tts.generate(text, { voice: VOICE, speed: 1 });
    await audio.save(file);
    const seconds = audio.audio.length / audio.sampling_rate;
    timing[scene.id][i] = Number(seconds.toFixed(3));
    manifest[key] = hash;
    total += seconds;
    writeFileSync(timingPath, JSON.stringify(timing, null, 2));
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log(`${key}  ${seconds.toFixed(2)}s`);
  }
}
writeFileSync(timingPath, JSON.stringify(timing, null, 2));
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log(`total narration: ${(total / 60).toFixed(2)} min`);
