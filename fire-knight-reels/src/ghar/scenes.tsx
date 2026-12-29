import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Handset } from "../call/Handset";
import { C, E, FONT, SAFE, TYPE, ip, noise1, prog } from "../fk/theme";
import { Display, Label, Reticle, Stack, TypeOn } from "../fk/ui";
import { Cam, CamView, toScreen } from "../shop/fx";
import { Phone } from "../shop/Phone";
import { TopFade } from "../shop/scenes1";
import { Door } from "../taala/Door";
import { EXT, Living } from "../taala/Living";
import { ALL_C, DOOR_WIDE, EXT_C } from "../taala/cams";
import { CATCH, Corner } from "./Corner";
import { DRAWER, FILE, PHONE, Table } from "./Table";
import { ON_LEAD, Shot, Tick, leave, move, push } from "./kit";
import { G_LEN, G_START, w } from "./timing";

/* ------------------------------------------------------------------ */
/* 1-5 TABLE - "Agar ghar mein aag lagi, toh sabse pehle kya lekar     */
/* bhagoge? Laptop? Locker ki chaabi? Ya woh iPhone jiski EMI abhi bhi */
/* chal rahi hai? Mummy ko toh almari mein rakhe sone ki tension hogi. */
/* Papa ko ghar ke documents ki. Lekin ek second… aisi situation aaye  */
/* hi kyun?"                                                           */
/* One table from above, lit by a fire somewhere else in the house.    */
/* Frame 0 is the poster. Each thing is noticed on its word; on "ek    */
/* second" the firelight stops and the room is calm again.             */
/* ------------------------------------------------------------------ */
const C_HOOK: Cam = { z: 1.2, cx: 560, cy: 1080, ay: 1090 };
const C_ALL: Cam = { z: 1, cx: 540, cy: 1110, ay: 1090 };
const C_PHONE: Cam = { z: 1.5, cx: PHONE.x, cy: PHONE.y, ay: 1090 };
const C_DRAWER: Cam = { z: 1.3, cx: DRAWER.x, cy: DRAWER.y, ay: 1080 };
const C_FILE: Cam = { z: 1.05, cx: FILE.x, cy: FILE.y, ay: 1090 };
const C_WIDE: Cam = { z: 0.55, cx: 1040, cy: 1360, ay: 1080 };

export const TABLE_LEN = G_LEN.hook + G_LEN.grab + G_LEN.mummy + G_LEN.papa + G_LEN.why;
export const ActTable: React.FC = () => {
  const f = useCurrentFrame();
  const b = w("hook", "b", 1, 14);
  const c = w("hook", "c", 1, 10);
  const d = w("hook", "d", 1, 6);
  const e = w("hook", "e", 1, 8);
  const toMummy = G_START.mummy;
  const toPapa = G_START.papa;
  let cam = move(C_HOOK, C_ALL, f, 16, b[0] - 4);
  cam = move(cam, C_PHONE, f, b[7] - 8, b[8] + 12);
  cam = move(cam, C_DRAWER, f, toMummy - 9, toMummy + 13);
  cam = push(cam, f, toMummy + 13, toPapa - 9, 0.04);
  cam = move(cam, C_FILE, f, toPapa - 9, toPapa + 12);
  cam = move(cam, C_WIDE, f, e[0] + 4, e[3] + 4);
  cam = push(cam, f, e[3] + 4, TABLE_LEN, 0.03);
  const calm = prog(f, e[1], e[1] + 14, E.inOut);
  const on = (h: number, base = 0.32) => base + (1 - base) * prog(f, h - ON_LEAD, h + 7, E.out);
  const o1 = leave(b[0]);
  const o2 = leave(c[0]);
  const o3 = leave(d[0]);
  const o4 = leave(e[0]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.36}>
        <Table
          t={f}
          fire={1 - calm}
          cool={calm * 0.8}
          lit={{ laptop: on(b[0]), keys: on(b[1]), phone: on(b[6]), drawer: on(c[0] - 6, 0.2), file: on(d[0] - 6, 0.2) }}
          emi={prog(f, b[8] - ON_LEAD, b[8] + 8, E.out)}
        />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Agar", "ghar", "mein", "aag", "lagi,", "toh"]} at={-80} out={o1} color={C.fa} />
        <Display words={["SABSE", { w: "PEHLE", c: C.gold }]} at={-60} out={o1} />
        <TypeOn words={["kya", "lekar", "bhagoge?"]} at={-44} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Laptop?", "Locker", "ki", "chaabi?"]} heard={b.slice(0, 4)} out={o2} color={C.fa} />
        <Display words={["YA", "WOH", { w: "IPHONE", c: C.gold }]} heard={b.slice(4, 7)} out={o2} />
        <TypeOn words={["jiski", "EMI", "abhi", "bhi"]} heard={b.slice(7, 11)} out={o2} color={C.fa} />
        <TypeOn words={["chal", "rahi", "hai?"]} heard={b.slice(11, 14)} out={o2} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Mummy", "ko", "toh"]} heard={c.slice(0, 3)} out={o3} color={C.fa} />
        <TypeOn words={["almari", "mein", "rakhe"]} heard={c.slice(3, 6)} out={o3} color={C.fa} />
        <Display words={[{ w: "SONE", c: C.gold }]} heard={c.slice(6, 7)} out={o3} />
        <TypeOn words={["ki", "tension", "hogi."]} heard={c.slice(7, 10)} out={o3} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Papa", "ko", "ghar", "ke"]} heard={d.slice(0, 4)} out={o4} color={C.fa} />
        <Display words={[{ w: "DOCUMENTS", c: C.gold }]} heard={d.slice(4, 5)} out={o4} />
        <TypeOn words={["ki."]} heard={d.slice(5, 6)} out={o4} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Lekin", "ek", "second…"]} heard={e.slice(0, 3)} out={TABLE_LEN - 7} color={C.fa} />
        <TypeOn words={["aisi", "situation"]} heard={e.slice(3, 5)} out={TABLE_LEN - 7} color={C.fa} />
        <Display words={["AAYE", "HI", { w: "KYUN?", c: C.gold }]} heard={e.slice(5, 8)} out={TABLE_LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 6 SAVE - "Saalon tak paise bachaye, kitni cheezein khareedne se     */
/* pehle budget dekha."                                                */
/* The gullak and the budget diary: the coin goes in on "paise", the   */
/* list writes itself and stops at the thing that waits for next year. */
/* ------------------------------------------------------------------ */
export const ActSave: React.FC = () => {
  const f = useCurrentFrame();
  const s = w("save", "f", 1, 11);
  const LEN = G_LEN.save;
  const cam = push({ z: 1, cx: -1330, cy: 1160, ay: 1090 }, f, 0, LEN, 0.06);
  const o1 = leave(s[4]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.34}>
        <Table t={f + 400} cool={0.5} coin={prog(f, s[2] - 6, s[3] + 4, E.inOut)} rows={ip(f, [s[4] - 6, s[9] + 4], [0, 5])} lit={{ gullak: 1, diary: 0.3 + 0.7 * prog(f, s[4] - 8, s[4] + 6) }} screen={0} />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Saalon", "tak", "paise"]} heard={s.slice(0, 3)} out={o1} color={C.fa} />
        <Display words={[{ w: "BACHAYE,", c: C.gold }]} heard={s.slice(3, 4)} out={o1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["kitni", "cheezein"]} heard={s.slice(4, 6)} out={LEN - 7} color={C.fa} />
        <TypeOn words={["khareedne", "se", "pehle"]} heard={s.slice(6, 9)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "BUDGET", c: C.gold }, "DEKHA."]} heard={s.slice(9, 11)} out={LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 7-8 ROOM - "Ghar ki ek-ek cheez banane mein saal lage. Aur unhe     */
/* khone mein kitna waqt lagega?"                                      */
/* The living room in the dark: its things come up one by one. On      */
/* "kitna waqt" firelight comes in from the side.                      */
/* ------------------------------------------------------------------ */
export const ROOM_LEN = G_LEN.build + G_LEN.lose;
export const ActRoom: React.FC = () => {
  const f = useCurrentFrame();
  const g = w("build", "g", 1, 8);
  const h = w("build", "h", 1, 7);
  const cam = push(ALL_C, f, 0, ROOM_LEN, 0.06);
  const up = (a: number) => prog(f, a - ON_LEAD, a + 9, E.out);
  const glow = prog(f, h[4] - 4, h[6] + 14, E.inOut);
  const fl = glow * (0.75 + 0.2 * noise1(f * 0.5, 3));
  const o1 = leave(h[0]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Living t={f + 900} lit={{ fridge: up(g[2]), router: up(g[3]), inv: up(g[4]), sofa: up(g[5]), ext: up(g[6]) }} dark={0.3 * glow} />
      </Shot>
      {fl > 0 && <AbsoluteFill style={{ background: "radial-gradient(ellipse 760px 900px at 1180px 1120px, rgba(255,150,60,0.85) 0%, rgba(255,106,26,0.42) 42%, rgba(226,54,26,0) 100%)", mixBlendMode: "screen", opacity: 0.8 * fl }} />}
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Ghar", "ki", "ek-ek", "cheez"]} heard={g.slice(0, 4)} out={o1} color={C.fa} />
        <TypeOn words={["banane", "mein"]} heard={g.slice(4, 6)} out={o1} color={C.fa} />
        <Display words={[{ w: "SAAL", c: C.gold }, "LAGE."]} heard={g.slice(6, 8)} out={o1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Aur", "unhe", "khone", "mein"]} heard={h.slice(0, 4)} out={ROOM_LEN - 7} color={C.fa} />
        <Display words={["KITNA", { w: "WAQT", c: C.gold }]} heard={h.slice(4, 6)} out={ROOM_LEN - 7} />
        <TypeOn words={["lagega?"]} heard={h.slice(6, 7)} out={ROOM_LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 9 EXT - "Fire extinguisher rakha hai? Achhi baat hai."              */
/* The extinguisher on the wall, and a tick.                           */
/* ------------------------------------------------------------------ */
export const ActExt: React.FC = () => {
  const f = useCurrentFrame();
  const i = w("ext", "i", 1, 7);
  const LEN = G_LEN.ext;
  const cam = push(EXT_C, f, 0, LEN, 0.05);
  const p = toScreen(cam, EXT.x, EXT.y);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Living t={f + 1200} lit={{ ext: 1, sofa: 0.3 }} />
      </Shot>
      <TopFade to={800} />
      <Tick x={p.x - 190} y={p.y - 40} f={f} on={i[4] - ON_LEAD} size={104} />
      <Stack top={380}>
        <TypeOn words={["Fire", "extinguisher"]} heard={i.slice(0, 2)} out={LEN - 7} color={C.fa} />
        <TypeOn words={["rakha", "hai?"]} heard={i.slice(2, 4)} out={LEN - 7} color={C.fa} />
        <Display words={["ACHHI", { w: "BAAT", c: C.gold }, "HAI."]} heard={i.slice(4, 7)} out={LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 10 BURN - "Lekin jab tak aapko aag ka pata chalega, tab tak kya-kya */
/* jal chuka hoga?"                                                    */
/* The cause, close: the breeze carries the curtain to the candle. It  */
/* catches on "aag", and the camera pulls back as the fire climbs      */
/* towards the family's photos. Nobody is in the room.                 */
/* ------------------------------------------------------------------ */
const C_CANDLE: Cam = { z: 2.0, cx: 806, cy: 1300, ay: 1130 };
const C_CORNER: Cam = { z: 1.0, cx: 540, cy: 1215, ay: 1150 };
export const ActBurn: React.FC = () => {
  const f = useCurrentFrame();
  const j = w("burn", "j", 1, 14);
  const LEN = G_LEN.burn;
  let cam = push(C_CANDLE, f, 0, j[7], 0.05);
  cam = move(cam, C_CORNER, f, j[7] - 4, j[11] + 6);
  cam = push(cam, f, j[11] + 6, LEN, 0.03);
  const blow = prog(f, 4, j[4] - 2, E.inOut);
  const fire = ip(f, [j[4] - 2, j[7], j[10], LEN], [0, 0.16, 0.5, 0.98]);
  const o1 = leave(j[8]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam}>
        <Corner t={f + 300} blow={blow} fire={fire} />
      </Shot>
      <TopFade to={790} />
      <Stack top={380}>
        <TypeOn words={["Lekin", "jab", "tak", "aapko"]} heard={j.slice(0, 4)} out={o1} color={C.fa} />
        <TypeOn words={["aag", "ka", "pata", "chalega,"]} heard={j.slice(4, 8)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["tab", "tak"]} heard={j.slice(8, 10)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "KYA-KYA", c: C.gold }]} heard={j.slice(10, 11)} out={LEN - 7} />
        <TypeOn words={["jal", "chuka", "hoga?"]} heard={j.slice(11, 14)} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 11 PRODUCT - "Yahin kaam aata hai The Protector."                   */
/* The real render on its studio card.                                 */
/* ------------------------------------------------------------------ */
export const ActProduct: React.FC = () => {
  const f = useCurrentFrame();
  const k = w("product", "k", 1, 6);
  const LEN = G_LEN.product;
  const p = prog(f, 0, 16, E.out);
  const sweep = ip(f, [k[5], k[5] + 34], [-30, 130], E.inOut);
  const CW = 820;
  const CH = 560;
  const CT = 820;
  const W = 900;
  const Hh = (W * 1920) / 2560;
  const out = LEN - 5;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <div
        style={{
          position: "absolute",
          left: 540 - CW / 2,
          top: CT,
          width: CW,
          height: CH,
          borderRadius: 28,
          overflow: "hidden",
          background: "#d6d6d6",
          boxShadow: "0 40px 120px rgba(0,0,0,0.75), 0 0 0 1px rgba(250,250,250,0.08)",
          opacity: p,
          translate: `0 ${(1 - p) * 60}px`,
          scale: `${0.96 + 0.04 * p}`,
          filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined,
        }}
      >
        <Img src={staticFile("product/protector.webp")} style={{ position: "absolute", left: (CW - W) / 2, top: (CH - Hh) / 2 + 10, width: W, height: Hh, scale: `${1 + prog(f, 0, LEN) * 0.035}` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.12) 100%)" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${sweep - 10}%, rgba(255,255,255,0.28) ${sweep}%, rgba(255,255,255,0) ${sweep + 10}%)`, mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 130, top: CT + CH + 34, opacity: prog(f, k[5] + 8, k[5] + 20) }}>
        <Label style={{ color: C.silver }}>
          The Protector <span style={{ color: C.gold }}>·</span> fire suppression aid
        </Label>
      </div>
      <Stack top={380}>
        <TypeOn words={["Yahin", "kaam", "aata", "hai"]} heard={k.slice(0, 4)} out={out} color={C.fa} />
        <Display words={["THE", { w: "PROTECTOR.", c: C.gold }]} heard={k.slice(4, 6)} out={out} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 12 RESPOND - "Aag detect karte hi phone par instant alert bhejta    */
/* hai, suppression se pehle insurance evidence ke liye photo capture  */
/* karta hai aur automatically fire suppression activate kar sakta     */
/* hai."                                                               */
/* The same corner at the moment the curtain has caught, with the unit */
/* on the ceiling. The viewfinder locks on "detect", the phone's       */
/* banner drops on "alert", the flash and the photo card on "photo",   */
/* the unit's light and siren on "automatically", the mist on          */
/* "suppression". The mist falls on the curtain and the table only.    */
/* ------------------------------------------------------------------ */
export const RESPOND_LEN = G_LEN.detect + G_LEN.photo + G_LEN.spray;
const C_RESP: Cam = { z: 1.0, cx: 560, cy: 1215, ay: 1160 };
const C_ACT: Cam = { z: 1.1, cx: 640, cy: 1200, ay: 1160 };
export const ActRespond: React.FC = () => {
  const f = useCurrentFrame();
  const l = w("detect", "l", 1, 29);
  const LEN = RESPOND_LEN;
  const t = f + 300 + G_LEN.burn;
  const mistOn = l[24];
  let cam = push(C_RESP, f, 0, l[21] - 8, 0.03);
  cam = move(cam, C_ACT, f, l[21] - 8, l[22] + 14);
  cam = push(cam, f, l[22] + 14, LEN, 0.03);
  const mist = prog(f, mistOn - 2, mistOn + 22);
  const fire = ip(f, [0, l[21], mistOn + 6, mistOn + 60], [0.26, 0.5, 0.56, 0.1], E.inOut);
  const act = prog(f, l[22] - 3, l[22] + 5);
  const lock = prog(f, l[1] - 3, l[1] + 7, E.out) * (1 - prog(f, l[4] - 9, l[4] - 3));
  const g = toScreen(cam, CATCH.x - 30, CATCH.y - 60);
  const back = prog(f, l[4] - 8, l[4] + 2, E.inOut) * (1 - prog(f, l[10] - 12, l[10] - 3, E.inOut));
  const phP = prog(f, l[4] - 8, l[4] + 4, E.out);
  const phO = prog(f, l[10] - 12, l[10] - 4, E.in);
  const note = prog(f, l[7] - ON_LEAD, l[7] + 9, E.out);
  const flash = ip(f, [l[17] - 1, l[17] + 1, l[17] + 8], [0, 0.6, 0]);
  const card = prog(f, l[17] + 1, l[17] + 12, E.out);
  const cardO = prog(f, l[21] - 8, l[21] - 1, E.in);
  const o1 = leave(l[10]);
  const o2 = leave(l[21]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ filter: back > 0 ? `blur(${(back * 9).toFixed(2)}px)` : undefined, opacity: 1 - back * 0.5 }}>
        <Shot cam={cam}>
          <Corner t={t} blow={1} fire={fire} protector={1} candle={1 - prog(f, mistOn + 4, mistOn + 20)} sense={1 - act} act={act} mist={mist} steam={prog(f, mistOn + 12, mistOn + 40)} />
        </Shot>
      </AbsoluteFill>
      <TopFade to={770} />
      {lock > 0 && <Reticle x={g.x - (300 - 70 * lock) / 2} y={g.y - (250 - 50 * lock) / 2} w={300 - 70 * lock} h={250 - 50 * lock} color={C.gold} p={lock} len={34} thick={3} />}
      {phP > 0 && phO < 1 && (
        <div style={{ position: "absolute", left: 540 - 190 * 0.86, top: 780, opacity: phP * (1 - phO), translate: `0 ${((1 - phP) * 70 + phO * 50).toFixed(1)}px` }}>
          <div style={{ transformOrigin: "0 0", scale: "0.86" }}>
            <Phone mode="alert" t={f} note={note} time="11:42" day="Tuesday" app="PROTECTOR" title="Alert: Living room" body="Fire detected · tap to view" danger />
          </div>
        </div>
      )}
      {card > 0 && cardO < 1 && (
        <div
          style={{
            position: "absolute",
            left: 140,
            top: 1010,
            width: 400,
            height: 300,
            boxSizing: "border-box",
            borderRadius: 16,
            overflow: "hidden",
            background: "#050506",
            border: "3px solid rgba(250,250,250,0.92)",
            boxShadow: "0 30px 80px rgba(0,0,0,0.75)",
            opacity: card * (1 - cardO),
            scale: `${1.22 - 0.22 * card}`,
            translate: `0 ${(-cardO * 24).toFixed(1)}px`,
          }}
        >
          <CamView cam={{ z: 0.5, cx: 600, cy: 1210, ax: 200, ay: 150 }}>
            <Corner t={300 + G_LEN.burn + l[17]} uid="p" blow={1} fire={0.44} protector={0} />
          </CamView>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 60%, rgba(0,0,0,0.8) 100%)" }} />
          <div style={{ position: "absolute", left: 18, bottom: 14 }}>
            <Label style={{ color: C.fa, fontSize: 20 }}>Image captured</Label>
          </div>
        </div>
      )}
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
      <Stack top={380}>
        <TypeOn words={["Aag", "detect", "karte", "hi"]} heard={l.slice(0, 4)} out={o1} color={C.fa} />
        <TypeOn words={["phone", "par"]} heard={l.slice(4, 6)} out={o1} color={C.fa} />
        <Display words={["INSTANT", { w: "ALERT", c: C.gold }]} heard={l.slice(6, 8)} out={o1} />
        <TypeOn words={["bhejta", "hai,"]} heard={l.slice(8, 10)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["suppression", "se", "pehle"]} heard={l.slice(10, 13)} out={o2} color={C.fa} />
        <TypeOn words={["insurance", "evidence", "ke", "liye"]} heard={l.slice(13, 17)} out={o2} color={C.fa} />
        <Display words={[{ w: "PHOTO", c: C.gold }, "CAPTURE"]} heard={l.slice(17, 19)} out={o2} />
        <TypeOn words={["karta", "hai"]} heard={l.slice(19, 21)} out={o2} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["aur"]} heard={l.slice(21, 22)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "AUTOMATICALLY", c: C.gold }]} heard={l.slice(22, 23)} out={LEN - 7} />
        <TypeOn words={["fire", "suppression"]} heard={l.slice(23, 25)} out={LEN - 7} color={C.fa} />
        <TypeOn words={["activate", "kar", "sakta", "hai."]} heard={l.slice(25, 29)} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 13 REMOTE - "Ghar par nahi ho? Phone se live system status check    */
/* karo, aur zaroorat padne par remotely activate bhi kar sakte ho."   */
/* The flat's locked door from the corridor; then the phone, on the    */
/* unit's screen. The button is pressed on "activate".                 */
/* ------------------------------------------------------------------ */
export const ActRemote: React.FC = () => {
  const f = useCurrentFrame();
  const m = w("remote", "m", 1, 21);
  const LEN = G_LEN.remote;
  const cam = push(DOOR_WIDE, f, 0, LEN, 0.05);
  const up = prog(f, m[4] - 8, m[4] + 6, E.out);
  const press = prog(f, m[16] - 2, m[16] + 5) * (1 - prog(f, m[16] + 6, m[16] + 12));
  const done = prog(f, m[16] + 8, m[16] + 18, E.out);
  const o1 = leave(m[11]);
  const S = 0.82;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ filter: up > 0 ? `blur(${(up * 8).toFixed(2)}px)` : undefined, opacity: 1 - up * 0.55 }}>
        <Shot cam={cam}>
          <Door t={f + 2000} lamp={1} />
        </Shot>
      </AbsoluteFill>
      <TopFade to={800} />
      {up > 0 && (
        <div style={{ position: "absolute", left: 540 - (380 * S) / 2, top: 800, width: 380 * S, height: 780 * S, opacity: up, translate: `0 ${((1 - up) * 80).toFixed(1)}px` }}>
          <div style={{ transformOrigin: "0 0", scale: `${S}` }}>
            <Handset screen="app" t={f} time="4:15" press={press} done={done} room="Living room" unit="UNIT 01 · CEILING" product="The Protector" />
          </div>
        </div>
      )}
      <Stack top={380}>
        <TypeOn words={["Ghar", "par", "nahi", "ho?"]} heard={m.slice(0, 4)} out={o1} color={C.fa} />
        <TypeOn words={["Phone", "se", "live", "system"]} heard={m.slice(4, 8)} out={o1} color={C.fa} />
        <Display words={[{ w: "STATUS", c: C.gold }, "CHECK"]} heard={m.slice(8, 10)} out={o1} />
        <TypeOn words={["karo,"]} heard={m.slice(10, 11)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["aur", "zaroorat", "padne", "par"]} heard={m.slice(11, 15)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "REMOTELY", c: C.gold }, "ACTIVATE"]} heard={m.slice(15, 17)} out={LEN - 7} />
        <TypeOn words={["bhi", "kar", "sakte", "ho."]} heard={m.slice(17, 21)} out={LEN - 7} color={C.fa} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 14 EXIT - "Emergency mein aapka kaam safely bahar nikalna hai,      */
/* samaan bachana nahi."                                               */
/* The table again, everything on it. On "bahar" the light of an open  */
/* door falls across it; on "samaan" the things are left in the dark.  */
/* ------------------------------------------------------------------ */
export const ActExit: React.FC = () => {
  const f = useCurrentFrame();
  const n = w("exit", "n", 1, 11);
  const LEN = G_LEN.exit;
  const cam = push(C_WIDE, f, 0, LEN, 0.05);
  const door = prog(f, n[5] - 4, n[5] + 14, E.out);
  const left = prog(f, n[8] - 4, n[9] + 10, E.inOut);
  const v = 0.9 - 0.75 * left;
  const o1 = leave(n[8]);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.34}>
        <Table t={f + 700} cool={0.7 - 0.5 * left} door={door} lit={{ laptop: v, keys: v, phone: v, drawer: v, file: v }} screen={1 - 0.8 * left} />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Emergency", "mein", "aapka", "kaam"]} heard={n.slice(0, 4)} out={o1} color={C.fa} />
        <Display words={["SAFELY", { w: "BAHAR", c: C.gold }]} heard={n.slice(4, 6)} out={o1} />
        <TypeOn words={["nikalna", "hai,"]} heard={n.slice(6, 8)} out={o1} color={C.fa} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["samaan", "bachana"]} heard={n.slice(8, 10)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "NAHI.", c: C.gold }]} heard={n.slice(10, 11)} out={LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 15 EMI - "Ghar ki EMI khatam hone mein saal lagte hain. Aag EMI     */
/* khatam hone ka intezaar nahi karti."                                */
/* The phone, close, with the home loan's reminder. On "Aag" the       */
/* firelight of the first frame comes back across the table.           */
/* ------------------------------------------------------------------ */
export const ActEmi: React.FC = () => {
  const f = useCurrentFrame();
  const o = w("emi", "o", 1, 17);
  const LEN = G_LEN.emi;
  let cam = push(C_PHONE, f, 0, o[9] - 6, 0.04);
  cam = move(cam, { z: 1.2, cx: 660, cy: 1190, ay: 1090 }, f, o[9] - 6, o[14] + 10);
  const fire = prog(f, o[9] - 4, o[9] + 16, E.inOut);
  const o1 = leave(o[9], true);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Shot cam={cam} glow={0.36}>
        <Table t={f + 1000} loan="home" cool={0.35 * (1 - fire)} fire={fire} lit={{ phone: 1, laptop: 0.5, keys: 0.5 }} emi={prog(f, o[2] - ON_LEAD, o[2] + 8, E.out)} />
      </Shot>
      <TopFade to={800} />
      <Stack top={380}>
        <TypeOn words={["Ghar", "ki", "EMI"]} heard={o.slice(0, 3)} out={o1} color={C.fa} />
        <TypeOn words={["khatam", "hone", "mein"]} heard={o.slice(3, 6)} out={o1} color={C.fa} />
        <Display words={[{ w: "SAAL", c: C.gold }, "LAGTE", "HAIN."]} heard={o.slice(6, 9)} out={o1} />
      </Stack>
      <Stack top={380}>
        <TypeOn words={["Aag", "EMI", "khatam", "hone", "ka"]} heard={o.slice(9, 14)} out={LEN - 7} color={C.fa} />
        <Display words={[{ w: "INTEZAAR", c: C.gold }]} heard={o.slice(14, 15)} out={LEN - 7} />
        <Display words={["NAHI", "KARTI."]} heard={o.slice(15, 17)} out={LEN - 7} />
      </Stack>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* 16 END - "The Fire Knight."                                         */
/* ------------------------------------------------------------------ */
const EMBLEM_H = 300;
const EMBLEM_W = Math.round((EMBLEM_H * 762) / 909);
const WORD_W = 450;
const WORD_H = Math.round((WORD_W * 104) / 1077);
const WHATSAPP = "+91 79080 54311";

export const ActEnd: React.FC = () => {
  const f = useCurrentFrame();
  const [lg, fk] = w("end", "p", 1, 2);
  const tg = w("end", "p", 1, 1)[0] + 30;
  const em = prog(f, lg - 4, lg + 10, E.out);
  const sheen = ip(f, [lg + 8, lg + 34], [-30, 130], E.inOut);
  const wm = prog(f, fk - 2, fk + 10, E.out);
  const tag = prog(f, tg, tg + 10, E.out);
  const num = prog(f, tg + 14, tg + 26, E.out);
  const emblemSrc = staticFile("brand/emblem.png");
  const top = 520;
  const tagTop = top + EMBLEM_H + 40 + WORD_H + 40;
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <div style={{ position: "absolute", left: 540 - EMBLEM_W / 2, top, width: EMBLEM_W, height: EMBLEM_H, opacity: em, translate: `0 ${(1 - em) * 40}px`, scale: `${0.94 + 0.06 * em}`, filter: em < 1 ? `blur(${(1 - em) * 12}px)` : undefined }}>
        <Img src={emblemSrc} style={{ width: "100%", height: "100%", display: "block" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(115deg, rgba(255,255,255,0) ${sheen - 14}%, rgba(255,255,255,0.55) ${sheen}%, rgba(255,255,255,0) ${sheen + 14}%)`,
            WebkitMaskImage: `url(${emblemSrc})`,
            WebkitMaskSize: "100% 100%",
            mixBlendMode: "screen",
          }}
        />
      </div>
      <div style={{ position: "absolute", left: 540 - WORD_W / 2, top: top + EMBLEM_H + 40, width: WORD_W, height: WORD_H, clipPath: `inset(0 ${(1 - wm) * 100}% 0 0)`, opacity: wm > 0 ? 1 : 0 }}>
        <Img src={staticFile("brand/wordmark-light.png")} style={{ width: "100%", height: "100%", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop, textAlign: "center", fontFamily: FONT.sans, fontWeight: 500, fontSize: TYPE.support, letterSpacing: "-0.01em", color: C.fa, opacity: tag, translate: `0 ${(1 - tag) * 14}px` }}>
        Because every <span style={{ color: C.gold }}>second</span> matters.
      </div>
      <div style={{ position: "absolute", left: SAFE.x0, width: SAFE.x1 - SAFE.x0, top: tagTop + 96, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: num, translate: `0 ${(1 - num) * 18}px` }}>
        <Label style={{ fontSize: 22 }}>WhatsApp {WHATSAPP}</Label>
        <Label style={{ fontSize: 20 }}>thefireknight.in</Label>
      </div>
    </AbsoluteFill>
  );
};
