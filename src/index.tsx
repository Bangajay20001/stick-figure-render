import React from "react";
import { Composition, registerRoot } from "remotion";
import { SiulRoot } from "./projects/siul-malam/index";
import { Film as EdukasiKartunEp04Film, FILM_FRAMES as EdukasiKartunEp04Frames } from "./videos/edukasi-kartun-ep04-wabah-tawa/Film";
import { Film as EduKartun09Film, FILM_FRAMES as EduKartun09Frames } from "./videos/edukasi-kartun-ep09-madu-abadi/Film";
registerRoot(() => (
  <>
    <SiulRoot />
    <Composition id="EdukasiKartunEp04" component={EdukasiKartunEp04Film} durationInFrames={EdukasiKartunEp04Frames} fps={30} width={1080} height={1920} />
    <Composition id="EduKartun09" component={EduKartun09Film} durationInFrames={EduKartun09Frames} fps={30} width={1080} height={1920} />
  </>
));
