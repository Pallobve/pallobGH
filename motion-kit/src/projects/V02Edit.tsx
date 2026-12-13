import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LowerThird } from "../templates/LowerThird";
import { bodyFont, brand, displayFont } from "../theme";

// V 02 "Brutal Truth" (Victor Saha). Built from the approved storyboard.
// Source: public/v02/v02.mp4 (1080x1920, 24fps, already has Bangla captions).
// Subject cut-outs (roto): public/v02/roto/<sourceFrame>.webp

export const V02_FPS = 24;
const SRC_FRAMES = 1021;
// Remove the 0.5s pause at 25.96s.
const CUT_AT = 623;
const CUT_LEN = 12;
export const V02_DURATION = SRC_FRAMES - CUT_LEN;

const VIDEO = "v02/v02.mp4";
const toSrc = (f: number) => (f < CUT_AT ? f : f + CUT_LEN);
// Source seconds -> final timeline frame.
const at = (sec: number) => {
  const s = Math.round(sec * V02_FPS);
  return s < CUT_AT ? s : s - CUT_LEN;
};

const ROTO_RANGES: [number, number][] = [
  [168, 290],
  [634, 770],
  [922, 1020],
];
const hasRoto = (src: number) =>
  ROTO_RANGES.some(([a, b]) => src >= a && src <= b);

// Shots (final frames).
const S = {
  hook: [0, at(3)],
  lower: [at(3), at(7)],
  fall: [at(7), at(12)],
  celebrate: [at(12), at(15.5)],
  bubble: [at(15.5), at(17.5)],
  knew: [at(17.5), at(22)],
  bw: [at(22), CUT_AT],
  noClap: [CUT_AT, at(32)],
  good: [at(32), at(35)],
  bad: [at(35), at(38.5)],
  rise: [at(38.5), V02_DURATION],
} as const;
const inShot = (f: number, s: readonly [number, number]) =>
  f >= s[0] && f < s[1];
const prog = (f: number, s: readonly [number, number]) =>
  interpolate(f, [s[0], s[1]], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// Camera: scale + small shake. Max 1.1 so the burned-in captions stay inside.
const useCamera = () => {
  const f = useCurrentFrame();
  let scale = 1;
  if (inShot(f, S.hook)) scale = 1 + 0.06 * prog(f, S.hook);
  else if (inShot(f, S.lower)) scale = 1 + 0.05 * prog(f, S.lower);
  else if (inShot(f, S.fall)) scale = 1.1;
  else if (inShot(f, S.celebrate)) scale = 1.05;
  else if (inShot(f, S.knew)) scale = 1.1;
  else if (inShot(f, S.bw)) scale = 1 + 0.08 * prog(f, S.bw);
  else if (inShot(f, S.good) || inShot(f, S.bad)) scale = 1.08;
  else if (inShot(f, S.rise)) scale = 1 + 0.08 * prog(f, S.rise);
  let x = 0;
  let y = 0;
  const shakeStart = at(8.0);
  if (f >= shakeStart && f < shakeStart + 10) {
    const k = 1 - (f - shakeStart) / 10;
    x = (random(`sx${f}`) - 0.5) * 30 * k;
    y = (random(`sy${f}`) - 0.5) * 30 * k;
  }
  return {
    transform: `translate(${x}px, ${y}px) scale(${scale})`,
    transformOrigin: "50% 35%",
  };
};

const BaseVideo: React.FC<{ muted?: boolean }> = ({ muted }) => (
  <>
    <Sequence durationInFrames={CUT_AT} layout="none">
      <OffthreadVideo src={staticFile(VIDEO)} muted={muted} />
    </Sequence>
    <Sequence from={CUT_AT} layout="none">
      <OffthreadVideo
        src={staticFile(VIDEO)}
        startFrom={CUT_AT + CUT_LEN}
        muted={muted}
      />
    </Sequence>
  </>
);

const Subject: React.FC = () => {
  const f = useCurrentFrame();
  const src = toSrc(f);
  if (!hasRoto(src)) return null;
  return (
    <Img
      src={staticFile(`v02/roto/${String(src).padStart(5, "0")}.webp`)}
      style={{ position: "absolute", width: "100%", height: "100%" }}
    />
  );
};

// The burned-in captions, cut out, so strong grades don't hide them.
const CAPS_RANGE: [number, number] = [168, 290];
const CaptionLayer: React.FC = () => {
  const f = useCurrentFrame();
  const src = toSrc(f);
  if (src < CAPS_RANGE[0] || src > CAPS_RANGE[1]) return null;
  return (
    <Img
      src={staticFile(`v02/caps/${String(src).padStart(5, "0")}.webp`)}
      style={{ position: "absolute", width: "100%", height: "100%" }}
    />
  );
};

// ---------- Graphics ----------

const FallChart: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = at(7.6);
  const draw = interpolate(f, [start, start + 14], [0, 1], {
    easing: Easing.in(Easing.quad),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const text = spring({ frame: f - start, fps, config: { damping: 12 } });
  const pts = "45,630 135,585 210,645 285,780 375,960";
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <polyline
          points={pts}
          fill="none"
          stroke="#fff"
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - draw}
          style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))" }}
        />
        <polygon
          points="375,990 342,930 405,942"
          fill="#fff"
          opacity={draw > 0.95 ? 1 : 0}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 45,
          top: 420,
          fontFamily: displayFont,
          fontSize: 150,
          color: "#fff",
          textShadow: "0 8px 20px rgba(0,0,0,0.5)",
          opacity: text,
          transform: `translateY(${(1 - text) * -60}px)`,
        }}
      >
        ↓ FALL
      </div>
    </AbsoluteFill>
  );
};

const Confetti: React.FC = () => {
  const f = useCurrentFrame();
  const t = f - S.celebrate[0];
  if (t < 0) return null;
  const colors = [brand.accent, brand.accent2, "#4FD1FF", "#7CFF8A", "#FFFFFF"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(90).fill(0).map((_, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const vx = side * (6 + random(`vx${i}`) * 16);
        const vy = -(28 + random(`vy${i}`) * 22);
        const x0 = side === -1 ? 1080 : 0;
        const x = x0 + vx * t;
        const y = 1000 + vy * t + 0.9 * t * t;
        const rot = random(`r${i}`) * 360 + t * (8 + random(`rs${i}`) * 12);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 18,
              height: 30,
              background: colors[i % colors.length],
              transform: `rotate(${rot}deg)`,
              borderRadius: 3,
              opacity: interpolate(t, [50, 80], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const glass: React.CSSProperties = {
  background: "rgba(255,255,255,0.16)",
  border: "3px solid rgba(255,255,255,0.75)",
  backdropFilter: "blur(24px)",
  WebkitBackdropFilter: "blur(24px)",
  boxShadow:
    "0 18px 40px rgba(0,0,0,0.25), inset 0 2px 0 rgba(255,255,255,0.5)",
};

const GlassBubble: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: f - (S.bubble[0] + 4),
    fps,
    config: { damping: 11, stiffness: 200 },
  });
  const out = interpolate(f, [S.bubble[1] - 5, S.bubble[1]], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: 195,
        top: 285,
        width: 690,
        height: 210,
        borderRadius: 54,
        ...glass,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${p})`,
        transformOrigin: "55% 120%",
        opacity: out,
      }}
    >
      <div
        style={{
          fontFamily: bodyFont,
          fontWeight: 800,
          fontSize: 62,
          color: "#fff",
          textShadow: "0 3px 8px rgba(0,0,0,0.35)",
        }}
      >
        "haha, thik hoise" 😏
      </div>
      <div
        style={{
          position: "absolute",
          left: 290,
          bottom: -42,
          width: 0,
          height: 0,
          borderLeft: "34px solid transparent",
          borderRight: "34px solid transparent",
          borderTop: "44px solid rgba(255,255,255,0.35)",
        }}
      />
    </div>
  );
};

const EmojiCircle: React.FC<{
  cx: number;
  emoji: string;
  appear: number;
  strike: number;
}> = ({ cx, emoji, appear, strike }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - appear, fps, config: { damping: 12 } });
  const s = interpolate(f, [strike, strike + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: cx - 210,
        top: 285,
        width: 420,
        height: 420,
        borderRadius: "50%",
        ...glass,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${p})`,
      }}
    >
      <div style={{ fontSize: 210, lineHeight: 1 }}>{emoji}</div>
      <svg
        width={420}
        height={420}
        style={{ position: "absolute", left: -3, top: -3 }}
      >
        <line
          x1={95}
          y1={95}
          x2={325}
          y2={325}
          stroke={brand.accent2}
          strokeWidth={26}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - s}
          style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))" }}
        />
      </svg>
    </div>
  );
};

const RiseAlone: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = (d: number) =>
    spring({ frame: f - S.rise[0] - d, fps, config: { damping: 13 } });
  const line = interpolate(f, [S.rise[0] + 4, S.rise[0] + 30], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const word = (txt: string, color: string, top: number, d: number) => (
    <div
      style={{
        position: "absolute",
        width: "100%",
        top,
        textAlign: "center",
        fontFamily: displayFont,
        fontSize: 300,
        lineHeight: 1,
        color,
        textShadow: "0 10px 30px rgba(0,0,0,0.45)",
        opacity: t(d),
        transform: `translateY(${(1 - t(d)) * 120}px)`,
      }}
    >
      {txt}
    </div>
  );
  return (
    <AbsoluteFill>
      {word("RISE", brand.accent, 270, 0)}
      {word("ALONE", "#fff", 560, 5)}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <polyline
          points="150,930 390,870 570,900 780,720 960,630"
          fill="none"
          stroke={brand.accent}
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - line}
        />
      </svg>
    </AbsoluteFill>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = V02_DURATION - 30;
  const p = spring({ frame: f - start, fps, config: { damping: 14 } });
  if (f < start) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: 150,
        transform: `translateX(-50%) scale(${p})`,
        padding: "26px 60px",
        borderRadius: 999,
        ...glass,
        fontFamily: bodyFont,
        fontWeight: 800,
        fontSize: 52,
        color: "#fff",
        whiteSpace: "nowrap",
      }}
    >
      Follow for more 👉
    </div>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume?: number }> = ({
  at: from,
  file,
  volume = 0.8,
}) => (
  <Sequence from={from} layout="none">
    <Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

// ---------- Main ----------

export const V02Edit: React.FC = () => {
  const f = useCurrentFrame();
  const cam = useCamera();
  const bw = inShot(f, S.bw);
  const videoFilter = bw ? "grayscale(1) contrast(1.08)" : "none";
  const redBg = inShot(f, S.fall) && f >= at(7.6);
  const flash = interpolate(
    f,
    [S.hook[1] - 2, S.hook[1], S.hook[1] + 4],
    [0, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {/* 1. Base video (with its burned-in captions) */}
      <AbsoluteFill style={{ ...cam, filter: videoFilter }}>
        <BaseVideo />
      </AbsoluteFill>

      {/* 2. Colour grades on the background */}
      {redBg ? (
        <AbsoluteFill
          style={{
            background: "rgba(205,0,30,0.62)",
            mixBlendMode: "multiply",
          }}
        />
      ) : null}
      {redBg ? (
        <AbsoluteFill style={{ background: "rgba(220,0,40,0.28)" }} />
      ) : null}
      {inShot(f, S.good) ? (
        <AbsoluteFill style={{ background: "rgba(0,255,110,0.14)" }} />
      ) : null}
      {inShot(f, S.bad) ? (
        <AbsoluteFill style={{ background: "rgba(255,0,40,0.16)" }} />
      ) : null}

      {/* 3. Graphics that sit BEHIND the subject */}
      {inShot(f, S.noClap) ? (
        <>
          <EmojiCircle
            cx={285}
            emoji="👏"
            appear={S.noClap[0] + 2}
            strike={at(27.0)}
          />
          <EmojiCircle
            cx={795}
            emoji="🤝"
            appear={S.noClap[0] + 8}
            strike={at(31.0)}
          />
        </>
      ) : null}
      {inShot(f, S.rise) ? <RiseAlone /> : null}

      {/* 4. Subject cut-out on top (keeps him in natural colour) */}
      <AbsoluteFill style={{ ...cam, filter: videoFilter }}>
        <Subject />
      </AbsoluteFill>

      {/* 4b. Captions back on top of the red grade */}
      {redBg ? (
        <AbsoluteFill style={cam}>
          <CaptionLayer />
        </AbsoluteFill>
      ) : null}

      {/* 5. Graphics in FRONT */}
      {redBg ? <FallChart /> : null}
      {inShot(f, S.celebrate) ? <Confetti /> : null}
      {inShot(f, S.bubble) ? <GlassBubble /> : null}
      <Sequence
        from={S.lower[0] + 4}
        durationInFrames={S.lower[1] - S.lower[0] - 4}
        layout="none"
      >
        <AbsoluteFill style={{ transform: "translateY(300px)" }}>
          <LowerThird
            name="Victor Saha"
            title="Entrepreneur"
            accent={brand.accent}
            boxColor="#111111"
            textColor="#FFFFFF"
            transparentBackground
          />
        </AbsoluteFill>
      </Sequence>
      <Cta />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />

      {/* Sound effects (no music yet) */}
      <Sfx at={3} file="bass-hit.wav" volume={0.9} />
      <Sfx at={S.hook[1] - 10} file="whoosh.wav" volume={0.5} />
      <Sfx at={S.lower[0] + 4} file="whoosh.wav" volume={0.35} />
      <Sfx at={at(7.6)} file="impact.wav" volume={0.8} />
      <Sfx at={at(7.7)} file="down-whoosh.wav" volume={0.5} />
      <Sfx at={S.celebrate[0]} file="confetti-pops.wav" volume={0.6} />
      <Sfx at={S.bubble[0] + 4} file="pop.wav" volume={0.7} />
      <Sfx at={at(18.8)} file="scratch.wav" volume={0.55} />
      <Sfx at={S.noClap[0] + 2} file="pop.wav" volume={0.5} />
      <Sfx at={at(27.0)} file="tick.wav" volume={0.8} />
      <Sfx at={at(31.0)} file="tick.wav" volume={0.8} />
      <Sfx at={S.rise[0] - 30} file="riser.wav" volume={0.45} />
      <Sfx at={S.rise[0]} file="bass-hit.wav" volume={0.9} />
    </AbsoluteFill>
  );
};
