/**
 * LightRig Generator — presets for three-point, softbox and window light,
 * built from area lights with realistic color temperatures.
 *
 * Usage:
 *   <LightRig preset="three-point" keyPosition={[5, 6, 3]} intensity={2} />
 *   <LightRig preset="window" windowSize={[3, 2]} colorTemp={5500} />
 *   <LightRig preset="softbox" softboxSize={[1.5, 1.5]} colorTemp={3200} />
 */
import React, { useEffect, useRef } from "react";
import * as THREE from "three";

type ColorTemp = number; // Kelvin

const KELVIN_TO_RGB: Record<number, [number, number, number]> = {
  1000: [1.0, 0.03, 0.0],
  2000: [1.0, 0.28, 0.08],
  3000: [1.0, 0.51, 0.25],
  4000: [1.0, 0.67, 0.45],
  5000: [1.0, 0.76, 0.6],
  5500: [1.0, 0.8, 0.68],
  6500: [1.0, 0.85, 0.75],
  7500: [1.0, 0.88, 0.82],
  10000: [1.0, 0.92, 0.94],
};

function kelvinToRgb(k: ColorTemp): THREE.Color {
  const keys = Object.keys(KELVIN_TO_RGB).map(Number).sort((a, b) => a - b);
  if (k <= keys[0]) return new THREE.Color(...KELVIN_TO_RGB[keys[0]]);
  if (k >= keys[keys.length - 1])
    return new THREE.Color(...KELVIN_TO_RGB[keys[keys.length - 1]]);
  for (let i = 1; i < keys.length; i++) {
    if (k <= keys[i]) {
      const t0 = keys[i - 1];
      const t1 = keys[i];
      const f = (k - t0) / (t1 - t0);
      const c0 = KELVIN_TO_RGB[t0];
      const c1 = KELVIN_TO_RGB[t1];
      return new THREE.Color(
        c0[0] + (c1[0] - c0[0]) * f,
        c0[1] + (c1[1] - c0[1]) * f,
        c0[2] + (c1[2] - c0[2]) * f
      );
    }
  }
  return new THREE.Color(1, 1, 1);
}

type LightRigPreset = "three-point" | "softbox" | "window";

export type LightRigProps = {
  preset?: LightRigPreset;
  /** Key light position */
  keyPosition?: [number, number, number];
  /** Fill light position */
  fillPosition?: [number, number, number];
  /** Back/rim light position */
  backPosition?: [number, number, number];
  /** Key intensity */
  keyIntensity?: number;
  /** Fill intensity */
  fillIntensity?: number;
  /** Back intensity */
  backIntensity?: number;
  /** Color temperature in Kelvin */
  colorTemp?: ColorTemp;
  /** Window light size (width, height) */
  windowSize?: [number, number];
  /** Softbox size (width, height) */
  softboxSize?: [number, number];
  /** Cast shadows */
  shadows?: boolean;
  /** Shadow map size */
  shadowMapSize?: number;
};

function RectLight(props: {
  position: [number, number, number];
  lookAt: [number, number, number];
  width: number;
  height: number;
  intensity: number;
  color: THREE.Color;
  shadows?: boolean;
  shadowMapSize?: number;
  name?: string;
}) {
  const { position, lookAt, width, height, intensity, color, shadows, shadowMapSize = 1024, name } =
    props;
  const light = new THREE.RectAreaLight(color, intensity, width, height);
  light.position.set(...position);
  light.lookAt(...lookAt);
  if (shadows) {
    light.castShadow = true;
    const shadow = (light as any).shadow;
    if (shadow) {
      shadow.mapSize.width = shadowMapSize;
      shadow.mapSize.height = shadowMapSize;
    }
  }
  light.name = name ?? "rectLight";
  return light;
}

export const LightRig: React.FC<LightRigProps> = ({
  preset = "three-point",
  keyPosition = [5, 6, 3],
  fillPosition = [-5, 3, 2],
  backPosition = [0, 5, -5],
  keyIntensity = 20,
  fillIntensity = 8,
  backIntensity = 10,
  colorTemp = 5500,
  windowSize = [3, 2],
  softboxSize = [1.5, 1.5],
  shadows = true,
  shadowMapSize = 1024,
}) => {
  const lightsRef = useRef<THREE.Group | null>(null);
  const color = kelvinToRgb(colorTemp);

  useEffect(() => {
    if (!lightsRef.current) return;
    // Clear existing
    while (lightsRef.current.children.length > 0) {
      lightsRef.current.remove(lightsRef.current.children[0]);
    }

    const lookAt: [number, number, number] = [0, 1, 0];

    if (preset === "three-point") {
      // Key
      lightsRef.current.add(
        RectLight({
          position: keyPosition,
          lookAt,
          width: 2,
          height: 2,
          intensity: keyIntensity,
          color,
          shadows,
          shadowMapSize,
          name: "keyLight",
        })
      );
      // Fill (softer, cooler slightly)
      lightsRef.current.add(
        RectLight({
          position: fillPosition,
          lookAt,
          width: 2.5,
          height: 2.5,
          intensity: fillIntensity,
          color: new THREE.Color(0xffffff).lerp(color, 0.5),
          shadows: false,
          name: "fillLight",
        })
      );
      // Back / rim
      lightsRef.current.add(
        RectLight({
          position: backPosition,
          lookAt,
          width: 1.5,
          height: 1.5,
          intensity: backIntensity,
          color,
          shadows: false,
          name: "rimLight",
        })
      );
    } else if (preset === "softbox") {
      lightsRef.current.add(
        RectLight({
          position: keyPosition,
          lookAt,
          width: softboxSize[0],
          height: softboxSize[1],
          intensity: keyIntensity,
          color,
          shadows,
          shadowMapSize,
          name: "softbox",
        })
      );
    } else if (preset === "window") {
      // Large soft window light
      lightsRef.current.add(
        RectLight({
          position: keyPosition,
          lookAt,
          width: windowSize[0],
          height: windowSize[1],
          intensity: keyIntensity * 0.6,
          color,
          shadows,
          shadowMapSize,
          name: "window",
        })
      );
      // Subtle fill from opposite side
      lightsRef.current.add(
        RectLight({
          position: [-keyPosition[0], keyPosition[1], keyPosition[2]],
          lookAt,
          width: windowSize[0] * 0.7,
          height: windowSize[1] * 0.7,
          intensity: fillIntensity,
          color: new THREE.Color(0xffffff),
          shadows: false,
          name: "window-fill",
        })
      );
    }
  }, [
    preset,
    keyPosition,
    fillPosition,
    backPosition,
    keyIntensity,
    fillIntensity,
    backIntensity,
    colorTemp,
    windowSize,
    softboxSize,
    shadows,
    shadowMapSize,
  ]);

  return (
    <group ref={lightsRef as React.RefObject<THREE.Group>} />
  );
};
