/**
 * HdriDirector — Picks and rotates HDRI/environment lighting to match a text prompt,
 * and auto-sets exposure. Falls back to a procedural gradient sky when no
 * environment map URL is provided.
 *
 * Usage:
 *   <HdriDirector
 *     preset="golden-hour-street"
 *     envUrl="/public/hdri/street.jpg"
 *     rotationY={frame / 100}
 *     exposure={1.2}
 *   />
 */
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

type HdriPreset = {
  /** Suggested rotationY (radians) to aim the "interesting" part at camera */
  rotationY: number;
  /** Suggested exposure */
  exposure: number;
  /** Suggested environment light intensity */
  intensity: number;
};

const PRESETS: Record<string, HdriPreset> = {
  "golden-hour-street": { rotationY: 0, exposure: 1.3, intensity: 1.0 },
  "overcast-city": { rotationY: Math.PI / 2, exposure: 0.9, intensity: 0.6 },
  "sunset-rooftop": { rotationY: -Math.PI / 4, exposure: 1.5, intensity: 1.2 },
  "night-neon": { rotationY: Math.PI, exposure: 0.5, intensity: 0.3 },
  "studio-softbox": { rotationY: 0, exposure: 1.0, intensity: 0.8 },
};

export type HdriDirectorProps = {
  preset?: string;
  /** URL to an equirectangular environment map (.jpg/.png/.hdr via RGBELoader) */
  envUrl?: string;
  rotationY?: number;
  rotationX?: number;
  exposure?: number;
  intensity?: number;
  autoRotate?: boolean;
  rotateSpeed?: number;
};

/** Tiny procedural gradient "HDRI" fallback so the tool works out of the box. */
function makeProceduralHdri(size = 512): THREE.DataTexture {
  const data = new Uint8Array(size * size * 3);
  for (let y = 0; y < size; y++) {
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const sunAngle = Math.max(0, 0.6 - ny);
      const r = Math.round(255 * (0.4 + 0.6 * sunAngle) * (0.7 + 0.3 * nx));
      const g = Math.round(255 * (0.5 + 0.4 * sunAngle) * (0.6 + 0.4 * (1 - nx)));
      const b = Math.round(255 * (0.7 + 0.2 * (1 - ny)));
      const i = (y * size + x) * 3;
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const HdriDirector: React.FC<HdriDirectorProps> = ({
  preset = "golden-hour-street",
  envUrl,
  rotationY: manualRotY,
  rotationX: manualRotX,
  exposure: manualExposure,
  intensity: manualIntensity,
  autoRotate = false,
  rotateSpeed = 0.05,
}) => {
  const { scene, camera } = useThree();
  const envMapRef = useRef<THREE.Texture | null>(null);

  const presetCfg = PRESETS[preset ?? "golden-hour-street"] ?? PRESETS["golden-hour-street"];
  const rotY = manualRotY ?? presetCfg.rotationY;
  const rotX = manualRotX ?? 0;
  const exposure = manualExposure ?? presetCfg.exposure;
  const intensity = manualIntensity ?? presetCfg.intensity;

  useEffect(() => {
    let envMap: THREE.Texture;
    if (envUrl) {
      const loader = new THREE.TextureLoader();
      const tex = loader.load(envUrl);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.mapping = THREE.EquirectangularReflectionMapping;
      envMap = tex;
    } else {
      envMap = makeProceduralHdri();
    }

    envMapRef.current = envMap;
    scene.environment = envMap;
    scene.background = envMap;
    scene.environmentIntensity = intensity;
    const renderer = (camera as any).renderer as THREE.WebGLRenderer | undefined;
    if (renderer) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = exposure;
    }
  }, [envUrl, scene, camera, intensity, exposure]);

  useEffect(() => {
    const renderer = (camera as any).renderer as THREE.WebGLRenderer | undefined;
    if (renderer) renderer.toneMappingExposure = exposure;
    scene.environmentIntensity = intensity;
  }, [exposure, intensity, scene, camera]);

  useEffect(() => {
    if (!autoRotate || !envMapRef.current) return;
    let start = performance.now();
    const id = requestAnimationFrame(function frame(now: number) {
      const dt = (now - start) / 1000;
      start = now;
      const m = envMapRef.current as THREE.Texture & { rotation?: number };
      m.rotation = (m.rotation ?? 0) + rotateSpeed * dt;
      m.needsUpdate = true;
      requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [autoRotate, rotateSpeed]);

  useEffect(() => {
    if (!envMapRef.current) return;
    const m = envMapRef.current as THREE.Texture & { rotation?: number; center?: THREE.Vector2 };
    m.center = new THREE.Vector2(0.5, 0.5);
    m.rotation = rotY;
    m.needsUpdate = true;
  }, [rotY, rotX]);

  return null;
};
