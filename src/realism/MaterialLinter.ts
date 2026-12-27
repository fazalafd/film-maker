/**
 * Material Realism Linter — flags flat-looking materials so they can be fixed
 * before rendering. Run during dev; print warnings to console.
 *
 * Usage:
 *   lintScene(scene);   // traverse all meshes
 *   lintMaterial(mat);  // single material
 */
import * as THREE from "three";

type LintIssue = {
  material: string;
  mesh?: string;
  issue: string;
  severity: "warn" | "error";
};

const issues: LintIssue[] = [];

export function lintMaterial(
  mat: THREE.Material,
  meshName?: string
): LintIssue[] {
  const found: LintIssue[] = [];
  const name = mat.name ?? "unnamed";

  if (mat.type === "MeshBasicMaterial") {
    found.push({
      material: name,
      mesh: meshName,
      issue: "MeshBasicMaterial is unlit — looks flat/CG. Use MeshStandardMaterial.",
      severity: "error",
    });
  }

  if (mat.type === "MeshStandardMaterial") {
    const std = mat as THREE.MeshStandardMaterial;
    // Roughness pinned at 0 or 1 everywhere = plastic or chalk
    if (std.roughness === 0 || std.roughness === 1) {
      found.push({
        material: name,
        mesh: meshName,
        issue: `Roughness is ${std.roughness} (uniform) — real surfaces vary. Add a roughness map.`,
        severity: "warn",
      });
    }
    // No normal map on a non-flat surface
    if (!std.normalMap && std.roughness < 0.6) {
      found.push({
        material: name,
        mesh: meshName,
        issue: "Low roughness but no normal map — will look like plastic.",
        severity: "warn",
      });
    }
    // Metalness at extremes without variation
    if (std.metalness === 1 && !std.metalnessMap) {
      found.push({
        material: name,
        mesh: meshName,
        issue: "Uniform metalness=1 — looks like chrome. Add variation.",
        severity: "warn",
      });
    }
  }

  found.forEach((i) => issues.push(i));
  return found;
}

export function lintScene(
  scene: THREE.Scene,
  options: { print?: boolean } = {}
): LintIssue[] {
  const found: LintIssue[] = [];
  scene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        found.push(...lintMaterial(mat, mesh.name));
      });
    }
  });

  issues.push(...found);
  if (options.print !== false) {
    if (found.length === 0) {
      console.log("[MaterialLinter] ✓ No flat-material issues found.");
    } else {
      console.warn(`[MaterialLinter] ${found.length} realism issue(s):`);
      found.forEach((i) =>
        console.warn(
          `  [${i.severity}] ${i.material}${i.mesh ? ` (mesh: ${i.mesh})` : ""}: ${i.issue}`
        )
      );
    }
  }
  return found;
}

export function getLintedIssues(): LintIssue[] {
  return issues;
}
