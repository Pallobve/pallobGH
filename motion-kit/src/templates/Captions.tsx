import React, { useMemo } from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { createTikTokStyleCaptions, TikTokPage } from "@remotion/captions";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { bodyFont, useUnit } from "../theme";

// Animated word-by-word captions (Banglish or English), Reels style.
// Each word has a start and end time in milliseconds.
// Optional: put a video in /public and write its file name in videoFile.
export const captionsSchema = z.object({
  words: z.array(
    z.object({ text: z.string(), startMs: z.number(), endMs: z.number() }),
  ),
  videoFile: z.string(),
  textColor: zColor(),
  highlight: zColor(),
  wordsPerPageMs: z.number(),
});

type Props = z.infer<typeof captionsSchema>;

export const calculateCaptionsMetadata: CalculateMetadataFunction<Props> = ({
  props,
}) => {
  const lastMs = Math.max(...props.words.map((w) => w.endMs), 1000);
  return { durationInFrames: Math.ceil(((lastMs + 600) / 1000) * 30) };
};

const Page: React.FC<{
  page: TikTokPage;
  textColor: string;
  highlight: string;
}> = ({ page, textColor, highlight }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const u = useUnit();
  const nowMs = page.startMs + (frame / fps) * 1000;
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 200 } });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 420 * u,
      }}
    >
      <div
        style={{
          fontFamily: bodyFont,
          fontWeight: 900,
          fontSize: 92 * u,
          lineHeight: 1.15,
          textAlign: "center",
          maxWidth: "84%",
          textTransform: "uppercase",
          transform: `scale(${0.85 + enter * 0.15})`,
          // Thick outline + shadow keeps text readable on any footage.
          WebkitTextStroke: `${10 * u}px #000`,
          paintOrder: "stroke",
          textShadow: `0 ${8 * u}px ${24 * u}px rgba(0,0,0,0.6)`,
        }}
      >
        {page.tokens.map((t, i) => {
          const active = nowMs >= t.fromMs && nowMs < t.toMs;
          const pop = spring({
            frame: frame - Math.round(((t.fromMs - page.startMs) / 1000) * fps),
            fps,
            config: { damping: 10, stiffness: 300 },
          });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                color: active ? highlight : textColor,
                transform: active
                  ? `scale(${1 + 0.12 * pop}) rotate(-2deg)`
                  : "none",
              }}
            >
              {t.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Captions: React.FC<Props> = ({
  words,
  videoFile,
  textColor,
  highlight,
  wordsPerPageMs,
}) => {
  const { fps } = useVideoConfig();

  const pages = useMemo(
    () =>
      createTikTokStyleCaptions({
        captions: words.map((w, i) => ({
          text: (i === 0 ? "" : " ") + w.text,
          startMs: w.startMs,
          endMs: w.endMs,
          timestampMs: w.startMs,
          confidence: 1,
        })),
        combineTokensWithinMilliseconds: wordsPerPageMs,
      }).pages,
    [words, wordsPerPageMs],
  );

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(170deg, #2b2f45 0%, #0b0b12 100%)",
      }}
    >
      {videoFile ? (
        <OffthreadVideo
          src={staticFile(videoFile)}
          style={{ objectFit: "cover" }}
        />
      ) : null}
      {pages.map((page, i) => {
        const next = pages[i + 1];
        const from = Math.round((page.startMs / 1000) * fps);
        const endMs = next ? next.startMs : page.startMs + page.durationMs;
        const dur = Math.max(1, Math.round((endMs / 1000) * fps) - from);
        return (
          <Sequence key={i} from={from} durationInFrames={dur} layout="none">
            <Page page={page} textColor={textColor} highlight={highlight} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
