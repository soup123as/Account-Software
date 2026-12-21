import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { Dip } from "../OperatorAkela";
import { ActDemo, ActDoor, Close, End, LEN_A, LEN_B } from "./scenes";
import { M_LEN } from "./timing";

export type ComodoDemoProps = { showSafe: boolean; audio: string | null };
export const comodoDemoDefaults: ComodoDemoProps = { showSafe: false, audio: "audio/demo-mix.wav" };

/**
 * The Comodo real-demo reel: the client's script of 17 Dec 2026 built round their two real demo clips.
 * The script opened and closed on an electrical fault ("MCB trip hui…", "cabinet ke andar"); the Comodo is
 * water-based and for small spaces with an ordinary fire, so on 21 Dec 2026 the client had those lines
 * rewritten for a shop's store room ("Jalne ki smell aayi, aapne ignore ki…"). A drawn store room door, and
 * a mosquito coil against packing material behind it, carry the hook and the close; in between, the real
 * footage plays in one fixed window, uncut inside each take and at its own speed, with the discharge
 * falling on the word that names it. (The MCB cut, on a drawn distribution board, is commit 10d6ef9.)
 * No voiceover exists yet: the cue sheet (timing.ts) is an estimate at speaking pace and the mix is music,
 * effects and the clips' own sound. Syncing to the client's recording is a data edit in the cue sheet.
 */
export const ComodoDemo: React.FC<ComodoDemoProps> = ({ showSafe, audio }) => {
  const S = TransitionSeries.Sequence;
  const O = TransitionSeries.Overlay;
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <TransitionSeries>
        <S name="1 The store room door (hook, solved, inside, talk)" durationInFrames={LEN_A}>
          <ActDoor />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="2 The real demo (intro, product, setup, take 1, take 2)" durationInFrames={LEN_B}>
          <ActDemo />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="3 Close" durationInFrames={M_LEN.close}>
          <Close />
        </S>
        <O durationInFrames={12}>
          <Dip />
        </O>
        <S name="4 End" durationInFrames={M_LEN.end}>
          <End />
        </S>
      </TransitionSeries>
      <Vignette strength={0.7} />
      <Grain opacity={0.05} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
