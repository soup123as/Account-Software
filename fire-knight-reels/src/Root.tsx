import { CloseBoard, CloseProposal, CUT } from "./person/CloseProposal";
import "./fk/fonts";
import React from "react";
import { AbsoluteFill, Composition, Folder } from "remotion";
import { OperatorAkela, akelaDefaults } from "./OperatorAkela";
import { S1Hook } from "./scenes/S1Hook";
import { S2Night } from "./scenes/S2Night";
import { S3Operator } from "./scenes/S3Operator";
import { S4System } from "./scenes/S4System";
import { S4Rehook } from "./scenes/S4Rehook";
import { S5Product } from "./scenes/S5Product";
import { S5Hero } from "./scenes/S5Hero";
import { T1Hook } from "./truck/T1Hook";
import { TruckOwners, truckDefaults } from "./truck/TruckOwners";
import { T_TOTAL } from "./truck/timing";
import { TruckThumbnail } from "./truck/TruckThumbnail";
import { Still } from "remotion";
import { ShopOwners, shopDefaults } from "./shop/ShopOwners";
import { S_TOTAL } from "./shop/timing";
import { ShopThumbnail } from "./shop/ShopThumbnail";
import { BusOwners, busDefaults } from "./bus/BusOwners";
import { B_TOTAL } from "./bus/timing";
import { BusThumbnail } from "./bus/BusThumbnail";
import { ServerAlarm, serverDefaults } from "./server/ServerAlarm";
import { V_TOTAL } from "./server/timing";
import { ServerThumbnail } from "./server/ServerThumbnail";
import { NightCall, callDefaults } from "./call/NightCall";
import { N_TOTAL } from "./call/timing";
import { CallThumbnail } from "./call/CallThumbnail";
import { NightCallCards, cardsDefaults } from "./cards/NightCallCards";
import { NightCallFull, fullDefaults } from "./full/NightCallFull";
import { EvOwners, evDefaults } from "./ev/EvOwners";
import { E_TOTAL } from "./ev/timing";
import { EvThumbnail } from "./ev/EvThumbnail";
import { PillowCharge, pillowDefaults } from "./bed/PillowCharge";
import { P_TOTAL } from "./bed/timing";
import { RestaurantDay, restoDefaults } from "./resto/RestaurantDay";
import { R_TOTAL } from "./resto/timing";
import { RestaurantPoint, resto2Defaults } from "./resto2/RestaurantPoint";
import { Q_TOTAL } from "./resto2/timing";
import { RestaurantThumbnail } from "./resto2/RestaurantThumbnail";
import { CorporateMonday, corpDefaults } from "./corp/CorporateMonday";
import { Q_TOTAL as K_TOTAL } from "./corp/timing";
import { CorporateThumbnail } from "./corp/CorporateThumbnail";
import { OnlineSellers, sellerDefaults } from "./seller/OnlineSellers";
import { O_TOTAL } from "./seller/timing";
import { SantaDriver, santaDriverDefaults } from "./santa-driver/SantaDriver";
import { SantaDriverThumbnail } from "./santa-driver/SantaDriverThumbnail";
import { GharEmi, gharDefaults } from "./ghar/GharEmi";
import { RangerNewYear, rangerNYDefaults } from "./ranger/RangerNewYear";
import { RangerThumbnail } from "./ranger/RangerThumbnail";
import { PersonIntro, PI_TOTAL, personIntroDefaults } from "./person/PersonIntro";
import { R_TOTAL as RNY_TOTAL } from "./ranger/timing";
import { Print } from "./photo/Prints";
import { LastPhoto, lastPhotoDefaults } from "./photo/LastPhoto";
import { P_TOTAL as PHOTO_TOTAL } from "./photo/timing";
import { G_TOTAL } from "./ghar/timing";
import { ChristmasPost, POST_H, POST_W } from "./posts/ChristmasPost";
import { X_TOTAL } from "./santa-driver/timing";
import { DoBaar, doBaarDefaults } from "./taala/DoBaar";
import { D_TOTAL } from "./taala/timing";
import { DoBaarThumbnail } from "./taala/DoBaarThumbnail";
import { ComodoDemo, comodoDemoDefaults } from "./demo/ComodoDemo";
import { ComodoDemoThumbnail } from "./demo/ComodoDemoThumbnail";
import { M_TOTAL } from "./demo/timing";
import { FPS, H, SCENES, TOTAL, W } from "./fk/theme";
import { Grain, SafeGuide, Vignette } from "./fk/ui";

/** Standalone scene preview with the same film finish as the reel. */
const scene = (Comp: React.FC) => {
  const Wrapped: React.FC<{ showSafe: boolean }> = ({ showSafe }) => (
    <AbsoluteFill style={{ background: "#0B0B0C" }}>
      <Comp />
      <Vignette strength={0.7} />
      <Grain />
      {showSafe && <SafeGuide />}
    </AbsoluteFill>
  );
  return Wrapped;
};

const s1 = scene(S1Hook);
const s2 = scene(S2Night);
const s3 = scene(S3Operator);
const s4 = scene(S4Rehook);
const s4b = scene(S4System);
const s5 = scene(S5Product);
const S6Only: React.FC = () => <S5Hero />;
const s6 = scene(S6Only);
const t1 = scene(T1Hook);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="OperatorAkela"
      component={OperatorAkela}
      durationInFrames={TOTAL}
      fps={FPS}
      width={W}
      height={H}
      defaultProps={akelaDefaults}
    />
    <Folder name="OperatorAkela-Scenes">
      <Composition id="S1-Hook" component={s1} durationInFrames={SCENES.hook} fps={FPS} width={W} height={H} defaultProps={{ showSafe: false }} />
      <Composition id="S2-Night" component={s2} durationInFrames={SCENES.night} fps={FPS} width={W} height={H} defaultProps={{ showSafe: false }} />
      <Composition id="S3-Operator" component={s3} durationInFrames={SCENES.operator} fps={FPS} width={W} height={H} defaultProps={{ showSafe: false }} />
      <Composition id="S4-Rehook" component={s4} durationInFrames={SCENES.rehook} fps={FPS} width={W} height={H} defaultProps={{ showSafe: false }} />
      <Composition id="S5-Product" component={s5} durationInFrames={SCENES.product} fps={FPS} width={W} height={H} defaultProps={{ showSafe: false }} />
      <Composition id="S6-System" component={s4b} durationInFrames={SCENES.system} fps={FPS} width={W} height={H} defaultProps={{ showSafe: false }} />
      <Composition id="S7-Hero" component={s6} durationInFrames={SCENES.hero} fps={FPS} width={W} height={H} defaultProps={{ showSafe: false }} />
    </Folder>
    <Composition id="TruckOwners" component={TruckOwners} durationInFrames={T_TOTAL} fps={FPS} width={W} height={H} defaultProps={truckDefaults} />
    <Still id="TruckThumbnail" component={TruckThumbnail} width={W} height={H} />
    <Composition id="ShopOwners" component={ShopOwners} durationInFrames={S_TOTAL} fps={FPS} width={W} height={H} defaultProps={shopDefaults} />
    <Composition id="BusOwners" component={BusOwners} durationInFrames={B_TOTAL} fps={FPS} width={W} height={H} defaultProps={busDefaults} />
    <Still id="BusThumbnail" component={BusThumbnail} width={W} height={H} />
    <Still id="ShopThumbnail" component={ShopThumbnail} width={W} height={H} />
    <Composition id="ServerAlarm" component={ServerAlarm} durationInFrames={V_TOTAL} fps={FPS} width={W} height={H} defaultProps={serverDefaults} />
    <Still id="ServerThumbnail" component={ServerThumbnail} width={W} height={H} />
    <Composition id="NightCall" component={NightCall} durationInFrames={N_TOTAL} fps={FPS} width={W} height={H} defaultProps={callDefaults} />
    <Still id="CallThumbnail" component={CallThumbnail} width={W} height={H} />
    <Composition id="NightCallCards" component={NightCallCards} durationInFrames={N_TOTAL} fps={FPS} width={W} height={H} defaultProps={cardsDefaults} />
    <Composition id="NightCallFull" component={NightCallFull} durationInFrames={N_TOTAL} fps={FPS} width={W} height={H} defaultProps={fullDefaults} />
    <Composition id="EvOwners" component={EvOwners} durationInFrames={E_TOTAL} fps={FPS} width={W} height={H} defaultProps={evDefaults} />
    <Still id="EvThumbnail" component={EvThumbnail} width={W} height={H} />
    <Composition id="PillowCharge" component={PillowCharge} durationInFrames={P_TOTAL} fps={FPS} width={W} height={H} defaultProps={pillowDefaults} />
    <Composition id="RestaurantDay" component={RestaurantDay} durationInFrames={R_TOTAL} fps={FPS} width={W} height={H} defaultProps={restoDefaults} />
    <Composition id="RestaurantPoint" component={RestaurantPoint} durationInFrames={Q_TOTAL} fps={FPS} width={W} height={H} defaultProps={resto2Defaults} />
    <Still id="RestaurantThumbnail" component={RestaurantThumbnail} width={W} height={H} defaultProps={{ t: 5 }} />
    <Composition id="CorporateMonday" component={CorporateMonday} durationInFrames={K_TOTAL} fps={FPS} width={W} height={H} defaultProps={corpDefaults} />
    <Still id="CorporateThumbnail" component={CorporateThumbnail} width={W} height={H} defaultProps={{ t: 67 }} />
    <Composition id="OnlineSellers" component={OnlineSellers} durationInFrames={O_TOTAL} fps={FPS} width={W} height={H} defaultProps={sellerDefaults} />
    <Composition id="SantaDriver" component={SantaDriver} durationInFrames={X_TOTAL} fps={FPS} width={W} height={H} defaultProps={santaDriverDefaults} />
    <Still id="SantaDriverThumbnail" component={SantaDriverThumbnail} width={W} height={H} defaultProps={{ t: 34 }} />
    <Composition id="GharEmi" component={GharEmi} durationInFrames={G_TOTAL} fps={FPS} width={W} height={H} defaultProps={gharDefaults} />
    <Composition id="CloseProposal" component={CloseProposal} durationInFrames={CUT.len} fps={30} width={1080} height={1920} />
      <Still id="CloseBoard" component={CloseBoard} width={2380} height={1120} />
      <Composition id="PersonIntro" component={PersonIntro} durationInFrames={PI_TOTAL} fps={FPS} width={W} height={H} defaultProps={personIntroDefaults} />
    <Still id="RangerThumbnail" component={RangerThumbnail} width={W} height={H} defaultProps={{ t: 47 }} />
    <Composition id="RangerNewYear" component={RangerNewYear} durationInFrames={RNY_TOTAL} fps={FPS} width={W} height={H} defaultProps={rangerNYDefaults} />
    <Composition id="LastPhoto" component={LastPhoto} durationInFrames={PHOTO_TOTAL} fps={FPS} width={W} height={H} defaultProps={lastPhotoDefaults} />
    <Still
      id="PhotoPrint"
      component={Print}
      width={900}
      height={660}
      defaultProps={{ kind: "family" as const, w: 900, h: 660, flash: 0 }}
      calculateMetadata={({ props }) => ({ width: props.w, height: props.h })}
    />
    <Still id="ChristmasPost" component={ChristmasPost} width={POST_W} height={POST_H} defaultProps={{ guides: false }} />
    <Composition id="DoBaar" component={DoBaar} durationInFrames={D_TOTAL} fps={FPS} width={W} height={H} defaultProps={doBaarDefaults} />
    <Still id="DoBaarThumbnail" component={DoBaarThumbnail} width={W} height={H} defaultProps={{ t: 34 }} />
    <Composition id="ComodoDemo" component={ComodoDemo} durationInFrames={M_TOTAL} fps={FPS} width={W} height={H} defaultProps={comodoDemoDefaults} />
    <Still id="ComodoDemoThumbnail" component={ComodoDemoThumbnail} width={W} height={H} defaultProps={{ t: 7 }} />
    <Folder name="TruckOwners-Scenes">
      <Composition id="T1-Hook" component={t1} durationInFrames={110} fps={FPS} width={W} height={H} defaultProps={{ showSafe: false }} />
    </Folder>
  </>
);
