# "Do baar" × The Protector: the client's script, as the video shows it

The client's own script of 10 Dec 2026, used word for word: every caption on screen is one of these lines.
`VO_ELEVENLABS.txt` is the same text (177 words), ready to paste into ElevenLabs.

The two drafts written before it are kept and were not built: `VO_SCRIPT_v1.md` (no product) and
`VO_SCRIPT_v2.md` (the four-jobs riddle).

## Where this cut stands

- **Cut to the client's voiceover of 11 Dec 2026** (ElevenLabs, voice "Bunty", `public/audio/vo-taala.mp3`):
  the 177 words in 53.8 s, about 3.9 words a second while speaking, in 30 phrases with pauses of 0.18 to
  0.52 s. The take is used exactly as recorded: no word cut, no pause shortened, no change of speed.
- The reel is `DoBaar` (`src/taala/DoBaar.tsx`), **55.67 s** (1670 frames): the voice plus a 1.9 s hold on
  the logo. The preview without a voice ran 72 s on an estimate of the client's usual pace; this take is
  quicker than the estimate, so the reel is shorter. No line and no picture was removed.
- **Matched word by word.** Every caption word and every picture event has its own cue, measured on the
  recording (175 cues in `scripts/vo_taala_sync.py`, which writes the voice track and `timing.ts`;
  `scripts/vo_taala_words.py` and `scripts/vo_strip.py` are how the word starts were found and checked).
  A typed word starts one frame before it is heard and a big Anton word three frames before, so each is
  on screen as its word starts and never after it. A thing that appears on a word (a tile, a question
  mark, a chip, the phone's banner) starts two frames before it for the same reason. A caption has left
  before the next one arrives in its place.
- **Sound:** `scripts/taala_vo.sh` builds it in one go: the bed and effects (`scripts/sound_taala.py`) at
  -10 dB and ducked under the voice, the voice at +4.9 dB, mastered to -14.0 LUFS with the peak at
  -1.4 dBFS (`public/audio/taala-mix-vo.wav`). The delivered file measures -14.0 LUFS with a true peak of
  -1.3 dB after the AAC encode.
  Every effect sits on the frame of its picture event; for a thing that appears on a word, on the word.
- **Delivered** as `out/TheFireKnight_DoBaar_Protector_VO_56s.mp4` (1080 x 1920, 30 fps, 1670 frames).
  Checked on the encoded file with `scripts/vo_verify.py`: the sound sits 0 ms from the mix. Of the 161
  caption words and chips that can be measured, 155 start arriving on the frame their word is heard or up
  to four frames before it, and four measure one frame after it (the first word after a dip that is still
  lifting, three times, and one word that types straight on from the word before). The other two
  ("extension", "create") also type straight on from the word before, which the measure cannot separate:
  read on frame strips, each starts on its frame. The frame before and after every cut was looked at on a
  join sheet.
- **Final only when the client says "final".**

## What changed in the picture to fit the quicker read

The storyboard is the approved one. These are the adjustments the take needed:

1. **Three cuts land on a word, not in a pause**: "Gas", "Iron" and "Sab". The voice leaves under half a
   second there, and a hard cut on the word reads better than a cut squeezed into the gap. Each shot of
   the checks ("Iron", "Lights", "Charger") cuts in two frames before its first word.
2. **Shorter transitions**: the dips and blooms are 10 to 16 frames, to fit pauses of 0.2 to 0.5 s.
3. **The response is one list of three rows** where the preview had three captions in turn. The voice
   leaves 0.1 s between "ho toh" and "alert", so nothing could leave in time. Each row is a big word with
   its small words on the same line, and the gold word is the one being said.
4. **The last question is one stack of four lines.** The voice runs "chahiye ki andar" together, so the
   two groups of the preview became one that builds and stays. Its big line is DEKH RAHA HAI.
5. **The two pulls on the padlock in the leaving shot** moved to "confirm", so they do not collide with
   "FINALLY" and the pull back.
6. **Captions run on with their shot** where the voice goes straight on across a scene boundary (the
   inverter to the sofa, the board to the room, the room to the empty room, the unit to the response,
   the locked door to the padlock).
7. **Every sound effect moved with its picture event.**

## Line by line: what is on screen as each line is said

Times are where each line starts in the reel, in seconds. Captions are in quotes; CAPITALS are the big
Anton line, and the gold word is marked with *asterisks*.

| Time | Line | Caption | Picture |
|---|---|---|---|
| 0.1 | Taala laga ke do baar kheench ke dekhte ho? | "Taala laga ke / *DO* BAAR / kheench ke dekhte ho?" (already complete on the first frame) | A brass padlock on a flat's door bolt, very close. It is pulled twice, on "do" and on "baar". The camera eases back. |
| 2.9 | Phir lift mein jaate-jaate ek thought aata hai… | "Phir lift mein jaate-jaate / EK *THOUGHT* / aata hai…" | Inside the lift, facing its doors. The floor indicator counts down: 3 to 2 on "jaate-jaate", 2 to 1 after "thought". On "thought" the light falls and the camera goes to the indicator. |
| 5.1 | "Gas band ki thi na?" | "“*GAS* BAND / KI THI NA?”" | Hard cut on "Gas" to the kitchen in the dark: the stove, one knob, too dark to read. |
| 6.6 | Wapas jaake check. | "Wapas jaake / *CHECK.*" | The lift again, going up, cut in just before "Wapas". Just before "check" the kitchen with the tube light flickering on: the knob stands at OFF, and a gold tick. |
| 7.8 | Iron unplugged? | "Iron *unplugged?*" | The iron on its heel, its plug lying out of the socket. Tick after "unplugged". |
| 8.8 | Lights off? | "Lights *off?*" (joins the list) | The switchboard: the last switch goes off on "off" and the room goes dim. Tick. |
| 9.6 | Charger nikala? | "Charger *nikala?*" (joins the list) | The phone charger, pulled out, on the table under its socket. Tick. |
| 10.7 | Sab confirm karke finally nikle. | "Sab confirm karke / *FINALLY* / nikle." | The front door from outside, cut in on "Sab". The padlock is pulled twice on "confirm"; on "finally" the camera pulls back to the whole door of flat 302. |
| 12.8 | Lekin fridge? | "Lekin / *FRIDGE?*" | Inside the dark flat. The fridge, found by its own light. |
| 13.8 | Woh on rahega. | "Woh on rahega." | The same shot. |
| 14.8 | Wi-Fi router? | "WI-FI *ROUTER?*" | The camera moves across to the router under the TV as "Wi-Fi" is said and arrives on "router"; its lights blink. |
| 15.8 | On. | "On." | The same shot. |
| 16.3 | Inverter? | "*INVERTER?*" | The camera moves on to the inverter on its battery trolley as "Inverter" is said. |
| 17.1 | Connected. | "Connected." | The same shot. The caption stays as the camera starts for the sofa. |
| 17.8 | Aur woh extension board jo sofa ke peeche chhupa hai? | "Aur woh extension board / jo sofa ke peeche / *CHHUPA* HAI?" | The camera moves to the sofa. From "sofa" to "peeche" the sofa turns see-through, with a gold dashed outline: the extension board is behind it, every socket in use. |
| 20.2 | Usko last time kab dekha tha? | "Usko / *LAST* TIME / kab dekha tha?" | The camera goes in on the board. It is faintly warm. |
| 21.8 | Problem yahi hai. | "*PROBLEM* / yahi hai." | The camera comes back out; the sofa turns solid again and hides the board. |
| 22.9 | Hum ghar se nikalte waqt un cheezon ko check karte hain jo humein yaad aati hain. | "Hum ghar se nikalte waqt / un cheezon ko check / karte hain jo humein / *YAAD* AATI HAIN." | Four tiles arrive, on "hum", "se", "waqt" and "cheezon": Gas band, Iron unplugged, Lights off, Charger nikala. The four ticks run from "check". |
| 26.4 | Fire risk zaroori nahi wahi se aaye. | "Fire risk zaroori nahi / *WAHI* SE AAYE." | The tiles go. The whole room, wide: a gold question mark under the fridge, the router, the inverter and the sofa, one on each of "fire", "risk", "zaroori" and "wahi". |
| 28.4 | Aur agar ghar khaali ho… | "Aur agar ghar / *KHAALI* HO…" | The empty room. Behind the sofa the board is warmer: a glow under the sofa and over its back, and a thin line of smoke. |
| 29.7 | smoke alarm baj bhi gaya, toh sunega kaun? | "smoke alarm baj / bhi gaya, toh / SUNEGA *KAUN?*" | The camera goes up to the smoke alarm on the ceiling. It starts to ring on "alarm": red light, sound arcs, haze under the ceiling. |
| 32.0 | Extinguisher rakha hai, toh use karega kaun? | "Extinguisher rakha / hai, toh / USE KAREGA *KAUN?*" | The camera goes across to the extinguisher on the wall as "Extinguisher" is said. The alarm goes on ringing, further away. |
| 34.6 | Yahin The Protector difference create karta hai. | "Yahin / THE *PROTECTOR* / difference create / karta hai." | The real Protector render on a light-grey studio card. Label: THE PROTECTOR · FIRE SUPPRESSION AID. |
| 36.9 | Ceiling se flame, heat aur gas monitor karta rehta hai. | "Ceiling se / *MONITOR* / karta rehta hai." The words "flame", "heat" and "gas" appear as three chips, each on its word. | The room with the unit on the ceiling, gold sensing arcs coming down from it. |
| 40.1 | Threat confirm ho toh | Row 1 of the list: "THREAT *CONFIRM* ho toh" | The board is hot now. A gold viewfinder closes on the glow behind the sofa on "confirm". |
| 41.1 | alert aapke phone par aa sakta hai, | Row 2: "*ALERT* aapke phone par aa sakta hai," | A phone's lock screen rises as "alert" is said and the banner drops: "PROTECTOR · Alert: Living room · Threat confirmed". |
| 42.8 | photo capture hoti hai— | Row 3: "*PHOTO* CAPTURE hoti hai—" | A camera flash on "photo", and a photo card of the room is up by "capture": IMAGE CAPTURED. The card and the list leave together. |
| 44.0 | aur suppression automatically activate ho sakta hai. | "aur suppression / *AUTOMATICALLY* / activate ho sakta hai." | The camera goes up to the unit. On "suppression" its status light turns red, the siren arcs start, the emergency light comes on and the nozzles catch the light. After "activate": the front door from outside, still locked, the light pulsing under it. No spray and no flames are drawn (see the first open point). |
| 46.5 | Ghar se nikalte waqt hum taala check karte hain. | "Ghar se nikalte waqt hum / *TAALA* CHECK / karte hain." | The camera goes in on the padlock. It is pulled twice again, on "taala" and on "check". |
| 48.6 | Shayad ab yeh bhi check karna chahiye ki andar koi dekh raha hai ya nahi. | "Shayad ab yeh bhi check karna / chahiye ki andar koi / *DEKH* RAHA HAI / ya nahi." (one stack that builds) | From "Shayad" the camera rises up the door to the door viewer. On "andar" it goes through the viewer, and on "dekh" it is in the room: the Protector on the ceiling, sensing. |
| 51.9 | The Protector by The Fire Knight. | "THE *PROTECTOR*" / "BY" / the logo | The name on "The Protector"; the shield logo on "by" and the wordmark on "The Fire Knight"; then "Because every second matters.", the WhatsApp number and the site. |

## If another take is recorded

- Nothing needs spelling out for the voice. "Wi-Fi" reads correctly as written.
- A new take is measured from the start, as if this one did not exist: list its phrases
  (`scripts/vo_taala_words.py <model folder> --list`), write the phrase table and the word map, read every
  cue on the sound strip (`scripts/vo_strip.py`), then `scripts/taala_vo.sh` (set `VG` until the mix is at
  -14 LUFS) and a render. The scenes read their cues from `timing.ts`, so the picture follows the sheet.
- This take is quick. If a calmer read is wanted, a slower take gives every caption a longer hold: the
  one-word answers ("On.", "Connected.") and the last word of several lines are on screen for well under
  a second at this pace. The voice is never stretched or cut; the picture moves to it.
- A clear pause helps most where the picture changes with the voice: after "ek thought aata hai…",
  between the three checks, before "Lekin fridge?", before "Problem yahi hai.", before "Yahin The
  Protector…", after "photo capture hoti hai—" (the camera travels up to the unit) and before "The
  Protector by The Fire Knight."

## Open points for the client

1. **No spray and no flames are shown.** Everything the script names as a risk is electrical (fridge,
   router, inverter, extension board), and the client's note of 8 Dec 2026 says the water-based Protector
   is not for electrical fires. The standing rule from the restaurant reel also applies: water is never
   shown on or around anything electrical. So the board only warms and smokes, and "suppression
   automatically activate ho sakta hai" is shown as the unit acting (status light, siren, emergency light,
   nozzles) and then the locked door with that light under it. Ways to change this if the discharge should
   be seen:
   - the heat from the board lights the curtain behind the sofa, the fire travels along the curtain away
     from the board, and the mist lands only on that far end, with the board out of frame (the way the
     restaurant reel kept the mist off the switchboard);
   - name a different product for a home's electrical points, if there is one;
   - change the line.
2. **"Gas".** The reel opens on "Gas band ki thi na?" (cooking gas) and later says the Protector monitors
   "flame, heat aur gas". The Protector's page lists CO, CO₂ and methane sensing. A viewer may take the
   two together as "it senses a cooking-gas leak". To confirm, or the chip can read differently.
3. **No ask.** The script ends on the product's name, so the end frame carries the logo, the line, the
   WhatsApp number and the site, and nothing else. A send or comment line can be added.
4. **Three gold words in the checks list** ("unplugged?", "off?", "nikala?"). The house rule is one gold
   word per text group; here each line arrives with its own shot, so each keeps its own.
5. **Nobody is drawn.** The pulls on the lock are the padlock moving; the ride down is the lift's
   indicator; the checks are close-ups of the things themselves.
