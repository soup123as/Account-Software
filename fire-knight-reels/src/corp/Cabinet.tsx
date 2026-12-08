import React from "react";
import { C, REAL, noise1, rand } from "../fk/theme";
import { Flame, Smoke } from "../shop/fx";
import { Wisps } from "./smoke";
import { ComodoUnit, RACK, RackBody, RackLeds } from "../server/Room";

/**
 * The server room and its electrical cabinet (world = frame coordinates, 0.5 px = 1 mm, floor y 1700).
 * Two 42U racks stand on the left; on the right a floor-standing distribution cabinet, 800 x 2000 mm
 * (CAB). The inside of the cabinet is drawn in millimetres: incomer cables R-Y-B-N from the top
 * glands down to a moulded-case breaker, busbars, three rows of breakers, wire ducts, terminals.
 * The centre-phase cable lug on the incomer is the loose connection (LUG): it is what warms, chars,
 * smokes and finally burns. One drawing serves every zoom, from the room (z 0.86) to the lug (z 7).
 * Give two instances on screen at once different `id`s.
 *
 * Two products can be fitted (never both):
 * - `sentinel`: the Sentinel, the client's product for an electrical fire (clean agent model; client,
 *   8 Dec 2026). The steel cylinder is strapped to the wall above the cabinet, one braided hose goes in
 *   through the roof, and one sensor module sits inside, top left, turned to look at that connection.
 * - `comodo`: the Comodo inside, top left (UNIT, drawn after the site render). Kept for the record: the
 *   client's rule since 8 Dec 2026 is that the Comodo is water-based and for small spaces only, so it is
 *   no longer shown on an electrical fire.
 */
export const CAB = { x0: 560, x1: 960, y0: 700, y1: 1700 };
const mm = (x: number, y: number) => ({ x: CAB.x0 + x / 2, y: CAB.y0 + y / 2 });
const U0 = { x: 215, y: 190 }; // the unit's cylinder, in the cabinet's millimetres
const US = 1.376; // ComodoUnit is drawn 218 px long; here it is a 300 mm unit
export const LUG = mm(480, 360);
export const UNIT = mm(U0.x, U0.y);
export const LENS = mm(U0.x - 4 * US, U0.y + 50 * US);
export const ANT = mm(U0.x - 104.5 * US, U0.y - 90 * US);
export const NOZ = [mm(U0.x - 58 * US, U0.y + 36 * US), mm(U0.x + 58 * US, U0.y + 36 * US)];

/*
 * The Sentinel, from the client's brochure (8 Dec 2026), at the set's scale:
 * - SCYL: the refillable steel cylinder, 880 x 169 mm, on the wall above the cabinet. As in the brochure's
 *   render: hose manifold under the left third (four outlets, one in use here), two band straps, the
 *   shield, the pressure gauge at the right end. The left end cap houses the electronics (PCB, SIM,
 *   antenna, backup battery): SCAP is where its alert is drawn leaving from.
 * - one braided stainless hose from the manifold down through a gland in the cabinet's roof;
 * - one sensor module, 150 mm across, on a drop bracket inside. SF is the centre of its face and SROT its
 *   turn: the face looks 34 degrees below the horizontal, straight at the loose connection. The IR flame
 *   sensor window (SSENS) and the nozzle (SNOZ) are both in that face, so it senses and discharges along
 *   the same line.
 * Fitting it to a building's cabinet is our drawing of the client's instruction, not a published
 * installation; the brochure shows the same hardware in vehicles.
 */
export const SCYL = { x0: 604, x1: 1044, y0: 560, y1: 644.5 };
const SF = { x: 234.6, y: 192.4 };
const SROT = -55.6;
const sloc = (lx: number, ly: number) => {
  const a = (SROT * Math.PI) / 180;
  return mm(SF.x + lx * Math.cos(a) - ly * Math.sin(a), SF.y + lx * Math.sin(a) + ly * Math.cos(a));
};
export const SNOZ = sloc(26, 6);
export const SSENS = sloc(-36, 4);
export const SCAP = { x: SCYL.x0 + 20, y: SCYL.y0 + 24 };
const SHOSE_X = 284; // where the hose goes through the cabinet's roof, in the cabinet's millimetres
export const RACKX = [-86, 232];
const RS = 1000 / (RACK.bottom - RACK.top);
const rackAt = (x: number) => `translate(${x} ${CAB.y1 - RACK.bottom * RS}) scale(${RS})`;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const hex = (cx: number, cy: number, r: number, rot = 0) =>
  Array.from({ length: 6 })
    .map((_, i) => `${(cx + r * Math.cos(rot + (i * Math.PI) / 3)).toFixed(2)},${(cy + r * Math.sin(rot + (i * Math.PI) / 3)).toFixed(2)}`)
    .join(" ");

const PHASE = [
  { x: 435, c: "#C4271D", d: "#7c1711" },
  { x: 480, c: "#E0B41C", d: "#8c6d0a" },
  { x: 525, c: "#2260BF", d: "#123678" },
];
const TILT = "rotate(3.2 480 262)"; // the loose lead has turned on its bolt
const palm = (x: number) => `M${x - 10} 338 L ${x - 16} 347 V 376 Q ${x - 16} 385 ${x - 7} 385 H ${x + 7} Q ${x + 16} 385 ${x + 16} 376 V 347 L ${x + 10} 338 Z`;

/** One incomer cable: insulation, heat-shrink sleeve, crimped lug with its palm on the terminal. */
const Lead: React.FC<{ id: string; x: number; c: string; d: string; loose?: boolean }> = ({ id, x, c, d, loose }) => (
  <g>
    <rect x={x - 4} y={64} width={22} height={300} fill="#000" opacity={0.2} />
    <rect x={x - 11} y={56} width={22} height={214} fill={c} />
    <rect x={x - 8} y={56} width={4} height={214} fill="#fff" opacity={0.3} />
    <rect x={x + 4} y={56} width={7} height={214} fill="#000" opacity={0.3} />
    <g transform={loose ? TILT : undefined}>
      <rect x={x - 13} y={262} width={26} height={46} rx={3} fill={d} />
      <rect x={x - 10} y={262} width={4} height={46} fill="#fff" opacity={0.2} />
      <rect x={x - 13} y={300} width={26} height={2} fill="#000" opacity={0.35} />
      <rect x={x - 10} y={306} width={20} height={34} fill={`url(#${id}Tin)`} />
      <rect x={x - 10} y={313} width={20} height={4} rx={2} fill="#000" opacity={0.28} />
      <rect x={x - 10} y={325} width={20} height={4} rx={2} fill="#000" opacity={0.28} />
      <path d={palm(x)} fill={`url(#${id}Tin)`} />
      <path d={`M${x - 10} 338 L ${x - 16} 347 V 376`} stroke="#fff" strokeOpacity={0.5} strokeWidth={1.2} fill="none" />
    </g>
  </g>
);

/** Hex bolt on a washer. The loose one has backed off: turned, off-centre, a dark gap under it. */
const Bolt: React.FC<{ x: number; y: number; loose?: boolean; r?: number }> = ({ x, y, loose, r = 12 }) => {
  const bx = x + (loose ? -1.4 : 0);
  const by = y + (loose ? -1.8 : 0);
  const k = r / 12;
  return (
    <g>
      {loose && <ellipse cx={x + 2.6} cy={y + 3.2} rx={13.6} ry={13} fill="#000" opacity={0.6} />}
      <circle cx={bx} cy={by} r={r} fill="#8f959b" />
      <circle cx={bx} cy={by} r={r} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={0.8} />
      <polygon points={hex(bx, by, 8.6 * k, loose ? 0.46 : 0.1)} fill="#c9ced3" stroke="#565b61" strokeWidth={0.8} />
      <circle cx={bx} cy={by} r={3.3 * k} fill="#7b8187" />
      <circle cx={bx - 2.6 * k} cy={by - 2.8 * k} r={2.2 * k} fill="#fff" opacity={0.75} />
    </g>
  );
};

/** Slotted wire duct, lying or standing. */
const Duct: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const lying = w > h;
  return (
    <g>
      <rect x={x + 5} y={y + 6} width={w} height={h} fill="#000" opacity={0.25} />
      <rect x={x} y={y} width={w} height={h} fill="#a3a9af" />
      {lying ? <line x1={x + 6} y1={y + h * 0.56} x2={x + w - 6} y2={y + h * 0.56} stroke="#3d4248" strokeWidth={h * 0.5} strokeDasharray="5 9" /> : <line x1={x + w * 0.56} y1={y + 6} x2={x + w * 0.56} y2={y + h - 6} stroke="#3d4248" strokeWidth={w * 0.5} strokeDasharray="5 9" />}
      {lying ? <rect x={x} y={y} width={w} height={h * 0.24} fill="#c3c8cd" /> : <rect x={x} y={y} width={w * 0.24} height={h} fill="#c3c8cd" />}
      <rect x={x} y={y} width={lying ? w : 2} height={lying ? 2 : h} fill="#fff" opacity={0.55} />
    </g>
  );
};

/** The suppressant: a fine white fog from both nozzles that fills the top of the enclosure. No drops. */
const Fog: React.FC<{ id: string; t: number; amount: number }> = ({ id, t, amount }) => {
  if (amount <= 0) return null;
  const jet = Math.min(1, amount * 2.4);
  const fill = cl(amount * 1.5 - 0.2);
  const puffs: React.ReactNode[] = [];
  NOZ.forEach((n, ni) => {
    for (let i = 0; i < 26; i++) {
      const s = ni * 97 + i * 1.71 + 3;
      const sp = 0.7 + rand(s) * 0.7;
      const age = (t * 0.06 * sp + rand(s + 1)) % 1;
      const dir = (rand(s + 2) - 0.5) * 2;
      // each jet leaves downward, then rolls across the compartment toward the incomer
      const px = n.x + dir * (2 + 20 * age) + age * age * 86 * (0.35 + rand(s + 3));
      const py = n.y + 2 + age * 74 * (0.55 + 0.45 * rand(s + 4));
      const r = 3 + 15 * age;
      puffs.push(<ellipse key={`j${ni}-${i}`} cx={px} cy={py} rx={r} ry={r * 0.86} fill="#F4F8FB" opacity={0.3 * (1 - age * 0.55) * jet} />);
    }
  });
  const cloud: React.ReactNode[] = [];
  for (let i = 0; i < 44; i++) {
    const s = i * 2.39 + 71;
    const sp = 0.5 + rand(s) * 0.8;
    const b = (t * 0.012 * sp + rand(s + 1)) % 1;
    const px = 590 + rand(s + 2) * 340 + noise1(t * 0.03 + s, 5) * 16;
    const py = 736 + rand(s + 3) * 250 + noise1(t * 0.025 + s, 9) * 12 - b * 18;
    const r = 24 + 34 * rand(s + 4);
    cloud.push(<ellipse key={`c${i}`} cx={px} cy={py} rx={r * 1.25} ry={r * 0.8} fill="#EEF4F8" opacity={0.17 * Math.sin(Math.PI * b) * fill} />);
  }
  return (
    <g clipPath={`url(#${id}In)`}>
      <g filter={`url(#${id}FogB)`}>
        {cloud}
        {puffs}
      </g>
      {NOZ.map((n, i) => (
        <polygon key={i} points={`${n.x - 1.5},${n.y} ${n.x + 1.5},${n.y} ${n.x + 13},${n.y + 40} ${n.x - 9},${n.y + 40}`} fill={`url(#${id}Jet)`} filter={`url(#${id}JetB)`} opacity={0.85 * jet} />
      ))}
    </g>
  );
};

/** A braided stainless hose along `d`: shadow, the braid's dark edge, its body, the weave, a highlight. */
const Braid: React.FC<{ d: string; w: number }> = ({ d, w }) => (
  <g fill="none" strokeLinecap="round">
    <path d={d} stroke="#000" strokeWidth={w * 1.3} opacity={0.3} transform={`translate(${w * 0.25} ${w * 0.4})`} />
    <path d={d} stroke="#4f555c" strokeWidth={w} />
    <path d={d} stroke="#aab1b8" strokeWidth={w * 0.74} />
    <path d={d} stroke="#6b727a" strokeWidth={w * 0.74} strokeDasharray={`${w * 0.26} ${w * 0.3}`} opacity={0.8} strokeLinecap="butt" />
    <path d={d} stroke="#f4f6f8" strokeWidth={w * 0.18} opacity={0.65} transform={`translate(${-w * 0.2} ${-w * 0.12})`} />
  </g>
);

/** The Sentinel's cylinder on the wall, and its hose down to the cabinet's roof (world coordinates). */
const SentinelTank: React.FC<{ id: string }> = ({ id }) => {
  const { x0, x1, y0, y1 } = SCYL;
  const L = x1 - x0;
  const H = y1 - y0;
  const u = (n: string) => `url(#${id}${n})`;
  const straps = [x0 + 0.47 * L, x0 + 0.85 * L];
  const outs = [66, 92, 118, 144].map((d) => x0 + d);
  const hx = CAB.x0 + SHOSE_X / 2;
  const py = y0 + H * 0.42; // manifold plate
  const ph = H * 0.36;
  return (
    <g>
      <rect x={x0 + 10} y={y0 + 18} width={L} height={H} rx={30} fill="#000" opacity={0.5} filter={u("TkSh")} />
      {/* the two strap brackets, bolted to the wall */}
      {straps.map((sx) => (
        <g key={sx}>
          <rect x={sx - 14} y={y0 - 15} width={28} height={18} rx={2.5} fill="#7b828a" />
          <rect x={sx - 14} y={y0 - 15} width={28} height={2} fill="#fff" opacity={0.4} />
          <circle cx={sx} cy={y0 - 8} r={3.2} fill="#2b3036" />
          <rect x={sx - 14} y={y1 - 3} width={28} height={18} rx={2.5} fill="#565c64" />
          <circle cx={sx} cy={y1 + 8} r={3.2} fill="#1d2126" />
        </g>
      ))}
      {/* the cylinder: brushed steel, domed ends */}
      <rect x={x0} y={y0} width={L} height={H} rx={30} fill={u("Cyl")} stroke="#4a5057" strokeWidth={1.2} />
      {Array.from({ length: 9 }).map((_, i) => (
        <rect key={i} x={x0 + 22} y={y0 + 9 + i * 8.4 + rand(i * 3.1) * 3} width={L - 44} height={0.8} fill={i % 2 ? "#fff" : "#2b3036"} opacity={0.1} />
      ))}
      <rect x={x0 + 24} y={y0 + 10} width={L - 48} height={4.2} rx={2.1} fill="#fff" opacity={0.62} />
      <rect x={x0 + 24} y={y1 - 9} width={L - 48} height={2.4} rx={1.2} fill="#dfe6ee" opacity={0.2} />
      {[x0 + 36, x1 - 36].map((sx) => (
        <path key={sx} d={`M${sx} ${y0 + 3} V${y1 - 3}`} stroke="#4f555c" strokeWidth={1.4} opacity={0.6} />
      ))}
      {/* the end cap that houses the electronics */}
      <path d={`M${x0 + 58} ${y0 + 1.5} V${y1 - 1.5}`} stroke="#3a4046" strokeWidth={2} opacity={0.85} />
      <path d={`M${x0 + 60.5} ${y0 + 2} V${y1 - 2}`} stroke="#fff" strokeWidth={1} opacity={0.3} />
      {/* band straps and their clamp bolts */}
      {straps.map((sx) => (
        <g key={sx}>
          <rect x={sx - 7} y={y0 - 2} width={14} height={H + 4} rx={2} fill={u("Strap")} />
          <rect x={sx - 7} y={y0 - 2} width={2} height={H + 4} fill="#fff" opacity={0.3} />
          <rect x={sx - 4} y={y1 + 1} width={8} height={9} fill="#9aa1a8" stroke="#3f454b" strokeWidth={0.8} />
          <rect x={sx - 6.5} y={y1 + 9} width={13} height={5} rx={1.2} fill="#c3c9cf" stroke="#3f454b" strokeWidth={0.8} />
        </g>
      ))}
      {/* the shield */}
      <g transform={`translate(${x0 + 0.655 * L} ${y0 + H / 2 - 1}) scale(1.84)`}>
        <path d="M-8 -9.5 H8 V1 C8 6.5 4 9.5 0 11 C-4 9.5 -8 6.5 -8 1 Z" fill="#17191c" stroke="#8d949b" strokeWidth={0.6} />
        <path d="M0.4 -6.5 C3.6 -3.4 4.6 -0.6 3.4 2.6 C2.6 4.8 0.9 6 -0.4 6.6 C-3 5.4 -4.6 3 -3.8 0.2 C-3.3 -1.4 -2.2 -2.2 -1.8 -3.6 C-0.6 -2.6 -0.2 -1.4 -0.4 0 C0.9 -1.6 1.2 -4 0.4 -6.5 Z" fill="#e9ecef" />
      </g>
      {/* pressure gauge */}
      <circle cx={x1 - 46} cy={y0 + H * 0.64} r={15.5} fill="#33383e" />
      <circle cx={x1 - 46} cy={y0 + H * 0.64} r={12} fill="#f1f3f4" />
      <path d={`M${x1 - 55} ${y0 + H * 0.64 + 6} A 11 11 0 0 1 ${x1 - 52} ${y0 + H * 0.64 - 8.6}`} stroke="#c8402c" strokeWidth={2.2} fill="none" />
      <path d={`M${x1 - 51} ${y0 + H * 0.64 - 9.4} A 11 11 0 0 1 ${x1 - 37.6} ${y0 + H * 0.64 - 7}`} stroke="#3f9a3a" strokeWidth={2.2} fill="none" />
      <path d={`M${x1 - 46} ${y0 + H * 0.64} l4.6 -8`} stroke="#17191c" strokeWidth={1.8} strokeLinecap="round" />
      <circle cx={x1 - 46} cy={y0 + H * 0.64} r={2.2} fill="#17191c" />
      <circle cx={x1 - 50} cy={y0 + H * 0.64 - 5} r={3} fill="#fff" opacity={0.55} />
      {/* hose manifold: four outlets, one in use */}
      <rect x={x0 + 55} y={py + 3} width={101} height={ph} rx={3} fill="#000" opacity={0.3} />
      <rect x={x0 + 53} y={py} width={101} height={ph} rx={3} fill={u("Mani")} stroke="#3f454b" strokeWidth={1} />
      <rect x={x0 + 53} y={py} width={101} height={2} rx={1} fill="#fff" opacity={0.6} />
      {[x0 + 60, x0 + 104].map((sx) => (
        <rect key={sx} x={sx} y={py + 7} width={4.5} height={ph - 16} rx={2} fill="#17191c" />
      ))}
      {outs.map((ox, i) => (
        <g key={ox}>
          <rect x={ox - 7} y={py + ph - 1} width={14} height={9} rx={1.5} fill="#c3c9cf" stroke="#3f454b" strokeWidth={0.8} />
          <rect x={ox - 7} y={py + ph - 1} width={3} height={9} fill="#fff" opacity={0.45} />
          {i === 1 ? <rect x={ox - 5.5} y={py + ph + 8} width={11} height={11} rx={1.5} fill="#8a9198" stroke="#3f454b" strokeWidth={0.8} /> : <rect x={ox - 4.5} y={py + ph + 8} width={9} height={5} rx={2} fill="#4a5058" />}
        </g>
      ))}
      <Braid d={`M${outs[1]} ${py + ph + 17} C ${outs[1]} ${y1 + 30}, ${hx} ${y1 + 22}, ${hx} ${CAB.y0 + 6}`} w={10} />
    </g>
  );
};

/** The Sentinel's sensor module inside the cabinet, with the end of its hose (the cabinet's millimetres). */
const SentinelModule: React.FC<{ id: string; t: number; active: number }> = ({ id, t, active }) => {
  const u = (n: string) => `url(#${id}${n})`;
  const ledC = active > 0 ? REAL.lampRed : "#3BEA6A";
  const ledO = active > 0 ? 0.78 + 0.22 * Math.sin(t * 0.6) : 0.6 + 0.4 * Math.sin(t * 0.1);
  const a = (SROT * Math.PI) / 180;
  const at = (lx: number, ly: number) => [SF.x + lx * Math.cos(a) - ly * Math.sin(a), SF.y + lx * Math.sin(a) + ly * Math.cos(a)];
  const port = at(66, -52); // the mouth of the valve body's hose port
  const pivot = at(0, -70);
  return (
    <g>
      {/* the gland where the hose comes through the roof */}
      <rect x={SHOSE_X - 19} y={-15} width={38} height={17} rx={3} fill="#aab1b8" stroke="#3f454b" strokeWidth={1.6} />
      <rect x={SHOSE_X - 19} y={-15} width={38} height={4} rx={2} fill="#fff" opacity={0.5} />
      <rect x={SHOSE_X - 18} y={40} width={36} height={22} rx={3} fill="#9aa0a6" stroke="#3f454b" strokeWidth={1.6} />
      <rect x={SHOSE_X - 18} y={40} width={36} height={5} rx={2} fill="#fff" opacity={0.4} />
      {/* drop bracket from the roof: foot, strap, pivot */}
      <rect x={pivot[0] - 30} y={40} width={60} height={12} rx={2} fill="#8a9198" stroke="#3f454b" strokeWidth={1.4} />
      {[-19, 19].map((d) => (
        <circle key={d} cx={pivot[0] + d} cy={46} r={3.6} fill="#2b3036" />
      ))}
      <rect x={pivot[0] - 9} y={51} width={26} height={pivot[1] - 38} rx={4} fill="#000" opacity={0.3} />
      <rect x={pivot[0] - 13} y={50} width={26} height={pivot[1] - 38} rx={4} fill={u("Brk")} stroke="#3f454b" strokeWidth={1.4} />
      <Braid d={`M${SHOSE_X} 58 C ${SHOSE_X} 96, ${port[0] + 20} ${port[1] - 30}, ${port[0]} ${port[1]}`} w={20} />
      <g transform={`translate(${SF.x} ${SF.y}) rotate(${SROT})`}>
        {/* the valve body behind the face plate, with the hose port on its side */}
        <rect x={-34} y={-80} width={74} height={56} rx={6} fill="#000" opacity={0.35} />
        <rect x={-38} y={-84} width={74} height={56} rx={6} fill={u("Valve")} stroke="#0e1012" strokeWidth={1.4} />
        <rect x={-38} y={-84} width={74} height={4} rx={2} fill="#fff" opacity={0.16} />
        <rect x={34} y={-65} width={30} height={26} rx={3} fill="#c3c9cf" stroke="#3f454b" strokeWidth={1.4} />
        <rect x={34} y={-65} width={30} height={5} rx={2} fill="#fff" opacity={0.5} />
        <rect x={40} y={-65} width={3} height={26} fill="#3f454b" opacity={0.5} />
        <circle cx={0} cy={-70} r={9} fill="#c9ced3" stroke="#3f454b" strokeWidth={1.4} />
        <polygon points={hex(0, -70, 5.6, 0.3)} fill="#8f959b" stroke="#3f454b" strokeWidth={0.8} />
        {/* the module: a short steel drum, the face plate turned a little toward us */}
        <rect x={-71} y={-36} width={150} height={56} rx={22} fill="#000" opacity={0.4} />
        <rect x={-75} y={-42} width={150} height={40} rx={20} fill={u("Rim")} stroke="#3f454b" strokeWidth={1.2} />
        <rect x={-75} y={-22} width={150} height={22} fill={u("Rim")} />
        <rect x={-75} y={-20} width={150} height={40} rx={20} fill={u("Face")} stroke="#4a5057" strokeWidth={1.4} />
        <rect x={-66} y={-16.5} width={132} height={3} rx={1.5} fill="#fff" opacity={0.7} />
        {/* the nozzle */}
        <ellipse cx={26} cy={2} rx={26} ry={11} fill="#7b828a" />
        <ellipse cx={26} cy={3} rx={23} ry={9.6} fill="#08090a" />
        <ellipse cx={27} cy={6} rx={15} ry={5.2} fill="#23272c" />
        <ellipse cx={15} cy={-1.5} rx={7.5} ry={2.2} fill="#fff" opacity={0.3} />
        {/* the IR flame sensor, behind its window */}
        <ellipse cx={-36} cy={3} rx={12.5} ry={6} fill="#8d949b" stroke="#3f454b" strokeWidth={1.2} />
        <ellipse cx={-36} cy={3.4} rx={8} ry={3.8} fill="#101216" />
        <ellipse cx={-38.4} cy={2.2} rx={2.8} ry={1.2} fill="#bcd6ff" opacity={0.85} />
        {/* status light */}
        <circle cx={-60} cy={3} r={11} fill={ledC} opacity={ledO * 0.32} />
        <circle cx={-60} cy={3} r={3.8} fill={ledC} opacity={ledO} />
      </g>
    </g>
  );
};

/**
 * The clean agent leaving the module's nozzle: a white vapour jet straight at the connection, then a
 * cloud that fills the top of the enclosure and thins. It is a gas: no drops, nothing gets wet.
 */
const Vapour: React.FC<{ id: string; t: number; amount: number }> = ({ id, t, amount }) => {
  if (amount <= 0) return null;
  const jet = Math.min(1, amount * 2.4);
  const reach = Math.min(1, amount * 3.2);
  const fill = cl(amount * 1.5 - 0.2);
  const D = Math.hypot(LUG.x - SNOZ.x, LUG.y - SNOZ.y);
  const ux = (LUG.x - SNOZ.x) / D;
  const uy = (LUG.y - SNOZ.y) / D;
  const along = (d: number, w: number) => `${(SNOZ.x + ux * d - uy * w).toFixed(1)},${(SNOZ.y + uy * d + ux * w).toFixed(1)}`;
  const puffs: React.ReactNode[] = [];
  for (let i = 0; i < 48; i++) {
    const s = i * 1.71 + 3;
    const sp = 0.7 + rand(s) * 0.7;
    const age = (t * 0.07 * sp + rand(s + 1)) % 1;
    const side = (rand(s + 2) - 0.5) * 2;
    const d = 5 + age * (D + 54) * reach;
    const w = side * (2 + 0.4 * d) * (0.35 + 0.65 * rand(s + 3)) + noise1(t * 0.06 + s, 5) * 7 * age;
    const r = 4 + 21 * age * (0.7 + 0.6 * rand(s + 4));
    puffs.push(<ellipse key={`j${i}`} cx={SNOZ.x + ux * d - uy * w} cy={SNOZ.y + uy * d + ux * w} rx={r} ry={r * 0.9} fill="#F4F8FB" opacity={0.3 * (1 - age * 0.5) * jet} />);
  }
  const cloud: React.ReactNode[] = [];
  for (let i = 0; i < 44; i++) {
    const s = i * 2.39 + 71;
    const sp = 0.5 + rand(s) * 0.8;
    const b = (t * 0.012 * sp + rand(s + 1)) % 1;
    const px = 590 + rand(s + 2) * 340 + noise1(t * 0.03 + s, 5) * 16;
    const py = 736 + rand(s + 3) * 250 + noise1(t * 0.025 + s, 9) * 12 - b * 18;
    const r = 24 + 34 * rand(s + 4);
    cloud.push(<ellipse key={`c${i}`} cx={px} cy={py} rx={r * 1.25} ry={r * 0.8} fill="#EEF4F8" opacity={0.17 * Math.sin(Math.PI * b) * fill} />);
  }
  const core = 118 * reach;
  return (
    <g clipPath={`url(#${id}In)`}>
      <defs>
        <linearGradient id={`${id}VapC`} gradientUnits="userSpaceOnUse" x1={SNOZ.x} y1={SNOZ.y} x2={SNOZ.x + ux * 118} y2={SNOZ.y + uy * 118}>
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#F4F8FB" stopOpacity="0.5" />
          <stop offset="1" stopColor="#F4F8FB" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g filter={`url(#${id}FogB)`}>
        {cloud}
        {puffs}
      </g>
      <polygon points={`${along(0, -3)} ${along(0, 3)} ${along(core, 30)} ${along(core, -30)}`} fill={`url(#${id}VapC)`} filter={`url(#${id}VapB)`} opacity={0.85 * jet} />
    </g>
  );
};

export type ElecRoomProps = {
  t: number;
  id?: string;
  door?: number; // 1 = the cabinet door is shut, 0 = seen through
  heat?: number; // the loose connection: discolours, then glows
  char?: number; // insulation above it browning and blackening
  flame?: number;
  smoke?: number; // inside the cabinet
  leak?: number; // out of the door's vents, into the room
  racks?: [number, number]; // LED health of the two racks, 1 = normal, 0 = dark
  sentinel?: number; // the Sentinel is fitted: cylinder above the cabinet, hose, sensor module inside
  comodo?: number; // or the Comodo is, inside (see the note at the top)
  active?: number; // the fitted product's status light: 0 green, 1 red
  sense?: number; // gold sensing arcs from its sensor
  flash?: number; // the Comodo's camera taking its still image (the Sentinel has no camera)
  fog?: number; // its discharge: the Sentinel's clean agent vapour, or the Comodo's fog
};

export const ElecRoom: React.FC<ElecRoomProps> = ({ t, id = "er", door = 1, heat = 0, char = 0, flame = 0, smoke = 0, leak = 0, racks = [1, 1], sentinel = 0, comodo = 0, active = 0, sense = 0, flash = 0, fog = 0 }) => {
  const flick = 0.82 + 0.18 * noise1(t * 0.45, 7);
  const g = cl((heat - 0.1) / 0.9);
  const fireLight = Math.max(heat * 0.22, flame * 0.9) * (0.85 + 0.15 * noise1(t * 0.7, 6));
  const okAvg = (racks[0] + racks[1]) / 2;
  const trayEnd = sentinel > 0 ? 500 : 580;
  const ventGlow = cl(flame * 1.4) * door * flick;
  const u = (n: string) => `url(#${id}${n})`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}Wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#262c33" />
          <stop offset="1" stopColor="#1c2127" />
        </linearGradient>
        <linearGradient id={`${id}Floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3f45" />
          <stop offset="1" stopColor="#101214" />
        </linearGradient>
        <linearGradient id="rmRack" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1a1c1f" />
          <stop offset="0.5" stopColor="#0d0e10" />
          <stop offset="1" stopColor="#060607" />
        </linearGradient>
        <pattern id="rmMesh" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#16181b" />
          <circle cx="3" cy="3" r="1.8" fill="#050506" />
        </pattern>
        <linearGradient id={`${id}Shell`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9bec3" />
          <stop offset="0.5" stopColor="#979da3" />
          <stop offset="1" stopColor="#6f757b" />
        </linearGradient>
        <linearGradient id={`${id}Door`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b3b8bd" />
          <stop offset="1" stopColor="#80868c" />
        </linearGradient>
        <linearGradient id={`${id}Plate`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#565c64" />
          <stop offset="1" stopColor="#363b42" />
        </linearGradient>
        <linearGradient id={`${id}Tin`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f3f2ee" />
          <stop offset="0.5" stopColor="#c1beb6" />
          <stop offset="1" stopColor="#7d7a73" />
        </linearGradient>
        <linearGradient id={`${id}Cu`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6a06a" />
          <stop offset="0.5" stopColor="#b9703c" />
          <stop offset="1" stopColor="#7a4421" />
        </linearGradient>
        <linearGradient id={`${id}CuH`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0b07a" />
          <stop offset="0.35" stopColor="#c27a44" />
          <stop offset="1" stopColor="#7a4421" />
        </linearGradient>
        <linearGradient id={`${id}Case`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3a3e44" />
          <stop offset="0.5" stopColor="#272a2f" />
          <stop offset="1" stopColor="#15171a" />
        </linearGradient>
        <linearGradient id={`${id}Char`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#0c0806" stopOpacity="0.97" />
          <stop offset="0.55" stopColor="#2b1608" stopOpacity="0.82" />
          <stop offset="1" stopColor="#3a2008" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}Soot`}>
          <stop offset="0" stopColor="#050403" stopOpacity="0.9" />
          <stop offset="1" stopColor="#050403" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Hot`}>
          <stop offset="0" stopColor={REAL.fireCore} stopOpacity="0.95" />
          <stop offset="0.22" stopColor={REAL.fireYellow} stopOpacity="0.8" />
          <stop offset="0.55" stopColor={REAL.fireOrange} stopOpacity="0.42" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Fire`}>
          <stop offset="0" stopColor={REAL.fireOrange} stopOpacity="0.75" />
          <stop offset="1" stopColor={REAL.fireRed} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Cool`}>
          <stop offset="0" stopColor="#d8e8ff" stopOpacity="0.24" />
          <stop offset="1" stopColor="#d8e8ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Flash`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="0.3" stopColor="#eaf2ff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#eaf2ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}Dark`} gradientUnits="userSpaceOnUse" cx={740} cy={1060} r={1120}>
          <stop offset="0" stopColor="#020304" stopOpacity="0.18" />
          <stop offset="0.42" stopColor="#020304" stopOpacity={0.6 - 0.12 * okAvg} />
          <stop offset="1" stopColor="#020304" stopOpacity="0.95" />
        </radialGradient>
        <linearGradient id={`${id}Edge`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.7" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}EdgeL`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}Refl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9D2FF" stopOpacity="0.4" />
          <stop offset="1" stopColor="#A9D2FF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}Jet`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#F4F8FB" stopOpacity="0.5" />
          <stop offset="1" stopColor="#F4F8FB" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}Cyl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7d848b" />
          <stop offset="0.13" stopColor="#f5f7f9" />
          <stop offset="0.32" stopColor="#c6ccd2" />
          <stop offset="0.6" stopColor="#8d949b" />
          <stop offset="0.88" stopColor="#575e65" />
          <stop offset="1" stopColor="#8a9198" />
        </linearGradient>
        <linearGradient id={`${id}Strap`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a5057" />
          <stop offset="0.14" stopColor="#aab1b8" />
          <stop offset="0.5" stopColor="#6b727a" />
          <stop offset="1" stopColor="#3a4046" />
        </linearGradient>
        <linearGradient id={`${id}Mani`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d5dade" />
          <stop offset="1" stopColor="#8d949b" />
        </linearGradient>
        <linearGradient id={`${id}Brk`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c3c9cf" />
          <stop offset="1" stopColor="#7b828a" />
        </linearGradient>
        <linearGradient id={`${id}Valve`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a3f45" />
          <stop offset="1" stopColor="#17191c" />
        </linearGradient>
        <linearGradient id={`${id}Rim`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4f555c" />
          <stop offset="0.3" stopColor="#aab1b8" />
          <stop offset="0.7" stopColor="#8d949b" />
          <stop offset="1" stopColor="#4a5057" />
        </linearGradient>
        <linearGradient id={`${id}Face`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1f3f5" />
          <stop offset="0.5" stopColor="#c3c9cf" />
          <stop offset="1" stopColor="#8d949b" />
        </linearGradient>
        <filter id={`${id}TkSh`} x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <filter id={`${id}VapB`} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="2.6" />
        </filter>
        <filter id={`${id}FogB`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={`${id}JetB`} x="-80%" y="-20%" width="260%" height="140%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <clipPath id={`${id}In`}>
          <rect x={CAB.x0 + 20} y={CAB.y0 + 20} width={360} height={920} />
        </clipPath>
      </defs>

      {/* back wall, raised floor, skirting */}
      <rect x={-400} y={-400} width={1880} height={2100} fill={u("Wall")} />
      <rect x={-400} y={1700} width={1880} height={320} fill={u("Floor")} />
      {[1736, 1790, 1880].map((y) => (
        <line key={y} x1={-400} y1={y} x2={1480} y2={y} stroke="#0a0b0c" strokeWidth={2.4} opacity={0.65} />
      ))}
      {Array.from({ length: 11 }).map((_, i) => (
        <line key={i} x1={-60 + i * 120} y1={1700} x2={-660 + i * 240} y2={2020} stroke="#0a0b0c" strokeWidth={2.4} opacity={0.6} />
      ))}
      <rect x={-400} y={1680} width={1880} height={20} fill="#14171a" />
      <rect x={-400} y={1680} width={1880} height={2.5} fill="#aab2ba" opacity={0.3} />

      {/* ladder tray to the racks, steel trunking down into the cabinet. With the Sentinel's cylinder on the wall
          the tray stops over the last rack: run on to x 580 it ends 24 px short of the cylinder's end cap, at
          the same height, and reads as a cable into it. */}
      <rect x={-400} y={600} width={trayEnd + 400} height={7} fill="#8a9096" />
      <rect x={-400} y={634} width={trayEnd + 400} height={7} fill="#6c7278" />
      {Array.from({ length: 22 })
        .map((_, i) => -390 + i * 44)
        .filter((x) => x + 6 <= trayEnd)
        .map((x) => (
          <rect key={x} x={x} y={607} width={6} height={27} fill="#7b8187" />
        ))}
      {["#2F7BE0", "#d9dde1", "#E8C22A", "#2F7BE0", "#39424b"].map((c, i) => (
        <rect key={i} x={-400} y={611 + i * 4.4} width={trayEnd + 390} height={3.8} rx={1.9} fill={c} opacity={0.85} />
      ))}
      {RACKX.map((rx, i) =>
        ["#2F7BE0", "#E8C22A", "#d9dde1"].map((c, j) => <path key={`${i}-${j}`} d={`M${rx + 120 + j * 22} 640 C ${rx + 120 + j * 22} 668, ${rx + 132 + j * 20} 684, ${rx + 132 + j * 20} 704`} stroke={c} strokeWidth={5} fill="none" opacity={0.85} />),
      )}
      <rect x={722} y={-400} width={76} height={1104} fill="#8b9197" />
      <rect x={722} y={-400} width={14} height={1104} fill="#fff" opacity={0.25} />
      <rect x={784} y={-400} width={14} height={1104} fill="#000" opacity={0.25} />
      {/* the lower collar sits at the cylinder's bottom edge and would show as a dark lip under it */}
      {(sentinel > 0 ? [470] : [470, 640]).map((y) => (
        <rect key={y} x={714} y={y} width={92} height={12} rx={3} fill="#5b6065" />
      ))}

      {RACKX.map((rx, i) => (
        <g key={rx} transform={rackAt(rx)}>
          <RackBody x={0} kind={i === 0 ? "server" : "network"} />
        </g>
      ))}
      <polygon points={`${RACKX[0]},1700 ${RACKX[1] + 303},1700 ${RACKX[1] + 380},2020 ${RACKX[0] - 120},2020`} fill={u("Refl")} opacity={0.7 * okAvg} style={{ mixBlendMode: "screen" }} />

      {sentinel > 0 && (
        <g opacity={sentinel}>
          <SentinelTank id={id} />
        </g>
      )}

      {/* the cabinet, in millimetres */}
      <g transform={`translate(${CAB.x0} ${CAB.y0}) scale(0.5)`}>
        <rect x={16} y={14} width={800} height={2000} rx={8} fill="#000" opacity={0.4} />
        <rect x={0} y={0} width={800} height={2000} rx={8} fill={u("Shell")} />
        <rect x={0} y={0} width={800} height={5} rx={2} fill="#fff" opacity={0.6} />
        <rect x={0} y={1900} width={800} height={100} fill="#23262a" />
        <rect x={0} y={1900} width={800} height={5} fill="#000" opacity={0.5} />
        <rect x={40} y={40} width={720} height={1840} fill="#0e1012" />
        <rect x={56} y={56} width={688} height={1808} fill={u("Plate")} />

        {/* wire ducts */}
        <Duct x={80} y={320} w={60} h={1460} />
        <Duct x={660} y={520} w={60} h={1260} />
        {[776, 946, 1116, 1286].map((y) => (
          <Duct key={y} x={150} y={y} w={500} h={50} />
        ))}

        {/* gland plate and the cable support rail */}
        <rect x={392} y={40} width={250} height={22} fill="#6f757b" />
        <rect x={392} y={60} width={250} height={2} fill="#000" opacity={0.4} />
        {[435, 480, 525, 598].map((x) => (
          <g key={x}>
            <rect x={x - 17} y={50} width={34} height={22} rx={3} fill="#c2992a" />
            <rect x={x - 17} y={50} width={34} height={4} rx={2} fill="#fff" opacity={0.45} />
            <rect x={x - 17} y={66} width={34} height={6} fill="#000" opacity={0.3} />
          </g>
        ))}
        <rect x={398} y={172} width={240} height={14} fill="#9aa0a6" />
        <rect x={398} y={172} width={240} height={3} fill="#fff" opacity={0.5} />

        {/* neutral: cable, link, tail away into the duct */}
        <path d="M598 452 V 510 Q 598 560 660 566" stroke="#17191c" strokeWidth={18} fill="none" />
        <rect x={587} y={56} width={22} height={284} fill="#1a1c20" />
        <rect x={590} y={56} width={4} height={284} fill="#fff" opacity={0.2} />
        <rect x={578} y={334} width={40} height={126} rx={3} fill={u("Cu")} />
        <rect x={578} y={334} width={40} height={2} fill="#fff" opacity={0.5} />
        {[356, 398, 440].map((y) => (
          <Bolt key={y} x={598} y={y} r={9} />
        ))}

        {/* incomer: moulded-case breaker */}
        <rect x={420} y={330} width={140} height={300} rx={5} fill="#000" opacity={0.32} />
        <rect x={410} y={318} width={140} height={300} rx={5} fill={u("Case")} />
        <rect x={410} y={318} width={140} height={3} rx={1.5} fill="#fff" opacity={0.3} />
        <rect x={414} y={322} width={132} height={76} rx={2} fill="#0b0c0e" />
        {PHASE.map((p) => (
          <g key={p.x}>
            <rect x={p.x - 17} y={338} width={34} height={56} rx={2} fill={u("Cu")} />
            <rect x={p.x - 17} y={338} width={34} height={2} fill="#fff" opacity={0.5} />
          </g>
        ))}
        {[412, 457.5, 502.5, 548].map((bx) => (
          <g key={bx}>
            <rect x={bx - 3.5} y={312} width={7} height={90} rx={1.5} fill="#1d2024" />
            <rect x={bx - 3.5} y={312} width={1.6} height={90} fill="#fff" opacity={0.25} />
          </g>
        ))}
        <rect x={410} y={402} width={140} height={152} fill="#2c3035" />
        <rect x={410} y={402} width={140} height={2} fill="#fff" opacity={0.22} />
        <rect x={422} y={412} width={116} height={40} rx={2} fill="#e9e5d8" />
        <text x={428} y={441} fontFamily="FK DM Sans" fontWeight={700} fontSize={24} fill="#1b1d20">
          250A
        </text>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={498} y={420 + i * 9} width={32 - i * 8} height={3} fill="#1b1d20" opacity={0.55} />
        ))}
        <rect x={458} y={462} width={44} height={80} rx={6} fill="#08090a" />
        <rect x={464} y={466} width={32} height={42} rx={4} fill="#1d2024" />
        <rect x={464} y={466} width={32} height={5} rx={2} fill="#fff" opacity={0.3} />
        <text x={434} y={484} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={11} fill="#c9ced3">
          ON
        </text>
        <text x={434} y={534} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={11} fill="#c9ced3" opacity={0.6}>
          OFF
        </text>
        <circle cx={524} cy={520} r={6.5} fill="#b02a20" />
        <circle cx={522.5} cy={518.5} r={2} fill="#fff" opacity={0.5} />
        <rect x={414} y={556} width={132} height={58} rx={2} fill="#0b0c0e" />

        {/* busbars: droppers from the breaker, three bars on epoxy supports */}
        {[185, 400, 615].map((x) => (
          <rect key={x} x={x - 13} y={648} width={26} height={122} rx={3} fill="#8a231c" />
        ))}
        {PHASE.map((p, i) => (
          <g key={p.x}>
            <rect x={150} y={656 + i * 40} width={500} height={26} fill={u("CuH")} />
            <rect x={150} y={656 + i * 40} width={500} height={2} fill="#fff" opacity={0.5} />
            <rect x={150} y={656 + i * 40} width={46} height={26} fill={p.c} />
            <rect x={p.x - 9} y={566} width={18} height={116 + i * 40} fill={u("Cu")} />
            <rect x={p.x - 9} y={566} width={3} height={116 + i * 40} fill="#fff" opacity={0.3} />
            <rect x={p.x - 9} y={596} width={18} height={40} fill={p.d} />
            <Bolt x={p.x} y={582} r={7} />
            <Bolt x={p.x} y={669 + i * 40} r={7} />
          </g>
        ))}

        {/* three rows of breakers on DIN rail */}
        {[840, 1010, 1180].map((y0, r) => (
          <g key={y0}>
            <rect x={146} y={y0 + 30} width={508} height={30} fill="#b9bec3" />
            <rect x={150} y={y0 + 6} width={502} height={90} fill="#000" opacity={0.25} />
            {Array.from({ length: 24 }).map((_, i) => {
              const x = 151 + i * 20.8;
              const off = rand(r * 31 + i) < 0.12;
              return (
                <g key={i}>
                  <rect x={x} y={y0} width={18.6} height={90} rx={2} fill={i % 2 ? "#e9e6df" : "#f1efe9"} />
                  <rect x={x} y={y0} width={18.6} height={2} fill="#fff" opacity={0.8} />
                  <rect x={x + 3} y={y0 + 9} width={12.6} height={6} fill={PHASE[i % 3].c} />
                  <rect x={x + 4.5} y={y0 + 34} width={9.6} height={22} rx={2} fill="#17191c" />
                  <rect x={x + 5.5} y={y0 + (off ? 46 : 36)} width={7.6} height={9} rx={1.5} fill={off ? "#3f8f4a" : "#c0392b"} />
                  <rect x={x + 17.6} y={y0} width={1.2} height={90} fill="#000" opacity={0.35} />
                </g>
              );
            })}
          </g>
        ))}

        {/* terminals, earth bar, outgoing cables to the bottom glands */}
        <rect x={150} y={1400} width={500} height={48} fill="#d3c9aa" />
        <line x1={150} y1={1424} x2={650} y2={1424} stroke="#6a6248" strokeWidth={48} strokeDasharray="1.5 9" opacity={0.6} />
        <line x1={156} y1={1424} x2={650} y2={1424} stroke="#8f959b" strokeWidth={8} strokeDasharray="5 5.5" />
        <rect x={150} y={1400} width={500} height={2} fill="#fff" opacity={0.6} />
        <rect x={150} y={1500} width={500} height={14} fill={u("CuH")} />
        {Array.from({ length: 9 }).map((_, i) => (
          <g key={i}>
            <rect x={176 + i * 54} y={1512} width={8} height={56} fill="#3f9a3a" />
            <rect x={176 + i * 54} y={1512} width={3} height={56} fill="#e6d23a" />
            <circle cx={180 + i * 54} cy={1507} r={5} fill="#c9ced3" />
          </g>
        ))}
        {Array.from({ length: 12 }).map((_, i) => (
          <g key={i}>
            <rect x={170 + i * 40} y={1560} width={22} height={320} fill={i % 3 ? "#17191c" : "#2c3035"} />
            <rect x={173 + i * 40} y={1560} width={4} height={320} fill="#fff" opacity={0.14} />
          </g>
        ))}
        <rect x={140} y={1836} width={520} height={26} fill="#6f757b" />
        <rect x={140} y={1836} width={520} height={3} fill="#fff" opacity={0.4} />

        {/* the three phases coming in; the centre one is the loose connection */}
        {PHASE.map((p, i) => (
          <Lead key={p.x} id={id} x={p.x} c={p.c} d={p.d} loose={i === 1} />
        ))}
        {PHASE.map((p) => (
          <g key={p.x}>
            <rect x={p.x - 14} y={170} width={28} height={7} rx={2} fill="#0b0c0e" />
            <rect x={p.x - 14} y={170} width={28} height={1.6} fill="#fff" opacity={0.25} />
          </g>
        ))}
        <rect x={584} y={170} width={28} height={7} rx={2} fill="#0b0c0e" />

        {/* what the heat does to it: copper and tin discolour, then glow; the sleeve blisters and chars */}
        {heat > 0 && (
          <g>
            <rect x={463} y={338} width={34} height={56} rx={2} fill="#5a1d10" opacity={cl(heat * 1.8) * 0.55} />
            <rect x={463} y={338} width={34} height={56} rx={2} fill={REAL.fireRed} opacity={cl((heat - 0.25) * 1.5) * 0.55 * flick} />
            <g transform={TILT}>
              <rect x={470} y={306} width={20} height={34} fill="#6b3413" opacity={cl(heat * 2) * 0.62} />
              <path d={palm(480)} fill="#6b3413" opacity={cl(heat * 2) * 0.62} />
              <path d={palm(480)} fill={REAL.fireOrange} opacity={cl((heat - 0.3) * 1.6) * 0.85 * flick} />
              <path d={palm(480)} fill={REAL.fireYellow} opacity={cl((heat - 0.62) * 2.4) * 0.8 * flick} />
              <rect x={470} y={306} width={20} height={34} fill={REAL.fireOrange} opacity={cl((heat - 0.45) * 1.6) * 0.6 * flick} />
            </g>
          </g>
        )}
        {char > 0 && (
          <g>
            <g transform={TILT}>
              <rect x={467} y={262} width={26} height={46} rx={3} fill="#0c0806" opacity={cl(char * 1.6) * 0.92} />
            </g>
            <rect x={469} y={270 - 210 * char} width={22} height={210 * char} fill={u("Char")} opacity={cl(char * 1.5)} />
            {Array.from({ length: 11 }).map((_, i) => (
              <ellipse key={i} cx={471 + rand(i * 5.7) * 18} cy={300 - rand(i * 3.1) * 170 * char} rx={2.2 + rand(i) * 2.6} ry={1.6 + rand(i + 1) * 1.8} fill="#060403" opacity={cl(char * 1.6 - rand(i * 2.2) * 0.7)} />
            ))}
            {/* the sleeve has split: bare strands show */}
            {[474, 478.5, 483, 487].map((x, i) => (
              <rect key={x} x={x} y={292} width={1.8} height={15} fill={heat > 0.6 ? REAL.fireYellow : "#b9703c"} opacity={cl(char * 2 - 1.1) * (0.6 + 0.4 * rand(i))} transform={TILT} />
            ))}
            <ellipse cx={480} cy={404} rx={74} ry={30} fill={u("Soot")} opacity={char * 0.85} />
            <ellipse cx={480} cy={316} rx={58} ry={34} fill={u("Soot")} opacity={char * 0.7} />
          </g>
        )}
        {PHASE.map((p, i) => (
          <Bolt key={p.x} x={p.x} y={360} loose={i === 1} />
        ))}
        {heat > 0.4 && <circle cx={478.6} cy={358.2} r={12} fill={REAL.fireOrange} opacity={cl((heat - 0.4) * 1.6) * 0.55 * flick} />}
        {heat > 0.62 && <circle cx={478.6} cy={358.2} r={12} fill={REAL.fireYellow} opacity={cl((heat - 0.62) * 2.6) * 0.85 * flick} />}
        {heat > 0.8 && <circle cx={478.6} cy={358.2} r={8} fill={REAL.fireCore} opacity={cl((heat - 0.8) * 5) * 0.8 * flick} />}

        {/* the cavity's own shadow */}
        <rect x={40} y={40} width={720} height={130} fill={u("Edge")} />
        <rect x={40} y={40} width={70} height={1840} fill={u("EdgeL")} />
        <rect x={690} y={40} width={70} height={1840} fill={u("EdgeL")} transform="translate(1450 0) scale(-1 1)" />

        {/* the Sentinel's sensor module, top left, looking at the incomer */}
        {sentinel > 0 && (
          <g opacity={sentinel}>
            <SentinelModule id={id} t={t} active={active} />
          </g>
        )}

        {/* or the Comodo, on the mounting plate at the top */}
        {comodo > 0 && (
          <g opacity={comodo} transform={`translate(${U0.x} ${U0.y}) scale(${US}) translate(-800 -880)`}>
            <ComodoUnit t={t} active={active} />
          </g>
        )}

        {/* the door: vents, lamps, meter, warning label, handle, louvres, hinges */}
        {door > 0 && (
          <g opacity={door}>
            <rect x={22} y={22} width={756} height={1856} rx={4} fill={u("Door")} />
            <rect x={22} y={22} width={756} height={5} fill="#fff" opacity={0.55} />
            <rect x={22} y={22} width={6} height={1856} fill="#fff" opacity={0.28} />
            <rect x={764} y={22} width={14} height={1856} fill="#000" opacity={0.16} />
            {Array.from({ length: 6 }).map((_, i) => (
              <g key={i}>
                <rect x={250} y={84 + i * 17} width={300} height={9} rx={4.5} fill="#2a2f34" />
                <rect x={250} y={84 + i * 17} width={300} height={9} rx={4.5} fill={REAL.fireOrange} opacity={ventGlow * 0.9} />
                <rect x={250} y={84 + i * 17} width={300} height={2} rx={1} fill={ventGlow > 0.05 ? REAL.fireYellow : "#fff"} opacity={ventGlow > 0.05 ? ventGlow : 0.3} />
              </g>
            ))}
            {["#E3281C", "#F2C230", "#2F7BE0"].map((c, i) => (
              <g key={c}>
                <circle cx={330 + i * 70} cy={290} r={20} fill="#2b2e31" />
                <circle cx={330 + i * 70} cy={290} r={14} fill={c} opacity={0.92} />
                <circle cx={325 + i * 70} cy={285} r={4.5} fill="#fff" opacity={0.6} />
              </g>
            ))}
            <rect x={290} y={356} width={220} height={134} rx={6} fill="#15171a" />
            <rect x={302} y={368} width={196} height={72} rx={3} fill="#0a0f0a" />
            <text x={400} y={422} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={48} fill="#FF9A2A" opacity={0.92}>
              415 V
            </text>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={312 + i * 46} y={452} width={32} height={22} rx={4} fill="#2a2d31" />
            ))}
            <g transform="translate(400 700)">
              <rect x={-92} y={-92} width={184} height={212} rx={8} fill="#f4f2ea" />
              <polygon points="0,-72 64,38 -64,38" fill="#F2C230" stroke="#1a1a1a" strokeWidth={7} strokeLinejoin="round" />
              <polygon points="7,-40 -17,6 0,6 -8,31 20,-11 3,-11" fill="#1a1a1a" />
              <text x={0} y={84} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={30} letterSpacing={2} fill="#C61F1A">
                DANGER
              </text>
              <text x={0} y={108} textAnchor="middle" fontFamily="FK DM Sans" fontWeight={700} fontSize={18} letterSpacing={1.4} fill="#1a1a1a">
                415 VOLTS
              </text>
            </g>
            <rect x={696} y={900} width={40} height={210} rx={8} fill="#1b1d20" />
            <rect x={706} y={920} width={20} height={116} rx={6} fill="#3a3e44" />
            <rect x={706} y={920} width={5} height={116} rx={2} fill="#fff" opacity={0.3} />
            <circle cx={716} cy={1074} r={10} fill="#b9bec3" />
            {Array.from({ length: 9 }).map((_, i) => (
              <g key={i}>
                <rect x={200} y={1580 + i * 22} width={400} height={11} rx={5} fill="#2a2f34" />
                <rect x={200} y={1580 + i * 22} width={400} height={2.4} fill="#fff" opacity={0.3} />
              </g>
            ))}
            {[150, 960, 1740].map((y) => (
              <g key={y}>
                <rect x={8} y={y} width={24} height={76} rx={5} fill="#7d8388" />
                <rect x={8} y={y} width={6} height={76} rx={3} fill="#fff" opacity={0.35} />
              </g>
            ))}
          </g>
        )}
      </g>

      {/* the room is lit from above the cabinet; everything else falls away */}
      <rect x={-400} y={-400} width={1880} height={2420} fill={u("Dark")} />
      <g style={{ mixBlendMode: "screen" }}>
        <ellipse cx={760} cy={880} rx={420} ry={640} fill={u("Cool")} />
        <ellipse cx={LUG.x} cy={LUG.y} rx={150 + 560 * flame} ry={150 + 520 * flame} fill={u("Fire")} opacity={fireLight} />
        <ellipse cx={LUG.x} cy={LUG.y - 1} rx={13 + 78 * g} ry={15 + 88 * g} fill={u("Hot")} opacity={g * flick * (1 - door * 0.96)} />
      </g>
      {RACKX.map((rx, i) => (
        <g key={rx} transform={rackAt(rx)}>
          <RackLeds x={0} kind={i === 0 ? "server" : "network"} t={t} ok={racks[i]} r={i} />
        </g>
      ))}

      {door < 0.5 && <Flame id={`${id}Fl`} x={LUG.x - 0.6} y={LUG.y + 3} h={flame * 84} t={t} w={0.3} />}
      <g clipPath={u("In")} opacity={1 - door * 0.9}>
        <Smoke id={`${id}Sm`} t={t} amount={smoke} emit={[{ x: LUG.x, y: LUG.y - 8, w: 5 + 26 * smoke }]} rise={150} size={7 + 24 * smoke} tone="#a4a6ab" />
        <Smoke id={`${id}Sp`} t={t + 31} amount={cl((smoke - 0.35) * 1.6)} emit={[{ x: 770, y: 790, w: 300 }]} rise={56} size={44} tone="#7d7f84" />
      </g>
      {/* out of the door's top vents, up its face, then along under the cable tray into the room */}
      <Wisps id={`${id}Lk`} t={t} amount={leak * 1.5} from={{ x: 760, y: 766, w: 150, h: 44 }} rise={110} drift={-340} size={44} n={36} warm={ventGlow} />
      <Wisps id={`${id}Lu`} t={t + 31} amount={leak} from={{ x: 760, y: 706, w: 380 }} rise={150} drift={-90} size={50} n={22} tone="#8f9298" />

      {sentinel > 0 ? <Vapour id={id} t={t} amount={fog} /> : <Fog id={id} t={t} amount={fog} />}

      {/* sensing: gold arcs from the sensor across the compartment, toward the connection */}
      {sense > 0 &&
        [0, 1, 2, 3].map((i) => {
          const o = sentinel > 0 ? SSENS : LENS;
          const ph = (t * 0.026 + i / 4) % 1;
          const r = 22 + ph * 168;
          const a0 = ((sentinel > 0 ? -12 : -20) * Math.PI) / 180;
          const a1 = ((sentinel > 0 ? 66 : 62) * Math.PI) / 180;
          return <path key={i} d={`M${o.x + r * Math.cos(a0)} ${o.y + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${o.x + r * Math.cos(a1)} ${o.y + r * Math.sin(a1)}`} stroke={C.gold} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={sense * Math.min(1, ph * 6) * (1 - ph)} />;
        })}
      {flash > 0 && (
        <g style={{ mixBlendMode: "screen" }}>
          <rect x={CAB.x0 + 20} y={CAB.y0 + 20} width={360} height={920} fill="#fff" opacity={0.2 * flash} />
          <ellipse cx={LENS.x} cy={LENS.y} rx={24 + 70 * flash} ry={24 + 70 * flash} fill={u("Flash")} opacity={flash} />
        </g>
      )}
    </g>
  );
};
