/**
 * Comodo real-demo reel (the client's script of 17 Dec 2026, built round their two real demo clips) -
 * cue sheet in SECONDS.
 * ESTIMATED at speaking pace by scripts/demo_estimate.py: no voiceover exists yet (186 words,
 * 324 syllables; voice 60.62 s + 1.9 s logo hold = 62.53 s). Every caption word and picture
 * event has its own cue, so syncing to the client's recording is a data edit: scenes read their beats
 * with at(scene, cue) and ats(scene, ...cues); scripts/sound_demo.py parses this file.
 *
 *   0.10- 1.02  MCB trip hui,
 *   1.16- 1.98  aapne reset ki…
 *   2.32- 3.22  par trip hui kyun,
 *   3.38- 4.02  kabhi socha?
 *   4.52- 5.62  Power wapas aa gayi,
 *   5.76- 7.40  toh lagta hai problem solve ho gayi.
 *   7.85- 9.51  But agar issue cabinet ke andar
 *   9.61-11.15  abhi bhi build ho raha ho toh?
 *  11.65-13.85  Aur isi liye aaj hum sirf baat nahi karenge.
 *  14.27-16.59  Hum aapko Comodo ka real product demo dikhayenge.
 *  17.04-17.86  Yeh hai Comodo —
 *  18.14-18.50  enclosed,
 *  18.62-19.82  high-value spaces ke liye
 *  19.92-21.88  automatic fire detection and suppression system.
 *  22.30-22.94  Ab dekhiye,
 *  23.10-24.84  jab controlled fire actually start hoti hai,
 *  24.98-26.36  system kaise respond karta hai.
 *  26.78-28.16  Controlled ignition start hoti hai.
 *  28.52-29.62  Initially flame small hai.
 *  30.00-31.84  Yahi woh stage hai jahan early detection
 *  31.92-33.30  sabse zyada matter karti hai.
 *  33.68-36.30  Comodo protected zone ko continuously monitor karta hai.
 *  36.68-38.42  Threat detect aur verify hone ke baad,
 *  38.56-40.80  system automatic response initiate kar sakta hai.
 *  41.22-42.04  Aur ab dekhiye—
 *  42.44-43.18  Comodo responds.
 *  43.60-45.92  Suppression directly risk area par deploy hota hai.
 *  46.34-47.96  Aap real time mein dekh sakte ho ki
 *  48.02-49.38  flame quickly knock down hoti hai.
 *  49.76-52.06  Without waiting for someone to first open the cabinet
 *  52.16-53.44  or reach for an extinguisher.
 *  53.94-55.42  MCB reset karna easy hai.
 *  55.82-57.28  Lekin andar kya ho raha hai,
 *  57.44-58.82  woh jaanna zyada important hai.
 *  59.42-59.88  Comodo
 *  59.98-60.62  by The Fire Knight.
 */
export const CUE = {
  mcb: 0.1,
  trip: 0.48,
  hui: 0.66,
  aapne: 1.16,
  reset: 1.44,
  ki: 1.72,
  par: 2.32,
  trip2: 2.5,
  hui2: 2.68,
  kyun: 2.96,
  kabhi: 3.38,
  socha: 3.66,
  power: 4.52,
  wapas: 4.8,
  aa: 5.08,
  gayi: 5.26,
  toh: 5.76,
  lagta: 5.94,
  lagtaHai: 6.22,
  problem: 6.4,
  solve: 6.68,
  solveHo: 6.86,
  solveGayi: 7.04,
  but: 7.85,
  agar: 8.03,
  issue: 8.31,
  cabinet: 8.59,
  ke: 8.97,
  andar: 9.15,
  abhi: 9.61,
  bhi: 9.89,
  build: 10.07,
  buildHo: 10.25,
  raha: 10.43,
  rahaHo: 10.71,
  rahaToh: 10.89,
  aur: 11.65,
  isi: 11.83,
  liye: 12.11,
  aaj: 12.39,
  hum: 12.57,
  sirf: 12.75,
  baat: 12.93,
  nahi: 13.11,
  karenge: 13.39,
  hum2: 14.27,
  aapko: 14.45,
  comodo: 14.73,
  ka: 15.11,
  real: 15.29,
  product: 15.47,
  demo: 15.75,
  dikhayenge: 16.03,
  yeh: 17.04,
  yehHai: 17.22,
  comodo2: 17.4,
  enclosed: 18.14,
  high: 18.62,
  spaces: 19.0,
  keLiye: 19.28,
  liye2: 19.46,
  automatic: 19.92,
  fire: 20.4,
  detection: 20.58,
  and: 20.96,
  suppression: 21.14,
  system: 21.52,
  ab: 22.3,
  dekhiye: 22.48,
  jab: 23.1,
  controlled: 23.28,
  fire2: 23.56,
  actually: 23.74,
  start: 24.12,
  hoti: 24.3,
  hotiHai: 24.58,
  system2: 24.98,
  kaise: 25.26,
  respond: 25.54,
  karta: 25.82,
  kartaHai: 26.1,
  controlled2: 26.78,
  ignition: 27.06,
  start2: 27.44,
  hoti2: 27.62,
  hoti2Hai: 27.9,
  initially: 28.52,
  flame: 29.0,
  small: 29.18,
  smallHai: 29.36,
  yahi: 30.0,
  woh: 30.28,
  stage: 30.46,
  stageHai: 30.64,
  jahan: 30.82,
  early: 31.1,
  detection2: 31.38,
  sabse: 31.92,
  zyada: 32.2,
  matter: 32.48,
  karti: 32.76,
  kartiHai: 33.04,
  comodo3: 33.68,
  protected: 34.06,
  zone: 34.44,
  ko: 34.62,
  continuously: 34.8,
  monitor: 35.38,
  monKarta: 35.76,
  monHai: 36.04,
  threat: 36.68,
  detect: 36.86,
  aur2: 37.14,
  verify: 37.32,
  hone: 37.7,
  keBaad: 37.98,
  baad: 38.16,
  system3: 38.56,
  automatic2: 38.84,
  response: 39.32,
  initiate: 39.6,
  kar: 40.08,
  sakta: 40.26,
  saktaHai: 40.54,
  aur3: 41.22,
  ab2: 41.4,
  dekhiye2: 41.58,
  comodo4: 42.44,
  responds: 42.82,
  suppression2: 43.6,
  directly: 43.98,
  risk: 44.36,
  area: 44.54,
  par2: 44.92,
  deploy: 45.1,
  hota: 45.38,
  hotaHai: 45.66,
  aap: 46.34,
  real2: 46.52,
  time: 46.7,
  mein: 46.88,
  dekh: 47.06,
  sakte: 47.24,
  sakteHo: 47.52,
  ki2: 47.7,
  flame2: 48.02,
  quickly: 48.2,
  knock: 48.48,
  down: 48.66,
  hoti3: 48.84,
  hoti3Hai: 49.12,
  without: 49.76,
  waiting: 50.04,
  for: 50.32,
  someone: 50.5,
  to: 50.78,
  first: 50.96,
  open: 51.14,
  the: 51.42,
  cabinet2: 51.6,
  or: 52.16,
  reach: 52.34,
  for2: 52.52,
  an: 52.7,
  extinguisher: 52.88,
  mcb2: 53.94,
  reset2: 54.32,
  karna: 54.6,
  easy: 54.88,
  easyHai: 55.16,
  lekin: 55.82,
  andar2: 56.1,
  kya: 56.38,
  ho2: 56.56,
  raha2: 56.74,
  raha2Hai: 57.02,
  woh2: 57.44,
  jaanna: 57.62,
  zyada2: 57.9,
  important: 58.18,
  importantHai: 58.56,
  tp: 59.42,
  logo: 59.98,
  fireKnight: 60.16,
  num: 61.11,
  end: 62.5333,
} as const;

/** Scene cut points (seconds), each in a pause in the voice. */
const CUTS = {
  hook: 0.0,
  solved: 4.27,
  inside: 7.63,
  talk: 11.4,
  intro: 14.06,
  product: 16.81,
  setup: 22.09,
  take1: 26.57,
  take2: 46.13,
  close: 53.69,
  end: 59.12,
  finish: 62.5333,
} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["hook", "solved", "inside", "talk", "intro", "product", "setup", "take1", "take2", "close", "end"];
const fr = (s: number) => Math.round(s * 30);

export const M_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const M_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const M_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - M_START[scene];
