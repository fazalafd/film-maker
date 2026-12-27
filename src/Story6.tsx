import React from "react";
import { AbsoluteFill, Audio, Composition, useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import { Background, Robot, Firefly } from "./SparkyLuma";

const W = 1920;
const H = 1080;
const DUR = 360; // seconds (6 minutes)

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => u * u * (3 - 2 * u);
const easeOut = (u: number) => 1 - Math.pow(1 - clamp01(u), 3);
const easeIn = (u: number) => Math.pow(clamp01(u), 3);

function mulberry32(a: number) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- Pip: the little star ---------------- */
const Star: React.FC<{
  x: number; y: number; scale?: number; bright?: number; spin?: number; face?: boolean;
}> = ({ x, y, scale = 1, bright = 1, spin = 0, face = false }) => (
  <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${spin})`}>
    {/* halo */}
    <circle r={150} fill="url(#starGlow)" opacity={0.85 * bright} />
    <circle r={70} fill="url(#starGlow)" opacity={0.9 * bright} />
    {/* four-point sparkle body */}
    <path d="M0 -95 L20 -25 L95 0 L20 25 L0 95 L-20 25 L-95 0 L-20 -25 Z"
          fill="#fff6c8" opacity={0.95 * bright} stroke="#ffd75e" strokeWidth={5} strokeLinejoin="round" />
    <path d="M0 -95 L20 -25 L95 0 L20 25 L0 95 L-20 25 L-95 0 L-20 -25 Z"
          fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.7 * bright} />
    {face && (
      <g opacity={bright}>
        <circle cx={-22} cy={-8} r={11} fill="#3a2a12" />
        <circle cx={22} cy={-8} r={11} fill="#3a2a12" />
        <path d="M-16 26 Q0 44 16 26" fill="none" stroke="#3a2a12" strokeWidth={7} strokeLinecap="round" />
      </g>
    )}
  </g>
);

/* ---------------- backgrounds ---------------- */
const ForestBg: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill="url(#forestSky)" />
    <ellipse cx={380} cy={760} rx={950} ry={240} fill="#1b2f4a" opacity={0.45} />
    <ellipse cx={1500} cy={820} rx={950} ry={260} fill="#16263d" opacity={0.5} />
    {Array.from({ length: 26 }, (_, i) => {
      const r = mulberry32(5150 + i * 37);
      const x = r() * W;
      const h = 420 + r() * 440;
      const w = 70 + r() * 110;
      const y = 1010;
      return (
        <g key={i}>
          <rect x={x - w * 0.12} y={y - h} width={w * 0.24} height={h} fill="#070d18" />
          <circle cx={x} cy={y - h} r={w * 0.95} fill="#08101f" />
          <circle cx={x - w * 0.72} cy={y - h * 0.8} r={w * 0.6} fill="#08101f" />
          <circle cx={x + w * 0.72} cy={y - h * 0.82} r={w * 0.62} fill="#08101f" />
        </g>
      );
    })}
    <rect x={0} y={1000} width={W} height={H - 1000} fill="#0a1220" />
    <g opacity={0.10} fill="#9fd8ff">
      <polygon points="260,-100 520,-100 950,1080 420,1080" />
      <polygon points="1380,-100 1660,-100 1240,1080 1000,1080" />
    </g>
  </g>
);

const HillBg: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill="url(#hillSky)" />
    <circle cx={1500} cy={170} r={140} fill="url(#moonGlow)" />
    <circle cx={1500} cy={170} r={74} fill="#f6f1cf" />
    <path d="M-100 1080 L-100 800 Q320 610 780 770 T1520 730 T2100 790 L2100 1080 Z" fill="#0d1a2b" />
    <path d="M-100 1080 L-100 880 Q420 710 920 830 T1720 810 T2100 890 L2100 1080 Z" fill="#0a1320" />
    <rect x={0} y={1000} width={W} height={H - 1000} fill="#080e18" />
  </g>
);

const SkyBg: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill="url(#hillSky)" />
    <circle cx={960} cy={520} r={420} fill="url(#moonGlow)" />
    <circle cx={960} cy={520} r={180} fill="#f6f1cf" opacity={0.95} />
    <path d="M-100 1080 L-100 940 Q500 820 1000 900 T2100 880 L2100 1080 Z" fill="#0b1626" opacity={0.9} />
    <rect x={0} y={1000} width={W} height={H - 1000} fill="#070c14" />
  </g>
);

/* ---------------- shooting star (the hook) ---------------- */
const ShootingStar: React.FC<{ x: number; y: number; len: number; ang: number; opacity: number }> = ({ x, y, len, ang, opacity }) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    <line x1={0} y1={0} x2={len} y2={0} stroke="#dff3ff" strokeWidth={5} strokeLinecap="round" opacity={opacity} />
    <circle cx={len} cy={0} r={7} fill="#ffffff" opacity={opacity} />
  </g>
);

/* ---------------- Pip across the whole timeline ---------------- */
const PipVisual: React.FC<{ t: number; ch: number; sparkX: number; gy: number }> = ({ t, ch, sparkX, gy }) => {
  // ch1: falls in at the start, then hovers (dim, pulsing) by Sparky
  if (ch === 1) {
    if (t < 7) {
      const p = easeIn(clamp01(t / 6));
      return (
        <g>
          {t < 5 ? <ShootingStar x={lerp(1500, 950, p)} y={lerp(-240, 880, p)} len={300} ang={55} opacity={1 - p} /> : null}
          {t >= 4 ? <Star x={950} y={900} scale={0.8} bright={0.4} spin={t * 60} /> : null}
        </g>
      );
    }
    const pulse = 0.35 + 0.2 * Math.sin(t * 3);
    return <Star x={sparkX + 40} y={gy - 60} scale={0.9} bright={pulse} spin={t * 30} />;
  }
  // ch2: dims inside the forest
  if (ch === 2) {
    const d = clamp01((t - 90) / 90);
    return <Star x={sparkX + 30} y={gy - 40 + Math.sin(t * 2) * 6} scale={0.8} bright={0.45 - 0.3 * d} spin={t * 20} />;
  }
  // ch3: flutters weakly on the climb
  if (ch === 3) {
    return (
      <g>
        <Star x={sparkX + 20} y={gy - 60 + Math.sin(t * 6) * 14} scale={0.7} bright={0.22} spin={t * 80} />
        <Star x={sparkX - 30} y={gy - 120 + Math.sin(t * 6 + 1) * 14} scale={0.5} bright={0.18} spin={t * -60} />
      </g>
    );
  }
  // ch4: rises into the sky, then bursts at the moon
  if (t < 312) {
    const p = easeOut(clamp01((t - 272) / 40));
    return (
      <g>
        <Star x={lerp(sparkX + 30, 960, p)} y={lerp(gy - 60, 430, p)} scale={lerp(0.8, 1.7, p)} bright={lerp(0.35, 1, p)} spin={t * 120} />
      </g>
    );
  }
  // burst at the moon
  const bp = clamp01((t - 312) / 10);
  return (
    <g>
      <circle cx={960} cy={430} r={120 + bp * 320} fill="url(#starGlow)" opacity={1 - bp * 0.7} />
      {Array.from({ length: 26 }, (_, i) => {
        const r = mulberry32(313 + i * 17);
        const ang = r() * Math.PI * 2;
        const dist = (60 + bp * 520) * (0.5 + r());
        return <circle key={i} cx={960 + Math.cos(ang) * dist} cy={430 + Math.sin(ang) * dist * 0.7} r={3 + r() * 7} fill="#fff6c8" opacity={(1 - bp) * (0.5 + 0.5 * Math.sin(t * 14 + i))} />;
      })}
    </g>
  );
};

/* ---------------- chapter 1: the fall (meadow) ---------------- */
const Ch1: React.FC<{ t: number; lt: number }> = ({ t, lt }) => {
  const gy = 950;
  let sx = -420, moving = 0, wave = 0;
  if (lt < 10) sx = lerp(-420, 0, easeOut(clamp01(lt / 10)));
  else if (lt < 30) sx = lerp(0, 820, easeOut(clamp01((lt - 10) / 20)));
  else if (lt < 72) sx = 820;
  else sx = lerp(820, 1250, easeOut(clamp01((lt - 72) / 18)));
  if (lt > 10) moving = 1;
  if (lt > 40 && lt < 52) wave = 1;
  return (
    <g>
      <Background t={t} />
      <PipVisual t={t} ch={1} sparkX={sx} gy={gy} />
      <g transform={`translate(0 ${gy})`}>
        <Robot x={sx} t={t} wave={wave} moving={moving} />
      </g>
      <Firefly t={t} rx={sx} />
    </g>
  );
};

/* ---------------- chapter 2: the dark forest ---------------- */
const Ch2: React.FC<{ t: number; lt: number }> = ({ t, lt }) => {
  const gy = 1000;
  // walk into the forest, then linger near Pip (shield) from ~125
  let sx = lerp(900, 1180, easeOut(clamp01(lt / 30)));
  let moving = 1;
  if (lt > 35) { sx = lerp(1180, 1240, easeOut(clamp01((lt - 35) / 25))); moving = 0; }
  const shield = lt > 35 ? 1 : 0;
  const glow = shield * (0.6 + 0.4 * Math.sin(t * 3));
  return (
    <g>
      <ForestBg t={t} />
      <PipVisual t={t} ch={2} sparkX={sx} gy={gy} />
      {/* Luma flare when shielding */}
      {glow > 0.05 ? <circle cx={sx + 330} cy={760} r={200} fill="url(#ffGlow)" opacity={glow * 0.7} /> : null}
      <g transform={`translate(0 ${gy}) scale(${1 + shield * 0.06})`}>
        <Robot x={sx} t={t} wave={0} moving={moving} />
      </g>
      <Firefly t={t} rx={sx} />
    </g>
  );
};

/* ---------------- chapter 3: the climb (hill) ---------------- */
const Ch3: React.FC<{ t: number; lt: number }> = ({ t, lt }) => {
  // climb from bottom to top of the hill; scale shrinks with height
  const p = easeOut(clamp01(lt / 82));
  const sx = lerp(700, 980, p);
  const sy = lerp(980, 420, p);
  const scale = lerp(1, 0.62, p);
  // wind gust around 221-243 (local 41-63)
  const gust = Math.exp(-Math.pow((lt - 52) / 12, 2));
  return (
    <g>
      <HillBg t={t} />
      <PipVisual t={t} ch={3} sparkX={sx} gy={sy} />
      {/* wind gust overlay */}
      {gust > 0.02 ? (
        <g opacity={gust * 0.7} stroke="#cfe6ff" strokeWidth={4} fill="none" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => {
            const r = mulberry32(909 + i * 7);
            const wx = (r() * W + t * 600) % (W + 400) - 200;
            const wy = 200 + r() * 700;
            return <line key={i} x1={wx} y1={wy} x2={wx + 260} y2={wy - 30} opacity={0.4 + r() * 0.5} />;
          })}
        </g>
      ) : null}
      <g transform={`translate(${sx} ${sy}) scale(${scale})`}>
        <Robot x={0} t={t} wave={0} moving={1} />
      </g>
      <Firefly t={t} rx={sx} />
    </g>
  );
};

/* ---------------- chapter 4: the ascent + payoff (sky) ---------------- */
const Ch4: React.FC<{ t: number; lt: number }> = ({ t, lt }) => {
  // Sparky waits on the hilltop; Pip rises (handled in PipVisual) and bursts
  const sx = 760, sy = 760;
  // Sparky gives a little hop/boost at 272-292, then settles
  const hop = Math.sin(clamp01((lt - 2) / 20) * Math.PI) * -90;
  // chest star appears after the burst (thank you)
  const chestT = clamp01((t - 330) / 3);
  return (
    <g>
      <SkyBg t={t} />
      <PipVisual t={t} ch={4} sparkX={sx} gy={sy} />
      {/* Sparky with a small hop, then a warm chest star */}
      <g transform={`translate(${sx} ${sy})`}>
        <g transform={`translate(0 ${hop})`}>
          <Robot x={0} t={t} wave={clamp01((lt - 10) / 12)} moving={0} />
        </g>
        {chestT > 0 ? (
          <g opacity={chestT} transform={`translate(0 -218)`}>
            <Star x={0} y={0} scale={0.34} bright={1} spin={t * 90} face={false} />
            <circle r={60} fill="url(#starGlow)" opacity={0.6 * chestT} />
          </g>
        ) : null}
      </g>
      <Firefly t={t} rx={sx} />
      {/* final shooting star callback near the end */}
      {t > 346 ? <ShootingStar x={lerp(-300, 1600, clamp01((t - 346) / 8))} y={lerp(180, 320, clamp01((t - 346) / 8))} len={420} ang={20} opacity={1 - clamp01((t - 354) / 6)} /> : null}
    </g>
  );
};

/* ---------------- scene ---------------- */
const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const ch = t < 90 ? 1 : t < 180 ? 2 : t < 270 ? 3 : 4;
  const lt = t - (ch === 1 ? 0 : ch === 2 ? 90 : ch === 3 ? 180 : 270);

  // camera: gentle per-chapter push (keeps motion alive)
  const cam = t < 90 ? lerp(1.0, 1.08, clamp01(t / 90))
    : t < 180 ? lerp(1.08, 1.2, clamp01((t - 90) / 90))
    : t < 270 ? lerp(1.2, 1.34, clamp01((t - 180) / 90))
    : lerp(1.34, 1.02, clamp01((t - 270) / 90));
  const cx = 960 + Math.sin(t * 0.15) * 40;
  const camT = `translate(${cx} 540) scale(${cam}) translate(-960 -540)`;

  // chapter fade transitions + opening/closing fades
  const open = 1 - smooth(clamp01(t / 1.2));
  const close = smooth(clamp01((t - 357) / 3));
  const bump = (a: number) => Math.exp(-Math.pow((t - a) / 3.5, 2));
  const black = Math.max(open, close, bump(90), bump(180), bump(270));

  let content: React.ReactNode;
  if (ch === 1) content = <Ch1 t={t} lt={lt} />;
  else if (ch === 2) content = <Ch2 t={t} lt={lt} />;
  else if (ch === 3) content = <Ch3 t={t} lt={lt} />;
  else content = <Ch4 t={t} lt={lt} />;

  return (
    <AbsoluteFill style={{ backgroundColor: "#050a1f" }}>
      <Audio src={staticFile("audio/story-audio.wav")} volume={1} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#050a1f" />
            <stop offset="55%" stopColor="#102444" />
            <stop offset="100%" stopColor="#24476b" />
          </linearGradient>
          <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14363f" />
            <stop offset="100%" stopColor="#0b1f26" />
          </linearGradient>
          <radialGradient id="moonGlow">
            <stop offset="0%" stopColor="#f6f1cf" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#f6f1cf" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#f6f1cf" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ffGlow">
            <stop offset="0%" stopColor="#fff3b0" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#ffe066" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ffe066" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="starGlow">
            <stop offset="0%" stopColor="#fff6c8" stopOpacity="0.95" />
            <stop offset="40%" stopColor="#ffe066" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ffe066" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="forestSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#050b18" />
            <stop offset="70%" stopColor="#0b1626" />
            <stop offset="100%" stopColor="#101f2e" />
          </linearGradient>
          <linearGradient id="hillSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#04091a" />
            <stop offset="60%" stopColor="#0d1f3a" />
            <stop offset="100%" stopColor="#1d3a55" />
          </linearGradient>
        </defs>

        <g transform={camT}>{content}</g>

        <rect width={W} height={H} fill="#000000" opacity={black} />
      </svg>
    </AbsoluteFill>
  );
};

export const Story6Composition: React.FC = () => (
  <Composition
    id="Story6"
    component={Scene}
    durationInFrames={DUR * 24}
    fps={24}
    width={W}
    height={H}
  />
);
