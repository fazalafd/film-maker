import { Composition } from "remotion";
import { SampleComponent } from "./SampleVideo";
import { Movie3D } from "./Movie3D";
import { BoyCatWalk } from "./BoyCatWalk";
import { CARTOON_FPS } from "./cartoonShared";

export const SampleComposition = () => {
  return (
    <Composition
      id="SampleCartoon"
      component={SampleComponent}
      durationInFrames={1800}
      fps={CARTOON_FPS}
      width={1920}
      height={1080}
    />
  );
};

export const Movie3DComposition = () => {
  return (
    <Composition
      id="Movie3D"
      component={Movie3D}
      durationInFrames={1800}
      fps={CARTOON_FPS}
      width={1920}
      height={1080}
    />
  );
};

export const BoyCatWalkComposition = () => {
  return (
    <Composition
      id="BoyCatWalk"
      component={BoyCatWalk}
      durationInFrames={150}
      fps={CARTOON_FPS}
      width={1920}
      height={1080}
    />
  );
};
