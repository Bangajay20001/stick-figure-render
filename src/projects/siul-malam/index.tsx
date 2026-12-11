import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, SiulFilm } from "./Film";
export const SiulRoot: React.FC = () => (
  <Folder name="siul-malam">
    <Composition id="siul-malam-FILM" component={SiulFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
  </Folder>
);
