import React from 'react';
import {
  useCurrentFrame,
  useVideoConfig,
  AbsoluteFill,
  Audio,
  staticFile,
} from 'remotion';
import { CARTOON_FPS } from './cartoonShared';

/* Character sheet: fixed palette & proportions */
const PAL = {
  skyTop: '#4FB8FF',
  skyBottom: '#CDEBFF',
  sun: '#FFDE59',
  sunGlow: '#FFF3B0',
  cloud: '#FFFFFF',
  hillFar: '#8FD48B',
  hillNear: '#5CB85C',
  grass: '#4CAF50',
  grassLight: '#66BB6A',
  path: '#A5D6A7',
  pathEdge: '#7CB342',
  houseWall: '#FFF3C4',
  houseRoof: '#E57373',
  houseDoor: '#8D6E63',
  houseWindow: '#FFEB3B',
  trunk: '#795548',
  leaf: '#388E3C',
  leafLight: '#43A047',
  outline: '#20304C',
};

const BOY = {
  skin: '#FFD9B3',
  blush: '#FF9E80',
  hair: '#141414',
  shirt: '#FF7A2F',
  shirtDark: '#F4610E',
  pants: '#2E5FD6',
  shoe: '#263238',
  eye: '#111111',
  mouth: '#B71C1C',
};

const CAT = {
  fur: '#FFFFFF',
  furShade: '#E8E8E8',
  earIn: '#F8BBD0',
  nose: '#FF80AB',
  eye: '#212121',
  whisker: '#BDBDBD',
};

const OUTLINE = PAL.outline;
const SW = 4;

/* Boy: front-facing walk, waving + talking + blinking */
const Boy: React.FC<{ t: number }> = ({ t }) => {
  const phase = t * 4 * Math.PI; // 2 steps per second

  const bounce = Math.abs(Math.sin(phase * 2)) * 10;
  const sway = Math.sin(phase) * 3;

  // legs: alternating foot-lift + splay reads as a clear stride
  const sinP = Math.sin(phase);
  const frontLift = Math.max(0, sinP) * 12;
  const backLift = Math.max(0, -sinP) * 12;
  const frontRot = sinP * 20;
  const backRot = -sinP * 20;

  const wave = Math.sin(t * 5) * 14;
  const armSwing = Math.sin(phase + Math.PI / 2) * 12;

  const blinkCycle = t % 1.8;
  const eyeOpen = blinkCycle < 0.12 ? 0.08 : 1;

  const talk = (Math.sin(t * 10) + 1) / 2;

  return (
    <g transform={`translate(${sway} ${-bounce})`}>
      {/* BACK LEG */}
      <g
        style={{ transformOrigin: '505px 940px' }}
        transform={`translate(0px, ${-backLift}px) rotate(${backRot}deg)`}
      >
        <rect x={492} y={935} width={26} height={80} rx={13} fill={BOY.pants} stroke={OUTLINE} strokeWidth={SW} />
        <rect x={488} y={1005} width={40} height={16} rx={8} fill="#C62828" stroke={OUTLINE} strokeWidth={SW} />
        <rect x={488} y={1014} width={40} height={7} rx={3.5} fill="#ECEFF1" stroke={OUTLINE} strokeWidth={2} />
        <line x1={498} y1={1009} x2={518} y2={1009} stroke="#ECEFF1" strokeWidth={3} strokeLinecap="round" />
      </g>

      {/* BACK ARM (idle swing) */}
      <g style={{ transformOrigin: '498px 838px' }} transform={`rotate(${-armSwing}deg)`}>
        <rect x={486} y={830} width={24} height={86} rx={12} fill={BOY.shirt} stroke={OUTLINE} strokeWidth={SW} />
        <circle cx={498} cy={916} r={13} fill={BOY.skin} stroke={OUTLINE} strokeWidth={SW} />
      </g>

      {/* FRONT LEG */}
      <g
        style={{ transformOrigin: '575px 940px' }}
        transform={`translate(0px, ${-frontLift}px) rotate(${frontRot}deg)`}
      >
        <rect x={562} y={935} width={26} height={80} rx={13} fill={BOY.pants} stroke={OUTLINE} strokeWidth={SW} />
        <rect x={558} y={1005} width={40} height={16} rx={8} fill="#C62828" stroke={OUTLINE} strokeWidth={SW} />
        <rect x={558} y={1014} width={40} height={7} rx={3.5} fill="#ECEFF1" stroke={OUTLINE} strokeWidth={2} />
        <line x1={568} y1={1009} x2={588} y2={1009} stroke="#ECEFF1" strokeWidth={3} strokeLinecap="round" />
      </g>

      {/* TORSO */}
      <rect x={480} y={830} width={120} height={120} rx={28} fill={BOY.shirt} stroke={OUTLINE} strokeWidth={SW} />
      <path d="M 480 852 Q 540 838 600 852" fill="none" stroke={BOY.shirtDark} strokeWidth={5} strokeLinecap="round" />
      <circle cx={540} cy={878} r={5} fill="#FFF3E0" stroke={OUTLINE} strokeWidth={2} />
      <circle cx={540} cy={906} r={5} fill="#FFF3E0" stroke={OUTLINE} strokeWidth={2} />
      <circle cx={540} cy={934} r={5} fill="#FFF3E0" stroke={OUTLINE} strokeWidth={2} />

      {/* WAVING ARM (raised) */}
      <g style={{ transformOrigin: '592px 842px' }} transform={`rotate(${40 + wave}deg)`}>
        <rect x={582} y={756} width={24} height={96} rx={12} fill={BOY.shirt} stroke={OUTLINE} strokeWidth={SW} />
        <circle cx={594} cy={752} r={14} fill={BOY.skin} stroke={OUTLINE} strokeWidth={SW} />
      </g>

      {/* HEAD */}
      <g style={{ transformOrigin: '540px 838px' }} transform={`rotate(${sway * 0.6}deg)`}>
        {/* neck */}
        <rect x={524} y={818} width={32} height={30} rx={9} fill={BOY.skin} stroke={OUTLINE} strokeWidth={SW} />
        {/* ears (behind face) */}
        <ellipse cx={480} cy={774} rx={11} ry={14} fill={BOY.skin} stroke={OUTLINE} strokeWidth={3.5} />
        <ellipse cx={600} cy={774} rx={11} ry={14} fill={BOY.skin} stroke={OUTLINE} strokeWidth={3.5} />
        {/* back hair layer */}
        <path d="M 478 772 Q 468 698 540 694 Q 612 698 602 772 Q 606 800 592 806 L 488 806 Q 474 800 478 772 Z" fill={BOY.hair} />
        {/* face */}
        <circle cx={540} cy={770} r={62} fill={BOY.skin} stroke={OUTLINE} strokeWidth={SW} />
        {/* bangs / fringe */}
        <path
          d="M 478 758
             Q 472 700 540 696
             Q 608 700 602 758
             Q 596 734 578 730
             Q 566 746 552 736
             Q 540 748 528 736
             Q 514 746 502 730
             Q 484 734 478 758 Z"
          fill={BOY.hair}
          stroke={OUTLINE}
          strokeWidth={3.5}
          strokeLinejoin="round"
        />
        {/* side locks */}
        <path d="M 480 748 Q 468 774 482 800 Q 494 788 488 764 Z" fill={BOY.hair} stroke={OUTLINE} strokeWidth={3} />
        <path d="M 600 748 Q 612 774 598 800 Q 586 788 592 764 Z" fill={BOY.hair} stroke={OUTLINE} strokeWidth={3} />
        {/* blush */}
        <ellipse cx={497} cy={786} rx={10} ry={6} fill={BOY.blush} opacity={0.7} />
        <ellipse cx={583} cy={786} rx={10} ry={6} fill={BOY.blush} opacity={0.7} />
        {/* eyebrows */}
        <path d="M 500 748 Q 512 740 526 746" fill="none" stroke={BOY.hair} strokeWidth={4} strokeLinecap="round" />
        <path d="M 554 746 Q 568 740 580 748" fill="none" stroke={BOY.hair} strokeWidth={4} strokeLinecap="round" />
        {/* eyes: white + iris + pupil + glint (blink) */}
        <g style={{ transformOrigin: '540px 770px' }} transform={`scale(1 ${eyeOpen})`}>
          <ellipse cx={514} cy={770} rx={10} ry={12} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.5} />
          <ellipse cx={566} cy={770} rx={10} ry={12} fill="#ffffff" stroke={OUTLINE} strokeWidth={2.5} />
          <circle cx={514} cy={772} r={5.5} fill="#5D4037" />
          <circle cx={566} cy={772} r={5.5} fill="#5D4037" />
          <circle cx={514} cy={772} r={2.8} fill="#111111" />
          <circle cx={566} cy={772} r={2.8} fill="#111111" />
          <circle cx={516.5} cy={769.5} r={1.8} fill="#ffffff" />
          <circle cx={568.5} cy={769.5} r={1.8} fill="#ffffff" />
        </g>
        {eyeOpen < 0.5 && (
          <>
            <line x1={505} y1={770} x2={523} y2={770} stroke={BOY.eye} strokeWidth={3} strokeLinecap="round" />
            <line x1={557} y1={770} x2={575} y2={770} stroke={BOY.eye} strokeWidth={3} strokeLinecap="round" />
          </>
        )}
        {/* nose */}
        <path d="M 535 782 Q 540 788 545 782" fill="none" stroke="#E8A87C" strokeWidth={3.5} strokeLinecap="round" />
        {/* smiling talking mouth with teeth + tongue */}
        <g style={{ transformOrigin: '540px 800px' }} transform={`scale(1 ${0.35 + talk * 0.65})`}>
          <path
            d={`M 514 798 Q 540 ${830 + talk * 6} 566 798 Z`}
            fill={BOY.mouth}
            stroke={OUTLINE}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <rect x={522} y={798} width={36} height={7 + talk * 4} rx={3} fill="#ffffff" />
          <ellipse cx={540} cy={822 + talk * 4} rx={11} ry={6} fill="#E57373" />
        </g>
      </g>
    </g>
  );
};
/* White cat: side view, facing left, trotting while looking up at the boy */
const Cat: React.FC<{ t: number }> = ({ t }) => {
  const phase = t * 4 * Math.PI; // same pace as boy
  const bounce = Math.abs(Math.sin(phase * 2)) * 5;

  // Diagonal gait: (front-near + back-far) vs (back-near + front-far)
  const gaitSin = Math.sin(phase);
  const gaitRot = gaitSin * 16;
  const liftA = Math.max(0, gaitSin) * 7;
  const liftB = Math.max(0, -gaitSin) * 7;

  // tail wag
  const tail = Math.sin(t * 3.2) * 10;
  // occasional ear twitch
  const twitch = t % 2.6 < 0.15 ? -8 : 0;
  // head tilted up toward the boy (up-left)
  const headTilt = -18;

  return (
    <g transform={`translate(0 ${-bounce})`}>
      {/* FAR LEGS (shaded, behind body) */}
      <g style={{ transformOrigin: '676px 968px' }} transform={`translate(0px, ${-liftB}px) rotate(${-gaitRot}deg)`}>
        <rect x={670} y={964} width={11} height={34} rx={5.5} fill={CAT.furShade} stroke={OUTLINE} strokeWidth={2.5} />
      </g>
      <g style={{ transformOrigin: '734px 968px' }} transform={`translate(0px, ${-liftA}px) rotate(${gaitRot}deg)`}>
        <rect x={728} y={964} width={11} height={34} rx={5.5} fill={CAT.furShade} stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* TAIL (swishes up on the open right side) */}
      <g style={{ transformOrigin: '746px 946px' }} transform={`rotate(${tail}deg)`}>
        <path
          d="M 746 946 Q 784 918 778 870"
          fill="none"
          stroke={CAT.fur}
          strokeWidth={14}
          strokeLinecap="round"
        />
        <circle cx={778} cy={870} r={8} fill={CAT.furShade} />
      </g>

      {/* BODY (horizontal cat silhouette) */}
      <ellipse cx={702} cy={960} rx={48} ry={28} fill={CAT.fur} stroke={OUTLINE} strokeWidth={SW} />
      {/* chest rising to the neck */}
      <ellipse cx={664} cy={942} rx={20} ry={22} fill={CAT.fur} stroke={OUTLINE} strokeWidth={3} />
      {/* belly shading */}
      <ellipse cx={706} cy={972} rx={26} ry={12} fill={CAT.furShade} opacity={0.55} />

      {/* NEAR LEGS (white, in front) */}
      <g style={{ transformOrigin: '664px 972px' }} transform={`translate(0px, ${-liftA}px) rotate(${gaitRot}deg)`}>
        <rect x={658} y={968} width={12} height={34} rx={6} fill={CAT.fur} stroke={OUTLINE} strokeWidth={3} />
        <ellipse cx={664} cy={1008} rx={8} ry={5} fill={CAT.fur} stroke={OUTLINE} strokeWidth={2.5} />
      </g>
      <g style={{ transformOrigin: '726px 972px' }} transform={`translate(0px, ${-liftB}px) rotate(${-gaitRot}deg)`}>
        <rect x={720} y={968} width={12} height={34} rx={6} fill={CAT.fur} stroke={OUTLINE} strokeWidth={3} />
        <ellipse cx={726} cy={1008} rx={8} ry={5} fill={CAT.fur} stroke={OUTLINE} strokeWidth={2.5} />
      </g>

      {/* HEAD (looking up-left at the boy) */}
      <g style={{ transformOrigin: '664px 928px' }} transform={`rotate(${headTilt + twitch * 0.2}deg)`}>
        <circle cx={648} cy={896} r={30} fill={CAT.fur} stroke={OUTLINE} strokeWidth={SW} />
        {/* ears */}
        <g style={{ transformOrigin: '630px 872px' }} transform={`rotate(${twitch}deg)`}>
          <polygon points="626,878 614,842 644,868" fill={CAT.fur} stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
          <polygon points="627,872 620,852 636,866" fill={CAT.earIn} />
        </g>
        <g style={{ transformOrigin: '670px 868px' }} transform={`rotate(${-twitch}deg)`}>
          <polygon points="672,872 688,840 654,862" fill={CAT.fur} stroke={OUTLINE} strokeWidth={3} strokeLinejoin="round" />
          <polygon points="668,866 678,848 658,860" fill={CAT.earIn} />
        </g>
        {/* big green eye (looking up) */}
        <ellipse cx={634} cy={890} rx={6.5} ry={7.5} fill="#7CB342" stroke={OUTLINE} strokeWidth={2} />
        <ellipse cx={634} cy={890} rx={2.4} ry={4.5} fill="#111111" />
        <circle cx={636} cy={887} r={1.6} fill="#ffffff" />
        {/* nose at the snout tip */}
        <polygon points="614,900 624,898 619,907" fill={CAT.nose} />
        {/* mouth */}
        <path d="M 619 907 Q 623 913 629 911" fill="none" stroke={OUTLINE} strokeWidth={2.5} strokeLinecap="round" />
        {/* whiskers */}
        <line x1={616} y1={906} x2={588} y2={900} stroke={CAT.whisker} strokeWidth={2} strokeLinecap="round" />
        <line x1={616} y1={910} x2={586} y2={910} stroke={CAT.whisker} strokeWidth={2} strokeLinecap="round" />
        <line x1={616} y1={914} x2={590} y2={922} stroke={CAT.whisker} strokeWidth={2} strokeLinecap="round" />
        {/* cheek fluff */}
        <path d="M 660 912 L 672 918 L 660 924" fill="none" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />
      </g>
    </g>
  );
};
/* Background: sun, clouds, parallax hills / house / trees / path */
const wrapX = (v: number, period: number) => ((v % period) + period) % period;

const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.97}>
    <ellipse cx={0} cy={0} rx={90} ry={40} fill={PAL.cloud} />
    <ellipse cx={-60} cy={14} rx={55} ry={32} fill={PAL.cloud} />
    <ellipse cx={60} cy={16} rx={60} ry={34} fill={PAL.cloud} />
    <ellipse cx={0} cy={-24} rx={48} ry={30} fill={PAL.cloud} />
    <ellipse cx={36} cy={-10} rx={38} ry={26} fill={PAL.cloud} />
    <ellipse cx={-20} cy={-14} rx={34} ry={22} fill={PAL.cloud} />
    {/* soft highlight */}
    <ellipse cx={-14} cy={-18} rx={30} ry={12} fill="#F4FAFF" />
  </g>
);

const Tree: React.FC<{ x: number; s: number }> = ({ x, s }) => (
  <g transform={`translate(${x} ${640 + (1 - s) * 120}) scale(${s})`}>
    <ellipse cx={0} cy={192} rx={80} ry={14} fill="#1B4332" opacity={0.12} />
    <rect x={-14} y={40} width={28} height={150} rx={12} fill={PAL.trunk} stroke={OUTLINE} strokeWidth={SW} />
    {/* trunk branches */}
    <path d="M 0 96 Q -22 84 -38 66" fill="none" stroke={PAL.trunk} strokeWidth={10} strokeLinecap="round" />
    <path d="M 0 80 Q 20 66 36 50" fill="none" stroke={PAL.trunk} strokeWidth={9} strokeLinecap="round" />
    <circle cx={0} cy={0} r={72} fill={PAL.leaf} stroke={OUTLINE} strokeWidth={SW} />
    <circle cx={-46} cy={-30} r={52} fill={PAL.leafLight} stroke={OUTLINE} strokeWidth={SW} />
    <circle cx={46} cy={-30} r={52} fill={PAL.leaf} stroke={OUTLINE} strokeWidth={SW} />
    <circle cx={0} cy={-52} r={46} fill={PAL.leafLight} stroke={OUTLINE} strokeWidth={SW} />
    {/* light dapple highlight */}
    <circle cx={-20} cy={-44} r={22} fill="#81C784" opacity={0.7} />
    <circle cx={26} cy={-16} r={16} fill="#81C784" opacity={0.55} />
    {/* fruit */}
    <circle cx={-30} cy={-18} r={8} fill="#E53935" stroke={OUTLINE} strokeWidth={2.5} />
    <circle cx={26} cy={-38} r={8} fill="#E53935" stroke={OUTLINE} strokeWidth={2.5} />
    <circle cx={8} cy={10} r={8} fill="#FF7043" stroke={OUTLINE} strokeWidth={2.5} />
  </g>
);

const Butterfly: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  // slow curved wander (drift + bob)
  const bx = 430 + i * 700 + Math.sin(t * 0.7 + i * 2.2) * 210;
  const by = 430 + i * 130 + Math.cos(t * 1.25 + i * 1.9) * 85;
  // bank into the direction of travel
  const vx = Math.cos(t * 0.7 + i * 2.2) * 0.7 * 210;
  const bank = Math.max(-16, Math.min(16, vx * 0.11));
  // fast wing flap (wings fold toward the body)
  const flap = 0.35 + Math.abs(Math.sin(t * 14 + i * 1.3)) * 0.65;
  const top = i % 2 ? "#a855f7" : "#ec4899";
  const bot = i % 2 ? "#c084fc" : "#f9a8d4";
  return (
    <g transform={`translate(${bx} ${by}) rotate(${bank})`}>
      <g transform={`scale(${flap} 1)`}>
        <ellipse cx={-14} cy={9} rx={15} ry={10} fill={bot} stroke={OUTLINE} strokeWidth={2} transform="rotate(-46 -14 9)" />
        <ellipse cx={14} cy={9} rx={15} ry={10} fill={bot} stroke={OUTLINE} strokeWidth={2} transform="rotate(46 14 9)" />
        <ellipse cx={-22} cy={-11} rx={24} ry={15} fill={top} stroke={OUTLINE} strokeWidth={2} transform="rotate(-22 -22 -11)" />
        <ellipse cx={22} cy={-11} rx={24} ry={15} fill={top} stroke={OUTLINE} strokeWidth={2} transform="rotate(22 22 -11)" />
        <circle cx={-27} cy={-13} r={3.5} fill="#fff7ed" opacity={0.85} />
        <circle cx={27} cy={-13} r={3.5} fill="#fff7ed" opacity={0.85} />
      </g>
      <ellipse cx={0} cy={0} rx={5} ry={16} fill={OUTLINE} />
      <path d="M -2 -15 Q -9 -25 -13 -29" stroke={OUTLINE} strokeWidth={2} fill="none" strokeLinecap="round" />
      <path d="M 2 -15 Q 9 -25 13 -29" stroke={OUTLINE} strokeWidth={2} fill="none" strokeLinecap="round" />
      <circle cx={-13} cy={-29} r={2.2} fill={OUTLINE} />
      <circle cx={13} cy={-29} r={2.2} fill={OUTLINE} />
    </g>
  );
};

const House: React.FC<{ x: number; t: number }> = ({ x, t }) => (
  <g transform={`translate(${x} 660)`}>
    {/* chimney smoke puffs */}
    {[0, 1, 2].map((i) => {
      const s = (t * 0.9 + i / 3) % 1;
      return (
        <circle
          key={i}
          cx={167 + s * 16}
          cy={-112 - s * 60}
          r={7 + s * 9}
          fill="#FFFFFF"
          opacity={0.75 * (1 - s)}
        />
      );
    })}
    <ellipse cx={110} cy={162} rx={150} ry={18} fill="#1B4332" opacity={0.12} />
    {/* doormat */}
    <ellipse cx={110} cy={162} rx={44} ry={9} fill="#8D6E63" opacity={0.5} />
    <rect x={0} y={0} width={220} height={160} rx={8} fill={PAL.houseWall} stroke={OUTLINE} strokeWidth={SW} />
    <polygon points="-24,0 244,0 110,-120" fill={PAL.houseRoof} stroke={OUTLINE} strokeWidth={SW} strokeLinejoin="round" />
    <rect x={150} y={-100} width={34} height={60} rx={4} fill={PAL.houseRoof} stroke={OUTLINE} strokeWidth={SW} />
    <rect x={144} y={-108} width={46} height={14} rx={4} fill="#8D6E63" stroke={OUTLINE} strokeWidth={3} />
    <rect x={80} y={60} width={60} height={100} rx={8} fill={PAL.houseDoor} stroke={OUTLINE} strokeWidth={SW} />
    <line x1={104} y1={60} x2={104} y2={160} stroke={OUTLINE} strokeWidth={2.5} opacity={0.5} />
    <line x1={80} y1={110} x2={140} y2={110} stroke={OUTLINE} strokeWidth={2.5} opacity={0.5} />
    <circle cx={130} cy={112} r={4} fill={PAL.houseWindow} />
    <rect x={24} y={40} width={44} height={44} rx={8} fill={PAL.houseWindow} stroke={OUTLINE} strokeWidth={SW} />
    <line x1={46} y1={40} x2={46} y2={84} stroke={OUTLINE} strokeWidth={3} />
    <line x1={24} y1={62} x2={68} y2={62} stroke={OUTLINE} strokeWidth={3} />
  </g>
);

const Background: React.FC<{ t: number }> = ({ t }) => {
  // parallax: far (slow) -> near (fast)
  const farShift = -wrapX(t * 24, 960);
  const midShift = -wrapX(t * 60, 1440);
  const nearShift = -wrapX(t * 140, 320);
  const cloudShift = t * 8;

  return (
    <g>
      <rect x={0} y={0} width={1920} height={1080} fill="url(#skyGrad)" />

      {/* smiling sun */}
      <g transform={`translate(1620 170) rotate(${Math.sin(t * 0.8) * 4})`}>
        <circle r={120} fill={PAL.sunGlow} opacity={0.5 + Math.sin(t * 2) * 0.12} />
        <circle r={80} fill={PAL.sun} stroke={OUTLINE} strokeWidth={SW} />
        <circle cx={-26} cy={-10} r={7} fill={OUTLINE} />
        <circle cx={26} cy={-10} r={7} fill={OUTLINE} />
        <circle cx={-28} cy={-13} r={2.5} fill="#ffffff" />
        <circle cx={24} cy={-13} r={2.5} fill="#ffffff" />
        <path d="M -30 16 Q 0 42 30 16" fill="none" stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={-42} cy={8} rx={9} ry={6} fill="#FF8A65" opacity={0.7} />
        <ellipse cx={42} cy={8} rx={9} ry={6} fill="#FF8A65" opacity={0.7} />
      </g>

      {/* gliding birds (wing flap + bob, not static) */}
      {[0, 1, 2].map((i) => {
        const bx = wrapX(240 + i * 700 - t * 46, 2200);
        const by = 240 + i * 60 + Math.sin(t * 1.4 + i) * 12;
        const flap = Math.sin(t * 9 + i * 1.6) * 12;
        return (
          <path
            key={i}
            d={`M ${bx - 30} ${by + flap} Q ${bx - 15} ${by - 16} ${bx} ${by} Q ${bx + 15} ${by - 16} ${bx + 30} ${by - flap}`}
            fill="none"
            stroke="#546E7A"
            strokeWidth={4.5}
            strokeLinecap="round"
          />
        );
      })}

      {/* clouds */}
      {[0, 1, 2, 3].map((i) => (
        <Cloud
          key={i}
          x={wrapX(200 + i * 520 - cloudShift, 1920 + 400)}
          y={120 + (i % 2) * 90}
          s={0.8 + (i % 3) * 0.25}
        />
      ))}

      {/* far rolling hills (slowest parallax) */}
      <g transform={`translate(${farShift} 0)`}>
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M ${i * 960} 1080 L ${i * 960} 720 Q ${i * 960 + 480} 540 ${i * 960 + 960} 720 L ${i * 960 + 960} 1080 Z`}
            fill="url(#hillGrad)"
          />
        ))}
      </g>

      {/* mid layer: house + trees */}
      <g transform={`translate(${midShift} 0)`}>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${i * 1440} 0)`}>
            <House x={300} t={t} />
            <Tree x={80} s={1} />
            <Tree x={700} s={0.85} />
            <Tree x={1150} s={1.1} />
            {/* bushes */}
            <g transform="translate(480 880)">
              <ellipse cx={0} cy={0} rx={54} ry={34} fill={PAL.leaf} stroke={OUTLINE} strokeWidth={3.5} />
              <ellipse cx={-30} cy={10} rx={30} ry={22} fill={PAL.leafLight} stroke={OUTLINE} strokeWidth={3} />
              <ellipse cx={30} cy={10} rx={30} ry={22} fill={PAL.leafLight} stroke={OUTLINE} strokeWidth={3} />
              <circle cx={-12} cy={-8} r={5} fill="#F48FB1" />
              <circle cx={18} cy={4} r={5} fill="#F48FB1" />
            </g>
            <g transform="translate(1380 900) scale(0.8)">
              <ellipse cx={0} cy={0} rx={54} ry={34} fill={PAL.leaf} stroke={OUTLINE} strokeWidth={3.5} />
              <ellipse cx={-30} cy={10} rx={30} ry={22} fill={PAL.leafLight} stroke={OUTLINE} strokeWidth={3} />
              <ellipse cx={30} cy={10} rx={30} ry={22} fill={PAL.leafLight} stroke={OUTLINE} strokeWidth={3} />
            </g>
          </g>
        ))}
      </g>

      {/* butterflies fluttering near the trees (curved wander + flap + bank) */}
      <Butterfly t={t} i={0} />
      <Butterfly t={t} i={1} />

      {/* near ground */}
      <rect x={0} y={880} width={1920} height={200} fill={PAL.grass} />
      <rect x={0} y={900} width={1920} height={110} fill={PAL.path} />
      <rect x={0} y={894} width={1920} height={8} fill={PAL.pathEdge} />
      <rect x={0} y={1006} width={1920} height={8} fill={PAL.pathEdge} />

      {/* foreground grass tufts (fastest parallax) */}
      <g transform={`translate(${nearShift} 0)`}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i} transform={`translate(${i * 320 + 60} 1040)`}>
            <path d="M 0 0 Q -6 -34 -18 -44" fill="none" stroke={PAL.grassLight} strokeWidth={7} strokeLinecap="round" />
            <path d="M 0 0 Q 0 -40 0 -52" fill="none" stroke={PAL.grassLight} strokeWidth={7} strokeLinecap="round" />
            <path d="M 0 0 Q 8 -34 20 -46" fill="none" stroke={PAL.grassLight} strokeWidth={7} strokeLinecap="round" />
            {/* flower with petals */}
            <line x1={34} y1={0} x2={34} y2={-24} stroke="#2E7D32" strokeWidth={3} />
            <ellipse cx={28} cy={-14} rx={5} ry={2.5} fill="#4CAF50" transform="rotate(-30 28 -14)" />
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse
                key={a}
                cx={34 + Math.cos((a * Math.PI) / 180) * 8}
                cy={-30 + Math.sin((a * Math.PI) / 180) * 8}
                rx={4.5}
                ry={6}
                fill="#F48FB1"
                transform={`rotate(${a} ${34 + Math.cos((a * Math.PI) / 180) * 8} ${-30 + Math.sin((a * Math.PI) / 180) * 8})`}
              />
            ))}
            <circle cx={34} cy={-30} r={4} fill={PAL.sun} />
            {/* second tiny flower */}
            <circle cx={62} cy={-10} r={3} fill="#CE93D8" />
            <circle cx={62} cy={-10} r={1.4} fill={PAL.sun} />
          </g>
        ))}
      </g>

      {/* soft ground shadows under the characters */}
      <ellipse cx={540} cy={1015} rx={90} ry={16} fill="#000000" opacity={0.12} />
      <ellipse cx={702} cy={1012} rx={64} ry={12} fill="#000000" opacity={0.12} />
    </g>
  );
};

/* Composition: 5s / 16:9 */
export const BoyCatWalk: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / CARTOON_FPS;

  return (
    <AbsoluteFill style={{ backgroundColor: PAL.skyBottom }}>
      <Audio src={staticFile('audio.wav')} />
      <svg
        width={width}
        height={height}
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={PAL.skyTop} />
            <stop offset="100%" stopColor={PAL.skyBottom} />
          </linearGradient>
          <linearGradient id="hillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A5E08F" />
            <stop offset="100%" stopColor="#6FBF63" />
          </linearGradient>
        </defs>

        <Background t={t} />
        <Cat t={t} />
        <Boy t={t} />
      </svg>
    </AbsoluteFill>
  );
};
