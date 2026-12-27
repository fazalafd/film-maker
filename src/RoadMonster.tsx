import React from "react";
import { AbsoluteFill, Audio, Composition, interpolate, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const DUR = 24 * FPS; // 720
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const lerp = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], clamp);

// deterministic pseudo-random
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };


const Tree: React.FC<{ x: number; y: number; scale: number; seed: number }> = ({ x, y, scale, seed }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-8} y={-120} width={16} height={120} fill="#2a1a0a" />
    <ellipse cx={0} cy={-140} rx={40} ry={60} fill="#0a2a0a" opacity={0.9} />
    <ellipse cx={-25} cy={-120} rx={30} ry={45} fill="#0d3a0d" opacity={0.85} />
    <ellipse cx={25} cy={-120} rx={30} ry={45} fill="#0d3a0d" opacity={0.85} />
    <ellipse cx={0} cy={-160} rx={25} ry={35} fill="#1a4a1a" opacity={0.8} />
  </g>
);

const ManFigure: React.FC<{ walk: number; lantern: number; fear: number; shadow?: boolean }> = ({ walk, lantern, fear, shadow }) => {
  const s = shadow ? "#0a0d10" : undefined;
  const legSwing = Math.sin(walk) * 34;
  const armSwing = Math.sin(walk) * 16;
  const bob = Math.abs(Math.sin(walk)) * -8;
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* back leg */}
      <g transform={`rotate(${-legSwing} 0 -128)`}>
        <path d="M -6 -128 L 4 -128 L 2 -46 L -8 -46 Z" fill={s ?? "#2b2b2b"} />
        <ellipse cx={2} cy={-8} rx={17} ry={8} fill={s ?? "#1a1a1a"} />
      </g>
      {/* torso / jacket */}
      <path d="M -34 -318 Q 0 -336 36 -318 L 46 -120 Q 24 -104 0 -112 Q -26 -104 -44 -120 Z" fill={s ?? "#3a3a3a"} />
      {!shadow && <path d="M -34 -318 Q 0 -336 36 -318 L 38 -260 Q 0 -246 -36 -260 Z" fill="#4a4a4a" />}
      {/* front leg */}
      <g transform={`rotate(${legSwing} 6 -128)`}>
        <path d="M 0 -128 L 12 -128 L 10 -46 L -2 -46 Z" fill={s ?? "#3a3a3a"} />
        <ellipse cx={10} cy={-8} rx={18} ry={8} fill={s ?? "#1a1a1a"} />
      </g>
      {/* back arm */}
      <g transform={`rotate(${armSwing} -22 -300)`}>
        <path d="M -30 -306 L -14 -300 L -20 -212 L -34 -216 Z" fill={s ?? "#4a4a4a"} />
        <circle cx={-27} cy={-204} r={10} fill={s ?? "#d9b48c"} />
      </g>
      {/* head */}
      <g transform={`rotate(${fear * -6} 6 -340)`}>
        <path d="M -26 -372 Q -30 -322 2 -312 Q 34 -316 38 -344 Q 46 -338 42 -330 Q 36 -326 34 -318 Q 30 -306 12 -304 L -8 -306 Q -28 -316 -26 -372 Z" fill={s ?? "#d9b48c"} />
        {/* hair */}
        <path d="M -30 -378 Q 8 -402 40 -372 Q 44 -344 30 -330 Q 6 -352 -18 -344 Q -34 -352 -30 -378 Z" fill={s ?? "#1a1a1a"} />
        {!shadow && (
          <>
            <ellipse cx={24} cy={-344} rx={7.5} ry={9 + fear * 3} fill="#fff" />
            <circle cx={27} cy={-344} r={4.2} fill="#201410" />
            <path d="M 14 -360 Q 24 -366 34 -360" stroke="#201410" strokeWidth={3.5} fill="none" strokeLinecap="round" />
            <path d="M 26 -318 Q 32 -314 36 -318" stroke="#9a4a3a" strokeWidth={3} fill="none" strokeLinecap="round" />
          </>
        )}
      </g>
      {/* front arm holding lantern forward */}
      <g transform={`rotate(${-14 + Math.sin(walk) * 4} 24 -300)`}>
        <path d="M 16 -308 L 34 -302 L 62 -238 L 46 -230 Z" fill={s ?? "#4a4a4a"} />
        <circle cx={58} cy={-232} r={10} fill={s ?? "#d9b48c"} />
      </g>
    </g>
  );
};

const Monster: React.FC<{ appear: number; fear: number }> = ({ appear, fear }) => (
  <g opacity={appear} transform={`scale(${0.8 + appear * 0.2})`}>
    {/* body mass */}
    <ellipse cx={0} cy={-200} rx={120} ry={180} fill="#0a0a0a" opacity={0.95} />
    <ellipse cx={0} cy={-320} rx={90} ry={120} fill="#0a0a0a" opacity={0.95} />
    {/* horns */}
    <path d="M -60 -420 L -90 -520 L -30 -440 Z" fill="#1a0a0a" />
    <path d="M 60 -420 L 90 -520 L 30 -440 Z" fill="#1a0a0a" />
    {/* eyes - glowing red */}
    <ellipse cx={-40} cy={-330} rx={22} ry={16} fill="#ff3333" opacity={0.9 + fear * 0.1} />
    <ellipse cx={40} cy={-330} rx={22} ry={16} fill="#ff3333" opacity={0.9 + fear * 0.1} />
    <circle cx={-40} cy={-330} r={8} fill="#ff0000" />
    <circle cx={40} cy={-330} r={8} fill="#ff0000" />
    {/* mouth */}
    <path d="M -50 -280 Q 0 -260 50 -280" stroke="#ff3333" strokeWidth={4} fill="none" />
    {/* claws */}
    <path d="M -100 -100 L -140 -60 L -120 -80 Z" fill="#1a0a0a" />
    <path d="M 100 -100 L 140 -60 L 120 -80 Z" fill="#1a0a0a" />
  </g>
);

export const RoadMonster: React.FC = () => {
  const f = useCurrentFrame();
  // timeline: walk 0-14s, monster appears 12-15s, fear 15-18s, black 20-22s
  const walkPhase = f < 420 ? f * 0.21 : 420 * 0.21 + Math.max(0, 1 - (f - 420) / 30) * (f - 420) * 0.21;
  const manX = lerp(f, 0, 420, 200, 540);
  const monsterAppear = lerp(f, 360, 450, 0, 1);
  const fear = lerp(f, 450, 540, 0, 1);
  const dark = lerp(f, 600, 660, 0, 0.88);
  const black = lerp(f, 660, 690, 0, 1);
  const push = 1 + f / DUR * 0.06;
  const pan = -f * 0.4;
  const lanternX = manX + 92;
  const flick = 0.92 + 0.08 * Math.sin(f * 0.9) * Math.sin(f * 0.37);

  return (
    <AbsoluteFill style={{ background: "#050810", overflow: "hidden" }}>
      <Audio src={staticFile("horror/narration.mp3")} volume={1} />
      <Audio src={staticFile("horror/sfx.wav")} volume={0.55} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ transform: `scale(${push})`, transformOrigin: "50% 62%" }}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a1428" /><stop offset="0.6" stopColor="#1a2a3a" /><stop offset="1" stopColor="#2a3a2a" />
          </linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a1a1a" /><stop offset="1" stopColor="#0a0a0a" />
          </linearGradient>
          <radialGradient id="glow"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" /><stop offset="0.4" stopColor="#ff9d3c" stopOpacity="0.42" /><stop offset="1" stopColor="#ff9d3c" stopOpacity="0" /></radialGradient>
          <radialGradient id="vig"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.82" /></radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="4" /></filter>
          <filter id="soft2"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>

        {/* sky */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#sky)" />

        {/* moon */}
        <circle cx={800} cy={200} r={60} fill="#e8e8d0" opacity={0.8} />
        <circle cx={820} cy={190} r={55} fill="#0a1428" opacity={0.3} />

        {/* far trees (parallax) */}
        <g transform={`translate(${pan * 0.2} 0)`}>
          {[-100, 50, 200, 350, 500, 650, 800, 950, 1100].map((x, i) => (
            <Tree key={i} x={x} y={1100} scale={0.9 + rnd(i) * 0.3} seed={i} />
          ))}
        </g>

        {/* mid trees */}
        <g transform={`translate(${pan * 0.5} 0)`}>
          {[-50, 150, 350, 550, 750, 950].map((x, i) => (
            <Tree key={i} x={x} y={1250} scale={1.1 + rnd(i + 10) * 0.25} seed={i + 20} />
          ))}
        </g>

        {/* road */}
        <rect x={0} y={1400} width={1080} height={520} fill="url(#road)" />
        {/* road lines */}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={500} y={1420 + i * 40} width={80} height={20} fill="#333" opacity={0.6} />
        ))}

        {/* INDEPENDENT SHADOW on road */}
        <g transform={`translate(${manX + 60} 1485) scale(1.4 0.6)`} opacity={0.7} filter="url(#soft)">
          <ManFigure walk={walkPhase * 1.06 + 0.8} lantern={0} fear={fear} shadow />
        </g>

        {/* contact shadow */}
        <ellipse cx={manX} cy={1492} rx={120} ry={20} fill="#000" opacity={0.6} filter="url(#soft2)" />

        {/* MAN */}
        <g transform={`translate(${manX} 1485) scale(1.28)`}>
          <ManFigure walk={walkPhase} lantern={1} fear={fear} />
        </g>

        {/* lantern + glow */}
        <circle cx={lanternX} cy={1235 + Math.sin(walkPhase) * 7} r={350} fill="url(#glow)" opacity={flick} />
        <g transform={`translate(${lanternX} ${1235 + Math.sin(walkPhase) * 7}) rotate(${Math.sin(walkPhase) * 6})`}>
          <line x1={-26} y1={-58} x2={0} y2={-96} stroke="#2a1c10" strokeWidth={6} />
          <path d="M -34 -58 L 34 -58 L 24 -34 L -24 -34 Z" fill="#3a2a18" />
          <rect x={-30} y={-34} width={60} height={86} rx={10} fill="#ffca7a" opacity={0.25 + flick * 0.7} stroke="#2a1c10" strokeWidth={6} />
          <ellipse cx={0} cy={14} rx={13} ry={24 * flick + 2} fill="#fff3c4" opacity={flick} />
          <ellipse cx={0} cy={20} rx={7} ry={13 * flick + 1} fill="#ff9d3c" opacity={flick} />
        </g>

        {/* MONSTER appearing in front */}
        <g transform={`translate(540 1400) scale(${0.5 + monsterAppear * 0.5})`} opacity={monsterAppear}>
          <Monster appear={monsterAppear} fear={fear} />
        </g>

        {/* monster glow eyes */}
        <g opacity={monsterAppear * 0.6}>
          <circle cx={500} cy={1070} r={40} fill="#ff3333" opacity={0.3} />
          <circle cx={580} cy={1070} r={40} fill="#ff3333" opacity={0.3} />
        </g>

        {/* vignette */}
        <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" />

        {/* darkness + black */}
        <rect x={0} y={0} width={1080} height={1920} fill="#020608" opacity={dark} />
        <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={black} />
      </svg>
    </AbsoluteFill>
  );
};

export const RoadMonsterComposition: React.FC = () => (
  <Composition id="RoadMonster" component={RoadMonster} durationInFrames={DUR} fps={FPS} width={1080} height={1920} />
);