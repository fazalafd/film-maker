import React from "react";
import {
  AbsoluteFill,
  Composition,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
} from "remotion";
import { Audio } from "@remotion/media";
import {
  CARTOON_FPS,
  CARTOON_FRAMES,
  captionFor,
  clamp01,
  track,
  window01,
} from "./cartoonShared";

const W = 1920;
const H = 1080;
const GROUND = 880;

/* ---------------- character rig (local origin = feet) ---------------- */
const Boy: React.FC<{
  x: number;
  y: number;
  legSwing: number; // degrees
  armSwing: number;
  wave: number; // 0..1 right arm raised waving
  dance: number; // 0..1
  t: number;
  talking: number;
}> = ({ x, y, legSwing, armSwing, wave, dance, t, talking }) => {
  const bob =
    Math.abs(Math.sin(t * 9)) * 10 * clamp01(Math.abs(legSwing) / 24) +
    dance * Math.abs(Math.sin(t * 7.2)) * 46;
  const squash = 1 - dance * 0.06 * Math.sin(t * 14.4);
  const blinkCycle = t % 3.1;
  const eyeScale = blinkCycle > 2.92 ? 0.12 : 1;
  const mouthOpen = talking * (0.35 + 0.65 * Math.abs(Math.sin(t * 11)));
  const armR = -armSwing * (1 - wave) * (1 - dance) + wave * (-152 + Math.sin(t * 10) * 22) + dance * (-128 + Math.sin(t * 7.2) * 30);
  const armL = armSwing * (1 - dance) + dance * (128 + Math.cos(t * 7.2) * 30);
  const legL = legSwing + dance * Math.sin(t * 7.2) * 18;
  const legR = -legSwing + dance * Math.cos(t * 7.2) * 18;
  const headTilt = Math.sin(t * 2.1) * 3 + dance * Math.sin(t * 7.2) * 7;

  const arm = (angle: number, side: 1 | -1) => (
    <g transform={`rotate(${angle} ${side * 74} -318)`}>
      <line x1={side * 74} y1={-318} x2={side * 96} y2={-196} stroke="#0e7490" strokeWidth={46} strokeLinecap="round" />
      <line x1={side * 88} y1={-238} x2={side * 100} y2={-168} stroke="#f2b183" strokeWidth={34} strokeLinecap="round" />
      <circle cx={side * 101} cy={-160} r={21} fill="#f2b183" />
    </g>
  );
  const leg = (angle: number, side: 1 | -1, shade: string) => (
    <g transform={`rotate(${angle} ${side * 30} -196)`}>
      <rect x={side * 30 - 21} y={-200} width={42} height={178} rx={19} fill={shade} />
      <ellipse cx={side * 30 + 12} cy={-14} rx={38} ry={17} fill="#dc2626" />
      <ellipse cx={side * 30 + 12} cy={-7} rx={38} ry={9} fill="#ffffff" />
    </g>
  );

  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={118 - bob * 0.5} ry={20} fill="rgba(20,60,30,0.28)" />
      <g transform={`translate(0 ${-bob}) scale(1 ${squash})`}>
        {leg(legR, 1, "#1e3a5f")}
        {arm(armL, -1)}
        {/* torso / kurta */}
        <path d="M-78 -336 Q0 -362 78 -336 L92 -176 Q0 -150 -92 -176 Z" fill="#0891b2" />
        <path d="M-78 -336 Q0 -362 78 -336 L84 -286 Q0 -312 -84 -286 Z" fill="#06b6d4" />
        <rect x={-90} y={-196} width={180} height={20} rx={9} fill="#f59e0b" />
        {[-300, -262, -224].map((cy) => (
          <circle key={cy} cx={0} cy={cy} r={8} fill="#fef3c7" />
        ))}
        {leg(legL, -1, "#25497a")}
        {arm(armR, 1)}
        {/* head */}
        <g transform={`rotate(${headTilt} 0 -360)`}>
          <circle cx={-80} cy={-408} r={17} fill="#f2b183" />
          <circle cx={80} cy={-408} r={17} fill="#f2b183" />
          <circle cx={0} cy={-414} r={84} fill="#f7c59f" />
          <path d="M-84 -428 Q-70 -512 0 -514 Q72 -512 84 -428 Q48 -468 0 -466 Q-50 -468 -84 -428Z" fill="#292524" />
          {/* cap */}
          <path d="M-72 -462 Q0 -548 72 -462 Q0 -492 -72 -462Z" fill="#dc2626" />
          <ellipse cx={64} cy={-462} rx={52} ry={14} fill="#b91c1c" transform="rotate(7 64 -462)" />
          <circle cx={0} cy={-512} r={12} fill="#fbbf24" />
          {/* eyes */}
          {[-34, 34].map((cx) => (
            <g key={cx} transform={`translate(${cx} -414) scale(1 ${eyeScale})`}>
              <ellipse cx={0} cy={0} rx={15} ry={19} fill="#fff" />
              <circle cx={3} cy={2} r={8.5} fill="#1c1917" />
              <circle cx={6} cy={-2} r={3} fill="#fff" />
            </g>
          ))}
          <path d="M-50 -446 Q-34 -456 -18 -446" stroke="#292524" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M18 -446 Q34 -456 50 -446" stroke="#292524" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M2 -408 Q10 -392 0 -386" stroke="#d97757" strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={-54} cy={-382} r={14} fill="#fda4af" opacity={0.75} />
          <circle cx={54} cy={-382} r={14} fill="#fda4af" opacity={0.75} />
          {mouthOpen > 0.08 ? (
            <ellipse cx={0} cy={-364} rx={17} ry={7 + mouthOpen * 13} fill="#7f1d1d" />
          ) : (
            <path d="M-24 -368 Q0 -344 26 -368" stroke="#7f1d1d" strokeWidth={7} fill="none" strokeLinecap="round" />
          )}
        </g>
      </g>
    </g>
  );
};

const Cat: React.FC<{ x: number; y: number; t: number; run: number; dance: number; sit: number }> = ({
  x, y, t, run, dance, sit,
}) => {
  const bounce = run * Math.abs(Math.sin(t * 13)) * 26 + dance * Math.abs(Math.sin(t * 7.2 + 1)) * 62;
  const spin = dance * Math.sin(t * 7.2) * 16;
  const legA = Math.sin(t * 13) * 34 * run;
  const tailWag = Math.sin(t * 6) * 18 + dance * Math.sin(t * 10) * 24;
  const blink = t % 3.7 > 3.55 ? 0.15 : 1;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={5} rx={105 - bounce * 0.4} ry={16} fill="rgba(20,60,30,0.28)" />
      <g transform={`translate(0 ${-bounce}) rotate(${spin} 0 -80)`}>
        {/* tail */}
        <g transform={`rotate(${tailWag} -88 -86)`}>
          <path d="M-88 -86 Q-168 -120 -158 -208" stroke="#ea580c" strokeWidth={26} fill="none" strokeLinecap="round" />
          <circle cx={-158} cy={-212} r={17} fill="#fff7ed" />
        </g>
        {/* legs */}
        {([[-58, legA], [-30, -legA], [42, -legA], [70, legA]] as [number, number][]).map(([lx, a], i) => (
          <g key={i} transform={`rotate(${a * (1 - sit)} ${lx} -52)`}>
            <rect x={lx - 11} y={-56} width={22} height={52} rx={10} fill={i % 2 ? "#f97316" : "#ea580c"} />
            <ellipse cx={lx + 7} cy={-5} rx={17} ry={9} fill="#fff7ed" />
          </g>
        ))}
        {/* body */}
        <ellipse cx={0} cy={-92} rx={102} ry={62} fill="#fb923c" />
        <ellipse cx={18} cy={-72} rx={62} ry={38} fill="#ffedd5" />
        {[-46, -12, 24].map((sx) => (
          <path key={sx} d={`M${sx} -148 Q${sx + 10} -118 ${sx} -92`} stroke="#ea580c" strokeWidth={11} fill="none" strokeLinecap="round" />
        ))}
        {/* head */}
        <g transform={`translate(96 ${-138 - sit * 6}) rotate(${Math.sin(t * 3) * 4})`}>
          <path d="M-46 -34 L-58 -92 L-8 -58Z" fill="#f97316" />
          <path d="M42 -36 L56 -94 L6 -58Z" fill="#f97316" />
          <path d="M-44 -48 L-50 -78 L-22 -56Z" fill="#fda4af" />
          <path d="M40 -50 L47 -80 L20 -57Z" fill="#fda4af" />
          <circle cx={0} cy={0} r={62} fill="#fb923c" />
          <ellipse cx={8} cy={26} rx={36} ry={26} fill="#fff7ed" />
          {[-24, 28].map((cx) => (
            <g key={cx} transform={`translate(${cx} -12) scale(1 ${blink})`}>
              <ellipse cx={0} cy={0} rx={11} ry={15} fill="#14532d" />
              <circle cx={3} cy={-4} r={4} fill="#fff" />
            </g>
          ))}
          <path d="M-2 14 L14 14 L6 25Z" fill="#e11d48" />
          <path d="M6 25 Q6 36 -8 34 M6 25 Q8 38 22 34" stroke="#9a3412" strokeWidth={4.5} fill="none" strokeLinecap="round" />
          {[-1, 1].map((s) => (
            <g key={s} stroke="#fff7ed" strokeWidth={4} strokeLinecap="round">
              <line x1={s * 34} y1={16} x2={s * 76} y2={8} />
              <line x1={s * 34} y1={28} x2={s * 74} y2={34} />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
};

/* ---------------- scene ---------------- */
const Cartoon2DScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const boyX = track(t, [[0, 170], [3, 690], [6, 690], [10, 1210], [11, 1060], [13, 1060], [14, 900], [15, 900]]);
  const catX = track(t, [[0, -60], [3, 980], [6, 980], [10, 1520], [11, 700], [13, 700], [14, 1180], [15, 1180]]);
  const moving = window01(t, 0, 3.1, 0.5) + window01(t, 6, 10.1, 0.5);
  const runAmt = window01(t, 6, 10.1, 0.5);
  const legSwing = Math.sin(t * (runAmt > 0.4 ? 12.5 : 9)) * (20 + runAmt * 16) * clamp01(moving);
  const wave = window01(t, 3.1, 5.9) + window01(t, 13.2, 15, 0.4);
  const dance = window01(t, 10.2, 13.1, 0.45);
  const talking = window01(t, 3.2, 5.9);
  const sit = window01(t, 3.1, 6.1, 0.5);

  // ball: bounces in at 6s, chased right, then bounces during dance
  const ballT = clamp01((t - 6) / 4);
  const ballX = t < 6 ? 2050 : 1500 + ballT * 240 - dance * 820;
  const bouncePhase = Math.abs(Math.sin(t * 5.4));
  const ballY = GROUND - 44 - bouncePhase * (t < 10 ? 210 : 150);
  const ballSquash = bouncePhase < 0.12 ? 0.78 : 1;

  const parallax = (boyX - 170) * 0.12;
  const confetti = Array.from({ length: 70 }, (_, i) => {
    const speed = 130 + (i % 7) * 34;
    const yy = ((i * 137 + Math.max(0, t - 10.2) * speed) % 900) - 60;
    return {
      x: (i * 271) % W + Math.sin(t * 3 + i) * 26,
      y: yy,
      r: (t * 160 + i * 47) % 360,
      c: ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#ec4899"][i % 5],
    };
  });
  const notes = [0, 1, 2, 3].map((i) => ({
    x: 820 + i * 150 + Math.sin(t * 2.4 + i * 2) * 34,
    y: 430 - ((t * 62 + i * 88) % 300),
    o: dance * (1 - ((t * 62 + i * 88) % 300) / 300),
  }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#7dd3fc", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <Audio src={staticFile("cartoon/music-2d.wav")} volume={0.85} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="62%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#fef9c3" />
          </linearGradient>
          <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#16a34a" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#sky)" />
        {/* sun */}
        <g transform={`translate(1720 158) rotate(${t * 6})`}>
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={0} y1={-92} x2={0} y2={-128} stroke="#fbbf24" strokeWidth={13} strokeLinecap="round" transform={`rotate(${i * 30})`} />
          ))}
        </g>
        <circle cx={1720} cy={158} r={82} fill="#fde047" stroke="#f59e0b" strokeWidth={8} />
        <circle cx={1692} cy={146} r={9} fill="#92400e" />
        <circle cx={1748} cy={146} r={9} fill="#92400e" />
        <path d="M1688 178 Q1720 204 1752 178" stroke="#92400e" strokeWidth={7} fill="none" strokeLinecap="round" />
        {/* clouds */}
        {[0, 1, 2, 3].map((i) => {
          const cx = ((i * 560 + t * (22 + i * 7)) % 2300) - 220;
          const cy = 110 + i * 74;
          return (
            <g key={i} fill="#ffffff" opacity={0.94}>
              <ellipse cx={cx} cy={cy} rx={118} ry={42} />
              <ellipse cx={cx - 66} cy={cy + 12} rx={74} ry={32} />
              <ellipse cx={cx + 70} cy={cy + 10} rx={80} ry={34} />
            </g>
          );
        })}
        {/* birds */}
        {[0, 1, 2].map((i) => {
          const bx = ((t * 95 + i * 420) % 2250) - 160;
          const by = 215 + i * 58 + Math.sin(t * 3 + i) * 16;
          const flap = Math.sin(t * 14 + i * 2) * 17;
          return (
            <path key={i} d={`M${bx - 34} ${by + flap} Q${bx} ${by - 18} ${bx} ${by} Q${bx} ${by - 18} ${bx + 34} ${by + flap}`}
              stroke="#1e3a5f" strokeWidth={7} fill="none" strokeLinecap="round" />
          );
        })}
        {/* hills + trees (parallax) */}
        <g transform={`translate(${-parallax * 0.5} 0)`}>
          <ellipse cx={260} cy={800} rx={620} ry={250} fill="#86efac" />
          <ellipse cx={1180} cy={820} rx={760} ry={285} fill="#6ee7a0" />
          <ellipse cx={1980} cy={800} rx={620} ry={250} fill="#86efac" />
        </g>
        <rect y={GROUND - 62} width={W} height={H - GROUND + 62} fill="url(#grass)" />
        <path d={`M0 ${GROUND + 78} Q960 ${GROUND + 18} ${W} ${GROUND + 84} L${W} ${H} L0 ${H}Z`} fill="#fde68a" opacity={0.85} />
        <g transform={`translate(${-parallax} 0)`}>
          {[120, 430, 1580, 1840].map((tx, i) => (
            <g key={tx} transform={`translate(${tx} ${GROUND - 30}) rotate(${Math.sin(t * 1.6 + i * 2) * 1.6} 0 0)`}>
              <rect x={-17} y={-190} width={34} height={190} rx={14} fill="#92400e" />
              <circle cx={0} cy={-300} r={118} fill="#15803d" />
              <circle cx={-86} cy={-238} r={82} fill="#16a34a" />
              <circle cx={88} cy={-240} r={86} fill="#22c55e" />
              {[-52, 18, 66, -8].map((ax, j) => (
                <circle key={j} cx={ax} cy={-300 + (j % 3) * 52} r={13} fill="#ef4444" />
              ))}
            </g>
          ))}
          {/* house */}
          <g transform={`translate(1430 ${GROUND - 36})`}>
            <rect x={-130} y={-210} width={260} height={210} rx={12} fill="#fef3c7" stroke="#d97706" strokeWidth={6} />
            <path d="M-162 -206 L0 -330 L162 -206Z" fill="#dc2626" />
            <rect x={-36} y={-128} width={72} height={128} rx={30} fill="#92400e" />
            <circle cx={20} cy={-62} r={7} fill="#fbbf24" />
            <rect x={-108} y={-168} width={58} height={58} rx={9} fill="#7dd3fc" stroke="#92400e" strokeWidth={6} />
            <rect x={52} y={-168} width={58} height={58} rx={9} fill="#7dd3fc" stroke="#92400e" strokeWidth={6} />
          </g>
        </g>
        {/* flowers */}
        {Array.from({ length: 42 }).map((_, i) => {
          const fx = (i * 173) % W;
          const fy = GROUND + 26 + ((i * 61) % 150);
          const sway = Math.sin(t * 3 + i) * 5;
          return (
            <g key={i} transform={`translate(${fx + sway} ${fy})`}>
              <line x1={0} y1={0} x2={0} y2={-24} stroke="#15803d" strokeWidth={5} />
              {[0, 72, 144, 216, 288].map((a) => (
                <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 11} cy={-30 + Math.sin((a * Math.PI) / 180) * 11} r={9}
                  fill={["#ec4899", "#f59e0b", "#a855f7", "#ffffff"][i % 4]} />
              ))}
              <circle cx={0} cy={-30} r={7} fill="#fde047" />
            </g>
          );
        })}
        {/* ball */}
        {t > 5.8 && (
          <g transform={`translate(${ballX} ${ballY}) scale(1 ${ballSquash})`}>
            <circle r={46} fill="#ef4444" />
            <path d="M-46 0 Q0 -34 46 0 Q0 34 -46 0Z" fill="#ffffff" />
            <circle cx={-15} cy={-18} r={11} fill="#fecaca" />
          </g>
        )}
        <Cat x={catX} y={GROUND + 42} t={t} run={clamp01(moving)} dance={dance} sit={sit} />
        <Boy x={boyX} y={GROUND + 48} legSwing={legSwing} armSwing={-legSwing * 0.8}
          wave={clamp01(wave)} dance={dance} t={t} talking={talking} />
        {/* butterflies */}
        {[0, 1].map((i) => {
          const bx = 520 + i * 760 + Math.sin(t * 0.9 + i * 3) * 190;
          const by = 560 + Math.cos(t * 1.7 + i * 2) * 85;
          const flap = 0.35 + Math.abs(Math.sin(t * 16 + i)) * 0.65;
          return (
            <g key={i} transform={`translate(${bx} ${by}) scale(${flap} 1)`}>
              <ellipse cx={-24} cy={-12} rx={27} ry={17} fill={i ? "#a855f7" : "#ec4899"} transform="rotate(-28)" />
              <ellipse cx={24} cy={-12} rx={27} ry={17} fill={i ? "#c084fc" : "#f9a8d4"} transform="rotate(28)" />
              <ellipse cx={0} cy={0} rx={7} ry={24} fill="#292524" />
            </g>
          );
        })}
        {/* music notes + confetti */}
        {notes.map((n, i) => (
          <text key={i} x={n.x} y={n.y} fontSize={74} fill="#7c3aed" opacity={n.o} fontWeight={700}>♪</text>
        ))}
        {dance > 0.05 && confetti.map((c, i) => (
          <rect key={i} x={c.x} y={c.y} width={17} height={10} rx={3} fill={c.c}
            opacity={dance} transform={`rotate(${c.r} ${c.x} ${c.y})`} />
        ))}
      </svg>

      {/* speech bubble */}
      <div style={{
        position: "absolute", left: 760, top: 205, width: 560, padding: "26px 34px",
        backgroundColor: "#ffffff", borderRadius: 42, border: "6px solid #164e63",
        fontSize: 44, fontWeight: 700, color: "#164e63", textAlign: "center",
        opacity: talking, transform: `scale(${0.85 + talking * 0.15})`,
      }}>
        Namaste! Main Chintu hoon! 🙏
      </div>
      {/* badge + caption */}
      <div style={{
        position: "absolute", left: 44, top: 38, padding: "14px 26px", borderRadius: 999,
        backgroundColor: "rgba(8,47,73,0.82)", color: "#fff", fontSize: 34, fontWeight: 800, letterSpacing: 1,
      }}>
        2D CARTOON • NO FLOW
      </div>
      <div style={{
        position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center",
      }}>
        <div style={{
          padding: "16px 38px", borderRadius: 22, backgroundColor: "rgba(0,0,0,0.62)",
          color: "#fff", fontSize: 42, fontWeight: 700,
        }}>
          {captionFor(t)}
        </div>
      </div>
      {/* end title */}
      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "flex-start", paddingTop: 120,
        opacity: window01(t, 13.4, 15.2, 0.5), pointerEvents: "none",
      }}>
        <div style={{ fontSize: 104, fontWeight: 900, color: "#ffffff", textShadow: "0 6px 0 #0369a1, 0 14px 34px rgba(0,0,0,0.35)" }}>
          चिंटू और बिल्ली
        </div>
        <div style={{ fontSize: 44, fontWeight: 700, color: "#fef9c3", textShadow: "0 3px 12px rgba(0,0,0,0.5)" }}>
          Chintu &amp; Billi — 2D Cartoon
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Cartoon2DComposition: React.FC = () => (
  <Composition
    id="Cartoon2D"
    component={Cartoon2DScene}
    durationInFrames={CARTOON_FRAMES}
    fps={CARTOON_FPS}
    width={W}
    height={H}
  />
);
