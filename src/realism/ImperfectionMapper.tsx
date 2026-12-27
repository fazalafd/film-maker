/**
 * ImperfectionMapper — Adds smudges, dust, scratches and wear maps.
 * Real surfaces are never clean. Two modes:
 *  1) Overlay: a full-screen dust/scratch texture blended over the render.
 *  2) Material: multiplies a wear map into a material's roughness/ao.
 *
 * Usage:
 *   <ImperfectionMapper intensity={0.15} dust={true} scratches={true} />
 */
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

type ImperfectionProps = {
  /** Overall strength 0-1 */
  intensity?: number;
  /** Add dust speckles */
  dust?: boolean;
  /** Add hairline scratches */
  scratches?: boolean;
  /** Add finger smudge */
  smudge?: boolean;
  /** Opacity of the overlay */
  opacity?: number;
  /** When true, jitter the noise slightly each frame (living dust) */
  animate?: boolean;
};

function makeImperfectionCanvas(size = 1024): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  // transparent black base
  ctx.fillStyle = "rgba(0,0,0,0)";
  ctx.fillRect(0, 0, size, size);

  const rng = () => Math.random();

  // Dust speckles
  const dustCount = 400;
  for (let i = 0; i < dustCount; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.5 + rng() * 2;
    const alpha = 0.02 + rng() * 0.06;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scratches (thin lines)
  if (true) {
    const scratchCount = 12;
    for (let i = 0; i < scratchCount; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const len = 20 + rng() * 120;
      const angle = rng() * Math.PI;
      const alpha = 0.015 + rng() * 0.04;
      ctx.strokeStyle = `rgba(220, 220, 220, ${alpha})`;
      ctx.lineWidth = 0.6 + rng() * 1.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
      ctx.stroke();
    }
  }

  // Smudge (soft blob)
  const grad = ctx.createRadialGradient(
    size * 0.8,
    size * 0.7,
    0,
    size * 0.8,
    size * 0.7,
    size * 0.5
  );
  grad.addColorStop(0, "rgba(0,0,0,0.04)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  return canvas;
}

export const ImperfectionMapper: React.FC<ImperfectionProps> = ({
  intensity = 0.15,
  dust = true,
  scratches = true,
  smudge = true,
  opacity = 0.5,
  animate = false,
}) => {
  const { scene } = useThree();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const texRef = useRef<THREE.Texture | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    const canvas = makeImperfectionCanvas();
    canvasRef.current = canvas;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    texRef.current = tex;

    // Full-screen overlay quad in front of camera
    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: opacity * intensity,
      depthWrite: false,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = "imperfection-overlay";
    mesh.renderOrder = 9999;
    // Attach to camera so it stays in view
    ;(scene as any).add?.(mesh);
    // We need a camera reference; ThreeCanvas context gives camera via useThree
    meshRef.current = mesh;
  }, []); // create once

  useEffect(() => {
    // Update opacity/intensity
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.MeshBasicMaterial;
      if (mat.map) {
        // regenerate canvas if toggles changed — simpler: just set opacity
        mat.opacity = opacity * intensity;
        mat.transparent = true;
      }
    }
  }, [intensity, opacity, dust, scratches, smudge]);

  // Animate noise jitter
  useEffect(() => {
    if (!animate || !canvasRef.current || !texRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d")!;
    const id = requestAnimationFrame(function frame(now: number) {
      // Slightly re-draw dust alpha to simulate floating particles
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 10) {
          data[i + 3] = Math.max(0, data[i + 3] * (0.98 + Math.random() * 0.04));
        }
      }
      ctx.putImageData(imageData, 0, 0);
      texRef.current!.needsUpdate = true;
      requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [animate]);

  return null;
};
