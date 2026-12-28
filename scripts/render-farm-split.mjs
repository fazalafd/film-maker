/**
 * render-farm-split.mjs — Tool 10: Render Farm Splitter.
 *
 * Divides a Remotion frame range into N chunks for distribution across
 * machines or GPUs, then stitches the results back together.
 *
 * Modes:
 *   split   — Print chunk frame ranges + Remotion CLI commands for each machine
 *   stitch  — Concatenate rendered chunk videos into a single file (ffmpeg concat demuxer)
 *
 * Usage:
 *   # Split frames 0–359 across 4 machines
 *   node scripts/render-farm-split.mjs split --start 0 --end 359 --fps 30 --chunks 4 --comp Realism --out out/
 *
 *   # Stitch chunk videos back together
 *   node scripts/render-farm-split.mjs stitch --inputs out/chunk-000.mp4,out/chunk-001.mp4,... --output out/final.mp4
 */
import fs from "fs";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";

const exec = promisify(execFile);

const args = process.argv.slice(2);
const mode = args[0];

const parseFlag = (name) => {
  const idx = args.indexOf(`--${name}`);
  return idx === -1 ? undefined : args[idx + 1];
};

const start = parseInt(parseFlag("start") ?? "0", 10);
const end = parseInt(parseFlag("end") ?? "0", 10);
const fps = parseFloat(parseFlag("fps") ?? "30");
const chunks = parseInt(parseFlag("chunks") ?? "4", 10);
const comp = parseFlag("comp") ?? "Realism";
const outDir = parseFlag("out") ?? "./out";
const inputs = parseFlag("inputs") ?? "";
const output = parseFlag("output") ?? "./out/final.mp4";

const totalFrames = end - start + 1;

async function split() {
  if (!end || totalFrames <= 0) {
    console.error("Usage: node scripts/render-farm-split.mjs split --start N --end M --chunks K --comp Name --out dir");
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });

  const chunkSize = Math.ceil(totalFrames / chunks);
  const commands = [];

  console.log(`Render Farm Splitter — splitting ${totalFrames} frames (${start}–${end}) into ${chunks} chunks`);
  console.log(`Composition: ${comp} | FPS: ${fps} | Output dir: ${outDir}\n`);

  for (let i = 0; i < chunks; i++) {
    const chunkStart = start + i * chunkSize;
    const chunkEnd = Math.min(end, chunkStart + chunkSize - 1);
    if (chunkStart > end) break;

    const chunkFrames = chunkEnd - chunkStart + 1;
    const pad = String(chunks).length;
    const chunkName = `chunk-${String(i).padStart(pad, "0")}`;
    const outPath = path.resolve(outDir, `${chunkName}.mp4`);

    const cmd = `npx remotion render ${comp} "${outPath}" --width 1080 --height 1920 --frame ${chunkStart} --last-frame ${chunkEnd}`;

    commands.push({ index: i, start: chunkStart, end: chunkEnd, frames: chunkFrames, out: outPath, cmd });

    console.log(`Machine ${i + 1}/${chunks}:`);
    console.log(`  frames : ${chunkStart} → ${chunkEnd} (${chunkFrames} frames)`);
    console.log(`  output : ${outPath}`);
    console.log(`  command: ${cmd}\n`);
  }

  // Write a manifest for stitching later
  const manifest = {
    comp,
    fps,
    width: 1080,
    height: 1920,
    totalFrames,
    chunks: commands.map((c) => ({ index: c.index, start: c.start, end: c.end, out: c.out })),
  };
  fs.writeFileSync(path.resolve(outDir, "farm-manifest.json"), JSON.stringify(manifest, null, 2));
  console.log(`Manifest written to ${path.resolve(outDir, "farm-manifest.json")}`);
}

async function stitch() {
  if (!inputs) {
    console.error("Usage: node scripts/render-farm-split.mjs stitch --inputs file1.mp4,file2.mp4,... --output final.mp4");
    process.exit(1);
  }

  const inputFiles = inputs.split(",").map((s) => s.trim()).filter(Boolean);
  if (inputFiles.length === 0) {
    console.error("No input files provided.");
    process.exit(1);
  }

  // Verify all inputs exist
  for (const f of inputFiles) {
    if (!fs.existsSync(f)) {
      console.error(`Input file not found: ${f}`);
      process.exit(1);
    }
  }

  // Write concat demuxer file
  const concatFile = path.resolve(path.dirname(output), "concat-list.txt");
  const lines = inputFiles.map((f) => `file '${path.resolve(f)}'`).join("\n");
  fs.writeFileSync(concatFile, lines);

  console.log(`Stitching ${inputFiles.length} chunk videos...`);
  console.log(`  output : ${output}`);

  try {
    const { stderr } = await exec(
      "ffmpeg",
      [
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        concatFile,
        "-c",
        "copy",
        output,
      ],
      { maxBuffer: 50 * 1024 * 1024 }
    );
    if (stderr) console.log(stderr.split("\n").slice(-3).join("\n"));
    console.log(`✓ Stitched video written to ${output}`);

    // Clean up concat list
    fs.unlinkSync(concatFile);
  } catch (err) {
    console.error("✗ ffmpeg stitch failed:", err.message);
    process.exit(1);
  }
}

async function main() {
  if (mode === "split") await split();
  else if (mode === "stitch") await stitch();
  else {
    console.error("Usage: node scripts/render-farm-split.mjs <split|stitch> ...");
    process.exit(1);
  }
}

main();
