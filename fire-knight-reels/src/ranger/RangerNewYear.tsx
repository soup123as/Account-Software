import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries } from "@remotion/transitions";
import { C } from "../fk/theme";
import { Grain, SafeGuide, Vignette } from "../fk/ui";
import { Bloom, Dip } from "../OperatorAkela";
import { AFTER_LEN, ActAfter, ActBills, ActDamage, ActEnd, ActEve, ActExpect, ActGen, ActHomes, ActHook, ActNewPlan, ActPlan, ActProduct, ActRanger, BILLS_LEN, EVE_LEN, GEN_LEN, RANGER_LEN } from "./scenes";
import { R_LEN } from "./timing";

export type RangerNYProps = { showSafe: boolean; audio: string | null };
export const rangerNYDefaults: RangerNYProps = { showSafe: false, audio: "audio/ranger-mix-vo.wav" };

/**
 * New Year reel, the client's own script of 30 Dec 2026: "New Year ki subah aapke business ka revenue
 * zero ho jaaye… lekin expenses wahi rahein, toh?" x The Ranger. A factory floor on 1 January with its
 * generator and machine burnt out, the evening before, the owner's planner, the bills that stay due, the
 * Ranger on the generator's engine bay, the homes that live on one machine, and the planner again.
 *
 * Every caption word and picture event sits on a cue of ./timing.ts (estimated at speaking pace by
 * scripts/ranger_estimate.py until the client's voiceover arrives).
 */
export const RangerNewYear: React.FC<RangerNYProps> = ({ showSafe, audio }) => {
  const S = TransitionSeries.Sequence;
  const O = TransitionSeries.Overlay;
  const acts: [string, number, React.FC, number, "dip" | "bloom"][] = [
    ["1 Hook", R_LEN.hook, ActHook, 12, "dip"],
    ["2-3 Eve", EVE_LEN, ActEve, 10, "dip"],
    ["4 Plan", R_LEN.plan, ActPlan, 12, "dip"],
    ["5-6 Generator", GEN_LEN, ActGen, 10, "dip"],
    ["7 Damage", R_LEN.damage, ActDamage, 12, "dip"],
    ["8 Expect", R_LEN.expect, ActExpect, 10, "dip"],
    ["9-10 After", AFTER_LEN, ActAfter, 12, "dip"],
    ["11-12 Bills", BILLS_LEN, ActBills, 14, "bloom"],
    ["13 Product", R_LEN.product, ActProduct, 12, "dip"],
    ["14-16 Ranger", RANGER_LEN, ActRanger, 14, "dip"],
    ["17 Homes", R_LEN.homes, ActHomes, 12, "dip"],
    ["18 New plan", R_LEN.newplan, ActNewPlan, 14, "dip"],
    ["19 End", R_LEN.end, ActEnd, 0, "dip"],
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
