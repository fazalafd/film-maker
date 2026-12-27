import React from "react";
import { AbsoluteFill, Audio, Composition, interpolate, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const DUR = 24 * FPS; // 720
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const lerp = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], clamp);

// deterministic pseudo-random
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

const Cracks: React.FC<{ n: number; x0: number; y0: number; w: number; h: number; seed: number }> = ({ n, x0, y0, w, h, seed }) => (
  <g stroke="#2a2118" strokeWidth={2.5} fill="none" opacity={0.55}>
    {Array.from({ length: n }).map((_, i) => {
      const sx = x0 + rnd(seed + i) * w, sy = y0 + rnd(seed + 50 + i) * h;
      let d = `M ${sx} ${sy}`; let px = sx, py = sy;
      for (let s = 0; s < 5; s++) { px += (rnd(seed + i * 9 + s) - 0.3) * 60; py += rnd(seed + i * 7 + s) * 70; d += ` L ${px} ${py}`; }
      return <path key={i} d={d} />;
    })}
  </g>
);

const Pillar: React.FC<{ x: number; w: number; top: number; bot: number; tone: string }> = ({ x, w, top, bot, tone }) => (
  <g>
    <rect x={x} y={top} width={w} height={bot - top} fill={tone} />
    <rect x={x} y={top} width={w * 0.22} height={bot - top} fill="#ffffff" opacity={0.05} />
    <rect x={x + w * 0.78} y={top} width={w * 0.22} height={bot - top} fill="#000000" opacity={0.28} />
    {[0.16, 0.36, 0.56, 0.76].map((p, i) => (
      <rect key={i} x={x + w * p} y={top + 40} width={w * 0.07} height={bot - top - 80} fill="#000" opacity={0.16} rx={4} />
    ))}
    {/* capital + base with carved bands */}
    <rect x={x - w * 0.14} y={top} width={w * 1.28} height={54} fill={tone} stroke="#1d150e" strokeWidth={3} />
    <rect x={x - w * 0.10} y={top + 54} width={w * 1.2} height={30} fill="#000" opacity={0.22} />
    {Array.from({ length: 6 }).map((_, i) => (
      <circle key={i} cx={x + w * (0.08 + i * 0.17)} cy={top + 27} r={9} fill="none" stroke="#e8c98a" strokeWidth={2.5} opacity={0.5} />
    ))}
    <rect x={x - w * 0.14} y={bot - 70} width={w * 1.28} height={70} fill={tone} stroke="#1d150e" strokeWidth={3} />
    <rect x={x - w * 0.10} y={bot - 100} width={w * 1.2} height={30} fill="#000" opacity={0.22} />
  </g>
);

const Arch: React.FC<{ cx: number; top: number; w: number; h: number; fill: string }> = ({ cx, top, w, h, fill }) => (
  <path d={`M ${cx - w / 2} ${top + h} L ${cx - w / 2} ${top + w / 2} Q ${cx - w / 2} ${top} ${cx} ${top} Q ${cx + w / 2} ${top} ${cx + w / 2} ${top + w / 2} L ${cx + w / 2} ${top + h} Z`} fill={fill} />
);

// Girl silhouette used for both shadow (dark, blurred, larger) and body base shapes
const GirlFigure: React.FC<{ walk: number; braid: number; dupatta: number; fear: number; shadow?: boolean }> = ({ walk, braid, dupatta, fear, shadow }) => {
  const s = shadow ? "#0a0d10" : undefined;
  const legSwing = Math.sin(walk) * 34;
  const armSwing = Math.sin(walk) * 16;
  const bob = Math.abs(Math.sin(walk)) * -8;
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* dupatta flowing behind */}
      <path d={`M -18 -300 Q ${-95 - dupatta * 30} ${-250 + dupatta * 22} ${-88 - dupatta * 46} ${-108 + dupatta * 30} Q -52 -150 -30 -215 Z`}
        fill={s ?? "#6e1423"} opacity={shadow ? 0.92 : 0.96} />
      {/* back leg */}
      <g transform={`rotate(${-legSwing} 0 -128)`}>
        <path d="M -6 -128 L 4 -128 L 2 -46 L -8 -46 Z" fill={s ?? "#d8c9a8"} />
        <ellipse cx={2} cy={-8} rx={17} ry={8} fill={s ?? "#8a5a3b"} />
        <rect x={-10} y={-46} width={14} height={38} fill={s ?? "#c9a27a"} />
      </g>
      {/* kurta body */}
      <path d="M -34 -318 Q 0 -336 36 -318 L 46 -120 Q 24 -104 0 -112 Q -26 -104 -44 -120 Z" fill={s ?? "#efe3c2"} />
      {!shadow && <path d="M -34 -318 Q 0 -336 36 -318 L 38 -260 Q 0 -246 -36 -260 Z" fill="#e2d0a4" />}
      {!shadow && [0, 1, 2, 3].map((i) => <circle key={i} cx={2} cy={-300 + i * 34} r={4} fill="#b8862e" />)}
      {!shadow && <path d="M -44 -128 Q 0 -112 46 -128 L 46 -112 Q 0 -96 -44 -112 Z" fill="#6e1423" opacity={0.85} />}
      {/* front leg */}
      <g transform={`rotate(${legSwing} 6 -128)`}>
        <path d="M 0 -128 L 12 -128 L 10 -46 L -2 -46 Z" fill={s ?? "#e6d7b4"} />
        <ellipse cx={10} cy={-8} rx={18} ry={8} fill={s ?? "#9a6a45"} />
        <rect x={-2} y={-46} width={14} height={38} fill={s ?? "#d9b48c"} />
      </g>
      {/* back arm */}
      <g transform={`rotate(${armSwing} -22 -300)`}>
        <path d="M -30 -306 L -14 -300 L -20 -212 L -34 -216 Z" fill={s ?? "#e2d0a4"} />
        <circle cx={-27} cy={-204} r={10} fill={s ?? "#d9b48c"} />
      </g>
      {/* head profile facing right */}
      <g transform={`rotate(${fear * -6} 6 -340)`}>
        <path d="M -26 -372 Q -30 -322 2 -312 Q 34 -316 38 -344 Q 46 -338 42 -330 Q 36 -326 34 -318 Q 30 -306 12 -304 L -8 -306 Q -28 -316 -26 -372 Z" fill={s ?? "#e8c39a"} />
        {/* hair mass + braid */}
        <path d="M -30 -378 Q 8 -402 40 -372 Q 44 -344 30 -330 Q 6 -352 -18 -344 Q -34 -352 -30 -378 Z" fill={s ?? "#1c1210"} />
        <g transform={`rotate(${braid} -24 -348)`}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse key={i} cx={-26 + (i % 2 ? 7 : -2)} cy={-338 + i * 30} rx={13} ry={18} fill={s ?? (i % 2 ? "#2a1a14" : "#1c1210")} />
          ))}
          <circle cx={-20} cy={-150} r={7} fill={s ?? "#b8862e"} />
        </g>
        {!shadow && (
          <>
            <ellipse cx={24} cy={-344} rx={7.5} ry={9 + fear * 3} fill="#fff" />
            <circle cx={27} cy={-344} r={4.2} fill="#201410" />
            <path d="M 14 -360 Q 24 -366 34 -360" stroke="#201410" strokeWidth={3.5} fill="none" strokeLinecap="round" />
            <path d="M 26 -318 Q 32 -314 36 -318" stroke="#9a4a3a" strokeWidth={3} fill="none" strokeLinecap="round" />
            <circle cx={-2} cy={-330} r={5} fill="#d9b48c" />
            <circle cx={-2} cy={-316} r={4} fill="#e8c98a" />
            <path d="M -2 -312 q 6 12 0 20 q -6 -8 0 -20" fill="#e8c98a" />
            <ellipse cx={14} cy={-328} rx={9} ry={6} fill="#e89a7a" opacity={0.45} />
          </>
        )}
      </g>
      {/* dupatta over shoulder */}
      <path d="M -26 -322 Q 30 -338 40 -300 Q 22 -250 34 -196 Q 8 -230 -6 -268 Q -22 -300 -26 -322 Z" fill={s ?? "#7d1a2b"} opacity={shadow ? 0.9 : 0.92} />
      {/* front arm holding lantern forward */}
      <g transform={`rotate(${-14 + Math.sin(walk) * 4} 24 -300)`}>
        <path d="M 16 -308 L 34 -302 L 62 -238 L 46 -230 Z" fill={s ?? "#efe3c2"} />
        <circle cx={58} cy={-232} r={10} fill={s ?? "#e8c39a"} />
        {!shadow && [0, 1, 2].map((i) => <circle key={i} cx={50} cy={-244 + i * 7} r={6.5} fill="none" stroke="#b8862e" strokeWidth={3} />)}
      </g>
    </g>
  );
};

export const HaveliShadow: React.FC = () => {
  const f = useCurrentFrame();
  // timeline: walk 0-13s, stop/fear 13-16.5, flicker 16.5-18, out 18, eyes 20.5, black 22.8
  const walkPhase = f < 390 ? f * 0.21 : 390 * 0.21 + Math.max(0, 1 - (f - 390) / 30) * (f - 390) * 0.21;
  const girlX = lerp(f, 20, 390, 240, 520);
  const shadowLead = lerp(f, 60, 390, 90, 300) - lerp(f, 390, 470, 0, 260);
  const shadowX = girlX + shadowLead;
  const fear = lerp(f, 390, 450, 0, 1);
  const flick = f < 495 ? 0.92 + 0.08 * Math.sin(f * 0.9) * Math.sin(f * 0.37)
    : f < 540 ? (Math.sin(f * 2.6) > 0.1 ? 0.95 : 0.25) * (1 - (f - 495) / 70)
    : 0;
  const dark = lerp(f, 540, 575, 0, 0.88);
  const eyes = lerp(f, 615, 645, 0, 1);
  const black = lerp(f, 684, 714, 0, 1);
  const push = 1 + f / DUR * 0.10;
  const pan = -f * 0.55;
  const lanternX = girlX + 92, lanternY = 1235 + Math.sin(walkPhase) * 7;
  const braid = Math.sin(walkPhase - 0.7) * 7;
  const dupatta = 0.5 + 0.5 * Math.sin(walkPhase * 0.5);

  return (
    <AbsoluteFill style={{ background: "#0b1416", overflow: "hidden" }}>
      <Audio src={staticFile("horror/narration.mp3")} volume={1} />
      <Audio src={staticFile("horror/sfx.wav")} volume={0.55} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ transform: `scale(${push})`, transformOrigin: "50% 62%" }}>
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#274b4a" /><stop offset="0.55" stopColor="#3d4a3c" /><stop offset="1" stopColor="#4a3a28" />
          </linearGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2f22" /><stop offset="1" stopColor="#17110b" />
          </linearGradient>
          <radialGradient id="glow"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" /><stop offset="0.4" stopColor="#ff9d3c" stopOpacity="0.42" /><stop offset="1" stopColor="#ff9d3c" stopOpacity="0" /></radialGradient>
          <radialGradient id="vig"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.82" /></radialGradient>
          <filter id="soft"><feGaussianBlur stdDeviation="4" /></filter>
          <filter id="soft2"><feGaussianBlur stdDeviation="3" /></filter>
          <pattern id="plaster" width="90" height="90" patternUnits="userSpaceOnUse">
            <rect width="90" height="90" fill="none" />
            {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={rnd(i) * 90} cy={rnd(i + 40) * 90} r={1.6 + rnd(i + 80) * 3.4} fill="#000" opacity={0.07} />)}
            {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={rnd(i + 120) * 90} cy={rnd(i + 160) * 90} r={1.4 + rnd(i + 200) * 2.6} fill="#ffe9c4" opacity={0.05} />)}
          </pattern>
        </defs>

        {/* far wall */}
        <g transform={`translate(${pan * 0.25} 0)`}>
          <rect x={-300} y={0} width={1800} height={1480} fill="url(#wall)" />
          <rect x={-300} y={0} width={1800} height={1480} fill="url(#plaster)" />
          {/* arched niches */}
          {[-80, 330, 740, 1150].map((cx, i) => (
            <g key={i}>
              <Arch cx={cx} top={300} w={250} h={760} fill="#16282a" />
              <Arch cx={cx} top={330} w={205} h={730} fill="#0e1d20" />
              <path d={`M ${cx - 125} 1060 L ${cx - 125} 425 Q ${cx - 125} 300 ${cx} 300 Q ${cx + 125} 300 ${cx + 125} 425 L ${cx + 125} 1060`} fill="none" stroke="#c9a86a" strokeWidth={5} opacity={0.4} />
              {i % 2 === 0 && <g opacity={0.8}><rect x={cx - 34} y={880} width={68} height={120} rx={16} fill="#5a3a24" /><ellipse cx={cx} cy={862} rx={30} ry={20} fill="#6e4a2e" /></g>}
            </g>
          ))}
          {/* portrait */}
          <g transform="translate(905 380)">
            <rect x={-95} y={-130} width={190} height={260} fill="#2a1c10" stroke="#b8862e" strokeWidth={10} />
            <rect x={-78} y={-113} width={156} height={226} fill="#24382f" />
            <circle cx={0} cy={-48} r={38} fill="#6e5a44" opacity={0.9} />
            <path d="M -52 113 Q 0 6 52 113 Z" fill="#3a2430" />
            <circle cx={-14} cy={-52} r={4} fill="#14100c" /><circle cx={14} cy={-52} r={4} fill="#14100c" />
            <path d="M -20 -18 Q 0 -8 20 -18" stroke="#5a3a2a" strokeWidth={4} fill="none" />
          </g>
          {/* wooden door */}
          <g transform="translate(90 620)">
            <rect x={-105} y={-330} width={210} height={660} fill="#3d2716" stroke="#1d1208" strokeWidth={8} />
            {[-70, -24, 24, 70].map((x, i) => <rect key={i} x={x - 18} y={-312} width={36} height={624} fill="#4a2f1a" stroke="#241608" strokeWidth={3} />)}
            {[-200, 0, 200].map((y, i) => <rect key={i} x={-105} y={y - 16} width={210} height={32} fill="#2a1a0c" />)}
            {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={-84 + (i % 3) * 84} cy={-280 + Math.floor(i / 3) * 112} r={7} fill="#8a6a34" />)}
            <circle cx={66} cy={10} r={24} fill="none" stroke="#b8862e" strokeWidth={8} />
          </g>
          <Cracks n={9} x0={-200} y0={180} w={1500} h={900} seed={11} />
          {/* cobweb */}
          <g stroke="#dfe8e2" strokeWidth={2} opacity={0.4} fill="none">
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M 1240 60 Q ${1140 - i * 8} ${170 + i * 42} ${1010 - i * 30} ${300 + i * 26}`} />)}
            {[0, 1, 2, 3].map((i) => <line key={i} x1={1240} y1={60} x2={1000 + i * 70} y2={330 - i * 60} />)}
          </g>
          {/* clean wall stage for shadow (right-center) */}
          
        </g>

        {/* mid pillars parallax */}
        <g transform={`translate(${pan * 0.6} 0)`}>
          <Pillar x={-40} w={120} top={210} bot={1500} tone="#4c3b28" />
          <Pillar x={1120} w={130} top={190} bot={1500} tone="#44341f" />
        </g>

        {/* floor */}
        <rect x={0} y={1480} width={1080} height={440} fill="url(#floor)" />
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={i} x1={-200 + i * 220 + pan * 0.8} y1={1920} x2={340 + i * 90 + pan * 0.3} y2={1480} stroke="#000" strokeWidth={5} opacity={0.4} />
        ))}
        {[1520, 1600, 1705, 1830].map((y, i) => <line key={i} x1={0} y1={y} x2={1080} y2={y} stroke="#000" strokeWidth={4} opacity={0.35} />)}
        {/* floor reflection of lantern */}
        <ellipse cx={lanternX} cy={1565} rx={210} ry={42} fill="url(#glow)" opacity={flick * 0.75} />

        {/* INDEPENDENT SHADOW on wall */}
        <g transform={`translate(${shadowX} 1465) scale(1.55 1.85)`} opacity={0.88 * (0.45 + flick * 0.55)} filter="url(#soft)">
          <GirlFigure walk={walkPhase * 1.06 + 0.8} braid={braid * 1.4} dupatta={dupatta} fear={fear} shadow />
        </g>

        {/* contact shadow */}
        <ellipse cx={girlX + 10} cy={1492} rx={150} ry={24} fill="#000" opacity={0.55} filter="url(#soft2)" />

        {/* GIRL */}
        <g transform={`translate(${girlX} 1485) scale(1.28)`}>
          <GirlFigure walk={walkPhase} braid={braid} dupatta={dupatta} fear={fear} />
        </g>

        {/* lantern + glow */}
        <circle cx={lanternX} cy={lanternY} r={430} fill="url(#glow)" opacity={flick} />
        <g transform={`translate(${lanternX} ${lanternY}) rotate(${Math.sin(walkPhase) * 6})`}>
          <line x1={-26} y1={-58} x2={0} y2={-96} stroke="#2a1c10" strokeWidth={6} />
          <path d="M -34 -58 L 34 -58 L 24 -34 L -24 -34 Z" fill="#3a2a18" />
          <rect x={-30} y={-34} width={60} height={86} rx={10} fill="#ffca7a" opacity={0.25 + flick * 0.7} stroke="#2a1c10" strokeWidth={6} />
          <ellipse cx={0} cy={14} rx={13} ry={24 * flick + 2} fill="#fff3c4" opacity={flick} />
          <ellipse cx={0} cy={20} rx={7} ry={13 * flick + 1} fill="#ff9d3c" opacity={flick} />
          {[-18, 0, 18].map((x, i) => <line key={i} x1={x} y1={-34} x2={x} y2={52} stroke="#2a1c10" strokeWidth={4} />)}
          <rect x={-36} y={52} width={72} height={16} rx={6} fill="#3a2a18" />
        </g>

        {/* foreground pillar edge */}
        <g transform={`translate(${pan * 1.15} 0)`} opacity={0.96}>
          <Pillar x={-190} w={170} top={90} bot={1620} tone="#33261a" />
        </g>

        {/* darkness + eyes */}
        <rect x={0} y={0} width={1080} height={1920} fill="#020608" opacity={dark} />
        <g opacity={eyes}>
          <ellipse cx={790} cy={760} rx={34} ry={20} fill="#ffe9a8" />
          <ellipse cx={905} cy={760} rx={34} ry={20} fill="#ffe9a8" />
          <circle cx={790} cy={760} r={10} fill="#0a0505" />
          <circle cx={905} cy={760} r={10} fill="#0a0505" />
          <circle cx={790} cy={760} r={52} fill="url(#glow)" opacity={0.35} />
          <circle cx={905} cy={760} r={52} fill="url(#glow)" opacity={0.35} />
        </g>
        <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" />
        <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={black} />
      </svg>
    </AbsoluteFill>
  );
};

export const HaveliShadowComposition: React.FC = () => (
  <Composition id="HaveliShadow" component={HaveliShadow} durationInFrames={DUR} fps={FPS} width={1080} height={1920} />
);
