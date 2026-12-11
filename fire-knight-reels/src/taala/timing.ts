/**
 * "Do baar" reel (the client's script of 10 Dec 2026: the lock you check twice, the things left on,
 * the extension board behind the sofa; the Protector) - cue sheet in SECONDS,
 * SYNCED TO THE CLIENT'S ELEVENLABS VOICEOVER (public/audio/vo-taala.mp3, 53.79 s, 177 words).
 * Written by scripts/vo_taala_sync.py: pauses untouched. No word is cut and the voice keeps its recorded speed.
 * Voice track: public/audio/vo-taala-sync.wav (53.78 s). Reel = voice + 1.9 s logo hold = 55.67 s.
 * Every caption word and picture event has its own cue, measured on the recording (see the script for
 * how). Scenes read their beats with at(scene, cue) and ats(scene, ...cues); scripts/sound_taala.py parses
 * this file. Scene cuts sit in the middle of a pause in the voice, except the three hard cuts that land on
 * their word ("Gas", "Iron", "Sab").
 *
 *   0.08- 2.43  Taala laga ke do baar kheench ke dekhte ho?
 *   2.95- 4.70  Phir lift mein jaate-jaate ek thought aata hai…
 *   5.14- 6.11  “Gas band ki thi na?”
 *   6.59- 7.44  Wapas jaake check.
 *   7.77- 8.52  Iron unplugged?
 *   8.75- 9.41  Lights off?
 *   9.61-10.36  Charger nikala?
 *  10.65-12.49  Sab confirm karke finally nikle.
 *  12.83-13.45  Lekin fridge?
 *  13.76-14.54  Woh on rahega.
 *  14.80-15.47  Wi-Fi router?
 *  15.78-16.10  On.
 *  16.33-16.81  Inverter?
 *  17.10-17.56  Connected.
 *  17.83-19.88  Aur woh extension board jo sofa ke peeche chhupa hai?
 *  20.24-21.54  Usko last time kab dekha tha?
 *  21.84-22.60  Problem yahi hai.
 *  22.87-26.16  Hum ghar se nikalte waqt un cheezon ko check karte hain jo humein yaad aati hain.
 *  26.43-28.16  Fire risk zaroori nahi wahi se aaye.
 *  28.41-29.50  Aur agar ghar khaali ho…
 *  29.71-31.77  smoke alarm baj bhi gaya, toh sunega kaun?
 *  32.00-34.36  Extinguisher rakha hai, toh use karega kaun?
 *  34.62-36.63  Yahin The Protector difference create karta hai.
 *  36.90-39.86  Ceiling se flame, heat aur gas monitor karta rehta hai.
 *  40.12-43.81  Threat confirm ho toh alert aapke phone par aa sakta hai, photo capture hoti hai—
 *  44.01-46.21  aur suppression automatically activate ho sakta hai.
 *  46.46-48.39  Ghar se nikalte waqt hum taala check karte hain.
 *  48.60-51.69  Shayad ab yeh bhi check karna chahiye ki andar koi dekh raha hai ya nahi.
 *  51.91-52.58  The Protector
 *  52.76-53.69  by The Fire Knight.
 */
export const CUE = {
  taala: 0.0,
  laga: 0.41,
  ke: 0.67,
  doW: 1.015,
  baar: 1.2,
  kheench: 1.475,
  ke2: 1.85,
  dekhte: 1.975,
  ho: 2.27,
  phir: 2.943,
  lift: 3.063,
  mein: 3.323,
  jaate: 3.465,
  ek: 3.943,
  thought: 4.103,
  aata: 4.363,
  aataHai: 4.563,
  gas: 5.17,
  band: 5.485,
  ki: 5.686,
  thi: 5.826,
  na: 5.966,
  wapas: 6.584,
  jaake: 6.88,
  check: 7.144,
  iron: 7.775,
  unplugged: 8.04,
  lights: 8.737,
  off: 9.057,
  charger: 9.595,
  nikala: 9.938,
  sab: 10.67,
  confirm: 10.936,
  karke: 11.39,
  finally: 11.765,
  nikle: 12.156,
  lekin: 12.823,
  fridge: 13.07,
  woh: 13.755,
  on: 13.965,
  rahega: 14.165,
  wifi: 14.793,
  router: 15.115,
  on2: 15.778,
  inverter: 16.324,
  connected: 17.093,
  aur: 17.828,
  woh2: 17.935,
  extension: 18.023,
  board: 18.555,
  jo: 18.77,
  sofa: 18.863,
  ke3: 19.203,
  peeche: 19.33,
  chhupa: 19.523,
  chhupaHai: 19.783,
  usko: 20.239,
  last: 20.489,
  time: 20.789,
  kab: 21.01,
  dekha: 21.149,
  tha: 21.369,
  problem: 21.846,
  yahi: 22.171,
  yahiHai: 22.44,
  hum: 22.885,
  ghar: 23.035,
  se: 23.205,
  nikalte: 23.325,
  waqt: 23.685,
  un: 23.995,
  cheezon: 24.145,
  ko: 24.425,
  check2: 24.545,
  karte: 24.765,
  hain: 25.025,
  jo2: 25.18,
  humein: 25.285,
  yaad: 25.485,
  aati: 25.785,
  aatiHain: 26.025,
  fire: 26.464,
  risk: 26.81,
  zaroori: 27.064,
  nahi: 27.404,
  wahi: 27.544,
  wahiSe: 27.804,
  aaye: 27.964,
  aur2: 28.398,
  agar: 28.478,
  ghar2: 28.715,
  khaali: 28.898,
  khaaliHo: 29.285,
  smoke: 29.72,
  alarm: 30.015,
  baj: 30.295,
  bhi: 30.505,
  gaya: 30.655,
  toh: 30.915,
  sunega: 31.01,
  kaun: 31.485,
  ext: 31.993,
  rakha: 32.613,
  rakhaHai: 32.953,
  toh2: 33.2,
  use: 33.293,
  karega: 33.613,
  kaun2: 34.05,
  yahin: 34.625,
  the: 34.875,
  protector: 34.98,
  difference: 35.605,
  create: 35.954,
  karta: 36.285,
  kartaHai: 36.53,
  ceiling: 36.901,
  ceilSe: 37.286,
  flame: 37.53,
  heat: 38.03,
  aur3: 38.306,
  gas2: 38.51,
  monitor: 38.826,
  monKarta: 39.246,
  rehta: 39.51,
  rehtaHai: 39.726,
  threat: 40.118,
  confirm2: 40.348,
  confHo: 40.808,
  confToh: 41.0,
  alert: 41.108,
  aapke: 41.408,
  phone: 41.735,
  par: 41.975,
  aa: 42.085,
  sakta: 42.208,
  saktaHai: 42.448,
  photo: 42.8,
  capture: 43.068,
  hoti: 43.41,
  hotiHai: 43.665,
  aur4: 43.995,
  suppression: 44.095,
  automatically: 44.715,
  activate: 45.335,
  actHo: 45.735,
  sakta2: 45.835,
  sakta2Hai: 46.095,
  ghar3: 46.475,
  se2: 46.649,
  nikalte2: 46.769,
  waqt2: 47.129,
  hum2: 47.329,
  taala2: 47.52,
  check3: 47.8,
  karte2: 47.989,
  hain2: 48.249,
  shayad: 48.614,
  ab: 48.869,
  yeh: 48.965,
  bhi2: 49.149,
  check4: 49.3,
  karna: 49.489,
  chahiye: 49.749,
  kiW: 50.08,
  andar: 50.245,
  koi: 50.549,
  dekh: 50.825,
  raha: 51.069,
  rahaHai: 51.229,
  ya: 51.289,
  yaNahi: 51.409,
  tp: 51.901,
  tpProtector: 52.035,
  logo: 52.785,
  fireKnight: 52.925,
  num: 53.875,
  end: 55.6667,
} as const;

/** Scene cut points (seconds): the middle of a pause in the voice, or the frame a word cut lands on. */
const CUTS = {
  hook: 0.0,
  lift: 2.7,
  gas: 5.0667,
  checks: 7.7,
  leave: 10.6,
  still: 12.6667,
  board: 17.7,
  problem: 21.7,
  empty: 28.2667,
  product: 34.5,
  monitor: 36.7667,
  respond: 40.0,
  lock: 46.3333,
  end: 51.8,
  finish: 55.6667,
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
