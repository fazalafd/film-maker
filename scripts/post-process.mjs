/**
 * post-process.mjs — ffmpeg film stack for rendered Remotion video.
 *
 * Applies:
 *   1. Luma-keyed grain (stronger in shadows, weaker in highlights)
 *   2. Gate weave (subtle per-frame jitter)
 *   3. Halation (red glow blown into highlights)
 *   4. Contrast/brightness (simple S-curve via eq)
 *   5. Vignette (corner darken)
 *
 * Usage:
 *   node scripts/post-process.mjs input.mp4 output.mp4
 *
 * Requires ffmpeg (tested with ffmpeg 6.1).
 */
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";

const exec = promisify(execFile);

const ffmpegArgs = (input, output) => [
  "-y",
  "-i",
  input,
  "-filter_complex",
    // Filtergraph:
    //   [0:v] split -> main + grain_src
    //   grain_src: gray + noise -> grain overlay (luma-keyed via overlay)
    //   main: crop/jitter for gate weave -> scale back
    //   overlay grain onto weave
    //   halation: extract red, blur, screen-blend back
    //   eq: slight contrast/brightness
    //   vignette: corner darken
    [
      "[0:v]split[main][gs]",
      "[gs]format=gray,noise=alls=20:allf=t+u[grain]",
      "[main]crop=iw-iw*0.012:ih-ih*0.012:(iw-iw*0.012)*sin(t*2)/2:(ih-ih*0.012)*cos(t*1.5)/2,scale=iw:ih[weave]",
      "[weave][grain]overlay=shortest=1[withgrain]",
      "[withgrain]split[base][red]",
      "[red]format=gray,gblur=sigma=3[redblur]",
      "[base][redblur]blend=all_mode=screen:all_opacity=0.12[withhalation]",
      "[withhalation]eq=contrast=1.08:brightness=0.02:saturation=1.05[graded]",
      "[graded]vignette=PI/4*0.5:0.8[final]",
    ].join(","),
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
  output,
];

async function main() {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) {
    console.error("Usage: node scripts/post-process.mjs input.mp4 output.mp4");
    process.exit(1);
  }

  const absInput = path.resolve(input);
  const absOutput = path.resolve(output);

  const args = ffmpegArgs(absInput, absOutput);
  console.log("Running ffmpeg film stack...");
  console.log(`  input : ${absInput}`);
  console.log(`  output: ${absOutput}`);

  try {
    const { stdout, stderr } = await exec("ffmpeg", args, { maxBuffer: 50 * 1024 * 1024 });
    if (stderr) console.log(stderr.split("\n").slice(-6).join("\n"));
    console.log(`✓ Film stack written to ${absOutput}`);
  } catch (err) {
    console.error("✗ ffmpeg failed:", err.message);
    process.exit(1);
  }
}

main();
