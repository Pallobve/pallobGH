# Motion Kit (Remotion)

Code-based motion graphics for Reels (9:16) and YouTube (16:9).
Claude writes the animation as code, and Remotion turns the code into an MP4.

## Templates

| Template | What it does | Sizes |
|---|---|---|
| `KineticText` | Big words slam in one by one. Put `*stars*` around a word to make it yellow. | Reel, Wide |
| `LogoReveal` | Colour circles burst, brand name rises letter by letter, line + tagline. Optional logo PNG. | Reel, Wide |
| `Captions` | Word-by-word Banglish/English captions, active word pops in yellow. Optional background video. | Reel, Wide |
| `BanglaGlowCaptions` | Pollob's own Bangla caption style: thin font, 2 lines, lavender tint, word-by-word blur-fade. See `STYLE-bangla-glow-captions.md`. | Reel |
| `LowerThird` | Name + title card for interviews/podcasts. Can render on a transparent background. | Reel, Wide |

Every template has two versions: `-Reel` (1080x1920) and `-Wide` (1920x1080).
Brand colours are in `src/theme.ts`. Fonts (Anton + Inter, free OFL licence) are in `public/fonts`.

## First time setup (once)

Install [Node.js](https://nodejs.org) (version 22 or newer), then in this folder:

```bash
npm install
```

## Preview and edit (Remotion Studio)

```bash
npm run dev
```

It opens a browser. Pick a template on the left. On the right side you can
change text, colours and timing, and watch it live.

## Export an MP4

```bash
npx remotion render KineticText-Reel out/kinetic.mp4
```

Change text without opening the code:

```bash
npx remotion render LowerThird-Wide out/lt.mp4 --props='{"name":"Rahim Uddin","title":"Guest Speaker","accent":"#FFD400","boxColor":"#111111","textColor":"#FFFFFF","transparentBackground":false}'
```

Transparent lower third for Premiere / Resolve (set `transparentBackground` to `true`):

```bash
npx remotion render LowerThird-Wide out/lt.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png
```

Your own files (logo PNG, background video) go in `public/`. Then write only the
file name in `logoFile` or `videoFile`.

## How to ask Claude for a new animation

Just describe it, in Banglish or English. Good requests say four things:

1. **Size**: Reel (9:16) or YouTube (16:9)
2. **Length**: for example 5 seconds
3. **Look**: colours, font feel, mood (clean, bold, glitch, luxury, etc.)
4. **Text / content**: the exact words, logo file, or voiceover

Example prompts:

- "Motion kit-e notun template banao: 9:16, 6 second, price tag reveal. Text: 'Eid Offer 40% OFF'. Red + gold colour, bold feel. MP4 render kore dao."
- "LogoReveal-er moto, but glitch effect diye. Logo file public/victor-logo.png."
- "Ei voiceover (public/vo.mp3) theke Banglish captions banao, Captions-Reel diye render koro."
- "YouTube intro 16:9, 4 second, kinetic text: 'Victor Saha Presents'. Then lower third."

Claude will: add or change a file in `src/templates/`, register it in `src/Root.tsx`,
render a preview frame to check it, then render the MP4.

## Other Claude tools for motion work

- **Blender (`/cinema` skill)**: real 3D cinematic shots and widgets. Needs Blender installed on the
  computer that renders. It is not installed in the cloud machine Claude used to build this kit.
- **Seedance / Higgsfield prompts**: AI-generated video clips. Claude writes the prompt, you generate the clip.
- **Adobe connector**: resizing, social variations, quick cuts, background removal.
