import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { useUnit } from "../theme";

// Pollob's Bangla caption style (learned from V 02):
// thin Bangla font, 2 tiers (big main line + small sub line), centred on the
// chest, white with a lavender-blue tint, soft shadow. Words blur-fade in one
// by one from slightly above-right; the whole block blur-fades out.

loadFont({
  family: "Anek Bangla",
  url: staticFile("fonts/AnekBangla-Variable.woff2"),
  weight: "100 800",
});
loadFont({
  family: "Hind Siliguri",
  url: staticFile("fonts/HindSiliguri-Light.woff2"),
  weight: "300",
});
loadFont({
  family: "Hind Siliguri",
  url: staticFile("fonts/HindSiliguri-Regular.woff2"),
  weight: "400",
});

const phrase = z.object({
  main: z.string(),
  sub: z.string(),
  startMs: z.number(),
  subStartMs: z.number(),
  endMs: z.number(),
});

export const banglaGlowSchema = z.object({
  phrases: z.array(phrase),
  font: z.enum(["Anek Bangla", "Hind Siliguri"]),
  mainWeight: z.number().min(100).max(800),
  subWeight: z.number().min(100).max(800),
  mainSize: z.number(),
  subSize: z.number(),
  centerY: z.number().min(0).max(1),
  textColor: zColor(),
  tint: zColor(),
  wordGapMs: z.number(),
  videoFile: z.string(),
  imageFile: z.string(),
});

type Props = z.infer<typeof banglaGlowSchema>;
type Phrase = z.infer<typeof phrase>;

export const calculateBanglaGlowMetadata: CalculateMetadataFunction<Props> = ({
  props,
}) => {
  const last = Math.max(...props.phrases.map((p) => p.endMs), 1000);
  return { durationInFrames: Math.ceil(((last + 500) / 1000) * 24), fps: 24 };
};

const IN_FRAMES = 4;
const OUT_FRAMES = 6;

const Word: React.FC<{
  text: string;
  delay: number;
  size: number;
  weight: number;
  font: string;
  textColor: string;
  tint: string;
}> = ({ text, delay, size, weight, font, textColor, tint }) => {
  const frame = useCurrentFrame();
  const u = useUnit();
  const p = interpolate(frame - delay, [0, IN_FRAMES], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <span
      style={{
        display: "inline-block",
        whiteSpace: "pre",
        fontFamily: font,
        fontWeight: weight,
        fontSize: size * u,
        lineHeight: 1.05,
        letterSpacing: -0.02 * size * u,
        fontStretch: "87.5%",
        opacity: p,
        filter: `blur(${(1 - p) * 10 * u}px) drop-shadow(${-1.5 * u}px ${-1.5 * u}px 0 ${tint}) drop-shadow(0 ${4 * u}px ${8 * u}px rgba(0,0,0,0.55))`,
        transform: `translate(${(1 - p) * 18 * u}px, ${(1 - p) * -22 * u}px)`,
        backgroundImage: `linear-gradient(180deg, ${tint} 0%, ${textColor} 65%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        WebkitTextFillColor: "transparent",
      }}
    >
      {text}
    </span>
  );
};

const Line: React.FC<{
  text: string;
  startFrame: number;
  gapFrames: number;
  size: number;
  weight: number;
  font: string;
  textColor: string;
  tint: string;
}> = ({ text, startFrame, gapFrames, ...rest }) => {
  const words = text.split(" ").filter(Boolean);
  return (
    <div style={{ textAlign: "center", whiteSpace: "nowrap" }}>
      {words.map((w, i) => (
        <Word
          key={i}
          text={(i === 0 ? "" : "\u2009") + w}
          delay={startFrame + i * gapFrames}
          {...rest}
        />
      ))}
    </div>
  );
};

const Block: React.FC<
  { p: Phrase } & Omit<Props, "phrases" | "videoFile" | "imageFile">
> = ({
  p,
  font,
  mainWeight,
  subWeight,
  mainSize,
  subSize,
  centerY,
  textColor,
  tint,
  wordGapMs,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const u = useUnit();
  const gap = Math.max(1, Math.round((wordGapMs / 1000) * fps));
  const subStart = Math.round(((p.subStartMs - p.startMs) / 1000) * fps);
  const out = interpolate(
    frame,
    [durationInFrames - OUT_FRAMES, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: "5%",
          width: "90%",
          top: `${centerY * 100}%`,
          transform: "translateY(-50%)",
          opacity: out,
          filter: `blur(${(1 - out) * 8 * u}px)`,
        }}
      >
        <Line
          text={p.main}
          startFrame={0}
          gapFrames={gap}
          size={mainSize}
          weight={mainWeight}
          font={font}
          textColor={textColor}
          tint={tint}
        />
        {p.sub ? (
          <div style={{ marginTop: -14 * u }}>
            <Line
              text={p.sub}
              startFrame={subStart}
              gapFrames={gap}
              size={subSize}
              weight={subWeight}
              font={font}
              textColor={textColor}
              tint={tint}
            />
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const BanglaGlowCaptions: React.FC<Props> = ({
  phrases,
  videoFile,
  imageFile,
  ...style
}) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#111" }}>
      {videoFile ? (
        <OffthreadVideo
          src={staticFile(videoFile)}
          style={{ objectFit: "cover" }}
        />
      ) : imageFile ? (
        <Img
          src={staticFile(imageFile)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : null}
      {phrases.map((p, i) => {
        const from = Math.round((p.startMs / 1000) * fps);
        const dur = Math.max(1, Math.round((p.endMs / 1000) * fps) - from);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            <Block p={p} {...style} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
