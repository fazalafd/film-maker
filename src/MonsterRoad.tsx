import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const DUR = 15 * FPS;
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const lerp = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], clamp);
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const ease = (x: number) => x * x * (3 - 2 * x);

/* ---------- background pieces ---------- */
const Tree: React.FC<{ x: number; y: number; s: number; tone: string; seed: number }> = ({ x, y, s, tone, seed }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -14 0 Q -8 -160 -26 -300 L -6 -300 Q 2 -170 16 0 Z" fill="#241a12" />
    <path d="M -12 -210 Q -90 -270 -130 -350 M -4 -250 Q 70 -310 105 -390 M -14 -300 Q -30 -400 -70 -470" stroke="#241a12" strokeWidth={17} fill="none" strokeLinecap="round" />
    {Array.from({ length: 26 }).map((_, i) => (
      <circle key={i} cx={-120 + rnd(seed + i) * 250} cy={-560 + rnd(seed + 40 + i) * 240} r={34 + rnd(seed + 80 + i) * 52} fill={tone} opacity={0.82} />
    ))}
    {Array.from({ length: 18 }).map((_, i) => (
      <circle key={i} cx={-110 + rnd(seed + 120 + i) * 230} cy={-545 + rnd(seed + 160 + i) * 220} r={10 + rnd(seed + 200 + i) * 18} fill="#2e4a38" opacity={0.5} />
    ))}
  </g>
);

const House: React.FC<{ x: number; y: number; s: number; lit: number }> = ({ x, y, s, lit }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-95} y={-130} width={190} height={130} fill="#1c242c" />
    <path d="M -115 -128 L 0 -205 L 115 -128 Z" fill="#141a20" />
    <rect x={52} y={-196} width={24} height={52} fill="#141a20" />
    <rect x={-18} y={-82} width={38} height={82} fill="#10161c" />
    <rect x={-72} y={-102} width={34} height={40} fill={lit > 0 ? "#ffca7a" : "#0e141a"} opacity={lit > 0 ? 0.9 : 1} />
    <rect x={38} y={-102} width={34} height={40} fill={lit > 1 ? "#ffb85c" : "#0e141a"} opacity={lit > 1 ? 0.85 : 1} />
    <line x1={-55} y1={-102} x2={-55} y2={-62} stroke="#1c242c" strokeWidth={4} />
    <line x1={55} y1={-102} x2={55} y2={-62} stroke="#1c242c" strokeWidth={4} />
  </g>
);

const Fence: React.FC<{ off: number; y: number; s: number; tone: string }> = ({ off, y, s, tone }) => (
  <g transform={`translate(0 ${y}) scale(1 ${s})`}>
    {[0, 1].map((r) => <rect key={r} x={-80} y={-92 + r * 44} width={1260} height={11} fill={tone} />)}
    {Array.from({ length: 11 }).map((_, i) => {
      const x = ((i * 138 - (off % 138)) + 138) % 138 + i * 0 + (i - 1) * 138 - (off % 138) * 0;
      const px = -70 + i * 138 - (off % 138);
      return (
        <g key={i} transform={`translate(${px} 0) rotate(${(rnd(i * 3) - 0.5) * 5})`}>
          <rect x={-9} y={-128} width={18} height={128} fill={tone} />
          <path d="M -9 -128 L 0 -146 L 9 -128 Z" fill={tone} />
          <line x1={-4} y1={-118} x2={-4} y2={-8} stroke="#000" strokeWidth={2.5} opacity={0.35} />
        </g>
      );
    })}
  </g>
);

/* ---------- man ---------- */
const Man: React.FC<{ walk: number; fear: number; raise: number }> = ({ walk, fear, raise }) => {
  const leg = Math.sin(walk) * 30 * (1 - fear);
  const bob = Math.abs(Math.sin(walk)) * -7 * (1 - fear);
  const lean = fear * -7;
  return (
    <g transform={`translate(0 ${bob}) rotate(${lean} 0 -150)`}>
      {/* back leg */}
      <g transform={`rotate(${-leg + fear * 12} 0 -150)`}>
        <path d="M -13 -152 L 9 -152 L 5 -52 L -15 -52 Z" fill="#b8a888" />
        <path d="M -15 -52 L 5 -52 L 7 -14 L -13 -14 Z" fill="#a08a68" />
        <path d="M -16 -16 Q 16 -22 26 -8 Q 26 2 8 2 L -16 2 Z" fill="#4a2f1a" />
      </g>
      {/* kurta + waistcoat */}
      <path d="M -40 -352 Q 2 -370 42 -350 L 50 -142 Q 22 -126 0 -136 Q -28 -126 -48 -142 Z" fill="#d8cfb8" />
      <path d="M -40 -352 Q 2 -370 42 -350 L 46 -210 Q 20 -196 2 -206 Q -24 -196 -44 -212 Z" fill="#3d4a3c" />
      <path d="M -6 -362 L 10 -362 L 4 -206 L -8 -206 Z" fill="#d8cfb8" />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={1} cy={-336 + i * 34} r={4} fill="#c9a86a" />)}
      <path d="M -48 -152 Q 0 -136 50 -152 L 50 -136 Q 0 -120 -48 -136 Z" fill="#6e1423" opacity={0.8} />
      {/* front leg */}
      <g transform={`rotate(${leg - fear * 16} 8 -150)`}>
        <path d="M -2 -152 L 20 -152 L 16 -52 L -4 -52 Z" fill="#d0c0a0" />
        <path d="M -4 -52 L 16 -52 L 18 -14 L -2 -14 Z" fill="#b09672" />
        <path d="M -5 -16 Q 28 -22 38 -8 Q 38 2 18 2 L -5 2 Z" fill="#5a3a24" />
      </g>
      {/* back arm */}
      <g transform={`rotate(${Math.sin(walk) * 14 * (1 - fear) + fear * 26} -28 -336)`}>
        <path d="M -40 -342 L -18 -336 L -26 -238 L -44 -242 Z" fill="#c4b696" />
        <circle cx={-35} cy={-230} r={11} fill="#c9976b" />
      </g>
      {/* head: beard, cap, fear face */}
      <g transform={`rotate(${fear * 5} 8 -380)`}>
        <ellipse cx={4} cy={-384} rx={38} ry={44} fill="#eec39a" />
        <path d="M 36 -392 Q 52 -384 44 -372 Q 38 -368 34 -374 Z" fill="#eec39a" />
        {/* beard */}
        <path d="M -22 -366 Q -16 -326 8 -320 Q 32 -326 36 -358 Q 26 -342 8 -340 Q -14 -342 -22 -366 Z" fill="#3a2a1c" />
        <ellipse cx={24} cy={-356} rx={5 + fear * 2} ry={3 + fear * 4} fill="#5a2418" />
        {/* hair + cap */}
        <path d="M -32 -416 Q 4 -448 42 -418 L 44 -402 Q 4 -424 -30 -400 Z" fill="#1c1410" />
        <path d="M -36 -424 Q 4 -462 46 -424 L 48 -408 Q 4 -436 -34 -406 Z" fill="#e8e0cc" />
        <path d="M -36 -424 Q 4 -462 46 -424" fill="none" stroke="#b8862e" strokeWidth={4} />
        {/* eye + brow */}
        <ellipse cx={26} cy={-392} rx={8} ry={9 + fear * 4} fill="#fff" />
        <circle cx={29} cy={-392} r={4.4} fill="#1c1008" />
        <path d={`M 14 ${-408 - fear * 6} Q 26 ${-416 - fear * 8} 38 ${-406 - fear * 4}`} stroke="#1c1410" strokeWidth={4.5} fill="none" strokeLinecap="round" />
        <ellipse cx={16} cy={-374} rx={10} ry={6} fill="#e89a7a" opacity={0.35} />
        <circle cx={-6} cy={-384} r={6} fill="#c9976b" />
      </g>
      {/* scarf tail secondary motion */}
      <path d={`M -30 -356 Q ${-88 - Math.sin(walk - 0.8) * 16} ${-300 + Math.cos(walk) * 12} ${-80 - Math.sin(walk - 0.8) * 24} -222 Q -48 -272 -22 -318 Z`} fill="#7d1a2b" opacity={0.94} />
      {/* front arm holding lantern, raises with fear */}
      <g transform={`rotate(${-18 - raise * 42 + Math.sin(walk) * 4 * (1 - fear)} 30 -336)`}>
        <path d="M 18 -344 L 40 -338 L 74 -268 L 56 -258 Z" fill="#d8cfb8" />
        <path d="M 52 -272 L 74 -268 L 80 -248 L 60 -244 Z" fill="#3d4a3c" />
        <circle cx={72} cy={-248} r={11} fill="#d9a878" />
      </g>
    </g>
  );
};

/* ---------- monster ---------- */
const Monster: React.FC<{ breathe: number; lean: number; eyeGlow: number }> = ({ breathe, lean, eyeGlow }) => (
  <g transform={`rotate(${lean} 0 -200) scale(${1 + breathe * 0.015} ${1 + breathe * 0.02})`}>
    {/* tail */}
    <path d="M 70 -190 Q 190 -150 210 -40 Q 150 -90 84 -110 Z" fill="#0d1418" />
    <path d="M 205 -48 L 238 -78 L 226 -28 Z" fill="#0d1418" />
    {/* legs */}
    <path d="M -78 -240 L -30 -240 L -38 -60 L -86 -60 Z" fill="#101a1e" />
    <path d="M 26 -240 L 78 -240 L 88 -60 L 36 -60 Z" fill="#0d1519" />
    {[-70, -48, -26].map((x, i) => <path key={i} d={`M ${x} -62 L ${x - 8} -14 L ${x + 14} -52 Z`} fill="#c9b896" />)}
    {[48, 70, 92].map((x, i) => <path key={i} d={`M ${x} -62 L ${x - 6} -14 L ${x + 16} -52 Z`} fill="#c9b896" />)}
    {/* bulky fur body */}
    <path d="M -118 -560 Q -140 -340 -96 -228 Q -40 -196 0 -208 Q 52 -196 102 -232 Q 142 -350 112 -560 Q 56 -624 0 -618 Q -62 -624 -118 -560 Z" fill="#122026" />
    {Array.from({ length: 30 }).map((_, i) => {
      const x = -112 + rnd(i * 3) * 224, y = -580 + rnd(i * 7) * 330;
      return <path key={i} d={`M ${x} ${y} l ${-8 + rnd(i) * 16} 34 l ${10 + rnd(i + 9) * 14} -30 Z`} fill="#0a1216" opacity={0.75} />;
    })}
    <ellipse cx={-6} cy={-360} rx={66} ry={122} fill="#16262c" opacity={0.55} />
    {/* long arms + claws */}
    <g transform={`rotate(${lean * 2.2} -104 -520)`}>
      <path d="M -126 -536 Q -176 -380 -158 -238 L -116 -228 Q -118 -380 -88 -512 Z" fill="#0f1b20" />
      {[-164, -146, -128].map((x, i) => <path key={i} d={`M ${x} -240 Q ${x - 16} -176 ${x - 4} -142 Q ${x + 8} -190 ${x + 14} -236 Z`} fill="#d8c8a4" />)}
    </g>
    <g transform={`rotate(${-lean * 1.6} 104 -520)`}>
      <path d="M 88 -512 Q 124 -384 120 -232 L 162 -242 Q 178 -386 126 -536 Z" fill="#0c161b" />
      {[122, 140, 158].map((x, i) => <path key={i} d={`M ${x} -244 Q ${x - 10} -178 ${x + 2} -146 Q ${x + 14} -196 ${x + 16} -240 Z`} fill="#d8c8a4" />)}
    </g>
    {/* head, horns, glowing eyes, teeth */}
    <g transform={`translate(${-lean * 3} ${breathe * 5})`}>
      <path d="M -78 -640 Q -150 -700 -142 -792 Q -96 -716 -52 -688 Z" fill="#c9b896" />
      <path d="M 78 -640 Q 150 -700 142 -792 Q 96 -716 52 -688 Z" fill="#b8a480" />
      <path d="M -92 -668 Q -96 -560 -40 -522 Q 0 -504 44 -522 Q 96 -560 90 -668 Q 48 -716 0 -712 Q -52 -716 -92 -668 Z" fill="#16262c" />
      <path d="M -92 -640 L -64 -596 L -84 -560 L -52 -528 M 90 -640 L 62 -596 L 84 -560 L 52 -528" stroke="#0a1216" strokeWidth={10} fill="none" />
      <circle cx={-38} cy={-626} r={40} fill="url(#eyeGlow)" opacity={eyeGlow} />
      <circle cx={38} cy={-626} r={40} fill="url(#eyeGlow)" opacity={eyeGlow} />
      <ellipse cx={-38} cy={-626} rx={15} ry={11} fill="#ffca4a" opacity={eyeGlow} />
      <ellipse cx={38} cy={-626} rx={15} ry={11} fill="#ffca4a" opacity={eyeGlow} />
      <ellipse cx={-38} cy={-626} rx={4} ry={10} fill="#140a04" opacity={eyeGlow} />
      <ellipse cx={38} cy={-626} rx={4} ry={10} fill="#140a04" opacity={eyeGlow} />
      <path d="M -64 -656 Q -38 -672 -12 -654 M 12 -654 Q 38 -672 64 -656" stroke="#060c0f" strokeWidth={11} fill="none" strokeLinecap="round" />
      <path d="M -46 -556 Q 0 -532 46 -556 Q 34 -512 0 -506 Q -34 -512 -46 -556 Z" fill="#060c0f" />
      {[-36, -18, 0, 18, 36].map((x, i) => <path key={i} d={`M ${x - 7} -552 L ${x} -518 L ${x + 7} -552 Z`} fill="#e8dcbc" />)}
      {[-27, -9, 9, 27].map((x, i) => <path key={i} d={`M ${x - 6} -516 L ${x} -540 L ${x + 6} -516 Z`} fill="#d8c8a4" />)}
    </g>
  </g>
);

export const MonsterRoad: React.FC = () => {
  const f = useCurrentFrame();
  // timeline: walk 0-7s | eyes in fog 6.5s | stop 7-8s | reveal 7.5-10.5s | dialogue 9.5s | hold/flicker/black
  const walkT = f < 210 ? f : 210 + (1 - Math.exp(-(f - 210) / 9)) * 9;
  const walk = walkT * 0.218;
  const scroll = walkT * 4.6;
  const manX = lerp(f, 10, 210, 268, 428) - ease(lerp(f, 240, 285, 0, 1)) * 52;
  const fear = ease(lerp(f, 212, 262, 0, 1));
  const raise = ease(lerp(f, 228, 288, 0, 1));
  const eyesIn = ease(lerp(f, 192, 232, 0, 1));
  const reveal = ease(lerp(f, 228, 318, 0, 1));
  const lean = ease(lerp(f, 330, 420, 0, 1)) * -4.5;
  const breathe = Math.sin(f * 0.055);
  const flick = f < 392 ? 0.92 + 0.08 * Math.sin(f * 0.9) * Math.sin(f * 0.37)
    : f < 432 ? (Math.sin(f * 2.4) > 0 ? 0.95 : 0.38) : 0.55;
  const push = 1 + (f / DUR) * 0.085;
  const black = lerp(f, 434, 450, 0, 0.72);
  const lanternX = manX + 118 + raise * 26;
  const lanternY = 1338 - raise * 128 + Math.sin(walk) * 6 * (1 - fear);
  const monsterX = 806 - reveal * 26;
  const monsterScale = 0.84 + reveal * 0.2;

  return (
    <AbsoluteFill style={{ background: "#0a1218", overflow: "hidden" }}>
      <Sequence from={10}><Audio src={staticFile("monster/narration-trim.mp3")} volume={1} /></Sequence>
      <Sequence from={285}><Audio src={staticFile("monster/dialogue-trim.mp3")} volume={1} /></Sequence>
      <Audio src={staticFile("monster/sfx.wav")} volume={0.8} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ transform: `scale(${push})`, transformOrigin: "50% 66%" }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a1622" /><stop offset="0.55" stopColor="#16303a" /><stop offset="1" stopColor="#274036" />
          </linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a4034" /><stop offset="0.4" stopColor="#3a3128" /><stop offset="1" stopColor="#1e1913" />
          </linearGradient>
          <radialGradient id="glow"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" /><stop offset="0.4" stopColor="#ff9d3c" stopOpacity="0.4" /><stop offset="1" stopColor="#ff9d3c" stopOpacity="0" /></radialGradient>
          <radialGradient id="eyeGlow"><stop offset="0" stopColor="#ffca4a" stopOpacity="0.85" /><stop offset="1" stopColor="#ffca4a" stopOpacity="0" /></radialGradient>
          <radialGradient id="moonGlow"><stop offset="0" stopColor="#e8f0e0" stopOpacity="0.5" /><stop offset="1" stopColor="#e8f0e0" stopOpacity="0" /></radialGradient>
          <radialGradient id="vig"><stop offset="0.52" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.85" /></radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="5" /></filter>
          <filter id="soft2"><feGaussianBlur stdDeviation="3" /></filter>
          <filter id="fogBlur"><feGaussianBlur stdDeviation="26" /></filter>
          <pattern id="dirt" width="110" height="110" patternUnits="userSpaceOnUse">
            <rect width="110" height="110" fill="none" />
            {Array.from({ length: 30 }).map((_, i) => <circle key={i} cx={rnd(i) * 110} cy={rnd(i + 40) * 110} r={1.5 + rnd(i + 80) * 3.6} fill="#000" opacity={0.1} />)}
            {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={rnd(i + 120) * 110} cy={rnd(i + 160) * 110} r={1.3 + rnd(i + 200) * 2.6} fill="#ffe9c4" opacity={0.06} />)}
          </pattern>
        </defs>

        {/* sky, stars, moon, clouds */}
        <rect x={-80} y={-80} width={1240} height={1120} fill="url(#sky)" />
        {Array.from({ length: 90 }).map((_, i) => (
          <circle key={i} cx={rnd(i * 3) * 1080} cy={rnd(i * 7) * 620} r={1 + rnd(i) * 2.2} fill="#dfe8dc" opacity={0.25 + rnd(i + 5) * 0.6} />
        ))}
        <circle cx={858} cy={238} r={190} fill="url(#moonGlow)" />
        <circle cx={858} cy={238} r={74} fill="#e9efdc" />
        <circle cx={832} cy={216} r={13} fill="#cfd6c2" /><circle cx={884} cy={262} r={17} fill="#cfd6c2" /><circle cx={866} cy={206} r={8} fill="#d8dec9" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${((f * (0.22 + i * 0.1) + i * 420) % 1400) - 220} ${150 + i * 130})`} opacity={0.5} filter="url(#soft)">
            <ellipse cx={0} cy={0} rx={190} ry={42} fill="#101e28" /><ellipse cx={110} cy={16} rx={150} ry={36} fill="#0c1822" />
          </g>
        ))}

        {/* distant hills + houses */}
        <path d="M -80 1010 Q 220 880 520 972 Q 820 880 1160 990 L 1160 1100 L -80 1100 Z" fill="#16261f" />
        <g transform={`translate(${-scroll * 0.12} 0)`}>
          <House x={150} y={1018} s={0.92} lit={2} /><House x={520} y={1002} s={0.72} lit={1} /><House x={1240} y={1012} s={0.85} lit={1} />
        </g>
        <g transform={`translate(${-scroll * 0.3} 0)`}>
          <Tree x={90} y={1090} s={0.78} tone="#1a2e26" seed={21} />
          <Tree x={1180} y={1100} s={0.88} tone="#182b23" seed={47} />
          <Tree x={640} y={1076} s={0.55} tone="#1c3028" seed={73} />
        </g>

        {/* fields + fence parallax */}
        <rect x={-80} y={1030} width={1240} height={330} fill="#1d2f24" />
        <rect x={-80} y={1030} width={1240} height={330} fill="url(#dirt)" />
        {Array.from({ length: 46 }).map((_, i) => {
          const x = ((rnd(i * 11) * 1300 - scroll * 0.55) % 1300 + 1300) % 1300 - 110;
          const y = 1080 + rnd(i * 13) * 240;
          return <path key={i} d={`M ${x} ${y} q 4 -26 10 -34 M ${x + 8} ${y} q 0 -30 -6 -40 M ${x + 16} ${y} q 8 -24 16 -30`} stroke="#2e4a34" strokeWidth={3.5} fill="none" />;
        })}
        <Fence off={scroll * 0.7} y={1246} s={0.9} tone="#3a2c1e" />

        {/* road with perspective edges, cracks, stones, puddle */}
        <path d="M -80 1330 L 1160 1306 L 1160 2000 L -80 2000 Z" fill="url(#road)" />
        <path d="M -80 1330 L 1160 1306 L 1160 2000 L -80 2000 Z" fill="url(#dirt)" />
        <path d="M -80 1330 L 1160 1306" stroke="#6a5c44" strokeWidth={7} opacity={0.7} />
        {[1408, 1506, 1632, 1796].map((y, i) => (
          <g key={i}>
            {Array.from({ length: 6 }).map((_, j) => {
              const x = ((j * 230 - scroll * (0.9 + i * 0.22)) % 1380 + 1380) % 1380 - 150;
              return <rect key={j} x={x} y={y} width={104 + i * 22} height={9 + i * 3} rx={5} fill="#cbb98e" opacity={0.18} />;
            })}
          </g>
        ))}
        {Array.from({ length: 34 }).map((_, i) => {
          const depth = rnd(i * 17);
          const y = 1360 + depth * 520;
          const x = ((rnd(i * 19) * 1400 - scroll * (0.85 + depth * 0.7)) % 1400 + 1400) % 1400 - 160;
          const r = 4 + depth * 17;
          return (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={r * 1.5} ry={r * 0.62} fill="#55483a" />
              <ellipse cx={x - r * 0.3} cy={y - r * 0.24} rx={r * 0.8} ry={r * 0.3} fill="#77684f" opacity={0.8} />
            </g>
          );
        })}
        {Array.from({ length: 7 }).map((_, i) => {
          const x = ((rnd(i * 23) * 1300 - scroll) % 1300 + 1300) % 1300 - 100;
          const y = 1400 + rnd(i * 29) * 420;
          let d = `M ${x} ${y}`; let px = x, py = y;
          for (let s = 0; s < 5; s++) { px += (rnd(i * 31 + s) - 0.35) * 90; py += rnd(i * 37 + s) * 44; d += ` L ${px} ${py}`; }
          return <path key={i} d={d} stroke="#14100b" strokeWidth={4} fill="none" opacity={0.65} />;
        })}
        {/* puddle with lantern reflection */}
        <ellipse cx={618} cy={1708} rx={196} ry={40} fill="#22343c" opacity={0.92} />
        <ellipse cx={618} cy={1700} rx={168} ry={30} fill="#2e4652" opacity={0.8} />
        <ellipse cx={lanternX + 90} cy={1704} rx={86} ry={17} fill="url(#glow)" opacity={flick * 0.85} />
        <path d="M 452 1696 Q 618 1678 786 1698" stroke="#9ab4ba" strokeWidth={3} fill="none" opacity={0.4} />

        {/* fog bands behind characters */}
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={((f * (0.5 + i * 0.28) + i * 460) % 1560) - 240} cy={1160 + i * 150} rx={430} ry={74} fill="#b8c8c2" opacity={0.1 + i * 0.035} filter="url(#fogBlur)" />
        ))}

        {/* monster shadow + monster (eyes first, then reveal) */}
        <ellipse cx={monsterX - 60} cy={1618} rx={250 * monsterScale} ry={36} fill="#000" opacity={0.6 * reveal} filter="url(#soft)" />
        <g transform={`translate(${monsterX} 1612) scale(${monsterScale})`} opacity={reveal * 0.98}>
          <Monster breathe={breathe} lean={lean} eyeGlow={eyesIn} />
        </g>
        {/* fog curtain over monster, parts as reveal grows */}
        <ellipse cx={monsterX - 130 - reveal * 190} cy={1240} rx={300} ry={330} fill="#aebfb8" opacity={0.34 * (1 - reveal * 0.82)} filter="url(#fogBlur)" />
        <ellipse cx={monsterX + 150 + reveal * 190} cy={1300} rx={280} ry={310} fill="#aebfb8" opacity={0.3 * (1 - reveal * 0.82)} filter="url(#fogBlur)" />

        {/* man's long independent shadow stretching away from lantern */}
        <g transform={`translate(${manX - 16} 1616) scale(-2.35 0.34)`} opacity={0.5 * (0.4 + flick * 0.6)} filter="url(#soft)">
          <path d="M -44 0 L -40 -352 Q 2 -372 42 -350 L 50 -142 L 38 0 Z" fill="#06090c" />
          <circle cx={6} cy={-392} r={40} fill="#06090c" />
        </g>
        <ellipse cx={manX + 8} cy={1618} rx={138} ry={23} fill="#000" opacity={0.58} filter="url(#soft2)" />

        {/* man */}
        <g transform={`translate(${manX} 1612) scale(1.24)`}>
          <Man walk={walk} fear={fear} raise={raise} />
        </g>

        {/* lantern + glow */}
        <circle cx={lanternX} cy={lanternY} r={450} fill="url(#glow)" opacity={flick} />
        <ellipse cx={lanternX} cy={1636} rx={230} ry={40} fill="url(#glow)" opacity={flick * 0.7} />
        <g transform={`translate(${lanternX} ${lanternY}) rotate(${Math.sin(walk) * 6 * (1 - fear) + fear * 3})`}>
          <line x1={-24} y1={-56} x2={0} y2={-94} stroke="#241708" strokeWidth={6} />
          <path d="M -34 -56 L 34 -56 L 24 -32 L -24 -32 Z" fill="#3a2a18" />
          <rect x={-30} y={-32} width={60} height={88} rx={10} fill="#ffca7a" opacity={0.28 + flick * 0.68} stroke="#241708" strokeWidth={6} />
          <ellipse cx={0} cy={14} rx={13} ry={24 * flick + 2} fill="#fff3c4" opacity={flick} />
          <ellipse cx={0} cy={21} rx={7} ry={13 * flick + 1} fill="#ff9d3c" opacity={flick} />
          {[-18, 0, 18].map((x, i) => <line key={i} x1={x} y1={-32} x2={x} y2={56} stroke="#241708" strokeWidth={4} />)}
          <rect x={-37} y={56} width={74} height={16} rx={6} fill="#3a2a18" />
        </g>

        {/* near trees framing + foreground grass */}
        <g transform={`translate(${-scroll * 1.25} 0)`}>
          <Tree x={-30} y={1560} s={1.18} tone="#14231c" seed={101} />
        </g>
        {Array.from({ length: 26 }).map((_, i) => {
          const x = ((rnd(i * 41) * 1300 - scroll * 1.35) % 1300 + 1300) % 1300 - 110;
          const y = 1846 + rnd(i * 43) * 70;
          return <path key={i} d={`M ${x} ${y} q 5 -44 14 -58 M ${x + 12} ${y} q 0 -50 -8 -66 M ${x + 24} ${y} q 12 -40 24 -50`} stroke="#16281c" strokeWidth={6} fill="none" strokeLinecap="round" />;
        })}

        {/* dust / fireflies deterministic */}
        {Array.from({ length: 42 }).map((_, i) => {
          const x = ((rnd(i * 53) * 1180 + f * (0.4 + rnd(i) * 0.8)) % 1180) - 50;
          const y = 760 + rnd(i * 59) * 980 + Math.sin(f * 0.05 + i) * 22;
          return <circle key={i} cx={x} cy={y} r={1.6 + rnd(i + 3) * 2.6} fill={i % 6 === 0 ? "#ffe9a8" : "#cfe0d4"} opacity={0.16 + rnd(i + 8) * 0.4} />;
        })}

        <rect x={-80} y={-80} width={1240} height={2080} fill="url(#vig)" />
        <rect x={-80} y={-80} width={1240} height={2080} fill="#000" opacity={black} />
      </svg>
    </AbsoluteFill>
  );
};

export const MonsterRoadComposition: React.FC = () => (
  <Composition id="MonsterRoad" component={MonsterRoad} durationInFrames={DUR} fps={FPS} width={1080} height={1920} />
);
