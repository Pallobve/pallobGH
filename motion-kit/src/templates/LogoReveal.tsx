import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { bodyFont, displayFont, useUnit } from "../theme";

// Logo reveal: colour circles burst open, the brand name rises letter by
// letter, a line draws under it, then the tagline fades in.
// Optional: put a logo PNG in /public and write its file name in logoFile.
export const logoRevealSchema = z.object({
  brandName: z.string(),
  tagline: z.string(),
  logoFile: z.string(),
  background: zColor(),
  textColor: zColor(),
  accent: zColor(),
  accent2: zColor(),
});

type Props = z.infer<typeof logoRevealSchema>;

export const LogoReveal: React.FC<Props> = ({
  brandName,
  tagline,
  logoFile,
  background,
  textColor,
  accent,
  accent2,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const u = useUnit();
  const diag = Math.hypot(width, height);

  const circle = (delay: number) =>
    interpolate(frame - delay, [0, 22], [0, diag], {
      easing: Easing.bezier(0.7, 0, 0.3, 1),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const letters = brandName.split("");
  const line = interpolate(frame, [44, 64], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tag = interpolate(frame, [60, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoPop = spring({ frame: frame - 26, fps, config: { damping: 10 } });
  // Soft glow that fades in after the name lands.
  const glow = interpolate(frame, [50, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.06]);
  const fontSize = Math.min(220, 1700 / Math.max(letters.length, 4)) * u;

  return (
    <AbsoluteFill style={{ backgroundColor: background, overflow: "hidden" }}>
      {[accent, accent2, background].map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: width / 2,
            top: height / 2,
            width: circle(i * 6),
            height: circle(i * 6),
            borderRadius: "50%",
            background: c,
            transform: "translate(-50%, -50%)",
          }}
        />
      ))}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: 30 * u,
          transform: `scale(${zoom})`,
        }}
      >
        {logoFile ? (
          <Img
            src={staticFile(logoFile)}
            style={{
              width: 220 * u,
              height: 220 * u,
              objectFit: "contain",
              transform: `scale(${logoPop})`,
            }}
          />
        ) : null}
        <div
          style={{
            display: "flex",
            fontFamily: displayFont,
            fontSize,
            lineHeight: 1,
            textTransform: "uppercase",
            letterSpacing: 6 * u,
            color: textColor,
            overflow: "hidden",
            padding: `0 ${10 * u}px`,
            textShadow: `0 0 ${40 * u * glow}px ${accent}88`,
          }}
        >
          {letters.map((l, i) => {
            const s = spring({
              frame: frame - 30 - i * 2,
              fps,
              config: { damping: 14, stiffness: 160 },
            });
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  transform: `translateY(${(1 - s) * 110}%)`,
                  whiteSpace: "pre",
                }}
              >
                {l}
              </span>
            );
          })}
        </div>
        <div
          style={{
            width: `${line * 46}%`,
            height: 8 * u,
            background: accent,
            borderRadius: 8 * u,
          }}
        />
        <div
          style={{
            fontFamily: bodyFont,
            fontWeight: 500,
            fontSize: 48 * u,
            letterSpacing: 10 * u,
            textTransform: "uppercase",
            color: textColor,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 30 * u}px)`,
            textAlign: "center",
            maxWidth: "84%",
          }}
        >
          {tagline}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
