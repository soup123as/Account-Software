/**
 * "Do baar" reel (the client's script of 10 Dec 2026: the lock you check twice, the things left on,
 * the extension board behind the sofa; the Protector) - cue sheet in SECONDS.
 * ESTIMATED at speaking pace by scripts/taala_estimate.py: no voiceover exists yet (177 words,
 * voice 70.18 s + 1.9 s logo hold = 72.07 s). Every caption word and picture event has its own
 * cue, so syncing to the client's recording is a data edit: scenes read their beats with
 * at(scene, cue) and ats(scene, ...cues); scripts/sound_taala.py parses this file.
 *
 *   0.10- 2.33  Taala laga ke do baar kheench ke dekhte ho?
 *   3.03- 5.16  Phir lift mein jaate-jaate ek thought aata hai…
 *   5.66- 6.76  “Gas band ki thi na?”
 *   7.61- 8.51  Wapas jaake check.
 *   9.21- 9.90  Iron unplugged?
 *  10.30-10.79  Lights off?
 *  11.19-11.99  Charger nikala?
 *  12.54-14.16  Sab confirm karke finally nikle.
 *  15.01-15.60  Lekin fridge?
 *  16.02-16.92  Woh on rahega.
 *  17.47-18.17  Wi-Fi router?
 *  18.55-18.83  On.
 *  19.38-19.87  Inverter?
 *  20.25-20.75  Connected.
 *  21.40-22.50  Aur woh extension board
 *  22.62-24.24  jo sofa ke peeche chhupa hai?
 *  24.84-26.35  Usko last time kab dekha tha?
 *  27.25-28.15  Problem yahi hai.
 *  28.85-30.16  Hum ghar se nikalte waqt
 *  30.30-31.81  un cheezon ko check karte hain
 *  31.95-33.26  jo humein yaad aati hain.
 *  33.91-35.93  Fire risk zaroori nahi wahi se aaye.
 *  36.83-38.14  Aur agar ghar khaali ho…
 *  38.69-40.00  smoke alarm baj bhi gaya,
 *  40.18-41.08  toh sunega kaun?
 *  41.73-42.84  Extinguisher rakha hai,
 *  43.02-44.12  toh use karega kaun?
 *  45.02-47.26  Yahin The Protector difference create karta hai.
 *  48.06-50.70  Ceiling se flame, heat aur gas monitor karta rehta hai.
 *  51.35-52.35  Threat confirm ho toh
 *  52.75-54.57  alert aapke phone par aa sakta hai,
 *  54.95-56.16  photo capture hoti hai—
 *  56.61-59.05  aur suppression automatically activate ho sakta hai.
 *  60.05-62.38  Ghar se nikalte waqt hum taala check karte hain.
 *  63.03-65.16  Shayad ab yeh bhi check karna chahiye ki
 *  65.56-67.48  andar koi dekh raha hai ya nahi.
 *  68.48-69.18  The Protector
 *  69.48-70.18  by The Fire Knight.
 */
export const CUE = {
  taala: 0.1,
  laga: 0.41,
  ke: 0.72,
  doW: 0.92,
  baar: 1.12,
  kheench: 1.33,
  ke2: 1.53,
  dekhte: 1.74,
  ho: 2.04,
  phir: 3.03,
  lift: 3.23,
  mein: 3.44,
  jaate: 3.64,
  ek: 4.16,
  thought: 4.36,
  aata: 4.56,
  aataHai: 4.87,
  gas: 5.66,
  band: 5.86,
  ki: 6.06,
  thi: 6.27,
  na: 6.47,
  wapas: 7.61,
  jaake: 7.91,
  check: 8.22,
  iron: 9.21,
  unplugged: 9.51,
  lights: 10.3,
  off: 10.51,
  charger: 11.19,
  nikala: 11.5,
  sab: 12.54,
  confirm: 12.74,
  karke: 13.05,
  finally: 13.36,
  nikle: 13.77,
  lekin: 15.01,
  fridge: 15.32,
  woh: 16.02,
  on: 16.23,
  rahega: 16.43,
  wifi: 17.47,
  router: 17.78,
  on2: 18.55,
  inverter: 19.38,
  connected: 20.25,
  aur: 21.4,
  woh2: 21.6,
  extension: 21.8,
  board: 22.22,
  jo: 22.62,
  sofa: 22.82,
  ke3: 23.13,
  peeche: 23.34,
  chhupa: 23.64,
  chhupaHai: 23.95,
  usko: 24.84,
  last: 25.14,
  time: 25.35,
  kab: 25.55,
  dekha: 25.76,
  tha: 26.06,
  problem: 27.25,
  yahi: 27.56,
  yahiHai: 27.86,
  hum: 28.85,
  ghar: 29.05,
  se: 29.26,
  nikalte: 29.46,
  waqt: 29.87,
  un: 30.3,
  cheezon: 30.5,
  ko: 30.81,
  check2: 31.01,
  karte: 31.22,
  hain: 31.52,
  jo2: 31.95,
  humein: 32.15,
  yaad: 32.46,
  aati: 32.66,
  aatiHain: 32.97,
  fire: 33.91,
  risk: 34.11,
  zaroori: 34.31,
  nahi: 34.73,
  wahi: 35.03,
  wahiSe: 35.34,
  aaye: 35.55,
  aur2: 36.83,
  agar: 37.04,
  ghar2: 37.35,
  khaali: 37.55,
  khaaliHo: 37.86,
  smoke: 38.69,
  alarm: 38.9,
  baj: 39.2,
  bhi: 39.41,
  gaya: 39.61,
  toh: 40.18,
  sunega: 40.38,
  kaun: 40.8,
  ext: 41.73,
  rakha: 42.25,
  rakhaHai: 42.55,
  toh2: 43.02,
  use: 43.22,
  karega: 43.43,
  kaun2: 43.84,
  yahin: 45.02,
  the: 45.33,
  protector: 45.53,
  difference: 45.95,
  create: 46.36,
  karta: 46.67,
  kartaHai: 46.97,
  ceiling: 48.06,
  ceilSe: 48.37,
  flame: 48.57,
  heat: 48.77,
  aur3: 48.98,
  gas2: 49.18,
  monitor: 49.39,
  monKarta: 49.8,
  rehta: 50.11,
  rehtaHai: 50.41,
  threat: 51.35,
  confirm2: 51.55,
  confHo: 51.86,
  confToh: 52.06,
  alert: 52.75,
  aapke: 53.06,
  phone: 53.36,
  par: 53.57,
  aa: 53.77,
  sakta: 53.98,
  saktaHai: 54.28,
  photo: 54.95,
  capture: 55.26,
  hoti: 55.56,
  hotiHai: 55.87,
  aur4: 56.61,
  suppression: 56.81,
  automatically: 57.22,
  activate: 57.84,
  actHo: 58.25,
  sakta2: 58.46,
  sakta2Hai: 58.77,
  ghar3: 60.05,
  se2: 60.25,
  nikalte2: 60.46,
  waqt2: 60.87,
  hum2: 61.07,
  taala2: 61.28,
  check3: 61.59,
  karte2: 61.79,
  hain2: 62.1,
  shayad: 63.03,
  ab: 63.34,
  yeh: 63.54,
  bhi2: 63.75,
  check4: 63.95,
  karna: 64.16,
  chahiye: 64.46,
  kiW: 64.88,
  andar: 65.56,
  koi: 65.87,
  dekh: 66.18,
  raha: 66.38,
  rahaHai: 66.69,
  ya: 66.89,
  yaNahi: 67.1,
  tp: 68.48,
  tpProtector: 68.69,
  logo: 69.48,
  fireKnight: 69.68,
  num: 70.63,
  end: 72.0667,
} as const;

/** Scene cut points (seconds), each in a pause in the voice. */
const CUTS = {
  hook: 0.0,
  lift: 2.68,
  gas: 5.56,
  checks: 9.11,
  leave: 12.27,
  still: 14.59,
  board: 21.07,
  problem: 26.8,
  empty: 36.38,
  product: 44.57,
  monitor: 47.66,
  respond: 51.02,
  lock: 59.55,
  end: 67.98,
  finish: 72.0667,
} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["hook", "lift", "gas", "checks", "leave", "still", "board", "problem", "empty", "product", "monitor", "respond", "lock", "end"];
const fr = (s: number) => Math.round(s * 30);

export const D_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const D_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const D_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - D_START[scene];
