import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { Bloom, Dip } from "../OperatorAkela";
import { D1Hook, D2Lift, D3Gas, D4Checks, D5Leave, D6Still, D7Board } from "./scenes1";
import { D8Problem, D9Empty, D10Product, D11Monitor, D12Respond, D13Lock, D14End } from "./scenes2";
import { D_LEN } from "./timing";

export type DoBaarProps = { showSafe: boolean; audio: string | null };
export const doBaarDefaults: DoBaarProps = { showSafe: false, audio: "audio/taala-mix-vo.wav" };

/**
 * "Do baar" reel - the client's own script of 10 Dec 2026: the lock you pull twice, the things you go
 * back to check, the things left running, the extension board behind the sofa; product: the Protector.
 * Cut to the client's voiceover of 11 Dec 2026 (see timing.ts): every caption word and picture event sits
 * on the word that names it.
 * Scenes that share a shot (the living room from "Lekin fridge?" to "use karega kaun?", the unit from
 * "Ceiling se" to the locked door) run on without a transition: the camera carries them.
 * The voice leaves a third of a second between sentences, so the four transitions after the hook are as
 * short as the pause they sit in (10 to 12 frames).
 */
export const DoBaar: React.FC<DoBaarProps> = ({ showSafe, audio }) => {
  const S = TransitionSeries.Sequence;
  const O = TransitionSeries.Overlay;
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <TransitionSeries>
        <S name="1 Hook" durationInFrames={D_LEN.hook}>
          <D1Hook />
        </S>
        <O durationInFrames={16}>
          <Dip />
        </O>
        <S name="2 Lift" durationInFrames={D_LEN.lift}>
          <D2Lift />
        </S>
        <S name="3 Gas" durationInFrames={D_LEN.gas}>
          <D3Gas />
        </S>
        <S name="4 Checks" durationInFrames={D_LEN.checks}>
          <D4Checks />
        </S>
        <S name="5 Leave" durationInFrames={D_LEN.leave}>
          <D5Leave />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="6 Still on" durationInFrames={D_LEN.still}>
          <D6Still />
        </S>
        <S name="7 Board" durationInFrames={D_LEN.board}>
          <D7Board />
        </S>
        <S name="8 Problem" durationInFrames={D_LEN.problem}>
          <D8Problem />
        </S>
        <S name="9 Empty" durationInFrames={D_LEN.empty}>
          <D9Empty />
        </S>
        <O durationInFrames={12}>
          <Bloom />
        </O>
        <S name="10 Product" durationInFrames={D_LEN.product}>
          <D10Product />
        </S>
        <O durationInFrames={10}>
          <Dip />
        </O>
        <S name="11 Monitor" durationInFrames={D_LEN.monitor}>
          <D11Monitor />
        </S>
        <S name="12 Respond" durationInFrames={D_LEN.respond}>
          <D12Respond />
        </S>
        <S name="13 Lock" durationInFrames={D_LEN.lock}>
          <D13Lock />
        </S>
        <O durationInFrames={10}>
          <Bloom />
        </O>
        <S name="14 End" durationInFrames={D_LEN.end}>
          <D14End />
        </S>
      </TransitionSeries>
      <Vignette strength={0.7} />
      <Grain opacity={0.05} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
