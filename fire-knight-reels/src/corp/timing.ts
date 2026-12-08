/**
 * "Corporate owners" reel (Monday-morning client presentation; a connection heating inside the
 * server room's electrical cabinet; the Sentinel, clean agent model) - cue sheet in SECONDS,
 * SYNCED TO THE CLIENT'S ELEVENLABS VOICEOVER (public/audio/vo-corp.mp3, 67.47 s, 177 words).
 * Written by scripts/vo_corp_sync.py: pauses untouched. No word is cut.
 * Voice track: public/audio/vo-corp-sync.wav (67.55 s). Reel = voice + 1.9 s logo hold = 69.47 s.
 * Every caption word and picture event has its own cue, measured on the recording (see the script for
 * how). Scenes read their beats with at(scene, cue) and ats(scene, ...cues); scripts/sound_corp.py parses
 * this file. Scene cuts sit in the middle of a pause in the voice, except the cut to the cabinet, which
 * lands on "enclosed" so the product card holds through "Sentinel ka clean agent variant".
 * The lines marked [silent] below are what the recording says: the picture no longer matches them, so
 * they are silenced in the voice track and keep their time. Their cues are where the NEW words (the
 * Sentinel lines in VO_ELEVENLABS.txt) are expected to fall: estimates, until the new take is measured.
 * Record the new take from VO_ELEVENLABS.txt, update PHRASES and WORDS, then drop --mute.
 *
 *   0.08- 1.05  Corporate owners,
 *   1.27- 2.58  this one is for you...
 *   3.11- 4.32  Imagine Monday morning.
 *   4.78- 7.00  Aaj company ki biggest client presentation hai.
 *   7.44- 7.95  Team ready.
 *   8.14-10.84  Presentation ready. Client ten minutes mein join karega.
 *  11.41-11.81  Bas
 *  12.08-12.81  ek problem hai...
 *  13.22-14.53  jo abhi kisi ko pata nahi.
 *  14.99-18.91  Server room ke electrical cabinet mein ek connection raat se heat le raha hai.
 *  19.47-19.85  Bahar?
 *  20.33-21.68  Everything looks perfectly normal.
 *  22.11-23.70  Laptop on. Wi-Fi on.
 *  24.01-24.65  Coffee bhi aa gayi.
 *  25.02-25.93  Phir suddenly...
 *  26.37-27.28  network down.
 *  27.64-28.69  Systems offline.
 *  28.94-30.73  Aur electrical room se smoke.
 *  31.17-33.11  Ab problem sirf IT issue nahi hai.
 *  33.58-36.41  Client waiting. Team stuck. Operations stop.
 *  36.65-40.22  Aur sab ek aise fault ki wajah se... jo cabinet ke andar
 *  40.42-41.81  quietly build ho raha tha.
 *  42.23-44.09  Yahin The Comodo ka role aata hai.   [silent]
 *  44.45-47.61  Comodo enclosed electrical spaces ko monitor karta hai,   [silent]
 *  47.80-54.18  threat detect karta hai, camera se verify karta hai, alert bhejta hai... aur automatic suppression initiate kar sakta hai.   [silent]
 *  54.53-56.87  So problem ka first sign smoke nahi...
 *  57.22-58.90  system ka alert ho sakta hai.
 *  59.19-62.36  Because corporate fire safety sirf office bachane ke liye nahi hai.
 *  62.63-64.89  Business ko rukne se bachane ke liye hai.
 *  65.46-66.07  The Comodo...   [silent]
 *  66.43-67.55  by The Fire Knight.
 */
export const CUE = {
  corp: 0.0,
  owners: 0.47,
  thisW: 1.36,
  one: 1.66,
  isW: 1.94,
  forW: 2.12,
  you: 2.3,
  imagine: 3.33,
  monday: 3.71,
  morning: 4.02,
  aaj: 4.78,
  company: 4.97,
  ki: 5.33,
  biggest: 5.58,
  client: 6.01,
  presentation: 6.32,
  presHai: 6.87,
  team: 7.44,
  teamReady: 7.61,
  pres2: 8.14,
  presReady: 8.65,
  client2: 9.21,
  ten: 9.67,
  minutes: 9.91,
  mein: 10.15,
  join: 10.25,
  karega: 10.49,
  bas: 11.4,
  basEk: 12.07,
  problem: 12.27,
  problemHai: 12.63,
  jo: 13.22,
  abhi: 13.37,
  kisi: 13.67,
  kisiKo: 13.97,
  pata: 14.09,
  pataNahi: 14.31,
  server: 15.19,
  room: 15.54,
  roomKe: 15.74,
  electrical: 15.84,
  cabinet: 16.32,
  cabMein: 16.74,
  ek: 17.04,
  connection: 17.2,
  raat: 17.7,
  raatSe: 18.04,
  heat: 18.22,
  heatLe: 18.54,
  raha: 18.68,
  rahaHai: 18.8,
  bahar: 19.46,
  everything: 20.32,
  looks: 20.66,
  perfectly: 20.9,
  normal: 21.32,
  laptop: 22.11,
  laptopOn: 22.56,
  wifi: 22.92,
  wifiOn: 23.4,
  coffee: 24.0,
  coffeeBhi: 24.24,
  aa: 24.36,
  gayi: 24.46,
  phir: 25.19,
  suddenly: 25.37,
  network: 26.39,
  down: 26.88,
  systems: 27.64,
  offline: 28.13,
  aur: 29.09,
  elec2: 29.19,
  room2: 29.65,
  se: 29.91,
  smoke: 30.15,
  ab: 31.33,
  problem2: 31.48,
  sirf: 31.92,
  it: 32.22,
  issue: 32.54,
  nahi: 32.76,
  nahiHai: 32.96,
  client3: 33.57,
  waiting: 33.93,
  team2: 34.49,
  stuck: 34.87,
  operations: 35.41,
  stop: 35.99,
  aurSab: 36.83,
  sab: 37.02,
  sabEk: 37.34,
  aise: 37.62,
  fault: 38.0,
  faultKi: 38.28,
  wajah: 38.38,
  wajahSe: 38.64,
  jo2: 39.14,
  cabinet2: 39.32,
  cabKe: 39.78,
  andar: 39.92,
  quietly: 40.42,
  build: 41.03,
  buildHo: 41.33,
  raha2: 41.45,
  tha: 41.59,
  yahin: 42.51,
  the: 42.84,
  sentinel: 43.02,
  ka: 43.46,
  role: 43.56,
  aata: 43.76,
  aataHai: 43.98,
  sentinel2: 44.67,
  senKa: 45.12,
  clean: 45.24,
  agent: 45.54,
  variant: 45.92,
  enclosed: 46.44,
  elec3: 47.01,
  spaces: 47.44,
  spacesKo: 47.86,
  monitor: 47.99,
  monKarta: 48.4,
  monHai: 48.69,
  threat: 49.18,
  detect: 49.4,
  detKarta: 49.76,
  detHai: 50.07,
  alert: 50.75,
  bhejta: 51.13,
  bhejHai: 51.52,
  aur3: 51.92,
  automatic: 52.17,
  suppression: 52.71,
  initiate: 53.24,
  kar: 53.66,
  sakta: 53.8,
  saktaHai: 54.07,
  so: 54.71,
  problem3: 54.82,
  probKa: 55.18,
  first: 55.38,
  sign: 55.74,
  smoke2: 56.18,
  smokeNahi: 56.56,
  system: 57.24,
  sysKa: 57.67,
  alert2: 57.93,
  ho: 58.37,
  sakta2: 58.49,
  sakta2Hai: 58.77,
  because: 59.38,
  corporate2: 59.64,
  fire: 60.06,
  safety: 60.34,
  sirf2: 60.8,
  office: 61.1,
  bachane: 61.46,
  ke: 61.8,
  liye: 61.88,
  nahi2: 62.0,
  nahi2Hai: 62.18,
  business: 62.87,
  bizKo: 63.34,
  rukne: 63.56,
  rukneSe: 63.98,
  bachane2: 64.1,
  ke2: 64.46,
  liye2: 64.56,
  hai2: 64.72,
  tp: 65.45,
  tpSentinel: 65.55,
  logo: 66.42,
  fireKnight: 66.6,
  dm: 67.62,
  end: 69.4667,
} as const;

/** Scene cut points (seconds): the middle of a pause in the voice, or the frame a word cut lands on. */
const CUTS = {
  hook: 0.0,
  monday: 2.96,
  problem: 11.12,
  normal: 19.19,
  down: 24.92,
  stakes: 31.03,
  fault: 36.62,
  product: 42.16,
  system: 46.3,
  sign: 54.44,
  business: 59.14,
  end: 65.17,
  finish: 69.4667,
} as const;

type K = Exclude<keyof typeof CUTS, "finish">;
const ORDER: K[] = ["hook", "monday", "problem", "normal", "down", "stakes", "fault", "product", "system", "sign", "business", "end"];
const fr = (s: number) => Math.round(s * 30);

export const Q_START = Object.fromEntries(ORDER.map((k) => [k, fr(CUTS[k])])) as Record<K, number>;
export const Q_LEN = Object.fromEntries(
  ORDER.map((k, i) => [k, fr(i < ORDER.length - 1 ? CUTS[ORDER[i + 1]] : CUTS.finish) - fr(CUTS[k])]),
) as Record<K, number>;
export const Q_TOTAL = fr(CUTS.finish);

/** Frame of a cue, local to a scene. */
export const at = (scene: K, cue: keyof typeof CUE) => fr(CUE[cue]) - Q_START[scene];
