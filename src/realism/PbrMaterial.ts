/**
 * PbrMaterial — PBR Material Library for Remotion + Three.js.
 * Creates MeshStandardMaterial with proper albedo / normal / roughness /
 * metalness / AO maps. Falls back to solid colors when texture maps are missing.
 *
 * Usage:
 *   const mat = createPbrMaterial({
 *     name: "street-asphalt",
 *     color: "#3a3a3a",
 *     roughness: 0.85,
 *     metalness: 0.1,
 *     normalMapUrl: "/public/textures/asphalt_normal.jpg",
 *     roughnessMapUrl: "/public/textures/asphalt_rough.jpg",
 *   });
 */
import * as THREE from "three";

type PbrOptions = {
  name?: string;
  color?: string | number;
  roughness?: number;
  metalness?: number;
  aoMapIntensity?: number;
  normalMapUrl?: string;
  albedoMapUrl?: string;
  roughnessMapUrl?: string;
  metalnessMapUrl?: string;
  aoMapUrl?: string;
  repeat?: [number, number];
  side?: number;
  transparent?: boolean;
  opacity?: number;
};

const loader = new THREE.TextureLoader();

function loadMap(url?: string): THREE.Texture | null {
  if (!url) return null;
  try {
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  } catch {
    return null;
  }
}

function loadLinearMap(url?: string): THREE.Texture | null {
  if (!url) return null;
  try {
    const tex = loader.load(url);
    tex.colorSpace = THREE.LinearSRGBColorSpace;
    return tex;
  } catch {
    return null;
  }
}

export function createPbrMaterial({
  name = "pbr",
  color = "#ffffff",
  roughness = 0.5,
  metalness = 0.0,
  aoMapIntensity = 1.0,
  normalMapUrl,
  albedoMapUrl,
  roughnessMapUrl,
  metalnessMapUrl,
  aoMapUrl,
  repeat,
  side = THREE.FrontSide,
  transparent = false,
  opacity = 1.0,
}: PbrOptions): THREE.MeshStandardMaterial {
  const maps: Record<string, THREE.Texture | null> = {};
  if (albedoMapUrl) maps.albedo = loadMap(albedoMapUrl);
  if (normalMapUrl) maps.normal = loadLinearMap(normalMapUrl);
  if (roughnessMapUrl) maps.roughness = loadLinearMap(roughnessMapUrl);
  if (metalnessMapUrl) maps.metalness = loadLinearMap(metalnessMapUrl);
  if (aoMapUrl) maps.ao = loadLinearMap(aoMapUrl);

  const applyRepeat = (tex: THREE.Texture | null) => {
    if (tex && repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat[0], repeat[1]);
    }
  };
  Object.values(maps).forEach(applyRepeat);

  const material = new THREE.MeshStandardMaterial({
    color: typeof color === "string" ? new THREE.Color(color) : new THREE.Color(color),
    roughness,
    metalness,
    aoMapIntensity,
    side: side as THREE.Side,
    transparent,
    opacity,
    name,
  });

  if (maps.albedo) material.map = maps.albedo;
  if (maps.normal) material.normalMap = maps.normal;
  if (maps.roughness) material.roughnessMap = maps.roughness;
  if (maps.metalness) material.metalnessMap = maps.metalness;
  if (maps.ao) material.aoMap = maps.ao;

  return material;
}

/** Small library of ready PBR materials for common surfaces. */
export const PbrMaterialLibrary = {
  asphalt: () =>
    createPbrMaterial({ name: "asphalt", color: "#2b2b2b", roughness: 0.9, metalness: 0.05 }),
  concrete: () =>
    createPbrMaterial({ name: "concrete", color: "#8a8a8a", roughness: 0.85, metalness: 0.0 }),
  paintedWood: () =>
    createPbrMaterial({ name: "painted-wood", color: "#5d4037", roughness: 0.7, metalness: 0.0 }),
  glass: () =>
    createPbrMaterial({
      name: "glass",
      color: "#ffffff",
      roughness: 0.0,
      metalness: 0.0,
      transparent: true,
      opacity: 0.85,
    }),
  plastic: () =>
    createPbrMaterial({ name: "plastic", color: "#e0e0e0", roughness: 0.3, metalness: 0.0 }),
  metalBrushed: () =>
    createPbrMaterial({ name: "brushed-metal", color: "#b0b0b0", roughness: 0.4, metalness: 0.9 }),
  skin: () =>
    createPbrMaterial({ name: "skin", color: "#f2c49b", roughness: 0.85, metalness: 0.0 }),
} as const;

/**
 * Quickly create a material with a texture set folder.
 * Expects: {name}_albedo.jpg, _normal.jpg, _roughness.jpg, _metalness.jpg, _ao.jpg
 */
export function loadTextureSet(baseUrl: string, overrides: Partial<PbrOptions> = {}) {
  return createPbrMaterial({
    name: baseUrl.split("/").pop() ?? "texture-set",
    albedoMapUrl: `${baseUrl}_albedo.jpg`,
    normalMapUrl: `${baseUrl}_normal.jpg`,
    roughnessMapUrl: `${baseUrl}_roughness.jpg`,
    metalnessMapUrl: `${baseUrl}_metalness.jpg`,
    aoMapUrl: `${baseUrl}_ao.jpg`,
    ...overrides,
  });
}
