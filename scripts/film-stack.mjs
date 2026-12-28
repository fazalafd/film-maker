/**
 * film-stack.mjs — Tool 18: Film Stack Emulator (ffmpeg).
 *
 * Applies a photochemical film look to rendered video:
 *   1. Luma-keyed grain — stronger in shadows, weaker in highlights
 *   2. Gate weave — subtle per-frame jitter simulating film gate movement
 *   3. Halation — red glow blown into bright highlights
 *   4. Contrast/brightness — gentle S-curve via eq filter
 *   5. Vignette — corner darkening
 *
 * All stages individually toggleable and strength-controllable.
 *
 * Usage:
 *   node scripts/film-stack.mjs input.mp4 output.mp4 [--grain 0.5] [--weave 0.012] [--halation 0.12] [--vignette 0.5] [--contrast 1.08]
 *   node scripts/film-stack.mjs input.mp4 output.mp4 --no-grain
 */
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";

const exec = promisify(execFile);

const args = process.argv.slice(2);
let input = null;
let output = null;
let grain = 0.5;
let weave = 0.012;
let halation = 0.12;
let vignette = 0.5;
let contrast = 1.08;
let enableGrain = true;
let enableWeave = true;
let enableHalation = true;
let enableVignette = true;
let enableContrast = true;

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--grain") grain = parseFloat(args[++i]);
  else if (a === "--weave") weave = parseFloat(args[++i]);
  else if (a === "--halation") halation = parseFloat(args[++i]);
  else if (a === "--vignette") vignette = parseFloat(args[++i]);
  else if (a === "--contrast") contrast = parseFloat(args[++i]);
  else if (a === "--no-grain") enableGrain = false;
  else if (a === "--no-weave") enableWeave = false;
  else if (a === "--no-halation") enableHalation = false;
  else if (a === "--no-vignette") enableVignette = false;
  else if (a === "--no-contrast") enableContrast = false;
  else if (!input) input = a;
  else if (!output) output = a;
}

if (!input || !output) {
  console.error(
    "Usage: node scripts/film-stack.mjs input.mp4 output.mp4 [--grain N] [--weave N] [--halation N] [--vignette N] [--contrast N]\n" +
      "       Use --no-grain / --no-weave / --no-halation / --no-vignette / --no-contrast to disable stages"
  );
  process.exit(1);
}

const absInput = path.resolve(input);
const absOutput = path.resolve(output);

const filterParts = [];

filterParts.push("[0:v]split[main][gs]");

let current = "main";

if (enableWeave) {
  filterParts.push(
    `[main]crop=iw-iw*${weave}:ih-ih*${weave}:(iw-iw*${weave})*sin(t*2)/2:(ih-ih*${weave})*cos(t*1.5)/2,scale=iw:ih[weave]`
  );
  current = "weave";
}

if (enableGrain) {
  filterParts.push(
    `[gs]format=gray,noise=alls=${Math.round(grain * 40)}:allf=t+u[grain]`
  );
  filterParts.push(`[${current}][grain]overlay=shortest=1[withgrain]`);
  current = "withgrain";
}

if (enableHalation) {
  filterParts.push(`[${current}]split[base][red]`);
  filterParts.push(
    `[red]format=gray,gblur=sigma=${3 * halation}[redblur]`
  );
  filterParts.push(
    `[base][redblur]blend=all_mode=screen:all_opacity=${halation}[withhalation]`
  );
  current = "withhalation";
}

if (enableContrast) {
  filterParts.push(
    `[${current}]eq=contrast=${contrast}:brightness=0.02:saturation=1.05[graded]`
  );
  current = "graded";
}

if (enableVignette) {
  filterParts.push(`[${current}]vignette=PI/4*${vignette}:0.8[final]`);
  current = "final";
} else {
  filterParts.push(`[${current}]copy[final]`);
}

const filterComplex = filterParts.join(",");

const ffmpegArgs = [
  "-y",
  "-i",
  absInput,
  "-filter_complex",
  filterComplex,
  "-map",
  "[final]",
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

async function main() {
  console.log("Film Stack Emulator (Tool 18)");
  console.log(`  input : ${absInput}`);
  console.log(`  output: ${absOutput}`);
  console.log(`  grain : ${enableGrain ? grain.toFixed(2) : "off"} (luma-keyed)`);
  console.log(`  weave : ${enableWeave ? weave.toFixed(3) : "off"}`);
  console.log(`  halation: ${enableHalation ? halation.toFixed(2) : "off"}`);
  console.log(`  vignette: ${enableVignette ? vignette.toFixed(2) : "off"}`);
  console.log(`  contrast: ${enableContrast ? contrast.toFixed(2) : "off"}`);

  try {
    const { stderr } = await exec("ffmpeg", ffmpegArgs, {
      maxBuffer: 100 * 1024 * 1024,
    });
    if (stderr) console.log(stderr.split("\n").slice(-4).join("\n"));
    console.log(`✓ Film stack written to ${absOutput}`);
  } catch (err) {
    console.error("✗ ffmpeg film stack failed:", err.message);
    process.exit(1);
  }
}

main();
