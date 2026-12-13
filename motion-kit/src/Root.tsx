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
import { V02_DURATION, V02_FPS, V02Edit } from "./projects/V02Edit";
import {
  BanglaGlowCaptions,
  banglaGlowSchema,
  calculateBanglaGlowMetadata,
} from "./templates/BanglaGlowCaptions";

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
              title: "Entrepreneur",
              accent: brand.accent,
              boxColor: "#111111",
              textColor: brand.text,
              transparentBackground: false,
            }}
          />
        </Folder>
      ))}
      {/* Client edits */}
      <Folder name="Projects">
        <Composition
          id="V02-BrutalTruth"
          component={V02Edit}
          durationInFrames={V02_DURATION}
          fps={V02_FPS}
          width={1080}
          height={1920}
        />
      </Folder>
      {/* Pollob's Bangla caption style (learned from V 02). 9:16 only. */}
      <Composition
        id="BanglaGlowCaptions-Reel"
        component={BanglaGlowCaptions}
        schema={banglaGlowSchema}
        calculateMetadata={calculateBanglaGlowMetadata}
        durationInFrames={160}
        fps={24}
        width={1080}
        height={1920}
        defaultProps={{
          phrases: [
            {
              main: "আপনি ভালো থাকলে",
              sub: "এটার জন্য খুশি হয়",
              startMs: 200,
              subStartMs: 1400,
              endMs: 2750,
            },
            {
              main: "আপনি যদি খারাপ থাকেন",
              sub: "আপনার যদি পতন হয়",
              startMs: 3000,
              subStartMs: 4600,
              endMs: 5950,
            },
          ],
          font: "Anek Bangla",
          mainWeight: 400,
          subWeight: 600,
          mainSize: 102,
          subSize: 68,
          centerY: 0.67,
          textColor: "#FFFFFF",
          tint: "#9EA9FF",
          wordGapMs: 90,
          videoFile: "",
          imageFile: "ref/v02-clean.jpg",
        }}
      />
    </>
  );
};
