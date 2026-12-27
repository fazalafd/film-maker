/**
 * temporal-denoise.mjs — ffmpeg temporal/spatial denoise for rendered Remotion video.
 *
 * Tool 8 — Denoise Pass Tool. Cleans up low-sample / noisy renders using:
 *   hqdn3d (temporal + spatial denoise) with luma/chroma strength tuned per pass.
 *
 * Usage:
 *   node scripts/temporal-denoise.mjs input.mp4 output.mp4 [luma] [chroma] [temporal]
 *
 * Defaults: luma=3, chroma=2, temporal=3 (moderate denoise, preserves detail).
 */
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";

const exec = promisify(execFile);

const luma = process.argv[4] ?? "3";
const chroma = process.argv[5] ?? "2";
const temporal = process.argv[6] ?? "3";

const ffmpegArgs = (input, output) => [
  "-y",
  "-i",
  input,
  "-filter_complex",
  `hqdn3d=luma_spatial=${luma}:chroma_spatial=${chroma}:luma_tmp=${temporal}:chroma_tmp=${temporal / 2}`,
  "-map",
  "0:v",
  "-map",
  "0:a?",
  "-c:v",
  "libx264",
  "-crf",
  "18",
  "-preset",
  "slow",
  "-c:a",
  "copy",
  "-pix_fmt",
  "yuv420p",
  "-movflags",
  "+faststart",
  output,
];

async function main() {
  const [input, output] = process.argv.slice(2, 4);
  if (!input || !output) {
    console.error("Usage: node scripts/temporal-denoise.mjs input.mp4 output.mp4 [luma] [chroma] [temporal]");
    process.exit(1);
  }

  const absInput = path.resolve(input);
  const absOutput = path.resolve(output);

  console.log("Running temporal denoise (hqdn3d)...");
  console.log(`  input : ${absInput}`);
  console.log(`  output: ${absOutput}`);
  console.log(`  luma_spatial=${luma}  chroma_spatial=${chroma}  luma_tmp=${temporal}`);

  try {
    const { stderr } = await exec("ffmpeg", ffmpegArgs(absInput, absOutput), {
      maxBuffer: 100 * 1024 * 1024,
    });
    if (stderr) console.log(stderr.split("\n").slice(-4).join("\n"));
    console.log(`✓ Denoised video written to ${absOutput}`);
  } catch (err) {
    console.error("✗ ffmpeg denoise failed:", err.message);
    process.exit(1);
  }
}

main();
