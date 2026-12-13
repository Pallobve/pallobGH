import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { bodyFont, brand, displayFont, useUnit } from "../theme";

// Kinetic typography: words slam onto the screen one by one.
// Put *stars* around a word to paint it in the accent colour.
export const kineticTextSchema = z.object({
  words: z.array(z.string()),
  framesPerWord: z.number().min(4).max(60),
  background: zColor(),
  textColor: zColor(),
  accent: zColor(),
  kicker: z.string(),
});

type Props = z.infer<typeof kineticTextSchema>;

export const calculateKineticMetadata: CalculateMetadataFunction<Props> = ({
  props,
}) => ({
  durationInFrames: props.words.length * props.framesPerWord + 30,
});

const Word: React.FC<{ word: string; textColor: string; accent: string }> = ({
  word,
  textColor,
  accent,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUnit();
  const isAccent = word.startsWith("*") && word.endsWith("*");
  const clean = word.replace(/\*/g, "");

  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 180 } });
  const scale = interpolate(pop, [0, 1], [1.8, 1]);
  const blur = interpolate(pop, [0, 1], [18, 0]);
  const rotate = interpolate(pop, [0, 1], [isAccent ? -8 : 4, 0]);
  // Longer words get a smaller font so they always fit.
  const size = Math.min(260, 1500 / Math.max(clean.length, 3)) * u;

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          fontFamily: displayFont,
          fontSize: size,
          lineHeight: 1,
          textTransform: "uppercase",
          color: isAccent ? brand.bg : textColor,
          background: isAccent ? accent : "transparent",
          padding: isAccent ? `${10 * u}px ${36 * u}px` : 0,
          transform: `scale(${scale}) rotate(${rotate}deg)`,
          filter: `blur(${blur}px)`,
          opacity: pop,
          textAlign: "center",
          maxWidth: "86%",
        }}
      >
        {clean}
      </div>
    </AbsoluteFill>
  );
};

export const KineticText: React.FC<Props> = ({
  words,
  framesPerWord,
  background,
  textColor,
  accent,
  kicker,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const u = useUnit();

  // A slow drifting glow keeps the background alive.
  const glowX = interpolate(frame, [0, durationInFrames], [20, 80]);
  const progress = interpolate(
    frame,
    [0, words.length * framesPerWord],
    [0, 1],
    { extrapolateRight: "clamp" },
  );
  const outro = interpolate(
    frame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: background,
        backgroundImage: `radial-gradient(circle at ${glowX}% 40%, ${accent}33 0%, transparent 55%)`,
        opacity: outro,
      }}
    >
      {words.map((word, i) => (
        <Sequence
          key={i}
          from={i * framesPerWord}
          durationInFrames={i === words.length - 1 ? Infinity : framesPerWord}
          layout="none"
        >
          <Word word={word} textColor={textColor} accent={accent} />
        </Sequence>
      ))}
      <div
        style={{
          position: "absolute",
          top: 140 * u,
          width: "100%",
          textAlign: "center",
          fontFamily: bodyFont,
          fontWeight: 700,
          fontSize: 40 * u,
          letterSpacing: 8 * u,
          color: textColor,
          opacity: 0.7,
          textTransform: "uppercase",
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 140 * u,
          left: "12%",
          width: "76%",
          height: 8 * u,
          borderRadius: 8 * u,
          background: `${textColor}22`,
        }}
      >
        <div
          style={{
            width: `${progress * 100}%`,
            height: "100%",
            borderRadius: 8 * u,
            background: accent,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
