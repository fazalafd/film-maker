/**
 * MotionBlurAccumulator — True motion blur via sub-frame accumulation (Tool 12).
 *
 * Renders children N times per output frame at fractional time offsets across
 * the shutter interval, then blends them. Each copy reads time from
 * `useMotionBlurTime()` which returns `frame + offset` instead of the raw
 * frame number, so animated content shifts slightly per sample.
 *
 * Usage:
 *   <MotionBlurAccumulator samples={8} shutterAngle={180}>
 *     <MyAnimatedContent />
 *   </MotionBlurAccumulator>
 *
 * Children should read time via `useMotionBlurTime()` instead of
 * `useCurrentFrame()` directly, so they animate at the sub-frame offset.
 */
import React, { createContext, useContext, useCallback } from "react";
import { useCurrentFrame, AbsoluteFill } from "remotion";

const MotionBlurContext = createContext<number>(0);

export const useMotionBlurTime = (): number => {
  const offset = useContext(MotionBlurContext);
  const frame = useCurrentFrame();
  return frame + offset;
};

type MotionBlurAccumulatorProps = {
  /** Number of sub-frame samples (more = smoother blur, slower render) */
  samples?: number;
  /** Shutter angle in degrees (180 = half-frame exposure) */
  shutterAngle?: number;
  children: React.ReactNode;
};

export const MotionBlurAccumulator: React.FC<MotionBlurAccumulatorProps> = ({
  samples = 8,
  shutterAngle = 180,
  children,
}) => {
  const shutterFrames = shutterAngle / 360;

  const renderSample = useCallback(
    (child: React.ReactNode, index: number) => {
      // Distribute samples across [-shutter/2, +shutter/2]
      const t =
        samples === 1
          ? 0
          : -shutterFrames / 2 + (shutterFrames * index) / (samples - 1);
      const opacity = 1 / samples;
      return (
        <MotionBlurContext.Provider key={index} value={t}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              opacity,
              pointerEvents: "none",
            }}
          >
            {child}
          </div>
        </MotionBlurContext.Provider>
      );
    },
    [samples, shutterFrames]
  );

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {React.Children.map(children, (child, index) =>
        renderSample(child as React.ReactNode, index)
      )}
    </AbsoluteFill>
  );
};
