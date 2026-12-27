/**
 * CinematicCamera — Handheld shake, dolly, crane and rack-focus presets,
 * with real lens settings (focal length, aperture, sensor size).
 *
 * Must be placed inside <ThreeCanvas>. Uses useFrame so it updates every
 * Remotion frame.
 *
 * Usage:
 *   <CinematicCamera
 *     preset="handheld"
 *     focalLength={35}
 *     aperture={2.8}
 *     sensorSize={[36, 24]}
 *     shakeIntensity={0.03}
 *   />
 */
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";

type CameraPreset = "static" | "handheld" | "dolly" | "crane" | "rack-focus";

export type CinematicCameraProps = {
  preset?: CameraPreset;
  /** Focal length in mm (sets FOV from sensor width) */
  focalLength?: number;
  /** Sensor width/height in mm */
  sensorSize?: [number, number];
  /** Aperture f-number (DOF metadata) */
  aperture?: number;
  /** Focus distance in meters */
  focusDistance?: number;
  /** Handheld shake strength */
  shakeIntensity?: number;
  /** Handheld shake speed */
  shakeSpeed?: number;
  /** Dolly: [startZ, endZ] over the comp */
  dollyZ?: [number, number];
  /** Crane: [startY, endY] */
  craneY?: [number, number];
  /** Rack focus keyframes: [timeSeconds, distanceMeters][] */
  focusTrack?: [number, number][];
  /** Orbit keyframes: [timeSeconds, angleRadians][] */
  orbit?: [number, number][];
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

const track = (t: number, keys: [number, number][]): number => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1];
      const [t1, v1] = keys[i];
      return v0 + (v1 - v0) * smoothstep((t - t0) / (t1 - t0));
    }
  }
  return keys[keys.length - 1][1];
};

export const CinematicCamera: React.FC<CinematicCameraProps> = ({
  preset = "static",
  focalLength = 35,
  sensorSize = [36, 24],
  aperture = 2.8,
  focusDistance = 5,
  shakeIntensity = 0.02,
  shakeSpeed = 15,
  dollyZ,
  craneY,
  focusTrack,
  orbit,
}) => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const seedRef = useRef(12345);

  const rand = () => {
    seedRef.current = (seedRef.current * 1664525 + 1013904223) % 4294967296;
    return seedRef.current / 4294967296;
  };

  // FOV from focal length + sensor width
  const sensorW = sensorSize[0];
  const fov = (2 * Math.atan(sensorW / (2 * focalLength)) * 180) / Math.PI;

  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }, [focalLength, fov, camera, sensorW]);

  useFrame(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const t = frame / 30;
    const basePos = camera.position.clone();
    const look = new THREE.Vector3(0, 1, 0);

    let pos = basePos.clone();

    if (preset === "handheld") {
      pos.x += (rand() - 0.5) * 2 * shakeIntensity;
      pos.y += (rand() - 0.5) * 2 * shakeIntensity;
      pos.z += (rand() - 0.5) * shakeIntensity;
    } else if (preset === "dolly" && dollyZ) {
      pos.z = lerp(dollyZ[0], dollyZ[1], clamp01(t / 60));
    } else if (preset === "crane" && craneY) {
      pos.y = lerp(craneY[0], craneY[1], clamp01(t / 60));
    }

    if (orbit) {
      const ang = track(t, orbit);
      const r = basePos.length();
      pos.x = Math.sin(ang) * r;
      pos.z = Math.cos(ang) * r;
    }

    camera.position.copy(pos);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    // Rack-focus distance could drive a DOF post-process; stored as userData
    if (focusTrack) {
      camera.userData.focusDistance = track(t, focusTrack);
    } else {
      camera.userData.focusDistance = focusDistance;
    }
    camera.userData.aperture = aperture;
  });

  return null;
};
