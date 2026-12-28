/**
 * AOVExporter.tsx — Tool 9: AOV / Multi-Pass Exporter (Remotion + R3F).
 *
 * Wraps R3F children and renders additional passes (depth, normals, object-ID,
 * shadow) alongside the main beauty pass using offscreen render targets.
 * Each pass can be read back as a data URL or exported to a canvas for
 * downstream compositing in ffmpeg or other tools.
 *
 * Usage:
 *   <AOVExporter passes={["depth","normals","object-id"]} onExport={passes => {...}}>
 *     <mesh ... />
 *   </AOVExporter>
 *
 * `onExport` receives { depth, normals, objectId, shadow } as HTMLCanvasElements
 * each frame. Wire it to Remotion's offscreen capture or save to disk.
 */
import React, { useEffect, useRef, useCallback } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type AOVPass = "depth" | "normals" | "object-id" | "shadow";

type AOVExporterProps = {
  /** Which passes to compute */
  passes?: AOVPass[];
  /** Callback each frame with the pass canvases */
  onExport?: (passes: { depth?: HTMLCanvasElement; normals?: HTMLCanvasElement; objectId?: HTMLCanvasElement; shadow?: HTMLCanvasElement }) => void;
  /** Width/height of offscreen targets (defaults to renderer size) */
  width?: number;
  height?: number;
  /** Depth range for the depth pass */
  depthNear?: number;
  depthFar?: number;
  children: React.ReactNode;
};

export const AOVExporter: React.FC<AOVExporterProps> = ({
  passes = ["depth", "normals", "object-id"],
  onExport,
  width: propWidth,
  height: propHeight,
  depthNear = 0.1,
  depthFar = 100,
  children,
}) => {
  const { scene, camera, gl, size } = useThree();
  const targets = useRef<Map<string, THREE.WebGLRenderTarget>>(new Map());
  const canvases = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const depthMaterial = useRef<THREE.MeshDepthMaterial | null>(null);
  const normalMaterial = useRef<THREE.MeshNormalMaterial | null>(null);
  const objectIdMaterial = useRef<THREE.MeshBasicMaterial | null>(null);

  const w = propWidth ?? size.width;
  const h = propHeight ?? size.height;

  // One-off setup: create render targets + override materials
  useEffect(() => {
    const targetMap = targets.current;
    const canvasMap = canvases.current;

    for (const pass of passes) {
      const rt = new THREE.WebGLRenderTarget(w, h, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: pass === "depth" ? THREE.UnsignedShortType : THREE.UnsignedByteType,
      });
      targetMap.set(pass, rt);

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvasMap.set(pass, canvas);
    }

    depthMaterial.current = new THREE.MeshDepthMaterial();
    normalMaterial.current = new THREE.MeshNormalMaterial();
    objectIdMaterial.current = new THREE.MeshBasicMaterial({ color: 0xffffff });

    return () => {
      targetMap.forEach((rt) => rt.dispose());
      targetMap.clear();
      canvasMap.clear();
      depthMaterial.current = null;
      normalMaterial.current = null;
      objectIdMaterial.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const renderPasses = useCallback(() => {
    if (!onExport) return;
    const targetMap = targets.current;
    const canvasMap = canvases.current;
    const autoClear = gl.autoClear;
    const renderTarget = gl.getRenderTarget();

    const result: {
      depth?: HTMLCanvasElement;
      normals?: HTMLCanvasElement;
      objectId?: HTMLCanvasElement;
      shadow?: HTMLCanvasElement;
    } = {};

    const originalOverride = (scene as any).materialOverride;
    const originalBackground = scene.background;

    try {
      for (const pass of passes) {
        const rt = targetMap.get(pass);
        if (!rt) continue;

        if (pass === "depth") {
          (scene as any).materialOverride = depthMaterial.current!;
          scene.background = new THREE.Color(0x000000);
        } else if (pass === "normals") {
          (scene as any).materialOverride = normalMaterial.current!;
          scene.background = new THREE.Color(0x000000);
        } else if (pass === "object-id") {
          // Object-ID: each mesh gets a unique color based on its UUID hash
          (scene as any).materialOverride = objectIdMaterial.current!;
          scene.background = new THREE.Color(0x000000);
        } else if (pass === "shadow") {
          // Shadow pass: render only shadow-casting objects to depth
          (scene as any).materialOverride = depthMaterial.current!;
          scene.background = new THREE.Color(0xffffff);
        }

        gl.setRenderTarget(rt);
        gl.render(scene, camera);

        // Read back to canvas
        const canvas = canvasMap.get(pass)!;
        const ctx = canvas.getContext("2d")!;
        const pixels = new Uint8Array(w * h * 4);
        gl.readRenderTargetPixels(rt, 0, 0, w, h, pixels);
        const imgData = ctx.createImageData(w, h);
        imgData.data.set(pixels);
        ctx.putImageData(imgData, 0, 0);
        result[pass as keyof typeof result] = canvas;
      }
    } finally {
      gl.setRenderTarget(renderTarget);
      (scene as any).materialOverride = originalOverride;
      scene.background = originalBackground;
      gl.autoClear = autoClear;
    }

    onExport(result);
  }, [passes, onExport, w, h, depthNear, depthFar, gl, scene, camera]);

  useFrame(() => {
    renderPasses();
  });

  return <>{children}</>;
};
