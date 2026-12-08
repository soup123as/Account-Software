import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { Dip, HeatFlash, MistWash } from "../OperatorAkela";
import { Q_LEN } from "./timing";
import { K1Hook, K2Monday, K3Problem, K4Normal, K5Down, K6Stakes, K7Fault, K8Product, K9System, K10Sign, K11Business, K12End } from "./scenes";

export type CorpProps = { showSafe: boolean; audio: string | null };
export const corpDefaults: CorpProps = { showSafe: false, audio: "audio/corp-mix-vo.wav" };

/**
 * "Corporate owners" reel: a Monday-morning client presentation, a loose connection heating inside the
 * server room's electrical cabinet, the network going down - and the Sentinel (the clean agent model: the
 * client's product for an electrical fire since 8 Dec 2026; the reel first showed the Comodo). Cut word by word to the
 * client's voiceover: the cue sheet in src/corp/timing.ts is written by scripts/vo_corp_sync.py and the
 * mix (voice over the ducked bed) by scripts/corp_vo.sh. Every overlay below sits inside a pause in the
 * voice, half before its cut and half after.
 */
export const CorporateMonday: React.FC<CorpProps> = ({ showSafe, audio }) => {
  const S = TransitionSeries.Sequence;
  const O = TransitionSeries.Overlay;
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <TransitionSeries>
        {/* the tower runs on from the hook into the morning: no cut to cover */}
        <S name="1 hook" durationInFrames={Q_LEN.hook}>
          <K1Hook />
        </S>
        <S name="2 monday" durationInFrames={Q_LEN.monday}>
          <K2Monday />
        </S>
        <O durationInFrames={10}>
          <Dip />
        </O>
        <S name="3 problem" durationInFrames={Q_LEN.problem}>
          <K3Problem />
        </S>
        <O durationInFrames={8}>
          <Dip />
        </O>
        <S name="4 normal" durationInFrames={Q_LEN.normal}>
          <K4Normal />
        </S>
        {/* the desk runs on, then the smoking door runs on */}
        <S name="5 down" durationInFrames={Q_LEN.down}>
          <K5Down />
        </S>
        <S name="6 stakes" durationInFrames={Q_LEN.stakes}>
          <K6Stakes />
        </S>
        <O durationInFrames={10}>
          <Dip />
        </O>
        <S name="7 fault" durationInFrames={Q_LEN.fault}>
          <K7Fault />
        </S>
        <O durationInFrames={12}>
          <HeatFlash />
        </O>
        <S name="8 product" durationInFrames={Q_LEN.product}>
          <K8Product />
        </S>
        {/* the voice runs straight on here ("...aata hai. Sentinel ka clean agent variant enclosed..."), so
            the card holds through "variant" and this cut lands on "enclosed": a short dip, not a pause */}
        <O durationInFrames={6}>
          <Dip />
        </O>
        <S name="9 system" durationInFrames={Q_LEN.system}>
          <K9System />
        </S>
        <O durationInFrames={12}>
          <MistWash />
        </O>
        <S name="10 sign" durationInFrames={Q_LEN.sign}>
          <K10Sign />
        </S>
        <O durationInFrames={10}>
          <Dip />
        </O>
        <S name="11 business" durationInFrames={Q_LEN.business}>
          <K11Business />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="12 end" durationInFrames={Q_LEN.end}>
          <K12End />
        </S>
      </TransitionSeries>
      <Vignette strength={0.7} />
      <Grain opacity={0.05} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
