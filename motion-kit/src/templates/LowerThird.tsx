import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";
import { bodyFont, useIsVertical, useUnit } from "../theme";

// Lower third: name + title card for interviews and podcasts.
// transparentBackground = true renders on transparent so you can lay it
// over footage in Premiere / Resolve (render as ProRes 4444 or WebM).
export const lowerThirdSchema = z.object({
  name: z.string(),
  title: z.string(),
  accent: zColor(),
  boxColor: zColor(),
  textColor: zColor(),
  transparentBackground: z.boolean(),
});

type Props = z.infer<typeof lowerThirdSchema>;

export const LowerThird: React.FC<Props> = ({
  name,
  title,
  accent,
  boxColor,
  textColor,
  transparentBackground,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const u = useUnit();
  const vertical = useIsVertical();

  const exitStart = durationInFrames - 20;
  const enter = spring({ frame, fps, config: { damping: 200 } });
  const exit = interpolate(frame, [exitStart, durationInFrames], [0, 1], {
    easing: Easing.in(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const bar = enter - exit;
  const box =
    spring({ frame: frame - 6, fps, config: { damping: 200 } }) - exit;
  const nameIn = spring({ frame: frame - 12, fps, config: { damping: 18 } });
  const titleIn = spring({ frame: frame - 18, fps, config: { damping: 18 } });

  return (
    <AbsoluteFill
      style={{
        background: transparentBackground
          ? "transparent"
          : "linear-gradient(160deg, #3a3f55, #14151c)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: (vertical ? 80 : 120) * u,
          bottom: (vertical ? 520 : 140) * u,
          display: "flex",
          alignItems: "stretch",
          gap: 16 * u,
        }}
      >
        <div
          style={{
            width: 14 * u,
            background: accent,
            transform: `scaleY(${Math.max(bar, 0)})`,
            transformOrigin: "bottom",
          }}
        />
        <div
          style={{
            background: boxColor,
            padding: `${24 * u}px ${44 * u}px`,
            clipPath: `inset(0 ${(1 - Math.max(box, 0)) * 100}% 0 0)`,
          }}
        >
          <div
            style={{
              fontFamily: bodyFont,
              fontWeight: 900,
              fontSize: 64 * u,
              color: textColor,
              transform: `translateY(${(1 - nameIn) * 40 * u}px)`,
              opacity: nameIn * (1 - exit),
              whiteSpace: "nowrap",
            }}
          >
            {name}
          </div>
          <div
            style={{
              fontFamily: bodyFont,
              fontWeight: 500,
              fontSize: 38 * u,
              color: accent,
              marginTop: 6 * u,
              transform: `translateY(${(1 - titleIn) * 30 * u}px)`,
              opacity: titleIn * (1 - exit),
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
