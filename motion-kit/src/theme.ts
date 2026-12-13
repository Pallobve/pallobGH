import { loadFont } from "@remotion/fonts";
import { staticFile, useVideoConfig } from "remotion";

// Fonts live in /public/fonts, so renders work even without internet.
// To add a new font: drop the .woff2/.ttf file in public/fonts and load it here.
export const displayFont = "Anton";
export const bodyFont = "Inter";

loadFont({
  family: displayFont,
  url: staticFile("fonts/Anton-Regular.woff2"),
  weight: "400",
});
loadFont({
  family: bodyFont,
  url: staticFile("fonts/Inter-Variable.woff2"),
  weight: "100 900",
});

// Default brand colours. Change these once and every template follows.
export const brand = {
  bg: "#0B0B12",
  text: "#FFFFFF",
  accent: "#FFD400",
  accent2: "#FF3D6E",
};

// 1 unit = 1px on a 1080px-wide vertical video. Lets the same template
// look right in 9:16 (1080x1920) and 16:9 (1920x1080).
export const useUnit = () => {
  const { width, height } = useVideoConfig();
  return Math.min(width, height) / 1080;
};

export const useIsVertical = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};
