import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { Bloom, Dip } from "../OperatorAkela";
import { ActBurn, ActEmi, ActEnd, ActExit, ActExt, ActProduct, ActRemote, ActRespond, ActRewind, ActRoom, ActRun, ActSave, ActTable, RESPOND_LEN, ROOM_LEN, TABLE_LEN } from "./scenes";
import { G_LEN } from "./timing";

export type GharProps = { showSafe: boolean; audio: string | null };
export const gharDefaults: GharProps = { showSafe: false, audio: "audio/ghar-mix.wav" };

/**
 * Home reel, the client's own script of 29 Dec 2026: "Agar ghar mein aag lagi, toh sabse pehle kya lekar
 * bhagoge?" x The Protector. The things on a table that somebody would grab, the years they took, the
 * candle and the curtain, the unit on the ceiling, and the table again: you leave, the things stay.
 *
 * Every caption word and picture event sits on a cue of ./timing.ts. Until the client's recording arrives
 * those times are an estimate at speaking pace (scripts/ghar_estimate.py).
 */
export const GharEmi: React.FC<GharProps> = ({ showSafe, audio }) => {
  const S = TransitionSeries.Sequence;
  const O = TransitionSeries.Overlay;
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <TransitionSeries>
        <S name="1 Run" durationInFrames={G_LEN.hook}>
          <ActRun />
        </S>
        <O durationInFrames={10}>
          <Dip />
        </O>
        <S name="2-4 Table" durationInFrames={TABLE_LEN}>
          <ActTable />
        </S>
        <O durationInFrames={10}>
          <Dip />
        </O>
        <S name="5 Rewind" durationInFrames={G_LEN.why}>
          <ActRewind />
        </S>
        <O durationInFrames={14}>
          <Dip />
        </O>
        <S name="6 Save" durationInFrames={G_LEN.save}>
          <ActSave />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="7-8 Room" durationInFrames={ROOM_LEN}>
          <ActRoom />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="9 Extinguisher" durationInFrames={G_LEN.ext}>
          <ActExt />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="10 Burn" durationInFrames={G_LEN.burn}>
          <ActBurn />
        </S>
        <O durationInFrames={14}>
          <Bloom />
        </O>
        <S name="11 Product" durationInFrames={G_LEN.product}>
          <ActProduct />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="12 Respond" durationInFrames={RESPOND_LEN}>
          <ActRespond />
        </S>
        <O durationInFrames={14}>
          <Dip />
        </O>
        <S name="13 Remote" durationInFrames={G_LEN.remote}>
          <ActRemote />
        </S>
        <O durationInFrames={14}>
          <Dip />
        </O>
        <S name="14 Exit" durationInFrames={G_LEN.exit}>
          <ActExit />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="15 EMI" durationInFrames={G_LEN.emi}>
          <ActEmi />
        </S>
        <O durationInFrames={14}>
          <Dip />
        </O>
        <S name="16 End" durationInFrames={G_LEN.end}>
          <ActEnd />
        </S>
      </TransitionSeries>
      <Vignette strength={0.7} />
      <Grain opacity={0.05} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
