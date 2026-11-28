import { loadFont } from "@remotion/google-fonts/Lexend";

const lexend = loadFont("normal", { weights: ["400", "600", "800"], subsets: ["latin"] });

export const FONT = lexend.fontFamily;

export const C = {
  bg: "#0c0a26",
  bg2: "#17134a",
  ink: "#ecebff",
  dim: "#8f8bc4",
  faint: "rgba(170,160,255,0.14)",
  cyan: "#5ce1f7",
  pink: "#f58fd9",
  lime: "#e6f56a",
  coral: "#ff6b7a",
  navy: "#15124a",
};

export const W = 1920;
export const H = 1080;
export const FPS = 30;
