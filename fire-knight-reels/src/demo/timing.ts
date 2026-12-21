/**
 * Comodo real-demo reel (the client's script of 17 Dec 2026, built round their two real demo clips; the
 * opening and closing lines rewritten on 21 Dec 2026 for a shop's store room, not an electrical cabinet) -
 * cue sheet in SECONDS.
 * ESTIMATED at speaking pace by scripts/demo_estimate.py: no voiceover exists yet (188 words,
 * 319 syllables; voice 60.28 s + 1.9 s logo hold = 62.17 s). Every caption word and picture
 * event has its own cue, so syncing to the client's recording is a data edit: scenes read their beats
 * with at(scene, cue) and ats(scene, ...cues); scripts/sound_demo.py parses this file.
 *
 *   0.10- 1.10  Jalne ki smell aayi,
 *   1.24- 2.06  aapne ignore ki…
 *   2.40- 3.58  par smell aayi kahan se,
 *   3.74- 4.38  kabhi socha?
 *   4.88- 5.70  Smell chali gayi,
 *   5.84- 7.48  toh lagta hai problem solve ho gayi.
 *   7.93- 9.57  But agar issue store room ke andar
 *   9.67-11.21  abhi bhi build ho raha ho toh?
 *  11.71-13.91  Aur isi liye aaj hum sirf baat nahi karenge.
 *  14.33-16.65  Hum aapko Comodo ka real product demo dikhayenge.
 *  17.10-17.92  Yeh hai Comodo —
 *  18.20-18.56  enclosed,
 *  18.68-19.88  high-value spaces ke liye
 *  19.98-21.94  automatic fire detection and suppression system.
 *  22.36-23.00  Ab dekhiye,
 *  23.16-24.90  jab controlled fire actually start hoti hai,
 *  25.04-26.42  system kaise respond karta hai.
 *  26.84-28.22  Controlled ignition start hoti hai.
 *  28.58-29.68  Initially flame small hai.
 *  30.06-31.90  Yahi woh stage hai jahan early detection
 *  31.98-33.36  sabse zyada matter karti hai.
 *  33.74-36.36  Comodo protected zone ko continuously monitor karta hai.
 *  36.74-38.48  Threat detect aur verify hone ke baad,
 *  38.62-40.86  system automatic response initiate kar sakta hai.
 *  41.28-42.10  Aur ab dekhiye—
 *  42.50-43.24  Comodo responds.
 *  43.66-45.98  Suppression directly risk area par deploy hota hai.
 *  46.40-48.02  Aap real time mein dekh sakte ho ki
 *  48.08-49.44  flame quickly knock down hoti hai.
 *  49.82-51.92  Without waiting for someone to first open the door
 *  52.02-53.30  or reach for an extinguisher.
 *  53.80-55.08  Smell ignore karna easy hai.
 *  55.48-56.94  Lekin andar kya ho raha hai,
 *  57.10-58.48  woh jaanna zyada important hai.
 *  59.08-59.54  Comodo
 *  59.64-60.28  by The Fire Knight.
 */
export const CUE = {
  jalne: 0.1,
  jalneKi: 0.38,
  smell: 0.56,
  aayi: 0.74,
  aapne: 1.24,
  ignore: 1.52,
  ki: 1.8,
  par: 2.4,
  smell2: 2.58,
  aayi2: 2.76,
  kahan: 3.04,
  se: 3.32,
  kabhi: 3.74,
  socha: 4.02,
  smell3: 4.88,
  chali: 5.06,
  gayi: 5.34,
  toh: 5.84,
  lagta: 6.02,
  lagtaHai: 6.3,
  problem: 6.48,
  solve: 6.76,
  solveHo: 6.94,
  solveGayi: 7.12,
  but: 7.93,
  agar: 8.11,
  issue: 8.39,
  store: 8.67,
  room: 8.85,
  ke: 9.03,
  andar: 9.21,
  abhi: 9.67,
  bhi: 9.95,
  build: 10.13,
  buildHo: 10.31,
  raha: 10.49,
  rahaHo: 10.77,
  rahaToh: 10.95,
  aur: 11.71,
  isi: 11.89,
  liye: 12.17,
  aaj: 12.45,
  hum: 12.63,
  sirf: 12.81,
  baat: 12.99,
  nahi: 13.17,
  karenge: 13.45,
  hum2: 14.33,
  aapko: 14.51,
  comodo: 14.79,
  ka: 15.17,
  real: 15.35,
  product: 15.53,
  demo: 15.81,
  dikhayenge: 16.09,
  yeh: 17.1,
  yehHai: 17.28,
  comodo2: 17.46,
  enclosed: 18.2,
  high: 18.68,
  spaces: 19.06,
  keLiye: 19.34,
  liye2: 19.52,
  automatic: 19.98,
  fire: 20.46,
  detection: 20.64,
  and: 21.02,
  suppression: 21.2,
  system: 21.58,
  ab: 22.36,
  dekhiye: 22.54,
  jab: 23.16,
  controlled: 23.34,
  fire2: 23.62,
  actually: 23.8,
  start: 24.18,
  hoti: 24.36,
  hotiHai: 24.64,
  system2: 25.04,
  kaise: 25.32,
  respond: 25.6,
  karta: 25.88,
  kartaHai: 26.16,
  controlled2: 26.84,
  ignition: 27.12,
  start2: 27.5,
  hoti2: 27.68,
  hoti2Hai: 27.96,
  initially: 28.58,
  flame: 29.06,
  small: 29.24,
  smallHai: 29.42,
  yahi: 30.06,
  woh: 30.34,
  stage: 30.52,
  stageHai: 30.7,
  jahan: 30.88,
  early: 31.16,
  detection2: 31.44,
  sabse: 31.98,
  zyada: 32.26,
  matter: 32.54,
  karti: 32.82,
  kartiHai: 33.1,
  comodo3: 33.74,
  protected: 34.12,
  zone: 34.5,
  ko: 34.68,
  continuously: 34.86,
  monitor: 35.44,
  monKarta: 35.82,
  monHai: 36.1,
  threat: 36.74,
  detect: 36.92,
  aur2: 37.2,
  verify: 37.38,
  hone: 37.76,
  keBaad: 38.04,
  baad: 38.22,
  system3: 38.62,
  automatic2: 38.9,
  response: 39.38,
  initiate: 39.66,
  kar: 40.14,
  sakta: 40.32,
  saktaHai: 40.6,
  aur3: 41.28,
  ab2: 41.46,
  dekhiye2: 41.64,
  comodo4: 42.5,
  responds: 42.88,
  suppression2: 43.66,
  directly: 44.04,
  risk: 44.42,
  area: 44.6,
  par2: 44.98,
  deploy: 45.16,
  hota: 45.44,
  hotaHai: 45.72,
  aap: 46.4,
  real2: 46.58,
  time: 46.76,
  mein: 46.94,
  dekh: 47.12,
  sakte: 47.3,
  sakteHo: 47.58,
  ki2: 47.76,
  flame2: 48.08,
  quickly: 48.26,
  knock: 48.54,
  down: 48.72,
  hoti3: 48.9,
  hoti3Hai: 49.18,
  without: 49.82,
  waiting: 50.1,
  for: 50.38,
  someone: 50.56,
  to: 50.84,
  first: 51.02,
  open: 51.2,
  the: 51.48,
  door: 51.66,
  or: 52.02,
  reach: 52.2,
  for2: 52.38,
  an: 52.56,
  extinguisher: 52.74,
  smell4: 53.8,
  ignore2: 53.98,
  karna: 54.26,
  easy: 54.54,
  easyHai: 54.82,
  lekin: 55.48,
  andar2: 55.76,
  kya: 56.04,
  ho2: 56.22,
  raha2: 56.4,
  raha2Hai: 56.68,
  woh2: 57.1,
  jaanna: 57.28,
  zyada2: 57.56,
  important: 57.84,
  importantHai: 58.22,
  tp: 59.08,
  logo: 59.64,
  fireKnight: 59.82,
  num: 60.77,
  end: 62.1667,
} as const;

/** Scene cut points (seconds), each in a pause in the voice. */
const CUTS = {
  hook: 0.0,
  solved: 4.63,
  inside: 7.71,
  talk: 11.46,
  intro: 14.12,
  product: 16.87,
  setup: 22.15,
  take1: 26.63,
  take2: 46.19,
  close: 53.55,
  end: 58.78,
  finish: 62.1667,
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
