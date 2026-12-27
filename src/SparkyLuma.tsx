import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig, staticFile } from "remotion";
import { Audio } from "@remotion/media";

const W = 1920;
const H = 1080;
const GROUND_Y = 950; // baseline where the robot walks

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => u * u * (3 - 2 * u);

/* seeded random so the starfield is stable across frames */
function mulberry32(a: number) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const OUTLINE = "#101b2b"; // deep navy outline (cohesive with night palette)

/* ---------------- background: moonlit meadow ---------------- */
const Starfield: React.FC<{ t: number }> = ({ t }) => {
  const stars = Array.from({ length: 150 }, (_, i) => {
    const r = mulberry32(987654 + i * 7919);
    return {
      x: r() * W,
      y: 40 + r() * 660,
      s: 1 + r() * 2.4,
      p: r() * Math.PI * 2,
      sp: 0.7 + r() * 1.6,
    };
  });
  return (
    <g>
      {stars.map((st, i) => {
        const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * st.sp + st.p));
        return <circle key={i} cx={st.x} cy={st.y} r={st.s} fill="#eaf2ff" opacity={0.25 + 0.6 * tw} />;
      })}
    </g>
  );
};

const Moon: React.FC = () => (
  <g>
    <circle cx={1520} cy={200} r={300} fill="url(#moonGlow)" />
    <circle cx={1520} cy={200} r={118} fill="#f6f1cf" />
    <g fill="#d9d3b4" opacity={0.75}>
      <circle cx={1480} cy={168} r={16} />
      <circle cx={1562} cy={238} r={22} />
      <circle cx={1540} cy={142} r={11} />
      <circle cx={1498} cy={246} r={12} />
    </g>
    <circle cx={1520} cy={200} r={118} fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.5} />
  </g>
);

const Background: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect width={W} height={H} fill="url(#skyGrad)" />
    <Starfield t={t} />
    <Moon />

    {/* distant hills (slow parallax) */}
    <g transform={`translate(${(-t * 6) % 400} 0)`}>
      <path d="M-400 1080 L-400 840 Q-120 720 160 838 T720 830 T1400 842 T2120 836 L2120 1080 Z" fill="#0d1c33" />
    </g>
    <g transform={`translate(${(-t * 11) % 500} 0)`}>
      <path d="M-500 1080 L-500 890 Q-160 780 240 896 T980 888 T1720 900 T2320 894 L2320 1080 Z" fill="#0a1526" />
    </g>

    {/* meadow + path */}
    <rect x={0} y={GROUND_Y - 40} width={W} height={H - GROUND_Y + 40} fill="url(#grassGrad)" />
    <ellipse cx={960} cy={980} rx={1180} ry={150} fill="#12323c" opacity={0.55} />
    <path d="M760 1080 L880 900 Q960 860 1040 900 L1160 1080 Z" fill="#1b3a45" opacity={0.9} />

    {/* silhouette trees on the hills */}
    {[[260, 838], [380, 846], [1650, 842], [1770, 850], [1500, 858], [620, 852]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <rect x={-9} y={-120} width={18} height={120} fill="#0a1424" />
        <circle cx={0} cy={-150} r={74} fill="#0c1b2e" />
        <circle cx={-62} cy={-112} r={52} fill="#0c1b2e" />
        <circle cx={64} cy={-114} r={54} fill="#0c1b2e" />
      </g>
    ))}

    {/* foreground grass tufts */}
    {Array.from({ length: 40 }, (_, i) => {
      const r = mulberry32(4242 + i * 3);
      return (
        <g key={i} transform={`translate(${r() * W} ${GROUND_Y + 40 + r() * 130})`}>
          <path d={`M0 0 Q ${-10 - r() * 10} ${-30 - r() * 20} ${-22 - r() * 12} ${-46 - r() * 18}`} fill="none" stroke="#1d4a47" strokeWidth={6} strokeLinecap="round" />
          <path d={`M0 0 Q ${6 + r() * 12} ${-34 - r() * 20} ${22 + r() * 14} ${-50 - r() * 18}`} fill="none" stroke="#1d4a47" strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    })}
  </g>
);

/* ---------------- Sparky: the robot (front walk, proper physics) ---------------- */
const Robot: React.FC<{ x: number; t: number; wave: number; moving: number }> = ({ x, t, wave, moving }) => {
  // cycle = 2 steps; phase advances 2π per cycle (0.875 cycles / s)
  const phase = 2 * Math.PI * 0.875 * t;

  // body bob: two per cycle (once per step)
  const bob = 7 * Math.sin(2 * phase) * moving;

  // legs: swing forward/back, lift (smooth raised-cosine^2 - no kink), knee bends while lifting
  const legPhase = (side: 1 | -1) => (side > 0 ? phase : phase + Math.PI);
  const swingDeg = (ph: number) => Math.sin(ph) * 26 * moving;
  const liftN = (ph: number) => Math.pow(0.5 - 0.5 * Math.cos(ph), 2);
  const liftPx = (ph: number) => 30 * liftN(ph) * moving;
  const kneeDeg = (ph: number) => -22 * liftN(ph) * moving;

  // arms: opposite to the same-side leg
  const armSwingDeg = (side: 1 | -1) => {
    const ph = side > 0 ? phase + Math.PI : phase;
    return -20 * Math.sin(ph) * moving;
  };
  const elbowDeg = (ph: number) => 14 * (0.5 + 0.5 * Math.sin(ph)) * moving;

  // head counter-bob with a little lag
  const headLag = -4 * Math.sin(2 * phase - 0.9) * moving;
  const headTilt = -1.8 * Math.sin(2 * phase - 0.9) * moving;

  // wave: right arm raised, left arm plays along
  const waveRight = wave;
  const rightArm = waveRight > 0.01
    ? lerp(armSwingDeg(1), 148 + Math.sin(t * 8) * 16, waveRight)
    : armSwingDeg(1);
  const leftArm = waveRight > 0.01
    ? lerp(armSwingDeg(-1), -128 + Math.sin(t * 8 + 1.2) * 12, waveRight)
    : armSwingDeg(-1);

  const corePulse = 0.55 + 0.45 * Math.sin(t * 2.4);
  const antennaPulse = 0.6 + 0.4 * Math.sin(t * 3.1);

  return (
    <g transform={`translate(${x} 0)`}>
      {/* ground shadow (squashes with the bob) */}
      <ellipse cx={0} cy={10} rx={132 - bob * 0.4} ry={18} fill="rgba(0,0,0,0.45)" />
      <g transform={`translate(0 ${-bob})`}>
        {/* LEGS (behind torso) */}
        {([-1, 1] as const).map((side) => {
          const ph = legPhase(side);
          return (
            <g key={side} transform={`translate(${side * 44} ${-160})`}>
              <g transform={`rotate(${swingDeg(ph)} 0 0)`}>
                {/* thigh: extends DOWN from the hip */}
                <rect x={-16} y={0} width={32} height={70} rx={15} fill="#d98b45" stroke={OUTLINE} strokeWidth={7} />
                {/* knee + shin + foot: bend knee and lift foot off the ground */}
                <g transform={`translate(0 70) rotate(${kneeDeg(ph)} 0 0)`}>
                  <g transform={`translate(0 ${-liftPx(ph)})`}>
                    {/* shin */}
                    <rect x={-14} y={0} width={28} height={72} rx={13} fill="#f2a65a" stroke={OUTLINE} strokeWidth={7} />
                    {/* foot */}
                    <ellipse cx={side * 12} cy={142} rx={36} ry={16} fill="#c97b3e" stroke={OUTLINE} strokeWidth={7} />
                    <ellipse cx={side * 12} cy={140} rx={30} ry={9} fill="#8fd0ff" opacity={0.35} />
                  </g>
                </g>
              </g>
            </g>
          );
        })}

        {/* TORSO */}
        <rect x={-88} y={-252} width={176} height={96} rx={40} fill="#f2a65a" stroke={OUTLINE} strokeWidth={8} />
        {/* torso highlight (moonlight from upper-left) */}
        <ellipse cx={-44} cy={-236} rx={54} ry={34} fill="#ffffff" opacity={0.16} />
        {/* belt */}
        <rect x={-88} y={-178} width={176} height={20} rx={9} fill="#c97b3e" stroke={OUTLINE} strokeWidth={6} />
        {/* chest power core */}
        <circle cx={0} cy={-218} r={20} fill="#7df9ff" opacity={corePulse} stroke={OUTLINE} strokeWidth={6} />
        <circle cx={0} cy={-218} r={9} fill="#eaffff" opacity={corePulse} />
        {/* chest vents */}
        {[0, 1].map((i) => (
          <rect key={i} x={-40 + i * 80} y={-244} width={46} height={9} rx={4} fill="#c97b3e" opacity={0.8} />
        ))}

        {/* ARMS */}
        {([-1, 1] as const).map((side) => {
          const ph = side > 0 ? phase + Math.PI : phase;
          const deg = side > 0 ? rightArm : leftArm;
          return (
            <g key={side} transform={`translate(${side * 112} ${-244})`}>
              <g transform={`rotate(${deg} 0 0)`}>
                {/* upper arm */}
                <rect x={-17} y={-58} width={34} height={60} rx={16} fill="#d98b45" stroke={OUTLINE} strokeWidth={7} />
                <g transform={`translate(0 -58) rotate(${elbowDeg(ph)} 0 0)`}>
                  {/* forearm */}
                  <rect x={-14} y={-54} width={28} height={56} rx={13} fill="#f2a65a" stroke={OUTLINE} strokeWidth={7} />
                  {/* hand */}
                  <circle cx={0} cy={-8} r={18} fill="#f7c8a0" stroke={OUTLINE} strokeWidth={7} />
                </g>
              </g>
            </g>
          );
        })}

        {/* HEAD */}
        <g transform={`translate(0 ${headLag}) rotate(${headTilt} 0 0)`}>
          {/* neck */}
          <rect x={-26} y={-286} width={52} height={40} rx={14} fill="#d98b45" stroke={OUTLINE} strokeWidth={7} />
          {/* head */}
          <circle cx={0} cy={-316} r={56} fill="#f2a65a" stroke={OUTLINE} strokeWidth={8} />
          <ellipse cx={-24} cy={-340} rx={34} ry={24} fill="#ffffff" opacity={0.18} />
          {/* visor */}
          <rect x={-46} y={-336} width={92} height={44} rx={22} fill="#101b2b" stroke={OUTLINE} strokeWidth={6} />
          {/* glowing eyes */}
          {[-22, 22].map((ex) => (
            <ellipse key={ex} cx={ex} cy={-314} rx={11} ry={13} fill="#7df9ff" opacity={0.9 + 0.1 * Math.sin(t * 4 + ex)} />
          ))}
          {/* ear/sensor nubs */}
          <circle cx={-62} cy={-316} r={13} fill="#d98b45" stroke={OUTLINE} strokeWidth={6} />
          <circle cx={62} cy={-316} r={13} fill="#d98b45" stroke={OUTLINE} strokeWidth={6} />
        </g>

        {/* ANTENNA (with lag + glowing tip) */}
        <g transform={`translate(0 ${-headLag})`}>
          <line x1={0} y1={-366} x2={0} y2={-404} stroke={OUTLINE} strokeWidth={10} strokeLinecap="round" />
          <line x1={0} y1={-366} x2={0} y2={-404} stroke="#d98b45" strokeWidth={5} strokeLinecap="round" />
          <circle cx={0} cy={-412} r={16} fill="#7df9ff" opacity={0.35 + 0.4 * antennaPulse} />
          <circle cx={0} cy={-412} r={8} fill="#eaffff" opacity={0.8 + 0.2 * antennaPulse} />
        </g>
      </g>
    </g>
  );
};

/* ---------------- Luma: the firefly (curved wander + wing flap + banking) ---------------- */
const Firefly: React.FC<{ t: number; rx: number }> = ({ t, rx }) => {
  // slow curved wander around the robot
  const fx = rx + 320 + 175 * Math.sin(t * 1.5 + 0.6);
  const fy = 660 + 150 * Math.sin(t * 1.05 + 2.2) + 45 * Math.sin(t * 0.5 + 1.0);

  // estimate velocity to bank into the turn
  const dt = 0.08;
  const fx2 = rx + 320 + 175 * Math.sin((t + dt) * 1.5 + 0.6);
  const fy2 = 660 + 150 * Math.sin((t + dt) * 1.05 + 2.2) + 45 * Math.sin((t + dt) * 0.5 + 1.0);
  const vx = (fx2 - fx) / dt;
  const vy = (fy2 - fy) / dt;
  const heading = Math.atan2(vy, vx) - Math.PI / 2; // body axis aligned with motion
  const flap = 0.3 + Math.abs(Math.sin(t * 16)) * 0.7; // fast wing beat
  const bright = 0.8 + 0.2 * Math.sin(t * 6.0);

  return (
    <g transform={`translate(${fx} ${fy})`}>
      {/* soft halo glow */}
      <circle cx={0} cy={0} r={78} fill="url(#ffGlow)" opacity={0.9} />
      <g transform={`rotate(${heading})`}>
        {/* wings: fold toward the body via horizontal squash (fast beat) */}
        <g transform={`scale(${flap} 1)`}>
          <ellipse cx={-17} cy={-8} rx={27} ry={17} fill="#cfe6ff" opacity={0.55} transform="rotate(-24 -17 -8)" />
          <ellipse cx={17} cy={-8} rx={27} ry={17} fill="#cfe6ff" opacity={0.55} transform="rotate(24 17 -8)" />
          <ellipse cx={-13} cy={11} rx={19} ry={12} fill="#cfe6ff" opacity={0.45} transform="rotate(-42 -13 11)" />
          <ellipse cx={13} cy={11} rx={19} ry={12} fill="#cfe6ff" opacity={0.45} transform="rotate(42 13 11)" />
        </g>
        {/* body */}
        <ellipse cx={0} cy={0} rx={9} ry={21} fill="#ffe9a8" stroke={OUTLINE} strokeWidth={4} />
        <ellipse cx={0} cy={5} rx={6} ry={15} fill="#fff6d0" />
        {/* antennae */}
        <path d="M -3 -19 Q -11 -31 -17 -35" fill="none" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
        <path d="M 3 -19 Q 11 -31 17 -35" fill="none" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" />
        <circle cx={-17} cy={-35} r={3.5} fill="#7df9ff" />
        <circle cx={17} cy={-35} r={3.5} fill="#7df9ff" />
      </g>
      <circle cx={0} cy={0} r={12} fill="#fff3b0" opacity={bright} />
    </g>
  );
};

/* ---------------- finale sparkles ---------------- */
const Sparkles: React.FC<{ t: number; x: number }> = ({ t, x }) => {
  const p = t - 4.35;
  if (p <= 0) return null;
  return (
    <g>
      {Array.from({ length: 20 }, (_, i) => {
        const r = mulberry32(777 + i * 13);
        const ang = r() * Math.PI * 2;
        const dist = 40 + p * 280 * (0.55 + r() * 0.9);
        const sx = x + Math.cos(ang) * dist;
        const sy = 560 + Math.sin(ang) * dist * 0.55;
        const op = Math.max(0, 1 - p / 1.5) * (0.55 + 0.45 * Math.sin(t * 12 + i));
        return <circle key={i} cx={sx} cy={sy} r={2.5 + r() * 5} fill="#bffcff" opacity={op} />;
      })}
      <circle cx={x} cy={560} r={30 + p * 340} fill="none" stroke="#bffcff" strokeWidth={7} opacity={Math.max(0, 0.9 - p / 1.3)} />
    </g>
  );
};

/* ---------------- scene ---------------- */
const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // walk in from off-screen, then stop and wave (mirrors the good reference structure)
  const walkT = 4.15;
  const e = smooth(clamp01(t / walkT));
  const robotX = lerp(-380, 920, e);
  const moving = 1 - smooth(clamp01((t - walkT) / 0.55));
  const wave = smooth(clamp01((t - walkT + 0.2) / 0.5));

  return (
    <AbsoluteFill style={{ backgroundColor: "#050a1f" }}>
      <Audio src={staticFile("audio/new-night-bgm.wav")} volume={0.9} />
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
        </defs>

        <Background t={t} />

        <g transform={`translate(0 ${GROUND_Y})`}>
          <Robot x={robotX} t={t} wave={wave} moving={moving} />
        </g>

        <Firefly t={t} rx={robotX} />
        <Sparkles t={t} x={robotX} />
      </svg>
    </AbsoluteFill>
  );
};

export const SparkyLumaComposition: React.FC = () => (
  <Composition
    id="SparkyLuma"
    component={Scene}
    durationInFrames={150}
    fps={30}
    width={W}
    height={H}
  />
);

export { Background, Robot, Firefly };
