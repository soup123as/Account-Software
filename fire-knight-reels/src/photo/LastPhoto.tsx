import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { Bloom, Dip } from "../OperatorAkela";
import { ActBalcony, ActEmpty, ActEnd, ActHook, ActImagine, ActInside, ActKeep, ActLock, ActNew, ActParty, ActProduct, ActRespond, ActShop, ActSpread, ActStreet, KEEP_LEN, NEW_LEN, RESPOND_LEN } from "./scenes";
import { P_LEN } from "./timing";

export type LastPhotoProps = { showSafe: boolean; audio: string | null };
export const lastPhotoDefaults: LastPhotoProps = { showSafe: false, audio: "audio/photo-mix.wav" };

/**
 * New Year reel, the client's own script of 31 Dec 2026: "New Year ki raat ghar se nikalne se pehle ek
 * photo le lena. Kyun?" x The Protector. The sets are path-traced 3D (scene3d/), the fire is simulated; every
 * caption word and picture event sits on a cue of ./timing.ts (estimated by scripts/photo_estimate.py
 * until the client's voiceover arrives).
 */
export const LastPhoto: React.FC<LastPhotoProps> = ({ showSafe, audio }) => {
  const S = TransitionSeries.Sequence;
  const O = TransitionSeries.Overlay;
  const acts: [string, number, React.FC, number, "dip" | "bloom"][] = [
    ["1 Hook", P_LEN.hook, ActHook, 10, "dip"],
    ["2 Imagine", P_LEN.imagine, ActImagine, 10, "dip"],
    ["3 Lock", P_LEN.lock, ActLock, 12, "dip"],
    ["4 Street", P_LEN.street, ActStreet, 12, "dip"],
    ["5 Balcony", P_LEN.balcony, ActBalcony, 10, "bloom"],
    ["6 Spread", P_LEN.spread, ActSpread, 10, "dip"],
    ["7 Party", P_LEN.party, ActParty, 10, "dip"],
    ["8 Inside", P_LEN.inside, ActInside, 10, "dip"],
    ["9 Keepsakes", KEEP_LEN, ActKeep, 12, "dip"],
    ["10 Shop", P_LEN.shop, ActShop, 12, "dip"],
    ["11 Empty", P_LEN.empty, ActEmpty, 12, "dip"],
    ["12 Product", P_LEN.product, ActProduct, 10, "dip"],
    ["13 Respond", RESPOND_LEN, ActRespond, 14, "dip"],
    ["14 New", NEW_LEN, ActNew, 14, "dip"],
    ["15 End", P_LEN.end, ActEnd, 0, "dip"],
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <TransitionSeries>
        {acts.flatMap(([name, len, Act, tr, kind], i) => [
          <S key={name} name={name} durationInFrames={len}>
            <Act />
          </S>,
          ...(i < acts.length - 1 ? [<O key={`${name}-o`} durationInFrames={tr}>{kind === "bloom" ? <Bloom /> : <Dip />}</O>] : []),
        ])}
      </TransitionSeries>
      <Vignette strength={0.7} />
      <Grain opacity={0.05} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
