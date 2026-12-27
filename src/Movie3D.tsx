import React from "react";
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { track, smooth, CHINTU, BILLI, PARK, CARTOON_FPS } from "./cartoonShared";

const C = { chintu: CHINTU, billi: BILLI, park: PARK };

/* ================= SKY DOME (day -> sunset) ================= */

const skyVert = `
varying vec3 vPos;
void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`;
const skyFrag = `
uniform float uSunset;
varying vec3 vPos;
void main(){
  float h = normalize(vPos).y * 0.5 + 0.5;
  vec3 dayTop = vec3(0.56,0.83,1.0);
  vec3 dayBot = vec3(0.90,0.97,1.0);
  vec3 sunTop = vec3(0.98,0.55,0.28);
  vec3 sunBot = vec3(1.0,0.82,0.5);
  vec3 top = mix(dayTop, sunTop, uSunset);
  vec3 bot = mix(dayBot, sunBot, uSunset);
  gl_FragColor = vec4(mix(bot, top, smoothstep(0.02,0.6,h)), 1.0);
}
`;

const Sky = () => {
  const matRef = React.useRef<THREE.ShaderMaterial>(null);
  const frame = useCurrentFrame();
  useFrame(() => {
    const t = frame / CARTOON_FPS;
    const k = smooth((t - 42) / 10); // 42s -> 52s sunset
    if (matRef.current) matRef.current.uniforms.uSunset.value = k;
  });
  return (
    <mesh>
      <sphereGeometry args={[60, 32, 16]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={skyVert}
        fragmentShader={skyFrag}
        uniforms={{ uSunset: { value: 0 } }}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
};

/* ================= LIGHTS (sunset shift) ================= */

const Lights = () => {
  const sunRef = React.useRef<THREE.DirectionalLight>(null);
  const ambRef = React.useRef<THREE.AmbientLight>(null);
  const frame = useCurrentFrame();
  useFrame(() => {
    const t = frame / CARTOON_FPS;
    const k = smooth((t - 42) / 10);
    if (sunRef.current) {
      sunRef.current.color.set(k > 0.5 ? "#ff8c3a" : "#fff2cf");
      sunRef.current.intensity = 2.6 - 1.3 * k;
      sunRef.current.position.set(10 - 7 * k, 12 - 8 * k, 6);
    }
    if (ambRef.current) ambRef.current.intensity = 0.95 - 0.35 * k;
  });
  return (
    <>
      <ambientLight ref={ambRef} intensity={0.95} />
      <directionalLight
        ref={sunRef}
        position={[10, 12, 6]}
        intensity={2.6}
        color="#fff2cf"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-camera-far={80}
      />
    </>
  );
};

/* ================= CHINTU ================= */

export const Chintu3D = ({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) => {
  const group = React.useRef<THREE.Group>(null);
  const body = React.useRef<THREE.Group>(null);
  const head = React.useRef<THREE.Group>(null);
  const armL = React.useRef<THREE.Group>(null);
  const armR = React.useRef<THREE.Group>(null);
  const legL = React.useRef<THREE.Group>(null);
  const legR = React.useRef<THREE.Group>(null);
  const footL = React.useRef<THREE.Group>(null);
  const footR = React.useRef<THREE.Group>(null);
  const frame = useCurrentFrame();

  useFrame(() => {
    const t = frame / CARTOON_FPS;
    const run = t > 24 && t < 44;
    const dance = t >= 44 && t < 51;
    const wave = t >= 51;
    const phase = t * 7;
    const bounce = run
      ? Math.abs(Math.sin(phase)) * 0.15
      : dance
      ? Math.abs(Math.sin(t * 12)) * 0.2
      : 0;
    if (group.current) group.current.position.y = position[1] + bounce;
    // arms
    if (armL.current)
      armL.current.rotation.x = run ? Math.sin(phase) * 0.95 : dance ? Math.sin(t * 12) * 1.2 : 0.15;
    if (armR.current)
      armR.current.rotation.x = run
        ? -Math.sin(phase) * 0.95
        : dance
        ? -Math.sin(t * 12) * 1.2
        : wave
        ? -2.6 + Math.sin(t * 10) * 0.5
        : 0.15;
    // legs
    if (legL.current) legL.current.rotation.x = run ? Math.sin(phase) * 1.0 : 0;
    if (legR.current) legR.current.rotation.x = run ? -Math.sin(phase) * 1.0 : 0;
    // feet plant
    if (footL.current) footL.current.rotation.x = run ? -Math.max(0, Math.sin(phase)) * 0.5 : 0;
    if (footR.current) footR.current.rotation.x = run ? -Math.max(0, -Math.sin(phase)) * 0.5 : 0;
    // head look during chase
    if (head.current) head.current.rotation.x = run ? 0.35 : 0;
    if (body.current) body.current.rotation.x = run ? 0.18 : 0;
  });

  return (
    <group ref={group} position={position} rotation={[0, rotationY, 0]}>
      <group ref={body}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.34, 0.8, 14]} />
          <meshStandardMaterial color={C.chintu.shirt} />
        </mesh>
        {/* head */}
        <group ref={head} position={[0, 1.7, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.36, 24, 18]} />
            <meshStandardMaterial color={C.chintu.skin} />
          </mesh>
          <mesh position={[0, 0.14, -0.03]} scale={[1, 0.8, 1]} castShadow>
            <sphereGeometry args={[0.37, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={C.chintu.hair} />
          </mesh>
          <mesh position={[-0.13, 0.05, 0.29]}>
            <sphereGeometry args={[0.05, 12, 10]} />
            <meshStandardMaterial color={C.chintu.eye} />
          </mesh>
          <mesh position={[0.13, 0.05, 0.29]}>
            <sphereGeometry args={[0.05, 12, 10]} />
            <meshStandardMaterial color={C.chintu.eye} />
          </mesh>
          <mesh position={[0, -0.08, 0.33]}>
            <sphereGeometry args={[0.05, 12, 10]} />
            <meshStandardMaterial color={C.chintu.mouth} />
          </mesh>
        </group>
        {/* arms */}
        <group ref={armL} position={[0.4, 1.2, 0]}>
          <mesh position={[0, -0.4, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.08, 0.7, 10]} />
            <meshStandardMaterial color={C.chintu.shirt} />
          </mesh>
          <mesh position={[0, -0.78, 0]}>
            <sphereGeometry args={[0.1, 12, 10]} />
            <meshStandardMaterial color={C.chintu.skin} />
          </mesh>
        </group>
        <group ref={armR} position={[-0.4, 1.2, 0]}>
          <mesh position={[0, -0.4, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.08, 0.7, 10]} />
            <meshStandardMaterial color={C.chintu.shirt} />
          </mesh>
          <mesh position={[0, -0.78, 0]}>
            <sphereGeometry args={[0.1, 12, 10]} />
            <meshStandardMaterial color={C.chintu.skin} />
          </mesh>
        </group>
      </group>
      {/* legs pivot at hip y=0.78 */}
      <group ref={legL} position={[0.15, 0.78, 0]}>
        <mesh position={[0, -0.4, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.09, 0.75, 10]} />
          <meshStandardMaterial color={C.chintu.pants} />
        </mesh>
        <group ref={footL} position={[0, -0.78, 0]}>
          <mesh position={[0, 0, 0.08]} castShadow>
            <boxGeometry args={[0.18, 0.14, 0.4]} />
            <meshStandardMaterial color={C.chintu.shoe} />
          </mesh>
        </group>
      </group>
      <group ref={legR} position={[-0.15, 0.78, 0]}>
        <mesh position={[0, -0.4, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.09, 0.75, 10]} />
          <meshStandardMaterial color={C.chintu.pants} />
        </mesh>
        <group ref={footR} position={[0, -0.78, 0]}>
          <mesh position={[0, 0, 0.08]} castShadow>
            <boxGeometry args={[0.18, 0.14, 0.4]} />
            <meshStandardMaterial color={C.chintu.shoe} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/* ================= BILLI ================= */

export const Billi3D = ({
  position,
  rotationY,
}: {
  position: [number, number, number];
  rotationY: number;
}) => {
  const group = React.useRef<THREE.Group>(null);
  const tail = React.useRef<THREE.Group>(null);
  const head = React.useRef<THREE.Group>(null);
  const earL = React.useRef<THREE.Mesh>(null);
  const earR = React.useRef<THREE.Mesh>(null);
  const frame = useCurrentFrame();

  useFrame(() => {
    const t = frame / CARTOON_FPS;
    const dance = t >= 44 && t < 51;
    const hop = dance ? Math.abs(Math.sin(t * 12)) * 0.3 : 0;
    if (group.current) group.current.position.y = position[1] + hop;
    if (tail.current) tail.current.rotation.y = Math.sin(t * 4.5) * 0.6;
    if (head.current) head.current.rotation.x = t > 30 && t < 37 ? -0.55 : 0;
    const tw = Math.sin(t * 3) * 0.1;
    if (earL.current) earL.current.rotation.z = 0.35 + tw;
    if (earR.current) earR.current.rotation.z = -0.35 - tw;
  });

  return (
    <group ref={group} position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <sphereGeometry args={[0.34, 20, 14]} />
        <meshStandardMaterial color={C.billi.fur} />
      </mesh>
      <mesh position={[0, 0.3, 0.2]} scale={[0.75, 0.85, 0.7]}>
        <sphereGeometry args={[0.24, 16, 12]} />
        <meshStandardMaterial color={C.billi.belly} />
      </mesh>
      <group ref={head} position={[0, 0.85, 0.18]}>
        <mesh castShadow>
          <sphereGeometry args={[0.26, 22, 16]} />
          <meshStandardMaterial color={C.billi.fur} />
        </mesh>
        <mesh ref={earL} position={[-0.15, 0.24, 0]} rotation={[0, 0, 0.35]} castShadow>
          <coneGeometry args={[0.1, 0.24, 4]} />
          <meshStandardMaterial color={C.billi.furDark} />
        </mesh>
        <mesh ref={earR} position={[0.15, 0.24, 0]} rotation={[0, 0, -0.35]} castShadow>
          <coneGeometry args={[0.1, 0.24, 4]} />
          <meshStandardMaterial color={C.billi.furDark} />
        </mesh>
        <mesh position={[-0.1, 0.05, 0.2]}>
          <sphereGeometry args={[0.055, 12, 10]} />
          <meshStandardMaterial color={C.billi.eye} />
        </mesh>
        <mesh position={[0.1, 0.05, 0.2]}>
          <sphereGeometry args={[0.055, 12, 10]} />
          <meshStandardMaterial color={C.billi.eye} />
        </mesh>
        <mesh position={[0, -0.06, 0.24]}>
          <sphereGeometry args={[0.04, 10, 8]} />
          <meshStandardMaterial color={C.billi.nose} />
        </mesh>
      </group>
      <group ref={tail} position={[0, 0.5, -0.3]}>
        <mesh position={[0, 0.12, -0.18]} rotation={[0.9, 0, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.08, 0.6, 8]} />
          <meshStandardMaterial color={C.billi.fur} />
        </mesh>
      </group>
      <mesh position={[0.15, 0.08, 0.24]} castShadow>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial color={C.billi.belly} />
      </mesh>
      <mesh position={[-0.15, 0.08, 0.24]} castShadow>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial color={C.billi.belly} />
      </mesh>
    </group>
  );
};

/* ================= RED BALL ================= */

export const RedBall = () => {
  const mesh = React.useRef<THREE.Mesh>(null);
  const frame = useCurrentFrame();
  useFrame(() => {
    const t = frame / CARTOON_FPS;
    if (!mesh.current) return;
    let x = 0.8;
    let y = 0.35;
    let vis = true;
    if (t < 18) {
      vis = false;
    } else if (t < 24) {
      // decaying 3 bounces
      const bt = t - 18;
      const seg = 2;
      const idx = Math.min(2, Math.floor(bt / seg));
      const local = (bt - idx * seg) / seg;
      const h = 4.5 * Math.pow(0.55, idx);
      x = 0.8;
      y = 0.35 + h * Math.sin(Math.PI * local);
    } else if (t < 36) {
      // roll to bush
      x = track(t, [[24, 0.8], [36, 5.0]]);
      y = 0.35;
    } else if (t < 44) {
      // pushed back into the sun
      x = track(t, [[36, 5.0], [44, 2.0]]);
      y = 0.35 + Math.abs(Math.sin((t - 36) * 3)) * 0.2;
    } else if (t < 51) {
      // dance circle
      const a = (t - 44) * 1.5;
      x = 0.8 + Math.cos(a) * 1.5;
      y = 0.35 + Math.abs(Math.sin(t * 9)) * 0.5;
    }
    mesh.current.position.set(x, y, 0.4);
    mesh.current.visible = vis;
    mesh.current.rotation.x = t * 3;
    const squash = Math.max(0, 1 - (y - 0.35) / 0.5);
    mesh.current.scale.set(1 + squash * 0.2, 1 - squash * 0.15, 1 + squash * 0.2);
  });
  return (
    <mesh ref={mesh} castShadow>
      <sphereGeometry args={[0.35, 26, 18]} />
      <meshStandardMaterial color="#e03434" roughness={0.35} />
    </mesh>
  );
};

/* ================= SET DRESSING ================= */

const Tree = ({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 1, 0]} castShadow>
      <cylinderGeometry args={[0.25, 0.35, 2, 10]} />
      <meshStandardMaterial color={C.park.trunk} />
    </mesh>
    <mesh position={[0, 2.7, 0]} castShadow>
      <sphereGeometry args={[1.3, 18, 14]} />
      <meshStandardMaterial color={C.park.leaf} />
    </mesh>
    <mesh position={[0.8, 2.2, 0.4]} castShadow>
      <sphereGeometry args={[0.85, 16, 12]} />
      <meshStandardMaterial color={C.park.leaf2} />
    </mesh>
  </group>
);

const Bush = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh position={[0, 0.55, 0]} castShadow>
      <sphereGeometry args={[0.95, 18, 14]} />
      <meshStandardMaterial color={C.park.leaf} />
    </mesh>
    <mesh position={[0.85, 0.42, 0.2]} castShadow>
      <sphereGeometry args={[0.65, 16, 12]} />
      <meshStandardMaterial color={C.park.leaf2} />
    </mesh>
    <mesh position={[-0.75, 0.38, 0.1]} castShadow>
      <sphereGeometry args={[0.6, 16, 12]} />
      <meshStandardMaterial color={C.park.leaf} />
    </mesh>
  </group>
);

const Bench = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh position={[0, 0.5, 0]} castShadow>
      <boxGeometry args={[2.4, 0.09, 0.55]} />
      <meshStandardMaterial color={C.park.bench} />
    </mesh>
    <mesh position={[0, 1.05, -0.24]} rotation={[-0.2, 0, 0]} castShadow>
      <boxGeometry args={[2.4, 0.09, 0.55]} />
      <meshStandardMaterial color={C.park.bench} />
    </mesh>
    <mesh position={[-1.1, 0.25, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.06, 0.5, 8]} />
      <meshStandardMaterial color={C.park.benchDark} />
    </mesh>
    <mesh position={[1.1, 0.25, 0]} castShadow>
      <cylinderGeometry args={[0.06, 0.06, 0.5, 8]} />
      <meshStandardMaterial color={C.park.benchDark} />
    </mesh>
  </group>
);

const Ground = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[90, 90]} />
      <meshStandardMaterial color={C.park.grass} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.5]} receiveShadow>
      <planeGeometry args={[5.5, 60]} />
      <meshStandardMaterial color={C.park.path} />
    </mesh>
  </group>
);

/* ================= CAMERA ================= */

const CameraRig = () => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  useFrame(() => {
    const t = frame / CARTOON_FPS;
    const dolly = track(t, [[0, 8.5], [8, 6.5], [20, 7], [30, 5.2], [45, 5.8], [58, 7.5]]);
    const orbit = track(t, [[0, 0], [20, 0.35], [40, -0.3], [58, 0.15]]);
    const height = track(t, [[0, 3.2], [20, 2.2], [30, 2.8], [45, 2.2], [58, 3.0]]);
    const lookX = track(t, [[0, 0], [20, 0], [28, 1], [36, 2.5], [44, 0.8], [58, 0]]);
    camera.position.set(Math.sin(orbit) * dolly, height, Math.cos(orbit) * dolly);
    camera.lookAt(lookX, 1.2, 0);
  });
  return null;
};

/* ================= CAPTIONS ================= */

const CAPS: { from: number; to: number; text: string }[] = [
  { from: 0.1, to: 2.8, text: "It is a bright morning in the park." },
  { from: 2.8, to: 7.5, text: "The sun is up, the birds are singing, and the grass is still wet with dew." },
  { from: 7.6, to: 13.0, text: "Chintu is eight years old, and he loves one thing above all: his orange cat, Billi." },
  { from: 13.1, to: 17.9, text: "Billi has green eyes, a pink nose, and a tail that never stops moving." },
  { from: 17.9, to: 21.4, text: "One day, a red ball appears out of nowhere." },
  { from: 21.5, to: 25.0, text: "Down it comes, bounce, bounce, bounce!" },
  { from: 25.0, to: 28.8, text: "Chintu runs after it, and Billi runs after Chintu." },
  { from: 28.8, to: 33.0, text: "The ball rolls behind the big green bush, and disappears." },
  { from: 33.0, to: 37.4, text: "Billi peeks under the leaves, and pushes the ball back into the sun." },
  { from: 37.4, to: 41.6, text: "Chintu laughs, Billi jumps, and the ball goes flying again." },
  { from: 41.6, to: 46.6, text: "Then they dance, round and round on the path, until both are out of breath." },
  { from: 46.6, to: 51.0, text: "The sun goes down, the sky turns orange, and they wave goodbye." },
  { from: 51.0, to: 54.9, text: "A small boy, his orange cat, and one red ball." },
  { from: 54.9, to: 57.2, text: "That is a perfect day." },
];

const Captions = () => {
  const frame = useCurrentFrame();
  const t = frame / CARTOON_FPS;
  const active = CAPS.find((c) => t >= c.from && t <= c.to)?.text ?? "";
  const titleOp = t < 1 ? t : t > 3 ? Math.max(0, 1 - (t - 3)) : 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {t < 4 ? (
        <div
          style={{
            position: "absolute",
            top: 70,
            width: "100%",
            textAlign: "center",
            opacity: titleOp,
          }}
        >
          <div
            style={{
              fontSize: 96,
              fontWeight: 800,
              color: "#fff",
              textShadow: "0 4px 24px rgba(0,0,0,0.55)",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            Chintu &amp; Billi
          </div>
          <div
            style={{
              fontSize: 40,
              marginTop: 8,
              fontWeight: 400,
              color: "#fff",
              textShadow: "0 2px 12px rgba(0,0,0,0.5)",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            A Perfect Day
          </div>
        </div>
      ) : null}
      {active ? (
        <div
          style={{
            position: "absolute",
            bottom: 90,
            width: "100%",
            textAlign: "center",
            padding: "0 60px",
            fontSize: 42,
            fontWeight: 500,
            color: "#fff",
            textShadow: "0 2px 12px rgba(0,0,0,0.7)",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          {active}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ================= COMPOSITION ================= */

export const Movie3D: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.park.skyBottom }}>
      <ThreeCanvas
        width={1920}
        height={1080}
        gl={{ antialias: true }}
        shadows
        camera={{ position: [0, 3.2, 8.5], fov: 45 }}
        style={{ width: 1920, height: 1080 }}
      >
        <Sky />
        <Lights />
        <CameraRig />
        <Ground />
        <Tree position={[-4.5, 0, -6]} scale={1.4} />
        <Tree position={[4.8, 0, -5]} scale={1.1} />
        <Tree position={[-1, 0, -9]} scale={1.7} />
        <Tree position={[2.5, 0, -10]} scale={1.5} />
        <Tree position={[7, 0, -8]} scale={1.3} />
        <Bench position={[-3.8, 0, -3]} />
        <Bush position={[5, 0, 0.5]} />
        <Bush position={[-5.5, 0, 1.5]} />
        <Chintu3D position={[0.8, 0, 0.5]} rotationY={-0.2} />
        <Billi3D position={[-0.6, 0, 1.2]} rotationY={0.15} />
        <RedBall />
      </ThreeCanvas>
      <Captions />
      <Audio src={staticFile("voice.mp3")} />
    </AbsoluteFill>
  );
};
