import { AbsoluteFill, useCurrentFrame, useVideoConfig, Audio, staticFile } from "remotion";
import { track, CHINTU, BILLI, PARK } from "./cartoonShared";

export const ChintuCharacter: React.FC<{
  t: number;
  x: number;
  y: number;
  armAngle: number;
  mouthOpen: number;
}> = ({ t, x, y, armAngle, mouthOpen }) => {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 200, height: 400 }}>
      {/* Legs */}
      <div style={{ position: "absolute", left: 40, top: 250, width: 30, height: 100, background: CHINTU.pants }} />
      <div style={{ position: "absolute", left: 130, top: 250, width: 30, height: 100, background: CHINTU.pants }} />
      {/* Body */}
      <div style={{ position: "absolute", left: 30, top: 120, width: 140, height: 140, background: CHINTU.shirt, borderRadius: 20 }} />
      {/* Arms */}
      <div style={{ 
        position: "absolute", 
        left: 0, top: 130, width: 30, height: 100, 
        background: CHINTU.shirt, 
        transformOrigin: "top center",
        rotate: `${armAngle}deg`
      }} />
      {/* Head */}
      <div style={{ position: "absolute", left: 50, top: 20, width: 100, height: 100, background: CHINTU.skin, borderRadius: "50%" }}>
        {/* Hair */}
        <div style={{ position: "absolute", left: 0, top: 0, width: 100, height: 40, background: CHINTU.hair, borderRadius: "50% 50% 0 0" }} />
        {/* Eyes */}
        <div style={{ position: "absolute", left: 25, top: 40, width: 10, height: 10, background: CHINTU.eye, borderRadius: "50%" }} />
        <div style={{ position: "absolute", left: 65, top: 40, width: 10, height: 10, background: CHINTU.eye, borderRadius: "50%" }} />
        {/* Mouth */}
        <div style={{ 
          position: "absolute", left: 40, top: 70, width: 20, height: 10 * mouthOpen, 
          background: CHINTU.mouth, borderRadius: "0 0 10px 10px" 
        }} />
      </div>
    </div>
  );
};

export const BilliCharacter: React.FC<{
  t: number;
  x: number;
  y: number;
  tailAngle: number;
}> = ({ t, x, y, tailAngle }) => {
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 150, height: 100 }}>
      {/* Body */}
      <div style={{ position: "absolute", left: 30, top: 30, width: 90, height: 60, background: BILLI.fur, borderRadius: 30 }} />
      {/* Head */}
      <div style={{ position: "absolute", left: 90, top: 10, width: 50, height: 50, background: BILLI.fur, borderRadius: "50%" }}>
        <div style={{ position: "absolute", left: 10, top: 15, width: 8, height: 8, background: BILLI.eye, borderRadius: "50%" }} />
        <div style={{ position: "absolute", left: 32, top: 15, width: 8, height: 8, background: BILLI.eye, borderRadius: "50%" }} />
      </div>
      {/* Tail */}
      <div style={{ 
        position: "absolute", 
        left: 10, top: 40, width: 40, height: 10, 
        background: BILLI.fur, 
        transformOrigin: "right center",
        rotate: `${tailAngle}deg`
      }} />
    </div>
  );
};

export const Background: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${PARK.skyTop}, ${PARK.skyBottom})` }}>
      {/* Path */}
      <div style={{ position: "absolute", bottom: 0, width: "100%", height: 300, background: PARK.path }} />
      {/* Grass */}
      <div style={{ position: "absolute", bottom: 0, width: "100%", height: 100, background: PARK.grass }} />
      {/* Sun */}
      <div style={{ position: "absolute", right: 100, top: 100, width: 100, height: 100, background: PARK.sun, borderRadius: "50%" }} />
    </AbsoluteFill>
  );
};

export const SampleComponent: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const chintuX = track(t, [[0, 200], [5, 400], [10, 200], [15, 600], [57, 1000]]);
  const chintuArm = track(t, [[0, 0], [2, -20], [4, 0], [6, -40], [8, 0]]);
  const mouth = (Math.sin(t * 15) + 1) / 2; // Simple talk animation

  const billiX = chintuX - 150;
  const tail = Math.sin(t * 10) * 20;

  return (
    <AbsoluteFill style={{ backgroundColor: "white" }}>
      <Background />
      <BilliCharacter t={t} x={billiX} y={800} tailAngle={tail} />
      <ChintuCharacter t={t} x={chintuX} y={600} armAngle={chintuArm} mouthOpen={mouth} />
      
      <Audio src={staticFile("voice.mp3")} />
      
      {/* Captions Overlay */}
      <div style={{ 
        position: "absolute", bottom: 100, width: "100%", textAlign: "center", 
        fontSize: 40, color: "white", textShadow: "2px 2px 4px black", fontFamily: "sans-serif" 
      }}>
        {/* Simple logic: text changes every few seconds for the demo */}
        {t < 5 ? "It is a bright morning in the park." : 
         t < 10 ? "The sun is up, and the birds are singing." :
         t < 15 ? "Chintu is eight years old, and he loves his cat, Billi." :
         "That is a perfect day."}
      </div>
    </AbsoluteFill>
  );
};
