import React from "react";
import { Composition, Folder } from "remotion";
import { brand } from "./theme";
import {
  calculateKineticMetadata,
  KineticText,
  kineticTextSchema,
} from "./templates/KineticText";
import { LogoReveal, logoRevealSchema } from "./templates/LogoReveal";
import { LowerThird, lowerThirdSchema } from "./templates/LowerThird";
import {
  Captions,
  calculateCaptionsMetadata,
  captionsSchema,
} from "./templates/Captions";
import { sampleWords } from "./sampleCaptions";

// Every template exists in two sizes:
//   Reel  = 1080x1920 (9:16) for Reels / TikTok / Shorts
//   Wide  = 1920x1080 (16:9) for YouTube
const sizes = [
  { suffix: "Reel", width: 1080, height: 1920 },
  { suffix: "Wide", width: 1920, height: 1080 },
] as const;

const FPS = 30;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {sizes.map(({ suffix, width, height }) => (
        <Folder key={suffix} name={suffix}>
          <Composition
            id={`KineticText-${suffix}`}
            component={KineticText}
            schema={kineticTextSchema}
            calculateMetadata={calculateKineticMetadata}
            durationInFrames={120}
            fps={FPS}
            width={width}
            height={height}
            defaultProps={{
              words: [
                "Stop",
                "scrolling",
                "this",
                "is",
                "*Motion*",
                "made",
                "with",
                "*Claude*",
              ],
              framesPerWord: 12,
              background: brand.bg,
              textColor: brand.text,
              accent: brand.accent,
              kicker: "Victor Saha",
            }}
          />
          <Composition
            id={`LogoReveal-${suffix}`}
            component={LogoReveal}
            schema={logoRevealSchema}
            durationInFrames={120}
            fps={FPS}
            width={width}
            height={height}
            defaultProps={{
              brandName: "Victor Saha",
              tagline: "Stories that move",
              logoFile: "",
              background: brand.bg,
              textColor: brand.text,
              accent: brand.accent,
              accent2: brand.accent2,
            }}
          />
          <Composition
            id={`Captions-${suffix}`}
            component={Captions}
            schema={captionsSchema}
            calculateMetadata={calculateCaptionsMetadata}
            durationInFrames={150}
            fps={FPS}
            width={width}
            height={height}
            defaultProps={{
              words: sampleWords,
              videoFile: "",
              textColor: brand.text,
              highlight: brand.accent,
              wordsPerPageMs: 900,
            }}
          />
          <Composition
            id={`LowerThird-${suffix}`}
            component={LowerThird}
            schema={lowerThirdSchema}
            durationInFrames={120}
            fps={FPS}
            width={width}
            height={height}
            defaultProps={{
              name: "Victor Saha",
              title: "Founder & Storyteller",
              accent: brand.accent,
              boxColor: "#111111",
              textColor: brand.text,
              transparentBackground: false,
            }}
          />
        </Folder>
      ))}
    </>
  );
};
