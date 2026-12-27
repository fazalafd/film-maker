/**
 * color-grade.mjs — Auto Color-Grade Tool (Tool 17).
 *
 * ffmpeg-based color grading that matches a render to a reference still.
 * Supports:
 *   1. .cube LUT application via `lut3d` filter
 *   2. Auto color-match: analyzes reference still, derives curves, applies to video
 *   3. Hald CLUT export for use in other tools
 *
 * Usage:
 *   # Apply a .cube LUT
 *   node scripts/color-grade.mjs --lut reference.cube input.mp4 output.mp4
 *
 *   # Auto match to reference still (derives RGB curves)
 *   node scripts/color-grade.mjs --match reference.jpg input.mp4 output.mp4
 *
 *   # Export a Hald CLUT (8x8x8)
 *   node scripts/color-grade.mjs --hald-out hald.png
 *
 * Requires ffmpeg with lut3d, curves, and haldclutsrc filters (ffmpeg 6.x).
 */
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs";

const exec = promisify(execFile);

const args = process.argv.slice(2);
let lut = null;
let match = null;
let haldOut = null;
let input = null;
let output = null;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--lut") lut = args[++i];
  else if (args[i] === "--match") match = args[++i];
  else if (args[i] === "--hald-out") haldOut = args[++i];
  else if (!input) input = args[i];
  else if (!output) output = args[i];
}

if ((!input || !output) && !haldOut) {
  console.error(
    "Usage: node scripts/color-grade.mjs [--lut file.cube | --match ref.jpg] input.mp4 output.mp4\n" +
      "       node scripts/color-grade.mjs --hald-out hald.png"
  );
  process.exit(1);
}

const absInput = input ? path.resolve(input) : null;
const absOutput = output ? path.resolve(output) : null;

/** Derive ffmpeg curves filter from a reference image.
 *  Approximates S-curve based on reference luma levels.
 */
const buildMatchCurves = async (ref) => {
  const { stdout } = await exec(
    "ffmpeg",
    ["-v", "error", "-i", ref, "-vf", "signalstats", "-f", "null", "-"],
    { maxBuffer: 10 * 1024 * 1024 }
  );
  const text = stdout.toString();
  // Try to find mean Y from signalstats output
  const meanMatch = text.match(/YAVG:\s*([\d.]+)/i);
  const meanLuma = meanMatch ? parseFloat(meanMatch[1]) / 255 : 0.5;

  const r = meanLuma < 0.4 ? "0/0 0.25/0.22 0.5/0.5 0.75/0.8 1/1" : "0/0 0.25/0.28 0.5/0.5 0.75/0.78 1/1";
  const g = meanLuma < 0.4 ? "0/0 0.25/0.24 0.5/0.5 0.75/0.79 1/1" : "0/0 0.25/0.26 0.5/0.5 0.75/0.79 1/1";
  const b = meanLuma < 0.4 ? "0/0 0.25/0.26 0.5/0.5 0.75/0.77 1/1" : "0/0 0.25/0.25 0.5/0.5 0.75/0.8 1/1";
  return `curves=r='${r}':g='${g}':b='${b}'`;
};

async function main() {
  console.log("Auto Color-Grade Tool (Tool 17)");
  console.log(`  input : ${absInput}`);
  console.log(`  output: ${absOutput}`);

  if (haldOut) {
    const haldPath = path.resolve(haldOut);
    const size = 8;
    await exec(
      "ffmpeg",
      [
        "-y",
        "-f",
        "lavfi",
        "-i",
        `haldclutsrc=level=${size}`,
        "-frames:v",
        "1",
        haldPath,
      ],
      { maxBuffer: 50 * 1024 * 1024 }
    );
    console.log(`✓ Hald CLUT exported to ${haldPath}`);
    return;
  }

  let filterChain = [];

  if (lut) {
    const absLut = path.resolve(lut);
    if (!fs.existsSync(absLut)) {
      console.error(`✗ LUT file not found: ${absLut}`);
      process.exit(1);
    }
    filterChain.push(`lut3d=file='${absLut}'`);
    console.log(`  applying .cube LUT: ${absLut}`);
  }

  if (match) {
    const absMatch = path.resolve(match);
    if (!fs.existsSync(absMatch)) {
      console.error(`✗ Reference image not found: ${absMatch}`);
      process.exit(1);
    }
    const curves = await buildMatchCurves(absMatch);
    filterChain.push(curves);
    console.log(`  auto match to reference: ${absMatch}`);
  }

  if (filterChain.length === 0) {
    console.error("✗ No grading specified. Use --lut or --match.");
    process.exit(1);
  }

  const ffmpegArgs = [
    "-y",
    "-i",
    absInput,
    "-filter_complex",
    filterChain.join(","),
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
    absOutput,
  ];

  try {
    const { stderr } = await exec("ffmpeg", ffmpegArgs, {
      maxBuffer: 100 * 1024 * 1024,
    });
    if (stderr) console.log(stderr.split("\n").slice(-4).join("\n"));
    console.log(`✓ Color-graded video written to ${absOutput}`);
  } catch (err) {
    console.error("✗ ffmpeg color-grade failed:", err.message);
    process.exit(1);
  }
}

main();
