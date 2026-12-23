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
/** The voiced mix (scripts/demo_vo.sh). "audio/demo-mix.wav" is the same timeline without the voice (scripts/demo_mix.sh). */
export const comodoDemoDefaults: ComodoDemoProps = { showSafe: false, audio: "audio/demo-mix-vo.wav" };

/**
 * The Comodo real-demo reel: the client's script of 17 Dec 2026 built round their two real demo clips.
 * The script opened and closed on an electrical fault ("MCB trip hui…", "cabinet ke andar"); the Comodo is
 * water-based and for small spaces with an ordinary fire, so on 21 Dec 2026 the client had those lines
 * rewritten for a shop's store room ("Jalne ki smell aayi, aapne ignore ki…"). A drawn store room door, and
 * a mosquito coil against packing material behind it, carry the hook and the close; in between, the real
 * footage plays in one fixed window, uncut inside each take and at its own speed, with the discharge
 * falling on the word that names it. (The MCB cut, on a drawn distribution board, is commit 10d6ef9.)
 * The cue sheet (timing.ts) is written from a voiceover's word times by scripts/demo_vo_sync.py. Since 23 Dec
 * 2026 that voice is the client's own take (public/audio/vo-demo.mp3; its word times, measured on the
 * recording by scripts/vo_demo_words.py, are src/demo/vo-demo.json). A new take replaces both and the reel
 * re-times itself (scripts/demo_vo.sh). The stand-in voice of the first voiced cut is kept beside them.
 * scripts/demo_estimate.py still writes the sheet without any voice, from a syllable model.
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
