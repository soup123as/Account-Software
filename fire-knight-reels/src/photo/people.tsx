import React from "react";
import { rand } from "../fk/theme";

/**
 * People seen from the front, for photographs, the mirror and the party: a face with shading, eyes, a real
 * smile, hair with a line of light, and a dressed body. Local origin = the middle of the face; the face is
 * about 100 px tall at s = 1 and the body runs down to `len`.
 */
export type Look = {
  skin?: string;
  hair?: string;
  style?: "short" | "side" | "long" | "bun" | "kid" | "pony" | "bald";
  top?: string;
  wear?: "shirt" | "kurta" | "saree" | "suit" | "tee" | "gown";
  accent?: string;
  mo?: boolean;
  glasses?: boolean;
  bindi?: boolean;
  hat?: string;
};

export const Bust: React.FC<{ x: number; y: number; s?: number; len?: number; look: Look; tilt?: number; id: string }> = ({ x, y, s = 1, len = 190, look, tilt = 0, id }) => {
  const { skin = "#c98f66", hair = "#1d1410", style = "short", top = "#33526e", wear = "shirt", accent = "#f0c95a", mo, glasses, bindi, hat } = look;
  const long = style === "long";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="0.3">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#3a1408" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      {/* hair behind */}
      {long && <path d="M-42 -10 C-54 40 -52 92 -44 118 C-20 130 20 130 44 118 C52 92 54 40 42 -10 Z" fill={hair} />}
      {style === "bun" && <circle cx={0} cy={-52} r={17} fill={hair} />}
      {style === "pony" && <path d="M30 -30 C62 -16 58 30 46 54 C40 30 40 0 28 -12 Z" fill={hair} />}
      {/* neck, body */}
      <path d="M-16 34 L-18 78 L18 78 L16 34 Z" fill={skin} />
      <path d="M-16 40 C-6 56 10 56 16 38 L17 60 C6 66 -8 64 -17 56 Z" fill="#3a1408" opacity={0.35} />
      <path d={`M-94 ${len} L-90 132 C-86 92 -50 80 -20 66 Q0 84 20 66 C50 80 86 92 90 132 L94 ${len} Z`} fill={top} />
      {wear === "shirt" && <path d="M-20 66 L-2 92 L-14 104 L-32 74 Z M20 66 L2 92 L14 104 L32 74 Z" fill="#fff" opacity={0.75} />}
      {wear === "kurta" && (
        <>
          <path d="M-20 66 Q0 84 20 66 L16 78 Q0 92 -16 78 Z" fill={accent} />
          <rect x={-6} y={86} width={12} height={70} rx={3} fill={accent} opacity={0.7} />
        </>
      )}
      {wear === "suit" && (
        <>
          <path d="M-20 66 Q0 84 20 66 L20 78 Q0 94 -20 78 Z" fill="#0d1424" />
          {[104, 128, 152, 176, 200, 224].filter((b) => b < len - 6).map((b) => (
            <circle key={b} cx={0} cy={b} r={3.4} fill={accent} />
          ))}
          <path d={`M-1 86 V${len}`} stroke="#000" strokeOpacity={0.4} strokeWidth={2} />
          <path d="M34 118 l18 -4 l-2 14 Z" fill="#e8483c" />
        </>
      )}
      {(wear === "saree" || wear === "gown") && <path d="M-30 74 Q0 116 30 74 L20 66 Q0 84 -20 66 Z" fill={skin} />}
      {wear === "saree" && (
        <>
          <path d={`M-62 86 C-20 104 30 150 60 ${len} L10 ${len} C-10 160 -50 120 -80 108 Z`} fill={accent} opacity={0.95} />
          <path d={`M-62 86 C-20 104 30 150 60 ${len}`} stroke="#fff2c4" strokeWidth={4} fill="none" opacity={0.7} />
        </>
      )}
      <path d={`M-94 ${len} L-90 132 C-86 92 -50 80 -20 66 Q0 84 20 66 C50 80 86 92 90 132 L94 ${len} Z`} fill={`url(#${id}b)`} />
      {/* head */}
      <g transform={`rotate(${tilt} 0 40)`}>
        <ellipse cx={-38} cy={-2} rx={7} ry={11} fill={skin} />
        <ellipse cx={38} cy={-2} rx={7} ry={11} fill={skin} />
        <path d="M-38 -12 C-40 -56 40 -56 38 -12 C38 18 24 48 0 50 C-24 48 -38 18 -38 -12 Z" fill={skin} />
        <path d="M-38 -12 C-40 -56 40 -56 38 -12 C38 18 24 48 0 50 C-24 48 -38 18 -38 -12 Z" fill={`url(#${id}f)`} />
        {[-1, 1].map((d) => (
          <g key={d}>
            <ellipse cx={d * 22} cy={14} rx={9} ry={6} fill="#e0604a" opacity={0.2} />
            <path d={`M${d * 7} -3 Q${d * 15} -10 ${d * 24} -3 Q${d * 15} 2 ${d * 7} -3 Z`} fill="#fbf5ec" />
            <circle cx={d * 15} cy={-3.6} r={3.9} fill="#2a170d" />
            <circle cx={d * 15 - 1.2} cy={-5} r={1.2} fill="#fff" />
            <path d={`M${d * 6} -4 Q${d * 15} -11.5 ${d * 25} -3`} stroke="#1b0f08" strokeWidth={1.8} fill="none" strokeLinecap="round" />
            <path d={`M${d * 6} -15 Q${d * 15} -21 ${d * 26} -14`} stroke={hair} strokeWidth={wear === "saree" || long ? 2.4 : 3.6} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <path d="M-2 -2 C-3 8 -7 13 -4 15 Q1 18 6 14" stroke="#5a2413" strokeOpacity={0.5} strokeWidth={1.8} fill="none" strokeLinecap="round" />
        <path d="M-15 24 Q0 28 15 24 Q9 37 0 37 Q-9 37 -15 24 Z" fill="#7d2520" />
        <path d="M-12 25.4 Q0 28.6 12 25.4 Q8 30.4 0 30.8 Q-8 30.4 -12 25.4 Z" fill="#fff" />
        {mo && <path d="M-17 20 Q-8 14 0 18 Q8 14 17 20 Q8 22 0 21 Q-8 22 -17 20 Z" fill={hair} />}
        {bindi && <circle cx={0} cy={-19} r={2.8} fill="#c4182a" />}
        {/* hair */}
        {(style === "short" || style === "side") && <path d="M-40 -8 C-46 -56 -14 -66 8 -62 C36 -60 46 -36 40 -8 C36 -18 34 -28 28 -34 C10 -28 -14 -28 -28 -36 C-34 -28 -36 -18 -40 -8 Z" fill={hair} />}
        {style === "kid" && <path d="M-39 -10 C-44 -54 -16 -62 4 -60 C34 -60 44 -36 39 -10 C36 -22 32 -26 26 -30 L18 -22 L10 -32 L0 -22 L-10 -32 L-20 -23 L-28 -30 C-34 -24 -36 -18 -39 -10 Z" fill={hair} />}
        {(long || style === "bun" || style === "pony") && <path d="M-41 6 C-50 -54 -18 -64 0 -62 C18 -64 50 -54 41 6 C38 -14 26 -34 0 -42 C-26 -34 -38 -14 -41 6 Z" fill={hair} />}
        {style === "bald" && <path d="M-40 -2 C-42 -18 -40 -26 -36 -32 C-36 -18 -36 -10 -40 -2 Z M40 -2 C42 -18 40 -26 36 -32 C36 -18 36 -10 40 -2 Z" fill={hair} />}
        {style !== "bald" && <path d="M-26 -48 C-14 -57 4 -58 16 -54" stroke="#fff" strokeOpacity={0.2} strokeWidth={4} fill="none" strokeLinecap="round" />}
        {glasses && (
          <g fill="none" stroke="#2a2a2c" strokeWidth={2.4}>
            <rect x={-27} y={-12} width={23} height={18} rx={6} />
            <rect x={4} y={-12} width={23} height={18} rx={6} />
            <path d="M-4 -5 H4" />
          </g>
        )}
        {(long || wear === "saree") && [-1, 1].map((d) => <circle key={d} cx={d * 39} cy={14} r={4} fill={accent} />)}
        {hat && (
          <g transform="rotate(10 8 -50)">
            <path d="M-20 -48 L6 -108 L34 -48 Q8 -40 -20 -48 Z" fill={hat} />
            <path d="M-11 -68 L20 -74 M-4 -86 L13 -90" stroke="#fff" strokeWidth={5} opacity={0.8} />
            <circle cx={6} cy={-109} r={7} fill="#fff3c4" />
          </g>
        )}
      </g>
    </g>
  );
};

const HER: Look = { skin: "#cf9a72", style: "long", hair: "#24140d", top: "#a3123a", wear: "gown", accent: "#ffd87a", bindi: true };
const HIM: Look = { skin: "#b97f57", style: "side", top: "#1d3a78", wear: "suit", accent: "#f0c95a" };

/** The two of them dressed for the party, as the mirror shows them (540 x 740): their phone covers one face. */
export const Couple: React.FC<{ id: string; flash?: number; phone?: boolean; tall?: number }> = ({ id, flash = 0, phone = true, tall = 0 }) => (
  <g>
    <Bust id={`${id}m`} x={356} y={196} s={1.32} len={430 + tall} look={HIM} tilt={-5} />
    <Bust id={`${id}w`} x={190} y={246} s={1.24} len={420 + tall} look={HER} tilt={4} />
    {/* sequins on the gown */}
    {Array.from({ length: 70 }, (_, i) => (
      <circle key={i} cx={92 + rand(i * 3.3) * 196} cy={400 + rand(i * 5.1 + 2) * 340} r={1.6 + rand(i) * 1.8} fill="#ffd9c0" opacity={0.25 + 0.6 * rand(i + 8)} />
    ))}
    {phone && (
      <g>
        {/* her arm, raised, and the phone */}
        <path d="M84 436 C40 520 60 560 98 520 C140 470 158 410 176 350" stroke="#cf9a72" strokeWidth={42} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M84 436 C40 520 60 560 98 520 C140 470 158 410 176 350" stroke="#3a1408" strokeOpacity={0.2} strokeWidth={14} fill="none" strokeLinecap="round" transform="translate(12 6)" />
        {[0, 1, 2].map((k) => (
          <path key={k} d={`M${128 + k * 5} ${462 - k * 9} l26 14`} stroke="#ffd87a" strokeWidth={4} strokeLinecap="round" />
        ))}
        <g transform="rotate(4 194 256)">
          <rect x={150} y={176} width={88} height={174} rx={15} fill="#15181d" stroke="#8d97a3" strokeWidth={2.5} />
          <rect x={158} y={184} width={42} height={44} rx={11} fill="#262b33" />
          {[[170, 197], [188, 197], [170, 215]].map(([cx, cy]) => (
            <g key={`${cx}${cy}`}>
              <circle cx={cx} cy={cy} r={7.4} fill="#05070a" stroke="#5c6672" strokeWidth={1.6} />
              <circle cx={cx - 2} cy={cy - 2} r={2} fill="#7fb0ff" opacity={0.8} />
            </g>
          ))}
          <circle cx={188} cy={215} r={4.4} fill="#fff7dc" />
        </g>
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={222} y={268 + k * 19} width={30} height={15} rx={7.5} fill="#cf9a72" stroke="#8a5434" strokeOpacity={0.5} strokeWidth={1} />
        ))}
        <path d="M150 300 q-14 24 6 52 l26 6 l-4 -40 Z" fill="#cf9a72" />
      </g>
    )}
    {flash > 0 && (
      <g style={{ mixBlendMode: "screen" }} opacity={flash}>
        <circle cx={188} cy={215} r={330} fill="#fff" opacity={0.35} style={{ filter: "blur(60px)" }} />
        <circle cx={188} cy={215} r={70} fill="#fff" style={{ filter: "blur(16px)" }} />
      </g>
    )}
  </g>
);

export type Kind = "family" | "grand" | "birthday" | "wedding" | "beach" | "baby" | "selfie";

/** A framed or loose photograph's picture, cropped to its box. */
export const Photo: React.FC<{ kind: Kind; x: number; y: number; w: number; h: number; id: string }> = ({ kind, x, y, w, h, id }) => {
  const tall = kind === "selfie";
  return (
    <svg x={x} y={y} width={w} height={h} viewBox={tall ? "20 60 500 620" : "0 0 400 320"} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="0" y2="1">
          {(
            {
              family: ["#ffe3a0", "#8fc46a", "#3f7d3a"],
              grand: ["#d9c39a", "#a98b5c", "#6b5130"],
              birthday: ["#ffd0dc", "#f58aa6", "#b43c6a"],
              wedding: ["#ffb648", "#d2402e", "#6d1020"],
              beach: ["#3b3f8f", "#ff7a4a", "#ffd27a"],
              baby: ["#cfe8ff", "#9cc6ec", "#5d8fc0"],
              selfie: ["#f7dcae", "#c98f52", "#6b4322"],
            } as Record<Kind, string[]>
          )[kind].map((c, i) => (
            <stop key={i} offset={i / 2} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <rect x={-100} y={-100} width={900} height={1000} fill={`url(#${id}bg)`} />
      {kind === "family" && (
        <>
          {Array.from({ length: 16 }, (_, i) => (
            <circle key={i} cx={rand(i) * 400} cy={rand(i + 20) * 170} r={12 + rand(i + 5) * 22} fill="#fff4c0" opacity={0.16 + 0.16 * rand(i + 9)} />
          ))}
          <Bust id={`${id}1`} x={134} y={104} s={0.98} len={260} look={{ style: "side", top: "#2f6fb5", wear: "shirt", mo: true, skin: "#b97f57" }} tilt={4} />
          <Bust id={`${id}2`} x={262} y={116} s={0.94} len={260} look={{ style: "long", top: "#c22a5a", wear: "saree", accent: "#f2b23a", bindi: true, skin: "#cf9a72" }} tilt={-4} />
          <Bust id={`${id}3`} x={96} y={222} s={0.72} len={200} look={{ style: "kid", top: "#f2b51d", wear: "tee", skin: "#c98f66" }} tilt={5} />
          <Bust id={`${id}4`} x={306} y={228} s={0.7} len={200} look={{ style: "pony", top: "#2fa58a", wear: "tee", skin: "#d2a078" }} tilt={-5} />
        </>
      )}
      {kind === "grand" && (
        <g style={{ filter: "sepia(0.55) saturate(0.9)" }}>
          <Bust id={`${id}1`} x={138} y={120} s={1.12} len={260} look={{ style: "bald", hair: "#d8d4cc", top: "#efe6d2", wear: "kurta", accent: "#b9a274", mo: true, glasses: true, skin: "#b9835c" }} />
          <Bust id={`${id}2`} x={272} y={136} s={1.04} len={260} look={{ style: "bun", hair: "#b9b4ac", top: "#8a4a5a", wear: "saree", accent: "#d8b86a", bindi: true, skin: "#c69470" }} />
        </g>
      )}
      {kind === "birthday" && (
        <>
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i}>
              <path d={`M${30 + i * 58} ${70 + (i % 3) * 18} v90`} stroke="#fff" strokeOpacity={0.5} strokeWidth={2} />
              <ellipse cx={30 + i * 58} cy={46 + (i % 3) * 18} rx={24} ry={30} fill={["#ffd23f", "#3fa7ff", "#ff5a5a", "#4fcf7a"][i % 4]} />
            </g>
          ))}
          <Bust id={`${id}1`} x={200} y={150} s={1.15} len={200} look={{ style: "kid", top: "#2f8fd8", wear: "tee", hat: "#ffb51d", skin: "#d2a078" }} />
          <rect x={112} y={252} width={176} height={70} rx={10} fill="#fff4e4" />
          <path d="M112 262 q11 22 22 0 q11 22 22 0 q11 22 22 0 q11 22 22 0 q11 22 22 0 q11 22 22 0 q11 22 22 0 q11 22 22 0 V252 H112 Z" fill="#e8486a" />
          {[160, 200, 240].map((c) => (
            <g key={c}>
              <rect x={c - 3} y={226} width={6} height={28} fill="#6ad1ff" />
              <ellipse cx={c} cy={218} rx={5} ry={9} fill="#ffc83a" />
            </g>
          ))}
        </>
      )}
      {kind === "wedding" && (
        <>
          <Bust id={`${id}1`} x={136} y={128} s={1.08} len={260} look={{ style: "short", top: "#f3e3c0", wear: "kurta", accent: "#d29a2a", hat: undefined, skin: "#b97f57" }} />
          <path d="M96 88 Q136 44 178 88 L172 108 Q136 84 100 108 Z" fill="#d2203a" />
          <Bust id={`${id}2`} x={268} y={142} s={1.02} len={260} look={{ style: "bun", top: "#b3122c", wear: "saree", accent: "#ffcf5a", bindi: true, skin: "#cf9a72" }} />
          {[136, 268].map((c, k) => Array.from({ length: 15 }, (_, i) => <circle key={`${c}${i}`} cx={c - 48 + i * 6.9} cy={k * 12 + 206 + Math.sin((i / 14) * Math.PI) * 70} r={8} fill={i % 2 ? "#ff9a1d" : "#ffd23f"} />))}
        </>
      )}
      {kind === "beach" && (
        <>
          <circle cx={270} cy={176} r={34} fill="#fff1b8" />
          <rect x={-10} y={196} width={420} height={60} fill="#2a4f8f" opacity={0.75} />
          <rect x={246} y={196} width={48} height={60} fill="#ffd98a" opacity={0.6} />
          <rect x={-10} y={250} width={420} height={80} fill="#8a5a3a" />
          {[
            [130, 1],
            [176, 0.62],
            [220, 0.94],
          ].map(([cx, s], i) => (
            <g key={i} transform={`translate(${cx} 286) scale(${s})`} fill="#1a1020">
              <circle cx={0} cy={-104} r={13} />
              <path d="M-15 -86 Q0 -94 15 -86 L12 -38 L8 0 H1 L0 -34 L-1 0 H-8 L-12 -38 Z" />
            </g>
          ))}
          <path d="M142 214 L170 240 M184 240 L210 214" stroke="#1a1020" strokeWidth={6} strokeLinecap="round" />
        </>
      )}
      {kind === "baby" && (
        <>
          <ellipse cx={200} cy={250} rx={150} ry={100} fill="#fff" />
          <path d="M80 250 Q110 150 200 146 Q290 150 320 250 Q300 330 200 330 Q100 330 80 250 Z" fill="#ffe08a" />
          <circle cx={200} cy={150} r={62} fill="#dca982" />
          <path d="M148 128 Q170 84 208 90 Q250 92 254 134 Q222 104 200 112 Q170 108 148 128 Z" fill="#3a2417" />
          <path d="M168 152 q9 7 18 0 M214 152 q9 7 18 0" stroke="#2a170d" strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M188 178 q12 9 24 0" stroke="#8a3a2a" strokeWidth={4} fill="none" strokeLinecap="round" />
          <circle cx={162} cy={172} r={10} fill="#ff8a7a" opacity={0.4} />
          <circle cx={238} cy={172} r={10} fill="#ff8a7a" opacity={0.4} />
        </>
      )}
      {kind === "selfie" && <Couple id={`${id}c`} />}
      <rect x={-100} y={-100} width={900} height={1000} fill="#ffb45a" opacity={0.06} />
    </svg>
  );
};

/** Somebody celebrating, from behind, lit from the sky: a dark figure with a rim of coloured light. */
export const Cheer: React.FC<{ x: number; y: number; s: number; k: number; t: number; rim: string }> = ({ x, y, s, k, t, rim }) => {
  const up = 0.5 + 0.5 * Math.sin(t * 0.16 + k * 1.9);
  const fem = rand(k * 3.1) > 0.5;
  const c = ["#070913", "#0b0811", "#070d12", "#0e080e"][k % 4];
  const a = (d: number) => (rand(k * 7 + d) > 0.3 ? `M${d * 34} -176 Q${d * 66} ${-196 - up * 30} ${d * (56 + 8 * up)} ${-268 - up * 34}` : `M${d * 34} -176 Q${d * 60} -140 ${d * 48} -96`);
  return (
    <g transform={`translate(${x} ${y - up * 7}) scale(${s})`}>
      <g stroke={rim} strokeWidth={3} strokeLinejoin="round" opacity={0.8}>
        <path d="M-42 0 L-40 -150 Q-38 -192 0 -196 Q38 -192 40 -150 L42 0 Z" fill={c} />
        <circle cx={0} cy={-232} r={28} fill={c} />
      </g>
      {[-1, 1].map((d) => (
        <g key={d} fill="none" strokeLinecap="round">
          <path d={a(d)} stroke={rim} strokeWidth={22} opacity={0.55} />
          <path d={a(d)} stroke={c} strokeWidth={19} />
        </g>
      ))}
      <path d="M-42 4 L-40 -150 Q-38 -192 0 -196 Q38 -192 40 -150 L42 4 Z" fill={c} />
      {fem ? <path d="M-29 -236 C-32 -270 32 -270 29 -236 C34 -200 30 -168 24 -160 H-24 C-30 -168 -34 -200 -29 -236 Z" fill="#0b0a10" /> : <path d="M-29 -228 C-32 -268 32 -268 29 -228 C20 -214 -20 -214 -29 -228 Z" fill="#0b0a10" />}
    </g>
  );
};
