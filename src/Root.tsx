import React from "react";
import { Composition } from "remotion";
import { Movie3DComposition, BoyCatWalkComposition } from "./SampleComposition";
import { Cartoon2DComposition } from "./Cartoon2D";
import { Cartoon3DComposition } from "./Cartoon3D";
import { HaveliShadowComposition } from "./HaveliShadow";
import { RoadMonsterComposition } from "./RoadMonster";
import { MonsterRoadComposition } from "./MonsterRoad";
import { RealismComposition } from "./RealismStudio";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <RoadMonsterComposition />
      <MonsterRoadComposition />
      <HaveliShadowComposition />
      <Movie3DComposition />
      <BoyCatWalkComposition />
      <Cartoon2DComposition />
      <Cartoon3DComposition />
      <Composition
        id="Realism"
        component={RealismComposition}
        durationInFrames={360}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
