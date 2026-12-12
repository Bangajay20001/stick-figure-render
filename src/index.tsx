import React from "react";
import { Composition, registerRoot } from "remotion";
import { SiulRoot } from "./projects/siul-malam/index";
import { Film as EdukasiKartunEp04Film, FILM_FRAMES as EdukasiKartunEp04Frames } from "./videos/edukasi-kartun-ep04-wabah-tawa/Film";
registerRoot(() => (
  <>
    <SiulRoot />
    <Composition id="EdukasiKartunEp04" component={EdukasiKartunEp04Film} durationInFrames={EdukasiKartunEp04Frames} fps={30} width={1080} height={1920} />
  </>
));
