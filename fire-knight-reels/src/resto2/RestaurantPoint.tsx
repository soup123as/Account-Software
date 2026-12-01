import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { Bloom, Dip, HeatFlash, MistWash } from "../OperatorAkela";
import { Q_LEN } from "./timing";
import { Q1Hook, Q2Friday, Q3Load, Q4Point, Q5Who, Q6Night, Q7Gap, Q8Product, Q9System, Q10Both, Q11NextDay, Q12End } from "./scenes";

export type Resto2Props = { showSafe: boolean; audio: string | null };
export const resto2Defaults: Resto2Props = { showSafe: false, audio: "audio/resto2-mix.wav" };

/** "Restaurant owners 2" reel - the electrical point behind the kitchen; product: the Protector. */
export const RestaurantPoint: React.FC<Resto2Props> = ({ showSafe, audio }) => {
  const S = TransitionSeries.Sequence;
  const O = TransitionSeries.Overlay;
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <TransitionSeries>
        <S name="1 hook" durationInFrames={Q_LEN.hook}>
          <Q1Hook />
        </S>
        <O durationInFrames={18}>
          <Dip />
        </O>
        <S name="2 friday" durationInFrames={Q_LEN.friday}>
          <Q2Friday />
        </S>
        <O durationInFrames={18}>
          <Bloom />
        </O>
        <S name="3 load" durationInFrames={Q_LEN.load}>
          <Q3Load />
        </S>
        <S name="4 point" durationInFrames={Q_LEN.point}>
          <Q4Point />
        </S>
        <O durationInFrames={18}>
          <Dip />
        </O>
        <S name="5 who" durationInFrames={Q_LEN.who}>
          <Q5Who />
        </S>
        <O durationInFrames={18}>
          <Dip />
        </O>
        <S name="6 night" durationInFrames={Q_LEN.night}>
          <Q6Night />
        </S>
        <S name="7 gap" durationInFrames={Q_LEN.gap}>
          <Q7Gap />
        </S>
        <O durationInFrames={18}>
          <HeatFlash />
        </O>
        <S name="8 product" durationInFrames={Q_LEN.product}>
          <Q8Product />
        </S>
        <O durationInFrames={18}>
          <Dip />
        </O>
        <S name="9 system" durationInFrames={Q_LEN.system}>
          <Q9System />
        </S>
        <O durationInFrames={18}>
          <MistWash />
        </O>
        <S name="10 both" durationInFrames={Q_LEN.both}>
          <Q10Both />
        </S>
        <O durationInFrames={18}>
          <Dip />
        </O>
        <S name="11 nextday" durationInFrames={Q_LEN.nextday}>
          <Q11NextDay />
        </S>
        <O durationInFrames={18}>
          <Dip />
        </O>
        <S name="12 end" durationInFrames={Q_LEN.end}>
          <Q12End />
        </S>
      </TransitionSeries>
      <Vignette strength={0.7} />
      <Grain opacity={0.05} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
