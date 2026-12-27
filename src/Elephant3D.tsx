import React from "react";
import { AbsoluteFill, Composition, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

const W = 1920;
const H = 1080;
const FPS = 24;
const DUR = 15;

const Elephant3D: React.FC<{ t: number }> = ({ t }) => {
  const walk = Math.sin(t * 4);
  const trunk = Math.sin(t * 2) * 0.4;
  return (
    <group position={[0, 0, 0]} rotation={[0, Math.sin(t * 0.6) * 0.2, 0]}>
      {/* body */}
      <mesh position={[0, 1.6, 0]} castShadow>
        <sphereGeometry args={[1.3, 32, 24]} />
        <meshStandardMaterial color="#9aa0a6" roughness={0.7} />
      </mesh>
      {/* legs */}
      {[-0.7, 0.7].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.55, 0.5]} castShadow rotation={[walk * 0.3, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.18, 1.1, 12]} />
            <meshStandardMaterial color="#7a8086" roughness={0.8} />
          </mesh>
          <mesh position={[x, 0.55, -0.5]} castShadow rotation={[-walk * 0.3, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.18, 1.1, 12]} />
            <meshStandardMaterial color="#7a8086" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* head */}
      <mesh position={[-1.5, 2.4, 0]} castShadow>
        <sphereGeometry args={[0.85, 28, 22]} />
        <meshStandardMaterial color="#9aa0a6" roughness={0.7} />
      </mesh>
      {/* ears */}
      <mesh position={[-1.9, 2.7, 0.9]} rotation={[0, 0.3, 0]} castShadow>
        <circleGeometry args={[0.7, 24]} />
        <meshStandardMaterial color="#7a8086" side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      <mesh position={[-1.9, 2.7, -0.9]} rotation={[0, -0.3, 0]} castShadow>
        <circleGeometry args={[0.7, 24]} />
        <meshStandardMaterial color="#7a8086" side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      {/* trunk */}
      <mesh position={[-2.2, 1.9, 0]} rotation={[0, 0, -0.6 + trunk]}>
        <cylinderGeometry args={[0.18, 0.12, 1.6, 12]} />
        <meshStandardMaterial color="#9aa0a6" roughness={0.7} />
      </mesh>
      {/* tusks */}
      <mesh position={[-2.0, 1.9, 0.35]} rotation={[0, 0, -1.2]}>
        <cylinderGeometry args={[0.05, 0.02, 0.6, 8]} />
        <meshStandardMaterial color="#f6f1cf" roughness={0.4} />
      </mesh>
      <mesh position={[-2.0, 1.9, -0.35]} rotation={[0, 0, -1.2]}>
        <cylinderGeometry args={[0.05, 0.02, 0.6, 8]} />
        <meshStandardMaterial color="#f6f1cf" roughness={0.4} />
      </mesh>
      {/* eyes */}
      <mesh position={[-2.1, 2.6, 0.35]}>
        <sphereGeometry args={[0.09, 12, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
      </mesh>
      <mesh position={[-2.1, 2.6, -0.35]}>
        <sphereGeometry args={[0.09, 12, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.3} />
      </mesh>
    </group>
  );
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ backgroundColor: "#d8c088" }}>
      <ThreeCanvas
        width={W}
        height={H}
        shadows
        camera={{ fov: 40, near: 0.1, far: 100, position: [8, 5, 8] }}
      >
        <color attach="background" args={["#87ceeb"]} />
        <fog attach="fog" args={["#d8c088", 12, 30]} />
        <ambientLight intensity={0.6} />
        <hemisphereLight args={["#fff6c8", "#7a9a3a", 0.7]} />
        <directionalLight
          position={[6, 10, 6]}
          intensity={2.0}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[-8, 6, -4]} intensity={0.6} color="#ffd9a0" />
        <Environment preset="sunset" />
        <ContactShadows position={[0, 0.01, 0]} opacity={0.5} scale={20} blur={2} />
        {/* ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshStandardMaterial color="#c9a86a" roughness={1} />
        </mesh>
        <Elephant3D t={t} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const Elephant3DComposition: React.FC = () => (
  <Composition
    id="Elephant3D"
    component={Scene}
    durationInFrames={DUR * FPS}
    fps={FPS}
    width={W}
    height={H}
  />
);
