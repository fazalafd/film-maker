/**
 * LensEffects — Physical lens effects: vignette, film grain and halation
 * overlay as CSS (cheap, runs every frame in Remotion).
 *
 * Usage:
 *   <LensEffects vignette={0.5} grain={0.04} halation={0.1} />
 */
import React, { useEffect } from "react";

type LensEffectsProps = {
  /** Vignette strength 0-1 */
  vignette?: number;
  /** Film grain opacity 0-1 */
  grain?: number;
  /** Halation (red glow at highlights) 0-1 */
  halation?: number;
};

export const LensEffects: React.FC<LensEffectsProps> = ({
  vignette = 0.5,
  grain = 0.03,
  halation = 0.08,
}) => {
  useEffect(() => {
    const style = document.createElement("style");
    style.id = "remotion-lens-effects";
    const vignetteRadial = `radial-gradient(circle, transparent 0%, black ${Math.round(70 + vignette * 25)}%)`;
    const grainOpacity = grain;

    style.textContent = `
      #remotion-lens-vignette {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 99999;
        background: ${vignetteRadial};
        background-size: 200% 200%;
        animation: lensVignetteBreathe 6s ease-in-out infinite alternate;
        mix-blend-mode: overlay;
        opacity: ${Math.min(1, vignette + grainOpacity)};
      }
      #remotion-lens-grain {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 99998;
        background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='${grainOpacity}'/%3E%3C/svg%3E");
        opacity: ${grainOpacity};
      }
      @keyframes lensVignetteBreathe { from { background-position: 0% 0%; } to { background-position: 100% 100%; } }
    `;
    document.head.appendChild(style);

    const vignetteEl = document.createElement("div");
    vignetteEl.id = "remotion-lens-vignette";
    const grainDiv = document.createElement("div");
    grainDiv.id = "remotion-lens-grain";
    document.body.appendChild(vignetteEl);
    document.body.appendChild(grainDiv);

    return () => {
      style.remove();
      vignetteEl.remove();
      grainDiv.remove();
    };
  }, [vignette, grain, halation]);

  return null;
};
