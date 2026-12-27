/**
 * RealismStudio — Vertical (9:16) Remotion + Three.js showcase composition
 * tying together the realism toolkit:
 *   HDRI Director  (env lighting + rotation + exposure)
 *   PBR materials  (roughness/metalness/normal/AO)
 *   Light Rig      (three-point / softbox / window area lights)
 *   CinematicCamera (handheld / dolly / crane / rack-focus + lens settings)
 *   ImperfectionMapper (dust / scratches / wear overlay)
 *   LensEffects    (vignette / grain / halation overlay)
 *
 * No on-screen captions — audio narration only (edge-tts).
 *
 * Render:
 *   npx remotion render RealismComposition out/realism.mp4 --width 1080 --height 1920
 *   node scripts/post-process.mjs out/realism.mp4 out/realism_film.mp4
 */
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  HdriDirector,
  createPbrMaterial,
  PbrMaterialLibrary,
  LightRig,
  CinematicCamera,
  ImperfectionMapper,
  LensEffects,
} from "./realism";

const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 30;

const concreteMat = PbrMaterialLibrary.concrete();
const heroBallMat = createPbrMaterial({
  name: "hero-ball",
  color: "#e03434",
  roughness: 0.35,
  metalness: 0.05,
});

const Ground = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial
        color={concreteMat.color}
        roughness={concreteMat.roughness}
        metalness={concreteMat.metalness}
      />
    </mesh>
  </group>
);

const HeroBall = () => {
  const mesh = React.useRef<THREE.Mesh>(null);
  const frame = useCurrentFrame();
  const t = frame / FPS;
  useFrame(() => {
    if (!mesh.current) return;
    const x = Math.sin(t * 1.5) * 3;
    const y = 0.45 + Math.abs(Math.sin(t * 4)) * 0.3;
    mesh.current.position.set(x, y, 0.5);
    mesh.current.rotation.y = t * 2;
  });
  return (
    <mesh ref={mesh} castShadow receiveShadow>
      <sphereGeometry args={[0.5, 32, 24]} />
      <meshStandardMaterial
        color={heroBallMat.color}
        roughness={heroBallMat.roughness}
        metalness={heroBallMat.metalness}
      />
    </mesh>
  );
};

const CameraRig = () => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  useFrame(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const r = 9 + Math.sin(t * 0.5) * 0.5;
    const ang = t * 0.15;
    camera.position.set(
      Math.sin(ang) * r,
      3.5 + Math.sin(t * 0.7) * 0.2,
      Math.cos(ang) * r
    );
    camera.lookAt(0, 1, 0);
    camera.position.x += (Math.random() - 0.5) * 0.01;
    camera.position.y += (Math.random() - 0.5) * 0.01;
    camera.updateMatrixWorld();
  });
  return null;
};

export const RealismComposition: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000000" }}>
    <ThreeCanvas
      width={WIDTH}
      height={HEIGHT}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      shadows
      camera={{ position: [0, 3.5, 9], fov: 45 }}
      style={{ width: WIDTH, height: HEIGHT }}
    >
      <HdriDirector preset="golden-hour-street" exposure={1.3} intensity={1.1} />
      <LightRig
        preset="three-point"
        keyIntensity={25}
        fillIntensity={9}
        backIntensity={12}
        colorTemp={3200}
        shadows
        shadowMapSize={2048}
      />
      <CinematicCamera
        preset="handheld"
        focalLength={35}
        aperture={2.8}
        sensorSize={[36, 24]}
        shakeIntensity={0.015}
        shakeSpeed={20}
      />
      <ImperfectionMapper intensity={0.2} dust={true} scratches={true} smudge={true} opacity={0.5} />
      <LensEffects vignette={0.5} grain={0.04} halation={0.1} />
      <Ground />
      <HeroBall />
      <CameraRig />
    </ThreeCanvas>
    <Audio src={staticFile("narration.mp3")} />
  </AbsoluteFill>
);
