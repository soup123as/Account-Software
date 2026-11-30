import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { Bloom, Dip, HeatFlash, MistWash } from "../OperatorAkela";
import { R_LEN } from "./timing";
import { R1Hook, R2Morning, R3Rush, R4Blind, R5Loss, R6Product, R7System, R8Close, R9End } from "./scenes";

export type RestoProps = { showSafe: boolean; audio: string | null };
export const restoDefaults: RestoProps = { showSafe: false, audio: "audio/resto-mix.wav" };

/** "Restaurant owners" reel - a normal busy day in the kitchen; product: the Protector. */
export const RestaurantDay: React.FC<RestoProps> = ({ showSafe, audio }) => {
  const S = TransitionSeries.Sequence;
  const O = TransitionSeries.Overlay;
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <TransitionSeries>
        <S name="1 Hook" durationInFrames={R_LEN.hook}>
          <R1Hook />
        </S>
        <O durationInFrames={18}>
          <Dip />
        </O>
        <S name="2 Morning" durationInFrames={R_LEN.morning}>
          <R2Morning />
        </S>
        <O durationInFrames={16}>
          <Bloom />
        </O>
        <S name="3 Rush" durationInFrames={R_LEN.rush}>
          <R3Rush />
        </S>
        <S name="4 Blind spot" durationInFrames={R_LEN.blind}>
          <R4Blind />
        </S>
        <O durationInFrames={20}>
          <HeatFlash />
        </O>
        <S name="5 Loss" durationInFrames={R_LEN.loss}>
          <R5Loss />
        </S>
        <O durationInFrames={18}>
          <Bloom />
        </O>
        <S name="6 Product" durationInFrames={R_LEN.product}>
          <R6Product />
        </S>
        <O durationInFrames={16}>
          <Dip />
        </O>
        <S name="7 System" durationInFrames={R_LEN.system}>
          <R7System />
        </S>
        <O durationInFrames={18}>
          <MistWash />
        </O>
        <S name="8 Close" durationInFrames={R_LEN.close}>
          <R8Close />
        </S>
        <O durationInFrames={16}>
          <Dip />
        </O>
        <S name="9 End" durationInFrames={R_LEN.end}>
          <R9End />
        </S>
      </TransitionSeries>
      <Vignette strength={0.7} />
      <Grain opacity={0.05} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
