/**
 * "Restaurant owners 2" reel (the electrical point behind the kitchen; the Protector) - cue sheet in SECONDS.
 * The client's full script, uncut (191 words). No voiceover exists yet: these are ESTIMATES
 * (0.33 s a word, 0.27 s between phrases). When the client's VO arrives, replace the numbers with its phrase
 * timecodes; scenes read their beats with at(scene, cue) and scripts/sound_resto2.py parses this same file.
 *
 *  Restaurant owner ho?
 *  Toh ek sawaal hai:
 *  Aapke restaurant mein sabse dangerous cheez stove nahi ho... toh?
 *  Friday night.
 *  Restaurant full.
 *  Orders nonstop.
 *  Fryer, exhaust, AC, refrigerators, lights
 *  sab ek saath load le rahe hain.
 *  Aur kitchen ke peeche ek electrical point...
 *  slowly heat ho raha hai.
 *  Na flame.
 *  Na smoke.
 *  Na kisi ko smell.
 *  Ab batao, sabse pehle notice kaun karega?
 *  Chef busy hai.
 *  Manager floor par hai.
 *  Customers ko toh obviously kuch pata nahi.
 *  Aur agar yahi problem raat ko restaurant band hone ke baad start ho?
 *  Tab toh notice karne wala bhi koi nahi.
 *  Yahin actual gap hai.
 *  Fire ko visible hone ka wait karoge...
 *  ya usse pehle system ko dekhne doge?
 *  That's where The Protector comes in.
 *  Ceiling-mounted system 24/7 flame, heat aur gas monitor karta hai.
 *  Threat confirm hote hi photo capture karta hai,
 *  alert seedha phone par bhejta hai
 *  aur water-based suppression automatically activate karta hai.
 *  Busy dinner ho ya empty restaurant
 *  problem ko pehle kisi insaan ke notice karne ka wait nahi.
 *  Because ek fire sirf equipment nahi jalati.
 *  Next day ka service bhi band kar sakti hai.
 *  The Protector by The Fire Knight.
 */
export const CUE = {
  owner: 0.0,
  sawaal: 1.26,
  aapke: 2.85,
  dangerous: 3.84,
  stove: 4.83,
  toh2: 5.82,
  friday: 6.42,
  full: 7.35,
  orders: 8.28,
  fryer: 9.21,
  exhaust: 9.54,
  ac: 9.87,
  fridge: 10.2,
  lights: 10.53,
  sab: 11.13,
  load: 12.12,
  peeche: 13.71,
  point: 15.36,
  slowly: 16.29,
  heatW: 16.62,
  naFlame: 18.21,
  naSmoke: 19.14,
  naSmell: 20.07,
  batao: 21.66,
  notice: 22.98,
  chef: 24.24,
  manager: 25.5,
  customers: 27.09,
  agar: 29.67,
  raat: 30.99,
  band: 31.65,
  tab: 34.23,
  koi: 36.21,
  yahin: 37.14,
  gap: 37.47,
  visible: 38.73,
  wait: 40.38,
  ya: 41.31,
  system: 42.3,
  thats: 43.89,
  protector: 44.55,
  ceiling: 46.14,
  flame: 47.13,
  heat: 47.46,
  gas: 48.12,
  monitor: 48.45,
  threat: 49.71,
  photo: 51.03,
  alert: 52.62,
  phone: 53.28,
  water: 55.2,
  autoW: 55.86,
  activate: 56.19,
  busy: 57.45,
  empty: 58.77,
  problem: 59.7,
  insaan: 61.02,
  waitNahi: 62.34,
  because: 63.6,
  equipment: 64.92,
  nextDay: 66.18,
  bandW: 67.83,
  tp: 69.42,
  logo: 70.08,
  dm: 71.68,
  end: 73.88,
} as const;

/** Scene cut points (seconds); each will sit in a VO pause once the VO exists. */
const CUTS = {
  hook: 0.0,
  friday: 6.27,
  load: 9.06,
  point: 13.56,
  who: 21.51,
  night: 29.52,
  gap: 36.99,
  product: 43.74,
  system: 45.99,
  both: 57.3,
  nextday: 63.45,
  end: 69.27,
  finish: 73.88,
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
