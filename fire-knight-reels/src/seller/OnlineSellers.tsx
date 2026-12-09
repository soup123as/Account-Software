import React from "react";
import { AbsoluteFill, Series, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { Captions, Header, Mark, Pill, Tag } from "../cards/kit";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { S1Hook, S2Gap, S3Product, S4Detect, S5Alert, S6Mist, S7Punch, S8Ask, S9End, Scene } from "./scenes";
import { CUE, GAPS, O_LEN, O_START, ORDER, SceneKey, WORDS } from "./timing";

export type SellerProps = { showSafe: boolean; audio: string | null; handle: string };
export const sellerDefaults: SellerProps = { showSafe: false, audio: null, handle: "Follow @thefireknightind" };

/** The meter counts the three gaps the script closes, one on each "taaki": nobody sees it, nobody knows, nobody acts. */
const Meter: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const n = GAPS.filter((x) => t >= x).length;
  const last = GAPS.filter((x) => t >= x).pop();
  const pulse = last === undefined ? 0 : Math.max(0, 1 - (t - last) / 0.3);
  return (
    <div style={{ scale: `${1 + 0.08 * pulse}`, transformOrigin: "100% 50%" }}>
      <Pill color={n === 3 ? C.gold : undefined}>
        <Tag color={C.fa} size={19}>
          Gaps closed
        </Tag>
        <div style={{ display: "flex", gap: 6 }}>
          {GAPS.map((x, i) => (
            <div key={i} style={{ width: 26, height: 6, borderRadius: 3, background: t >= x ? C.gold : "rgba(250,250,250,0.22)" }} />
          ))}
        </div>
        <Tag color={n > 0 ? C.gold : C.fa} size={19}>
          {n}/3
        </Tag>
        {n === 3 && (
          <div style={{ color: C.gold, display: "flex" }}>
            <Mark ok size={20} />
          </div>
        )}
      </Pill>
    </div>
  );
};

const Top: React.FC = () => {
  const f = useCurrentFrame();
  const o = 1 - Math.min(1, Math.max(0, (f - (O_START.end - 6)) / 6));
  if (o <= 0) return null;
  return (
    <Header o={o}>
      <Meter />
    </Header>
  );
};

/**
 * "Ek hi kamra" - online sellers x The Comodo. Format C (one belief, the reality, the fix), 37.4 s.
 * The brand look, full screen: an illustrated stock room under short English headlines, the meter, and
 * the spoken Hinglish words as captions. `audio` is null until the client's voiceover arrives.
 */
export const OnlineSellers: React.FC<SellerProps> = ({ showSafe, audio, handle }) => {
  const scenes: Record<SceneKey, React.ReactNode> = {
    hook: <S1Hook />,
    gap: <S2Gap />,
    product: <S3Product />,
    step1: <S4Detect />,
    step2: <S5Alert />,
    step3: <S6Mist />,
    punch: <S7Punch />,
    ask: <S8Ask />,
    end: <S9End handle={handle} />,
  };
  return (
    <AbsoluteFill style={{ backgroundColor: C.black }}>
      <Series>
        {ORDER.map((k) => (
          <Series.Sequence key={k} name={k} durationInFrames={O_LEN[k]}>
            <Scene k={k}>{scenes[k]}</Scene>
          </Series.Sequence>
        ))}
      </Series>
      <Top />
      <Captions words={WORDS} top={1376} hideAfter={CUE.voiceEnd + 0.2} />
      <Vignette strength={0.55} />
      <Grain opacity={0.05} />
      {showSafe && <SafeGuide />}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
