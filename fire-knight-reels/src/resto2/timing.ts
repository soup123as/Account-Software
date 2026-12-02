/**
 * "Restaurant owners 2" reel (the electrical point behind the kitchen; the Protector) - cue sheet in SECONDS
 * for the 40-SECOND cut. The client asked for 40 s with every beat of the script kept: the full script is
 * 191 words (about 70 s spoken), so each line is tightened here (see VO_SCRIPT_40s.md; three phrases were later matched to the
 * on-screen captions, +3 words, without re-estimating the numbers) and
 * the read is brisk (0.281 s a word, 0.17 s between phrases - ElevenLabs at about 1.1x speed).
 * No voiceover exists yet: these are ESTIMATES. When the client's VO arrives, replace the numbers with
 * its phrase timecodes; scenes read their beats with at(scene, cue) and scripts/sound_resto2.py parses
 * this same file.
 *
 *  Restaurant owner ho?
 *  Sabse dangerous cheez stove nahi ho... toh?
 *  Friday night.
 *  Restaurant full.
 *  Orders nonstop.
 *  Fryer, exhaust, AC, fridge, lights
 *  sab ek saath load par.
 *  Aur peeche ek electrical point...
 *  heat ho raha hai.
 *  Na flame.
 *  Na smoke.
 *  Na smell.
 *  Notice kaun karega?
 *  Chef busy hai.
 *  Manager floor par.
 *  Customers ko pata nahi.
 *  Aur raat ko, band hone ke baad?
 *  Koi nahi.
 *  Yahin gap hai.
 *  Fire visible hone ka wait karoge...
 *  ya system ko dekhne doge?
 *  The Protector.
 *  Ceiling-mounted.
 *  24/7 flame, heat, gas monitor.
 *  Photo capture.
 *  Alert seedha phone par.
 *  Water-based suppression, automatically.
 *  Busy dinner ho ya empty restaurant
 *  insaan ka wait nahi.
 *  Ek fire next day ka service bhi band kar sakti hai.
 *  The Protector by The Fire Knight.
 */
export const CUE = {
  owner: 0.0,
  sabse: 1.01,
  stove: 1.85,
  toh2: 2.7,
  friday: 3.15,
  full: 3.88,
  orders: 4.61,
  fryer: 5.34,
  exhaust: 5.62,
  ac: 5.9,
  fridge: 6.18,
  lights: 6.46,
  sab: 6.91,
  load: 7.76,
  peeche: 8.49,
  point: 9.33,
  heatW: 10.06,
  naFlame: 11.35,
  naSmoke: 12.09,
  naSmell: 12.82,
  notice: 13.55,
  chef: 14.56,
  manager: 15.29,
  customers: 16.3,
  raat: 17.88,
  band: 18.44,
  koi: 19.73,
  yahin: 20.46,
  gap: 20.74,
  visible: 21.48,
  wait: 22.6,
  ya: 23.05,
  system: 23.33,
  protector: 24.62,
  ceiling: 25.35,
  tw: 25.8,
  flame: 26.09,
  heat: 26.37,
  gas: 26.65,
  monitor: 26.93,
  photo: 27.38,
  phone: 28.11,
  water: 29.12,
  autoW: 29.68,
  busy: 30.13,
  empty: 31.26,
  insaan: 31.99,
  waitNahi: 32.55,
  ekFire: 33.28,
  nextDay: 33.84,
  bandW: 35.25,
  tp: 36.54,
  logo: 37.1,
  dm: 38.3,
  end: 40.0,
} as const;

/** Scene cut points (seconds); each will sit in a VO pause once the VO exists. */
const CUTS = {
  hook: 0.0,
  friday: 3.05,
  load: 5.25,
  point: 8.39,
  who: 13.46,
  night: 17.5,
  gap: 20.37,
  product: 24.53,
  system: 25.71,
  both: 30.04,
  nextday: 33.19,
  end: 36.45,
  finish: 40.0,
} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["hook", "friday", "load", "point", "who", "night", "gap", "product", "system", "both", "nextday", "end"];
const fr = (s: number) => Math.round(s * 30);

export const Q_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const Q_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const Q_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - Q_START[scene];
