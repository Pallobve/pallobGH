# Bangla Glow Captions (learned from V 02)

Pollob's caption style for Bangla talking-head reels. Use this for every new caption unless told otherwise.

## Font
- Thin / light modern Bangla sans, clean rounded strokes (close to Hind Siliguri Light or Noto Sans Bengali Light; exact font name still to confirm with Pollob).
- English words (e.g. "Brutal Truth") use the same thin, light look.

## Layout and placement (1080x1920)
- Two tiers:
  - **Main line**: large, about 90px, one short phrase (3–4 words).
  - **Sub line**: about 55% of the main size, tight under the main line (almost touching), the next phrase.
- Centred horizontally, block centre at about 62–68% from the top (over the chest, below the face).
- Max width about 85% of the frame. No box, no background bar.

## Colour
- White fill with a soft lavender / periwinkle blue tint on the top edges of the letters (matches the blue LED wall).
- Soft dark drop shadow below for readability. No hard outline.

## Animation
- **In**: word by word, synced to speech. Each word fades in with blur, sliding in slightly from above-right, settling in about 0.1–0.15s (4 frames at 24fps).
- **Sub line** builds the same way when its phrase is spoken (about 1s after the main line).
- **Hold** while the phrase is spoken.
- **Out**: the whole block (both lines) fades out with blur over about 0.25s (6 frames).
- New phrase replaces the old one; no overlap.
