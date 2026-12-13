// Sample Banglish caption timings (milliseconds). Claude can make this list
// for you from a voiceover (transcribe) or from an .srt file.
const line =
  "Ei video te ami dekhabo kivabe sudhu Claude diye top level motion graphics banano jay";
export const sampleWords = line.split(" ").map((text, i) => ({
  text,
  startMs: 200 + i * 330,
  endMs: 200 + (i + 1) * 330,
}));
