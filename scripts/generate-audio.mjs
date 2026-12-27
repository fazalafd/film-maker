/**
 * generate-audio.mjs — Generate narration audio with edge-tts for Remotion.
 *
 * Prereq: npm install edge-tts  (already done)
 *
 * Usage:
 *   node scripts/generate-audio.mjs
 *
 * Output: public/narration.mp3
 */
import { ttsSave } from "edge-tts";
import fs from "fs";
import path from "path";

const PUBLIC_DIR = path.resolve("public");
const OUT = path.join(PUBLIC_DIR, "narration.mp3");

// Hinglish narration — matches your Shorts style
const TEXT = `Chintu aur uski billi ek sunny afternoon mein park mein aate hain. 
Ek laal ball unke paas aati hai, aur dono uske peeche bhagte hain. 
Ball bhede mein chali jati hai, lekin billi use wapas laati hai. 
Phir dono dance karte hain, aur suraj dhalne lagta hai. 
Ek perfect din.`;

const VOICE = "hi-IN-MadhurNeural"; // Hindi female
// Alt: "en-US-AriaNeural" for English

async function main() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  await ttsSave(TEXT, OUT, { voice: VOICE });
  console.log(`✓ Narration written to ${OUT}`);
}

main().catch((err) => {
  console.error("✗ edge-tts failed:", err);
  process.exit(1);
});
