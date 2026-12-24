import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { Bloom, Dip, MistWash } from "../OperatorAkela";
import { S1Street, S3Day, S4Home, S5Risk, S6Pov, S7Fire, S8Product, S9Sense, S10Alert, S11Spray, S12Stop, S13Arrive, S14Door, S15End } from "./scenes";
import { X_LEN } from "./timing";

export type SantaDriverProps = { showSafe: boolean; audio: string | null };
export const santaDriverDefaults: SantaDriverProps = { showSafe: false, audio: "audio/santa-mix.wav" };

/**
 * Christmas reel, the client's own script of 24 Dec 2026: "Har Santa laal kapdon mein nahi aata" x The
 * Sentinel. The Santa who does not wear red is the man who drives for a living: in the wet road under the
 * taxi is a sleigh, at the start and when he comes home.
 *
 * Every caption word and picture event sits on a cue of ./timing.ts. Until the client's recording arrives
 * those times are an estimate at speaking pace (scripts/santa_estimate.py).
 * Two cuts are hard and land on their word: the driver's seat to the bay ("aur bonnet ke andar") and the
 * studio card back to the bay ("detect").
 */
export const SantaDriver: React.FC<SantaDriverProps> = ({ showSafe, audio }) => {
  const S = TransitionSeries.Sequence;
  const O = TransitionSeries.Overlay;
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <TransitionSeries>
        <S name="1 Street" durationInFrames={X_LEN.street + X_LEN.van}>
          <S1Street />
        </S>
        <O durationInFrames={14}>
          <Dip />
        </O>
        <S name="3 Day" durationInFrames={X_LEN.day}>
          <S3Day />
        </S>
        <O durationInFrames={10}>
          <Dip />
        </O>
        <S name="4 Home" durationInFrames={X_LEN.home}>
          <S4Home />
        </S>
        <O durationInFrames={14}>
          <Dip />
        </O>
        <S name="5 Risk" durationInFrames={X_LEN.risk}>
          <S5Risk />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="6 Pov" durationInFrames={X_LEN.pov}>
          <S6Pov />
        </S>
        <S name="7 Fire" durationInFrames={X_LEN.fire}>
          <S7Fire />
        </S>
        <O durationInFrames={14}>
          <Bloom />
        </O>
        <S name="8 Product" durationInFrames={X_LEN.product}>
          <S8Product />
        </S>
        <S name="9 Sense" durationInFrames={X_LEN.sense}>
          <S9Sense />
        </S>
        <O durationInFrames={10}>
          <Dip />
        </O>
        <S name="10 Alert" durationInFrames={X_LEN.alert}>
          <S10Alert />
        </S>
        <O durationInFrames={10}>
          <Dip />
        </O>
        <S name="11 Spray" durationInFrames={X_LEN.spray}>
          <S11Spray />
        </S>
        <O durationInFrames={14}>
          <MistWash />
        </O>
        <S name="12 Stop" durationInFrames={X_LEN.stop}>
          <S12Stop />
        </S>
        <O durationInFrames={14}>
          <Dip />
        </O>
        <S name="13 Arrive" durationInFrames={X_LEN.arrive}>
          <S13Arrive />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="14 Door" durationInFrames={X_LEN.door}>
          <S14Door />
        </S>
        <O durationInFrames={14}>
          <Dip />
        </O>
        <S name="15 End" durationInFrames={X_LEN.end}>
          <S15End />
        </S>
      </TransitionSeries>
      <Vignette strength={0.7} />
      <Grain opacity={0.05} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
