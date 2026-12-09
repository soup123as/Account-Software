import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Handset } from "../call/Handset";
import { Card, Chip, Fx, Head, Mark, RED, Stamp, Tag } from "../cards/kit";
import { C, E, FONT, SAFE, TYPE, ip, noise1, prog } from "../fk/theme";
import { Label, Reticle } from "../fk/ui";
import { Cam, CamView, toScreen } from "../shop/fx";
import { FIRE, FRONT, StockProps, StockRoom } from "./StockRoom";
import { O_LEN, SceneKey, at } from "./timing";

const X = SAFE.x0;
const W = SAFE.x1 - SAFE.x0;
const gold = (w: string) => ({ w, c: C.gold });
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/*
 * The frame: headline in the top field (y 368-690), the picture in a band under it (about y 770-1280),
 * the spoken captions in the bottom field (y 1376). Text never sits on an object, so every camera puts
 * its subject on the band's centre line.
 */
const AY = 1028;
const mix = (a: Cam, b: Cam, p: number): Cam => ({ z: a.z * Math.pow(b.z / a.z, p), cx: lerp(a.cx, b.cx, p), cy: lerp(a.cy, b.cy, p), ax: lerp(a.ax ?? 540, b.ax ?? 540, p), ay: lerp(a.ay ?? AY, b.ay ?? AY, p) });

const WIDE: Cam = { z: 0.37, cx: 540, cy: 891, ay: AY + 8 }; // the whole room, a lit box in the dark
const CLOSE: Cam = { z: 1.0, cx: 650, cy: 1318, ay: AY }; // the parcels
const LAND: Cam = { z: 0.95, cx: 590, cy: 1296, ay: AY }; // the stack, as the last parcel lands
const MACRO: Cam = { z: 4.0, cx: 398, cy: 1528, ay: AY }; // the coil on the floor
const MED: Cam = { z: 0.8, cx: 470, cy: 1010, ay: AY }; // the unit over the burning roll
const SPRAY: Cam = { z: 0.84, cx: 468, cy: 1006, ay: AY };
const STILL = { cx: 480, cy: 1215, z: 0.8 }; // what the unit's camera sees: the fire, not itself

/** The set with a soft bloom over it, so the fire and the coil's tip glow the way they do on camera. */
const SetView: React.FC<{ cam: Cam; glow?: number; soft?: number; room: StockProps }> = ({ cam, glow = 0.36, soft = 1, room }) => (
  <>
    <CamView cam={cam}>
      <StockRoom {...room} />
    </CamView>
    {glow > 0 && (
      <CamView cam={cam} style={{ filter: `contrast(2.6) brightness(0.62) saturate(1.35) blur(${((18 * soft) / Math.max(1, cam.z / 1.3)).toFixed(2)}px)`, mixBlendMode: "screen", opacity: glow }}>
        <StockRoom {...room} />
      </CamView>
    )}
  </>
);

/** The two calm black fields: the headline's above the picture, the captions' below it. */
const Fields: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #000 0px, #000 700px, rgba(0,0,0,0) 772px)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, #000 0px, #000 566px, rgba(0,0,0,0) 640px)" }} />
  </>
);

/** Scene wrapper: a short blur in and out, so the cuts read as one continuous build. Frame 0 is never faded. */
export const Scene: React.FC<{ k: SceneKey; children: React.ReactNode }> = ({ k, children }) => {
  const f = useCurrentFrame();
  const len = O_LEN[k];
  const a = k === "hook" ? 1 : prog(f, 0, 3);
  const b = k === "end" ? 0 : prog(f, len - 3, len);
  const o = Math.min(a, 1 - b);
  return <AbsoluteFill style={{ opacity: o, filter: o < 1 ? `blur(${(1 - o) * 16}px)` : undefined }}>{children}</AbsoluteFill>;
};

/** A small caps tag on a dark pill with a gold edge: it names what the camera is looking at. */
const Name: React.FC<{ at: number; x: number; y: number; out?: number; to?: { x: number; y: number }; children: React.ReactNode }> = ({ at: a, x, y, out, to, children }) => (
  <Fx at={a} kind="blur" out={out} style={{ left: x, top: y }}>
    {to && (
      <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <line x1={to.x > 60 ? 60 : 20} y1={to.y > 0 ? 40 : 0} x2={to.x} y2={to.y} stroke={C.gold} strokeWidth={2} />
        <circle cx={to.x} cy={to.y} r={5} fill={C.gold} />
      </svg>
    )}
    <div style={{ position: "relative", background: "rgba(0,0,0,0.82)", border: `1.5px solid ${C.gold}`, borderRadius: 8, padding: "7px 14px 5px" }}>
      <Label style={{ color: C.fa, fontSize: 22 }}>{children}</Label>
    </div>
  </Fx>
);

const Step: React.FC<{ n: number; at: number }> = ({ n, at: a }) => (
  <Fx at={a} kind="pop" style={{ left: X, top: 368 }}>
    <Chip color={C.gold} size={20}>
      Step 0{n} / 03
    </Chip>
  </Fx>
);

const GoldStamp: React.FC<{ at: number; x: number; y: number; children: React.ReactNode }> = ({ at: a, x, y, children }) => (
  <Fx at={a} kind="stamp" rot={-5} style={{ left: x, top: y }}>
    <div style={{ padding: "8px 20px 4px", border: `4px solid ${C.gold}`, borderRadius: 8, background: "rgba(0,0,0,0.8)", color: C.gold, fontFamily: FONT.display, fontSize: 46, letterSpacing: "0.04em", whiteSpace: "nowrap", lineHeight: 1.05, display: "flex", alignItems: "center", gap: 10 }}>{children}</div>
  </Fx>
);

/* ------------------------------------------------------------------ */
/* 1 HOOK - "Online sellers, aapka business online hai. Stock? Ek hi kamre mein." */
/* Frame 0 is the poster: the headline over the packed parcels. The orders arrive (online), then the camera */
/* pulls back until all of it is one small room.                        */
/* ------------------------------------------------------------------ */
export const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const st = at("hook", "stock");
  const km = at("hook", "kamre");
  const cam = mix(CLOSE, WIDE, prog(f, st - 6, km + 2, E.cam));
  cam.z *= 1 + 0.03 * prog(f, 0, st) + 0.04 * prog(f, km + 2, O_LEN.hook);
  const a = toScreen(cam, FRONT.x0, FRONT.y0);
  const b = toScreen(cam, FRONT.x1, FRONT.y1);
  const ring = prog(f, km + 2, km + 16, E.out);
  const order = (i: number, t0: number) => (
    <Fx key={i} at={t0} kind="drop" out={st - 8 + i * 2} style={{ left: X + 526, top: 806 + i * 82 }}>
      <Card w={294} h={68} pad={0} style={{ borderRadius: 18, display: "flex", alignItems: "center", gap: 12, padding: "0 14px" }}>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: "#b98d58", position: "relative", overflow: "hidden", flexShrink: 0 }}>
          <div style={{ position: "absolute", left: 14, top: 0, width: 8, height: 36, background: "rgba(255,255,255,0.4)" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 25, fontWeight: 700, letterSpacing: "-0.01em", lineHeight: 1.1 }}>New order</div>
          <div style={{ fontSize: 20, opacity: 0.6 }}>online · just now</div>
        </div>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.gold }} />
      </Card>
    </Fx>
  );
  return (
    <AbsoluteFill>
      <SetView cam={cam} room={{ t: f, light: 1, parcel: 0, ember: 1 }} glow={0.22} />
      <Fields />
      <Head small="Online sellers:" lines={[["YOUR", "STOCK."], [gold("ONE"), gold("ROOM.")]]} at={-40} ats={[-40, -36]} />
      {order(0, 14)}
      {order(1, 27)}
      {order(2, 40)}
      {ring > 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <rect x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y} rx={5} fill="none" stroke={C.gold} strokeWidth={4} pathLength={1} strokeDasharray={`${ring} 1`} />
        </svg>
      )}
      {/* on the bare wall above the parcels, so it covers nothing */}
      <Stamp at={km + 12} x={X + 306} y={848} rot={-6}>
        All of it
      </Stamp>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 2 THE GAP - "Packing khatam. Light off. Mosquito coil jalti rahi."   */
/* The last parcel lands on the stack; the light goes; the camera goes down to the coil on the floor.     */
/* Its ember burns along the spiral until it reaches the bubble wrap lying across the coil's outer ring,  */
/* and the wrap catches. The cause of the fire is seen, never assumed.                                    */
/* ------------------------------------------------------------------ */
export const S2Gap: React.FC = () => {
  const f = useCurrentFrame();
  const len = O_LEN.gap;
  const pk = at("gap", "packing");
  const lo = at("gap", "lightOff");
  const co = at("gap", "coil");
  const ja = at("gap", "jalti");
  const ra = at("gap", "rahi");
  const down = prog(f, lo + 3, co + 5, E.cam);
  const cam = mix(LAND, MACRO, down);
  cam.z *= 1 + 0.05 * prog(f, co + 5, len);
  const room: StockProps = {
    t: f + 150,
    light: 1 - prog(f, lo, lo + 3),
    parcel: prog(f, pk - 3, pk + 8),
    ember: 1,
    creep: prog(f, co, ra + 1, E.inOut),
    burn: ip(f, [ra + 2, len], [0, 0.12]),
    spot: { x: 392, y: 1532, r: 170, o: 0.5 * down },
  };
  const coil = toScreen(cam, 352, 1549);
  const wrap = toScreen(cam, 470, 1500);
  return (
    <AbsoluteFill>
      <SetView cam={cam} room={room} glow={0.3} />
      <Fields />
      <Head small="Tonight's orders:" lines={[["PACKED."]]} at={pk - 3} ats={[pk]} out={lo - 4} />
      <Head small="Lights off. Nobody inside." lines={[["COIL", "STILL"], [gold("BURNING.")]]} at={lo} ats={[co, ja - 2]} />
      <Name at={co + 8} x={X + 14} y={826} to={{ x: coil.x - (X + 14), y: coil.y - 826 - 46 }}>
        Mosquito coil
      </Name>
      <Name at={ja + 2} x={X + 600} y={826} to={{ x: wrap.x - (X + 600), y: wrap.y - 826 }}>
        Bubble wrap
      </Name>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 3 PRODUCT - "Yahin kaam aata hai The Comodo."                        */
/* ------------------------------------------------------------------ */
export const S3Product: React.FC = () => {
  const f = useCurrentFrame();
  const ya = at("product", "yahin");
  const cm = at("product", "comodoW");
  const sweep = ip(f, [cm - 4, cm + 26], [-30, 130], E.inOut);
  const CH = 400;
  const IW = 630;
  const IH = (IW * 1122) / 1402;
  return (
    <AbsoluteFill>
      <Head small="This is where it comes in:" lines={[["THE", gold("COMODO.")]]} at={ya - 3} ats={[cm - 3]} />
      <Fx at={0} kind="slide" dy={60} style={{ left: X, top: 740 }}>
        <div style={{ position: "relative", width: W, height: CH, borderRadius: 26, overflow: "hidden", background: "#fff", boxShadow: "0 30px 90px rgba(0,0,0,0.75)" }}>
          <Img src={staticFile("product/comodo.webp")} style={{ position: "absolute", left: (W - IW) / 2, top: (CH - IH) / 2 - 8, width: IW, height: IH, scale: `${1 + prog(f, 0, O_LEN.product) * 0.04}` }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #e2e2e2 0%, #d2d2d2 60%, #bcbcbc 100%)", mixBlendMode: "multiply" }} />
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.3) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
        </div>
      </Fx>
      <Fx at={cm + 4} kind="blur" style={{ left: X, top: 1166 }}>
        <Label style={{ color: C.silver }}>
          The Comodo <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </Fx>
      <Fx at={ya + 12} kind="pop" style={{ left: X, top: 1216 }}>
        <Chip>Wall-mounted</Chip>
      </Fx>
      <Fx at={ya + 22} kind="pop" style={{ left: X + 246, top: 1216 }}>
        <Chip>Water-based</Chip>
      </Fx>
    </AbsoluteFill>
  );
};

const SensorCard: React.FC<{ at: number; y: number; title: string; sub: string }> = ({ at: a, y, title, sub }) => (
  <Fx at={a} kind="pop" style={{ left: X + 584, top: y }}>
    <Card w={236} h={92} pad={0} style={{ borderRadius: 20, padding: "10px 20px" }}>
      <div style={{ fontFamily: FONT.display, fontSize: 40, letterSpacing: "0.02em", lineHeight: 1.05 }}>{title}</div>
      <div style={{ fontSize: 20, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", opacity: 0.6, marginTop: 2, whiteSpace: "nowrap" }}>{sub}</div>
    </Card>
  </Fx>
);

/* ------------------------------------------------------------------ */
/* 4 PEHLA - "flame aur badhti heat detect karta hai, taaki aag chhupi na rahe." */
/* The same room with the unit on the wall. The fire comes up the wrap to the roll; the unit senses it.   */
/* ------------------------------------------------------------------ */
export const S4Detect: React.FC = () => {
  const f = useCurrentFrame();
  const len = O_LEN.step1;
  const pe = at("step1", "pehla");
  const fl = at("step1", "flame");
  const he = at("step1", "heatW");
  const de = at("step1", "detectW");
  const cam: Cam = { ...MED, z: MED.z * (1 + 0.04 * prog(f, 0, len)), sx: noise1(f * 0.05, 3) * 2 };
  const room: StockProps = {
    t: f + 40,
    light: 0,
    ember: 0,
    creep: 1,
    burn: ip(f, [0, 26], [0.3, 1], E.inOut),
    flame: ip(f, [18, 70, len], [0, 0.6, 0.82], E.inOut),
    smoke: ip(f, [30, len], [0, 0.5]),
    comodo: prog(f, 0, 8),
    outline: 1 - prog(f, 8, 20),
    sense: prog(f, fl - 4, fl + 10),
    spot: { x: 455, y: 790, r: 300, o: 0.5 },
  };
  const lock = prog(f, de - 8, de + 3, E.out);
  const fp = toScreen(cam, FIRE.x, FIRE.y - 100);
  const rw = lerp(380, 250, lock);
  const rh = lerp(400, 262, lock);
  return (
    <AbsoluteFill>
      <SetView cam={cam} room={room} />
      <Fields />
      <Step n={1} at={pe - 2} />
      <Head small="Flame + rising heat" lines={[[gold("DETECTED.")]]} at={fl - 3} ats={[de - 3]} top={420} />
      <SensorCard at={fl} y={836} title="FLAME" sub="IR detection" />
      <SensorCard at={he} y={940} title="HEAT" sub="Rate-of-rise" />
      {lock > 0 && <Reticle x={fp.x - rw / 2} y={fp.y - rh / 2} w={rw} h={rh} color={C.gold} p={lock} len={46} thick={4} />}
      <Name at={de + 4} x={X + 6} y={1010}>
        Fire detected
      </Name>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 5 DOOSRA - "photo leta hai aur alert bhejta hai, taaki aapko pata chale." */
/* The live picture flashes and becomes the still the unit took; then the phone lights up.               */
/* ------------------------------------------------------------------ */
export const S5Alert: React.FC = () => {
  const f = useCurrentFrame();
  const dos = at("step2", "doosra");
  const ph = at("step2", "photo");
  const al = at("step2", "alertW");
  const bh = at("step2", "bhejta");
  const ta = at("step2", "taaki2");
  const taken = f >= ph + 1; // the cut from the live picture to the still sits under the white frame
  const shrink = prog(f, ph + 6, ph + 19, E.out);
  const PW = 440;
  const PH = 306;
  const FULL = { x: 0, y: AY - 376, w: 1080, h: 752 };
  const box = { x: lerp(FULL.x, X, shrink), y: lerp(FULL.y, 800, shrink), w: lerp(FULL.w, PW, shrink), h: lerp(FULL.h, PH, shrink) };
  const live: Cam = { ...MED, z: MED.z * 1.04 * (1 + 0.01 * prog(f, 0, ph)), ax: 540, ay: AY - FULL.y };
  const still: Cam = { cx: STILL.cx, cy: STILL.cy, z: STILL.z * (box.w / PW), ax: box.w / 2, ay: box.h / 2 };
  const room: StockProps = { t: (taken ? ph : f) + 200, light: 0, ember: 0, creep: 1, burn: 1, flame: 0.84, smoke: 0.5, comodo: 1, sense: taken ? 0 : 1, spot: { x: 455, y: 790, r: 300, o: 0.5 } };
  const flash = ip(f, [ph - 1, ph + 1, ph + 3, ph + 10], [0, 1, 0.8, 0]);
  const S = 0.62;
  const note = prog(f, al, al + 9, E.out);
  const know = prog(f, ta, ta + 8, E.out);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, overflow: "hidden", borderRadius: 24 * shrink, boxSizing: "border-box", border: shrink > 0 ? `${7 * shrink}px solid #f4f2ec` : undefined, boxShadow: shrink > 0 ? "0 24px 60px rgba(0,0,0,0.7)" : undefined, background: "#000" }}>
        <SetView cam={taken ? still : live} room={room} glow={taken ? 0.3 : 0.36} soft={taken ? box.w / 1080 : 1} />
        {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
        {shrink > 0.9 && (
          <Fx at={ph + 18} kind="pop" style={{ left: 12, top: 10 }}>
            <Chip color={C.gold} fill size={20}>
              Image captured
            </Chip>
          </Fx>
        )}
      </div>
      {shrink < 1 && <Fields />}
      <Step n={2} at={dos - 2} />
      <Head small="Photo taken." lines={[[gold("ALERT"), "SENT."]]} at={ph - 2} ats={[al - 3]} top={420} />
      <Fx at={al - 8} kind="slide" dy={90} style={{ left: X + 584, top: 790 }}>
        <div style={{ width: 380 * S, height: 780 * S, scale: `${1 + 0.03 * Math.sin(know * Math.PI)}` }}>
          <div style={{ scale: `${S}`, transformOrigin: "0 0", position: "absolute" }}>
            <Handset screen="lock" t={f} time="1:40" dim={1 - prog(f, al - 2, al + 3)} notes={[{ app: "THE FIRE KNIGHT", title: "Fire detected", body: "Stock room · Comodo unit", danger: true, p: note }]} />
          </div>
        </div>
      </Fx>
      <Fx at={al + 3} kind="drop" style={{ left: X, top: 1122 }}>
        <Card w={PW} h={98} pad={0} red style={{ borderRadius: 20, padding: "12px 20px" }}>
          <Tag color={RED} size={20}>
            Alert
          </Tag>
          <div style={{ fontSize: 30, fontWeight: 700, marginTop: 2, whiteSpace: "nowrap" }}>Stock room: fire detected</div>
        </Card>
      </Fx>
      {["App", "SMS", "Email"].map((c, i) => (
        <Fx key={c} at={bh + i * 5} kind="pop" style={{ left: X + [0, 96, 196][i], top: 1236 }}>
          <Chip color={know > 0 ? C.gold : C.fa}>{c}</Chip>
        </Fx>
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6 TEESRA - "automatic suppression initiate kar sakta hai, taaki jawaab aapka intezaar na kare." */
/* Fine mist from both nozzles onto the parcel tops; the flame is knocked down. Nothing electrical here.   */
/* ------------------------------------------------------------------ */
export const S6Mist: React.FC = () => {
  const f = useCurrentFrame();
  const len = O_LEN.step3;
  const te = at("step3", "teesra");
  const au = at("step3", "automatic");
  const su = at("step3", "suppressionW");
  const ini = at("step3", "initiateW");
  const cam: Cam = { ...SPRAY, z: SPRAY.z * (1 + 0.05 * prog(f, 0, len)), sx: noise1(f * 0.05, 7) * 2 };
  const room: StockProps = {
    t: f + 300,
    light: 0,
    ember: 0,
    creep: 1,
    burn: 1,
    flame: ip(f, [0, su + 6, su + 64, len], [0.84, 0.88, 0.26, 0.1], E.inOut),
    smoke: ip(f, [0, su + 30, len], [0.5, 0.36, 0.12]),
    comodo: 1,
    sense: 1 - prog(f, su - 2, su + 16),
    mist: prog(f, su - 2, su + 24),
    steam: ip(f, [su + 12, su + 60, len], [0, 0.62, 0.5]),
    char: ip(f, [su + 30, len], [0, 0.7]),
    spot: { x: 455, y: 900, r: 420, o: 0.5 },
  };
  return (
    <AbsoluteFill>
      <SetView cam={cam} room={room} />
      <Fields />
      <Step n={3} at={te - 2} />
      <Head small="Suppression can start" lines={[["BY", gold("ITSELF.")]]} at={au - 4} ats={[au]} top={420} />
      <GoldStamp at={ini + 10} x={X + 12} y={1150}>
        Automatic <Mark ok size={34} />
      </GoldStamp>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7 PUNCH - "Aap sote hain. Aag nahi soti."  The one inverted moment: a gold card, black type. */
/* ------------------------------------------------------------------ */
export const S7Punch: React.FC = () => {
  const f = useCurrentFrame();
  const len = O_LEN.punch;
  const aa = at("punch", "aap");
  const ag = at("punch", "aag");
  const cam: Cam = { ...WIDE, z: WIDE.z * (1.06 + 0.08 * prog(f, 0, len)), cy: 905 };
  const pc = prog(f, aa - 3, aa + 3, E.out);
  const p2 = prog(f, ag - 2, ag + 4, E.out);
  return (
    <AbsoluteFill>
      {/* any night: the same room, the coil lit again, the unit on the wall, the moon going past */}
      <SetView cam={cam} room={{ t: f + 500, light: 0, ember: 1, comodo: 1, moon: ip(f, [0, len], [0.15, 0.85]) }} glow={0.4} />
      <Fields />
      {f >= aa - 3 && (
        <div style={{ position: "absolute", left: X, top: 360, width: W, height: lerp(191, 330, prog(f, ag - 3, ag + 3, E.out)), borderRadius: 30, background: C.gold, boxSizing: "border-box", padding: "26px 34px", opacity: Math.min(1, pc * 3), scale: `${1.16 - 0.16 * pc}`, transformOrigin: "50% 96px", filter: pc < 1 ? `blur(${(1 - pc) * 12}px)` : undefined, boxShadow: "0 0 80px rgba(240,178,66,0.3)" }}>
          <div style={{ fontFamily: FONT.display, fontSize: 140, lineHeight: 0.99, color: "#0b0b0b", letterSpacing: "0.01em", whiteSpace: "nowrap" }}>YOU SLEEP.</div>
          {f >= ag - 2 && (
            <div style={{ fontFamily: FONT.display, fontSize: 140, lineHeight: 0.99, color: "#0b0b0b", letterSpacing: "0.01em", whiteSpace: "nowrap", transformOrigin: "0 60%", opacity: Math.min(1, p2 * 3), scale: `${1.24 - 0.24 * p2}`, filter: p2 < 1 ? `blur(${(1 - p2) * 14}px)` : undefined }}>FIRE WON&apos;T.</div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 8 ASK - "Yeh reel us seller ko bhejiye jiski packing raat ko hoti hai."  One ask: send it. */
/* ------------------------------------------------------------------ */
export const S8Ask: React.FC = () => {
  const f = useCurrentFrame();
  const ye = at("ask", "yehReel");
  const se = at("ask", "sellerW");
  const bj = at("ask", "bhejiye");
  const sent = f >= bj + 2;
  const tap = prog(f, bj - 4, bj + 8);
  const rows = ["Seller who packs at night", "Business partner", "Sellers' group"];
  return (
    <AbsoluteFill>
      <Head small="Send this to" lines={[["THE", "NIGHT"], [gold("PACKER.")]]} at={ye - 2} ats={[se - 2, se + 4]} />
      <Fx at={0} kind="slide" style={{ left: X, top: 826 }}>
        <Card w={W} h={404}>
          <Tag>Send this reel</Tag>
          {rows.map((r, i) => {
            const on = i === 0 && sent;
            return (
              <Fx key={r} at={ye + i * 7} kind="slide" dy={24} style={{ left: 22, top: 62 + i * 108 }}>
                <Card w={W - 44} h={92} pad={0} gold={on} style={{ borderRadius: 20, display: "flex", alignItems: "center", padding: "0 20px", gap: 16 }}>
                  <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#3a4152" }} />
                  <div style={{ fontSize: 32, fontWeight: 700, flex: 1, whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{r}</div>
                  <div style={{ padding: "10px 26px", borderRadius: 999, background: on ? C.gold : C.fa, color: "#111", fontSize: 26, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                    {on ? (
                      <>
                        Sent <Mark ok size={22} />
                      </>
                    ) : (
                      "Send"
                    )}
                  </div>
                </Card>
              </Fx>
            );
          })}
          {tap > 0 && tap < 1 && <div style={{ position: "absolute", right: 86 - 30 - tap * 50, top: 108 - 30 - tap * 50, width: 60 + tap * 100, height: 60 + tap * 100, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.85)", opacity: 1 - tap }} />}
        </Card>
      </Fx>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9 END CARD - the shield, the wordmark, the product's name, where to find them. No voice. */
/* ------------------------------------------------------------------ */
const EMBLEM_H = 300;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 450;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

export const S9End: React.FC<{ handle?: string }> = ({ handle = "Follow @thefireknightind" }) => {
  const f = useCurrentFrame();
  const em = prog(f, 2, 16, E.out);
  const sheen = ip(f, [12, 40], [-30, 130], E.inOut);
  const wm = prog(f, 12, 24, E.out);
  const tag = prog(f, 20, 32, E.out);
  const cta = prog(f, 28, 40, E.out);
  const num = prog(f, 34, 46, E.out);
  const tap = prog(f, 50, 60);
  const on = f >= 54;
  const emblemSrc = staticFile("brand/emblem.png");
  const top = 470;
  const tagTop = top + EMBLEM_H + 40 + WORD_H + 40;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <div style={{ position: "absolute", left: 540 - EMBLEM_W / 2, top, width: EMBLEM_W, height: EMBLEM_H, opacity: em, translate: `0 ${(1 - em) * 40}px`, scale: `${0.94 + 0.06 * em}`, filter: em < 1 ? `blur(${(1 - em) * 12}px)` : undefined }}>
        <Img src={emblemSrc} style={{ width: "100%", height: "100%", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen - 14}%, rgba(255,255,255,0.55) ${sheen}%, rgba(255,255,255,0) ${sheen + 14}%)`, WebkitMaskImage: `url(${emblemSrc})`, WebkitMaskSize: "100% 100%", mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 540 - WORD_W / 2, top: top + EMBLEM_H + 40, width: WORD_W, height: WORD_H, clipPath: `inset(0 ${(1 - wm) * 100}% 0 0)`, opacity: wm > 0 ? 1 : 0 }}>
        <Img src={staticFile("brand/wordmark-light.png")} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: X, width: W, top: tagTop, textAlign: "center", fontFamily: FONT.sans, fontWeight: 500, fontSize: TYPE.support, letterSpacing: "-0.01em", color: C.fa, opacity: tag, translate: `0 ${(1 - tag) * 14}px` }}>
        Because every <span style={{ color: C.gold }}>second</span> matters.
      </div>
      <div style={{ position: "absolute", left: X, width: W, top: tagTop + 84, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: cta, translate: `0 ${(1 - cta) * 24}px` }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, padding: "16px 34px", borderRadius: 999, border: `2px solid ${C.gold}`, background: on ? C.gold : "rgba(240,178,66,0.12)", color: on ? "#111" : C.fa, fontFamily: FONT.sans, fontWeight: 600, fontSize: 34, whiteSpace: "nowrap" }}>
          {on ? (
            <>
              Following <Mark ok size={28} />
            </>
          ) : (
            handle
          )}
          {tap > 0 && tap < 1 && <div style={{ position: "absolute", left: "50%", top: "50%", width: 60 + tap * 120, height: 60 + tap * 120, marginLeft: -(30 + tap * 60), marginTop: -(30 + tap * 60), borderRadius: "50%", border: "3px solid rgba(255,255,255,0.85)", opacity: 1 - tap }} />}
        </div>
        <div style={{ opacity: num, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <Label style={{ fontSize: 22 }}>
            The Comodo <span style={{ color: C.gold }}>·</span> fire suppression aid
          </Label>
          <Label style={{ fontSize: 22 }}>WhatsApp {WHATSAPP}</Label>
          <Label style={{ fontSize: 20 }}>thefireknight.in</Label>
        </div>
      </div>
    </AbsoluteFill>
  );
};
