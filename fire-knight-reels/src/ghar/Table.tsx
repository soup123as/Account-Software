import React from "react";
import { noise1, rand } from "../fk/theme";

/**
 * A dark wooden table straight from above, at night (about 12 px = 1 cm): the things somebody would grab
 * if the house were on fire. Top view, because every one of them lies flat.
 *
 * Zone A: a laptop, a key bunch with the locker key, a phone with an EMI reminder on its lock screen, the
 * almirah's locker drawer (bangles, a necklace box) and the file with the flat's papers.
 * Zone B (far left): a clay gullak with coins and a pocket diary open on a budget list.
 *
 * The table is dark; `lit` pushes the night back round one thing at a time, `fire` is firelight coming in
 * from the left edge (a fire somewhere else in the house), `cool` a calm room light, `door` a slab of light
 * from a door opening above the frame. Nothing here burns. Everything on the phone is illustrative.
 */
export const LAPTOP = { x: 560, y: 930 };
export const KEYS = { x: 290, y: 1262 };
export const PHONE = { x: 770, y: 1245, w: 196, h: 404 };
export const DRAWER = { x: 1520, y: 1000, w: 500, h: 400 };
export const FILE = { x: 1560, y: 1760, w: 420, h: 560 };
export const GULLAK = { x: -1420, y: 1010 };
export const DIARY = { x: -1250, y: 1300 };

type Lit = { laptop?: number; keys?: number; phone?: number; drawer?: number; file?: number; gullak?: number; diary?: number };
export type TableProps = {
  t: number;
  fire?: number;
  cool?: number;
  door?: number;
  lit?: Lit;
  /** 0..1: the phone's screen is on; `emi` drops the reminder. */
  screen?: number;
  emi?: number;
  /** 0..1: a coin goes into the gullak. */
  coin?: number;
  /** How many rows of the budget list are written, 0..5. */
  rows?: number;
  /** Which reminder is on the phone: the phone's own EMI, or the home loan's. */
  loan?: "phone" | "home";
  uid?: string;
};

const GOLD = ["#fff3c4", "#f1c453", "#c8901d", "#7a5108"];

const Bangle: React.FC<{ x: number; y: number; r: number; id: string; w?: number }> = ({ x, y, r, id, w = 13 }) => (
  <g>
    <circle cx={x + 3} cy={y + 5} r={r} fill="none" stroke="#000" strokeOpacity={0.45} strokeWidth={w + 2} />
    <circle cx={x} cy={y} r={r} fill="none" stroke={`url(#${id})`} strokeWidth={w} />
    <circle cx={x} cy={y} r={r + w / 2 - 1.5} fill="none" stroke="#fff6cf" strokeOpacity={0.5} strokeWidth={1.2} />
    <circle cx={x} cy={y} r={r} fill="none" stroke="#5c3b05" strokeOpacity={0.55} strokeWidth={1.4} strokeDasharray="2 7" />
  </g>
);

const Glint: React.FC<{ x: number; y: number; t: number; seed: number; s?: number }> = ({ x, y, t, seed, s = 1 }) => {
  const o = Math.pow(Math.max(0, Math.sin(t * 0.09 + seed * 2.3)), 6);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (0.6 + 0.4 * o)})`} opacity={o} style={{ mixBlendMode: "screen" }}>
      <path d="M-13 0 H13 M0 -13 V13" stroke="#fff" strokeWidth={1.8} strokeLinecap="round" />
      <circle r={3.2} fill="#fff" />
    </g>
  );
};

export const Table: React.FC<TableProps> = ({ t, fire = 0, cool = 0, door = 0, lit = {}, screen = 1, emi = 1, coin = 0, rows = 5, loan = "phone", uid = "" }) => {
  const id = (s: string) => `tb${s}${uid}`;
  const fl = fire * (0.72 + 0.2 * noise1(t * 0.5, 3) + 0.08 * noise1(t * 1.3, 9));
  const spots = [
    { cx: LAPTOP.x, cy: LAPTOP.y, rx: 400, ry: 300, o: lit.laptop ?? 0 },
    { cx: KEYS.x, cy: KEYS.y, rx: 250, ry: 230, o: lit.keys ?? 0 },
    { cx: PHONE.x, cy: PHONE.y, rx: 280, ry: 380, o: Math.max(lit.phone ?? 0, 0.3 * screen) },
    { cx: DRAWER.x, cy: DRAWER.y, rx: 470, ry: 400, o: lit.drawer ?? 0 },
    { cx: FILE.x, cy: FILE.y, rx: 420, ry: 480, o: lit.file ?? 0 },
    { cx: GULLAK.x, cy: GULLAK.y, rx: 330, ry: 300, o: lit.gullak ?? 0 },
    { cx: DIARY.x, cy: DIARY.y, rx: 470, ry: 330, o: lit.diary ?? 0 },
    { cx: -700, cy: 1200, rx: 2300, ry: 1900, o: 0.62 * fl },
  ];
  const X0 = -2400;
  const WIDE = 5200;
  const Y0 = -400;
  const TALL = 3400;
  const budget = ["Rent", "School fees", "Ration", "EMI", "Fridge"];
  return (
    <g>
      <defs>
        <linearGradient id={id("Wood")} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor="#3a2718" />
          <stop offset="0.5" stopColor="#2f1f13" />
          <stop offset="1" stopColor="#35241a" />
        </linearGradient>
        <linearGradient id={id("Alu")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d9dce1" />
          <stop offset="0.45" stopColor="#b3b7be" />
          <stop offset="1" stopColor="#868a92" />
        </linearGradient>
        <linearGradient id={id("Steel")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef0f2" />
          <stop offset="0.5" stopColor="#a9aeb4" />
          <stop offset="1" stopColor="#6c7178" />
        </linearGradient>
        <linearGradient id={id("Brass")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3d68a" />
          <stop offset="0.5" stopColor="#c59a3a" />
          <stop offset="1" stopColor="#7b5a17" />
        </linearGradient>
        <linearGradient id={id("Gold")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={GOLD[0]} />
          <stop offset="0.35" stopColor={GOLD[1]} />
          <stop offset="0.75" stopColor={GOLD[2]} />
          <stop offset="1" stopColor={GOLD[3]} />
        </linearGradient>
        <linearGradient id={id("Almirah")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8c9a94" />
          <stop offset="1" stopColor="#56625d" />
        </linearGradient>
        <radialGradient id={id("Velvet")} cx="0.4" cy="0.35" r="0.9">
          <stop offset="0" stopColor="#8a1626" />
          <stop offset="1" stopColor="#3f0711" />
        </radialGradient>
        <linearGradient id={id("Screen")} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#1c2f55" />
          <stop offset="0.55" stopColor="#3a2a5c" />
          <stop offset="1" stopColor="#7a3a52" />
        </linearGradient>
        <radialGradient id={id("Clay")} cx="0.38" cy="0.34" r="0.8">
          <stop offset="0" stopColor="#d98857" />
          <stop offset="0.6" stopColor="#b25f33" />
          <stop offset="1" stopColor="#6e3418" />
        </radialGradient>
        <linearGradient id={id("Folder")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5d7896" />
          <stop offset="1" stopColor="#38506b" />
        </linearGradient>
        <radialGradient id={id("Hole")}>
          <stop offset="0" stopColor="#000" stopOpacity="1" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0.72" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("FireL")} gradientUnits="userSpaceOnUse" cx={-700} cy={1200} r={2300}>
          <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#ff6a1a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#e2361a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id("Door")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe2b0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffd08a" stopOpacity="0" />
        </linearGradient>
        <filter id={id("Sh")} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={id("Soft")} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="40" />
        </filter>
        <mask id={id("Night")} maskUnits="userSpaceOnUse" x={X0} y={Y0} width={WIDE} height={TALL}>
          <rect x={X0} y={Y0} width={WIDE} height={TALL} fill="#fff" />
          {spots.map((s, i) => (s.o > 0 ? <ellipse key={i} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fill={`url(#${id("Hole")})`} opacity={Math.min(1, s.o)} /> : null))}
          {door > 0 && <path d="M300 -400 L1500 -400 L2300 3000 L-300 3000 Z" fill="#000" opacity={0.8 * door} filter={`url(#${id("Soft")})`} />}
        </mask>
      </defs>

      {/* the table: long planks, a little grain */}
      <rect x={X0} y={Y0} width={WIDE} height={TALL} fill={`url(#${id("Wood")})`} />
      {Array.from({ length: 16 }, (_, i) => {
        const y = Y0 + 110 + i * 212;
        return (
          <g key={i}>
            <rect x={X0} y={y} width={WIDE} height={2.2} fill="#120b06" opacity={0.75} />
            <rect x={X0} y={y + 2.2} width={WIDE} height={1.4} fill="#6b4a30" opacity={0.28} />
            {Array.from({ length: 9 }, (_, k) => {
              const s = i * 13 + k * 3.7;
              const gx = X0 + rand(s) * WIDE;
              const gy = y + 24 + rand(s + 1) * 170;
              const len = 260 + rand(s + 2) * 620;
              return <path key={k} d={`M${gx} ${gy} q ${len / 2} ${(rand(s + 3) - 0.5) * 16} ${len} 0`} stroke={rand(s + 4) > 0.5 ? "#5a3d27" : "#1c120a"} strokeWidth={1.6} fill="none" opacity={0.34} />;
            })}
          </g>
        );
      })}

      {/* ---------------- zone A ---------------- */}
      {/* laptop, closed */}
      <g transform={`rotate(-7 ${LAPTOP.x} ${LAPTOP.y})`}>
        <rect x={LAPTOP.x - 207} y={LAPTOP.y - 134} width={440} height={300} rx={22} fill="#000" opacity={0.6} filter={`url(#${id("Sh")})`} />
        <rect x={LAPTOP.x - 215} y={LAPTOP.y - 148} width={430} height={296} rx={20} fill={`url(#${id("Alu")})`} />
        <rect x={LAPTOP.x - 213} y={LAPTOP.y - 146} width={426} height={292} rx={18} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.5} />
        <rect x={LAPTOP.x - 150} y={LAPTOP.y - 148} width={300} height={7} rx={3} fill="#5d6168" opacity={0.7} />
        <rect x={LAPTOP.x - 24} y={LAPTOP.y - 24} width={48} height={48} rx={11} fill="#8e929a" opacity={0.55} />
        <rect x={LAPTOP.x - 24} y={LAPTOP.y - 24} width={48} height={48} rx={11} fill="none" stroke="#e9ebee" strokeOpacity={0.5} strokeWidth={1.2} />
        {/* stickers: this one has been used for years */}
        <g transform={`rotate(12 ${LAPTOP.x + 130} ${LAPTOP.y + 84})`}>
          <rect x={LAPTOP.x + 96} y={LAPTOP.y + 64} width={74} height={40} rx={6} fill="#e9c15a" />
          <rect x={LAPTOP.x + 104} y={LAPTOP.y + 76} width={44} height={5} rx={2} fill="#5a4410" opacity={0.6} />
          <rect x={LAPTOP.x + 104} y={LAPTOP.y + 87} width={30} height={5} rx={2} fill="#5a4410" opacity={0.6} />
        </g>
        <circle cx={LAPTOP.x - 150} cy={LAPTOP.y + 96} r={22} fill="#3f7bb3" />
        <circle cx={LAPTOP.x - 150} cy={LAPTOP.y + 96} r={13} fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={3} />
        <path d={`M${LAPTOP.x - 215} ${LAPTOP.y - 60} L${LAPTOP.x + 215} ${LAPTOP.y - 130} L${LAPTOP.x + 215} ${LAPTOP.y - 86} L${LAPTOP.x - 215} ${LAPTOP.y - 10} Z`} fill="#fff" opacity={0.07} />
      </g>

      {/* key bunch: the locker's long key, the door key, a tag */}
      <g>
        <g opacity={0.6} filter={`url(#${id("Sh")})`}>
          <ellipse cx={KEYS.x + 14} cy={KEYS.y + 22} rx={120} ry={90} fill="#000" />
        </g>
        <g transform={`rotate(-38 ${KEYS.x} ${KEYS.y})`}>
          <rect x={KEYS.x - 6} y={KEYS.y + 8} width={13} height={150} rx={5} fill={`url(#${id("Steel")})`} />
          <path d={`M${KEYS.x + 7} ${KEYS.y + 116} h18 v12 h-10 v10 h12 v12 h-20 Z`} fill={`url(#${id("Steel")})`} />
          <path d={`M${KEYS.x - 6} ${KEYS.y + 120} h-16 v14 h9 v9 h-9 v10 h16 Z`} fill={`url(#${id("Steel")})`} />
          <ellipse cx={KEYS.x} cy={KEYS.y - 4} rx={30} ry={24} fill={`url(#${id("Steel")})`} />
          <ellipse cx={KEYS.x} cy={KEYS.y - 6} rx={13} ry={9} fill="#20140c" />
        </g>
        <g transform={`rotate(52 ${KEYS.x} ${KEYS.y})`}>
          <rect x={KEYS.x - 6} y={KEYS.y + 10} width={12} height={104} rx={3} fill={`url(#${id("Brass")})`} />
          <path d={`M${KEYS.x + 6} ${KEYS.y + 50} l10 6 l-10 8 l12 8 l-12 8 l8 8 l-8 6 Z`} fill={`url(#${id("Brass")})`} />
          <rect x={KEYS.x - 26} y={KEYS.y - 34} width={52} height={48} rx={14} fill={`url(#${id("Brass")})`} />
          <circle cx={KEYS.x} cy={KEYS.y - 16} r={8} fill="#20140c" />
        </g>
        <g transform={`rotate(160 ${KEYS.x} ${KEYS.y})`}>
          <rect x={KEYS.x - 30} y={KEYS.y + 16} width={60} height={96} rx={10} fill="#b4232a" />
          <rect x={KEYS.x - 22} y={KEYS.y + 40} width={44} height={56} rx={5} fill="#f4efe6" />
          <circle cx={KEYS.x} cy={KEYS.y + 28} r={6} fill="#20140c" />
        </g>
        <circle cx={KEYS.x} cy={KEYS.y - 8} r={34} fill="none" stroke="#000" strokeOpacity={0.4} strokeWidth={8} transform="translate(3 5)" />
        <circle cx={KEYS.x} cy={KEYS.y - 8} r={34} fill="none" stroke={`url(#${id("Steel")})`} strokeWidth={6} />
        <text x={KEYS.x - 60} y={KEYS.y - 78} fontFamily="FK DM Sans" fontWeight={700} fontSize={13} letterSpacing={1.5} fill="#5a4a3a" transform={`rotate(-20 ${KEYS.x - 60} ${KEYS.y - 78})`}>
          LOCKER
        </text>
      </g>

      {/* phone, face up */}
      <g transform={`rotate(8 ${PHONE.x} ${PHONE.y})`}>
        <rect x={PHONE.x - PHONE.w / 2 + 8} y={PHONE.y - PHONE.h / 2 + 14} width={PHONE.w} height={PHONE.h} rx={32} fill="#000" opacity={0.65} filter={`url(#${id("Sh")})`} />
        <rect x={PHONE.x - PHONE.w / 2} y={PHONE.y - PHONE.h / 2} width={PHONE.w} height={PHONE.h} rx={30} fill="#101114" />
        <rect x={PHONE.x - PHONE.w / 2 + 1} y={PHONE.y - PHONE.h / 2 + 1} width={PHONE.w - 2} height={PHONE.h - 2} rx={29} fill="none" stroke="#6c7078" strokeWidth={1.6} />
        <g opacity={screen}>
          <rect x={PHONE.x - PHONE.w / 2 + 8} y={PHONE.y - PHONE.h / 2 + 8} width={PHONE.w - 16} height={PHONE.h - 16} rx={23} fill={`url(#${id("Screen")})`} />
          <text x={PHONE.x} y={PHONE.y - 118} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={500} fontSize={46} fill="#fff" opacity={0.95}>
            11:42
          </text>
          <text x={PHONE.x} y={PHONE.y - 160} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={500} fontSize={12} fill="#fff" opacity={0.75}>
            Tuesday
          </text>
          <g opacity={emi} transform={`translate(0 ${(1 - emi) * -18})`}>
            <rect x={PHONE.x - 82} y={PHONE.y - 74} width={164} height={86} rx={14} fill="#f6f6f8" opacity={0.96} />
            <rect x={PHONE.x - 72} y={PHONE.y - 64} width={16} height={16} rx={4} fill="#1f6fd6" />
            <text x={PHONE.x - 50} y={PHONE.y - 52} fontFamily="FK DM Sans" fontWeight={700} fontSize={10} letterSpacing={0.8} fill="#5b5f66">
              BANK
            </text>
            <text x={PHONE.x - 72} y={PHONE.y - 30} fontFamily="FK DM Sans" fontWeight={700} fontSize={15} fill="#111">
              EMI due on the 5th
            </text>
            <text x={PHONE.x - 72} y={PHONE.y - 12} fontFamily="FK DM Sans" fontWeight={500} fontSize={11.5} fill="#444">
              {loan === "phone" ? "Phone EMI · 9 of 24 paid" : "Home loan · 38 of 240 paid"}
            </text>
            <rect x={PHONE.x - 72} y={PHONE.y - 4} width={144} height={5} rx={2.5} fill="#d5d7db" />
            <rect x={PHONE.x - 72} y={PHONE.y - 4} width={loan === "phone" ? 54 : 23} height={5} rx={2.5} fill="#1f6fd6" />
          </g>
          <rect x={PHONE.x - 34} y={PHONE.y + PHONE.h / 2 - 24} width={68} height={4} rx={2} fill="#fff" opacity={0.7} />
        </g>
        <rect x={PHONE.x - 22} y={PHONE.y - PHONE.h / 2 + 16} width={44} height={13} rx={6.5} fill="#050506" />
        <path d={`M${PHONE.x - PHONE.w / 2 + 8} ${PHONE.y - 40} L${PHONE.x + PHONE.w / 2 - 8} ${PHONE.y - 150} V${PHONE.y - 90} L${PHONE.x - PHONE.w / 2 + 8} ${PHONE.y + 30} Z`} fill="#fff" opacity={0.05} />
      </g>

      {/* the almirah's locker drawer, pulled out */}
      <g>
        <rect x={DRAWER.x - DRAWER.w / 2 + 10} y={DRAWER.y - DRAWER.h / 2 + 18} width={DRAWER.w} height={DRAWER.h} rx={10} fill="#000" opacity={0.6} filter={`url(#${id("Sh")})`} />
        <rect x={DRAWER.x - DRAWER.w / 2} y={DRAWER.y - DRAWER.h / 2} width={DRAWER.w} height={DRAWER.h} rx={8} fill={`url(#${id("Almirah")})`} />
        <rect x={DRAWER.x - DRAWER.w / 2 + 2} y={DRAWER.y - DRAWER.h / 2 + 2} width={DRAWER.w - 4} height={DRAWER.h - 4} rx={7} fill="none" stroke="#c9d3ce" strokeOpacity={0.5} strokeWidth={1.6} />
        <rect x={DRAWER.x - DRAWER.w / 2 + 22} y={DRAWER.y - DRAWER.h / 2 + 22} width={DRAWER.w - 44} height={DRAWER.h - 70} rx={4} fill={`url(#${id("Velvet")})`} />
        <rect x={DRAWER.x - DRAWER.w / 2 + 22} y={DRAWER.y - DRAWER.h / 2 + 22} width={DRAWER.w - 44} height={26} fill="#000" opacity={0.35} />
        {/* front lip with its handle and keyhole */}
        <rect x={DRAWER.x - 70} y={DRAWER.y + DRAWER.h / 2 - 36} width={140} height={16} rx={8} fill={`url(#${id("Steel")})`} />
        <circle cx={DRAWER.x + 150} cy={DRAWER.y + DRAWER.h / 2 - 28} r={11} fill={`url(#${id("Brass")})`} />
        <rect x={DRAWER.x + 148} y={DRAWER.y + DRAWER.h / 2 - 33} width={4} height={10} rx={2} fill="#20140c" />
        {/* a folded silk saree's edge */}
        <rect x={DRAWER.x - 222} y={DRAWER.y - 150} width={150} height={236} rx={8} fill="#1d5a55" />
        <rect x={DRAWER.x - 222} y={DRAWER.y - 150} width={150} height={30} rx={8} fill={`url(#${id("Gold")})`} opacity={0.9} />
        <rect x={DRAWER.x - 222} y={DRAWER.y - 114} width={150} height={5} fill={`url(#${id("Gold")})`} opacity={0.7} />
        <path d={`M${DRAWER.x - 222} ${DRAWER.y - 30} h150 M${DRAWER.x - 222} ${DRAWER.y + 26} h150`} stroke="#0e3835" strokeWidth={3} />
        {/* necklace box, open */}
        <rect x={DRAWER.x - 46} y={DRAWER.y - 152} width={270} height={150} rx={10} fill="#5a0d19" />
        <rect x={DRAWER.x - 36} y={DRAWER.y - 142} width={250} height={130} rx={6} fill="#f2e9d8" />
        <path d={`M${DRAWER.x + 4} ${DRAWER.y - 128} C ${DRAWER.x + 10} ${DRAWER.y - 10}, ${DRAWER.x + 168} ${DRAWER.y - 10}, ${DRAWER.x + 174} ${DRAWER.y - 128}`} fill="none" stroke={`url(#${id("Gold")})`} strokeWidth={11} strokeLinecap="round" />
        <path d={`M${DRAWER.x + 4} ${DRAWER.y - 128} C ${DRAWER.x + 10} ${DRAWER.y - 10}, ${DRAWER.x + 168} ${DRAWER.y - 10}, ${DRAWER.x + 174} ${DRAWER.y - 128}`} fill="none" stroke="#6b4407" strokeWidth={11} strokeLinecap="round" strokeDasharray="1.5 9" opacity={0.6} />
        <path d={`M${DRAWER.x + 89} ${DRAWER.y - 40} l16 22 l-16 20 l-16 -20 Z`} fill={`url(#${id("Gold")})`} />
        <circle cx={DRAWER.x + 89} cy={DRAWER.y - 19} r={6} fill="#b3122a" />
        {/* bangles */}
        <Bangle x={DRAWER.x + 10} y={DRAWER.y + 82} r={46} id={id("Gold")} />
        <Bangle x={DRAWER.x + 62} y={DRAWER.y + 96} r={46} id={id("Gold")} />
        <Bangle x={DRAWER.x + 116} y={DRAWER.y + 80} r={46} id={id("Gold")} />
        <Bangle x={DRAWER.x + 172} y={DRAWER.y + 98} r={46} id={id("Gold")} w={9} />
        <Glint x={DRAWER.x + 30} y={DRAWER.y + 42} t={t} seed={1} />
        <Glint x={DRAWER.x + 150} y={DRAWER.y - 96} t={t} seed={2.7} s={0.8} />
        <Glint x={DRAWER.x + 196} y={DRAWER.y + 66} t={t} seed={4.1} s={0.7} />
        <Glint x={DRAWER.x - 150} y={DRAWER.y - 136} t={t} seed={5.6} s={0.6} />
      </g>

      {/* the flat's papers */}
      <g transform={`rotate(5 ${FILE.x} ${FILE.y})`}>
        <rect x={FILE.x - FILE.w / 2 + 12} y={FILE.y - FILE.h / 2 + 18} width={FILE.w} height={FILE.h} rx={10} fill="#000" opacity={0.6} filter={`url(#${id("Sh")})`} />
        {/* stamp paper showing at the side */}
        <g transform={`rotate(-4 ${FILE.x} ${FILE.y})`}>
          <rect x={FILE.x - FILE.w / 2 + 40} y={FILE.y - FILE.h / 2 + 12} width={FILE.w - 10} height={FILE.h - 30} fill="#dfe9cf" />
          <rect x={FILE.x + FILE.w / 2 - 40} y={FILE.y - FILE.h / 2 + 30} width={54} height={70} fill="none" stroke="#5c8a52" strokeWidth={3} />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={FILE.x + FILE.w / 2 - 44} y={FILE.y - 130 + i * 44} width={58} height={4} fill="#6f7a66" opacity={0.6} />
          ))}
        </g>
        <rect x={FILE.x - FILE.w / 2} y={FILE.y - FILE.h / 2} width={FILE.w} height={FILE.h} rx={8} fill={`url(#${id("Folder")})`} />
        <rect x={FILE.x - FILE.w / 2} y={FILE.y - FILE.h / 2} width={34} height={FILE.h} rx={8} fill="#2a3d54" />
        <rect x={FILE.x - FILE.w / 2 + 2} y={FILE.y - FILE.h / 2 + 2} width={FILE.w - 4} height={FILE.h - 4} rx={7} fill="none" stroke="#a9c0d8" strokeOpacity={0.35} strokeWidth={1.5} />
        <rect x={FILE.x - 120} y={FILE.y - 190} width={270} height={150} rx={4} fill="#f4f1e8" />
        <text x={FILE.x - 100} y={FILE.y - 138} fontFamily="FK DM Sans" fontWeight={700} fontSize={30} fill="#1e2a38">
          GHAR KE
        </text>
        <text x={FILE.x - 100} y={FILE.y - 100} fontFamily="FK DM Sans" fontWeight={700} fontSize={30} fill="#1e2a38">
          DOCUMENTS
        </text>
        <text x={FILE.x - 100} y={FILE.y - 66} fontFamily="FK DM Sans" fontWeight={500} fontSize={18} fill="#566270">
          Flat 302 · Registry
        </text>
        <rect x={FILE.x + 150} y={FILE.y - FILE.h / 2} width={10} height={FILE.h} fill="#141c26" opacity={0.75} />
        <path d={`M${FILE.x - FILE.w / 2} ${FILE.y + 60} L${FILE.x + FILE.w / 2} ${FILE.y - 40} V${FILE.y + 30} L${FILE.x - FILE.w / 2} ${FILE.y + 140} Z`} fill="#fff" opacity={0.05} />
      </g>

      {/* ---------------- zone B ---------------- */}
      {/* the gullak, from above, and what has not gone in yet */}
      <g>
        <ellipse cx={GULLAK.x + 16} cy={GULLAK.y + 26} rx={150} ry={140} fill="#000" opacity={0.6} filter={`url(#${id("Sh")})`} />
        <circle cx={GULLAK.x} cy={GULLAK.y} r={138} fill={`url(#${id("Clay")})`} />
        <circle cx={GULLAK.x} cy={GULLAK.y} r={96} fill="none" stroke="#7b3c1c" strokeWidth={3} opacity={0.6} />
        <circle cx={GULLAK.x} cy={GULLAK.y} r={52} fill="none" stroke="#e8a676" strokeWidth={2} opacity={0.5} />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <circle key={i} cx={GULLAK.x + Math.cos(a) * 116} cy={GULLAK.y + Math.sin(a) * 116} r={6} fill="#f4e3c8" opacity={0.85} />;
        })}
        <rect x={GULLAK.x - 44} y={GULLAK.y - 8} width={88} height={16} rx={8} fill="#1a0c05" />
        <ellipse cx={GULLAK.x - 48} cy={GULLAK.y - 56} rx={40} ry={22} fill="#fff" opacity={0.12} transform={`rotate(-30 ${GULLAK.x - 48} ${GULLAK.y - 56})`} />
        {/* the coin that goes in */}
        {coin < 1 && (
          <g transform={`translate(${GULLAK.x + 150 * (1 - coin)} ${GULLAK.y + 190 * (1 - coin)}) scale(${1 - 0.55 * Math.pow(coin, 3)} 1)`} opacity={coin > 0.92 ? (1 - coin) / 0.08 : 1}>
            <circle r={30} fill={`url(#${id("Brass")})`} />
            <circle r={19} fill={`url(#${id("Steel")})`} />
            <text y={7} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={20} fill="#4a4e55">
              10
            </text>
          </g>
        )}
        {[
          [-196, 150, 26, 0],
          [-150, 196, 22, 1],
          [-236, 214, 24, 0],
          [226, -120, 22, 1],
        ].map(([dx, dy, r, k], i) => (
          <g key={i} transform={`translate(${GULLAK.x + dx} ${GULLAK.y + dy})`}>
            <circle cx={3} cy={5} r={r} fill="#000" opacity={0.5} />
            <circle r={r} fill={k ? `url(#${id("Brass")})` : `url(#${id("Steel")})`} />
            <circle r={r * 0.68} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={1.5} />
          </g>
        ))}
      </g>
      {/* the diary, open on the month's budget */}
      <g transform={`rotate(-5 ${DIARY.x} ${DIARY.y})`}>
        <rect x={DIARY.x - 250} y={DIARY.y - 150} width={540} height={340} rx={10} fill="#000" opacity={0.6} filter={`url(#${id("Sh")})`} />
        <rect x={DIARY.x - 268} y={DIARY.y - 170} width={536} height={340} rx={10} fill="#3b2a22" />
        <rect x={DIARY.x - 258} y={DIARY.y - 162} width={256} height={324} rx={4} fill="#f1ead9" />
        <rect x={DIARY.x + 2} y={DIARY.y - 162} width={256} height={324} rx={4} fill="#f5efe0" />
        <rect x={DIARY.x - 10} y={DIARY.y - 162} width={20} height={324} fill="#000" opacity={0.16} />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <rect x={DIARY.x - 244} y={DIARY.y - 112 + i * 30} width={228} height={1.4} fill="#9db2c9" opacity={0.7} />
            <rect x={DIARY.x + 16} y={DIARY.y - 112 + i * 30} width={228} height={1.4} fill="#9db2c9" opacity={0.7} />
          </g>
        ))}
        <rect x={DIARY.x + 44} y={DIARY.y - 162} width={1.6} height={324} fill="#d98a8a" opacity={0.7} />
        <text x={DIARY.x + 54} y={DIARY.y - 124} fontFamily="FK DM Sans" fontWeight={700} fontSize={24} fill="#22408a">
          Budget
        </text>
        {budget.map((b, i) => {
          const p = Math.max(0, Math.min(1, rows - i));
          const last = i === budget.length - 1;
          return (
            <g key={b} opacity={p}>
              <text x={DIARY.x + 54} y={DIARY.y - 88 + i * 30} fontFamily="FK DM Sans" fontWeight={500} fontSize={21} fill="#22408a">
                {b}
              </text>
              {!last && <path d={`M${DIARY.x + 206} ${DIARY.y - 96 + i * 30} l8 9 l16 -20`} stroke="#22408a" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              {last && (
                <text x={DIARY.x + 142} y={DIARY.y - 88 + i * 30} fontFamily="FK DM Sans" fontWeight={500} fontSize={18} fill="#b3303a">
                  agle saal?
                </text>
              )}
            </g>
          );
        })}
        {/* the left page: an older month, already ticked off */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i} opacity={0.55}>
            <rect x={DIARY.x - 236} y={DIARY.y - 104 + i * 30} width={90 + rand(i + 3) * 70} height={7} rx={3} fill="#22408a" />
            <path d={`M${DIARY.x - 52} ${DIARY.y - 100 + i * 30} l7 8 l14 -18`} stroke="#22408a" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {/* pen */}
        <g transform={`rotate(24 ${DIARY.x + 200} ${DIARY.y + 110})`}>
          <rect x={DIARY.x + 80} y={DIARY.y + 100} width={230} height={16} rx={8} fill="#1b3f9a" />
          <rect x={DIARY.x + 250} y={DIARY.y + 100} width={60} height={16} rx={8} fill="#c7ccd4" />
          <path d={`M${DIARY.x + 80} ${DIARY.y + 101} l-22 7 l22 7 Z`} fill="#c7ccd4" />
        </g>
      </g>

      {/* the night, with the light each thing is noticed in */}
      <rect x={X0} y={Y0} width={WIDE} height={TALL} fill="#030304" opacity={0.93 - 0.42 * cool} mask={`url(#${id("Night")})`} />
      {fl > 0 && (
        <>
          <rect x={X0} y={Y0} width={WIDE} height={TALL} fill={`url(#${id("FireL")})`} opacity={0.5 * fl} style={{ mixBlendMode: "soft-light" }} />
          <rect x={X0} y={Y0} width={WIDE} height={TALL} fill={`url(#${id("FireL")})`} opacity={0.3 * fl} style={{ mixBlendMode: "screen" }} />
        </>
      )}
      {door > 0 && <path d="M300 -400 L1500 -400 L2300 3000 L-300 3000 Z" fill={`url(#${id("Door")})`} opacity={0.2 * door} filter={`url(#${id("Soft")})`} style={{ mixBlendMode: "screen" }} />}
      {/* the screen is a lamp: it stays bright on top of the night */}
      {screen > 0 && (
        <g style={{ mixBlendMode: "screen" }} opacity={0.5 * screen}>
          <ellipse cx={PHONE.x} cy={PHONE.y} rx={210} ry={300} fill="#5a6fb0" opacity={0.22} filter={`url(#${id("Soft")})`} />
        </g>
      )}
    </g>
  );
};
