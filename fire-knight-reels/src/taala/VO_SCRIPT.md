# "Do baar" × The Protector: the client's script, as the video shows it

The client's own script of 10 Dec 2026, used word for word: every caption on screen is one of these lines.
`VO_ELEVENLABS.txt` is the same text (177 words), ready to paste into ElevenLabs.

The two drafts written before it are kept and were not built: `VO_SCRIPT_v1.md` (no product) and
`VO_SCRIPT_v2.md` (the four-jobs riddle).

## Where this cut stands

- **Preview, with no voiceover.** No recording exists yet. The reel is `DoBaar` (`src/taala/DoBaar.tsx`),
  72.07 s: 70.2 s for the words plus a 1.9 s hold on the logo.
- **The timing is an estimate.** `scripts/taala_estimate.py` gives each word a length from its syllables
  and each line a pause, at this client's usual pace (their ElevenLabs takes run 2.37 to 2.65 words a
  second, pauses included; this sheet comes to 2.52). One pause was made longer by hand: 0.40 s after
  "…check karna chahiye ki", so the camera has time to go through the door viewer.
- **Sound:** music and effects only (`scripts/sound_taala.py`, mastered to -14.0 LUFS, true peak -1.5 dB,
  `public/audio/taala-mix.wav`; the delivered MP4 measures -14.1 LUFS, true peak -1.2 dB after the AAC
  encode). Every effect sits on the frame of its picture event.
- **Final only when the client says "final".**

## Line by line: what is on screen as each line is said

Times are the estimate, in seconds. Captions are in quotes; CAPITALS are the big Anton line, and the gold
word is marked with *asterisks*.

| Time | Line | Caption | Picture |
|---|---|---|---|
| 0.1 | Taala laga ke do baar kheench ke dekhte ho? | "Taala laga ke / *DO* BAAR / kheench ke dekhte ho?" (already complete on the first frame) | A brass padlock on a flat's door bolt, very close. It is pulled twice, on "do" and on "baar". The camera eases back. |
| 3.0 | Phir lift mein jaate-jaate ek thought aata hai… | "Phir lift mein jaate-jaate / EK *THOUGHT* / aata hai…" | Inside the lift, facing its doors. The floor indicator counts down: 3, 2, 1. On "thought" the light falls and the camera goes to the indicator. |
| 5.7 | "Gas band ki thi na?" | "“*GAS* BAND / KI THI NA?”" | Hard cut to the kitchen in the dark: the stove, one knob, too dark to read. |
| 7.6 | Wapas jaake check. | "Wapas jaake / *CHECK.*" | The lift again, going up. Then the kitchen with the tube light on: the knob stands at OFF, and a gold tick. |
| 9.2 | Iron unplugged? | "Iron *unplugged?*" | The iron on its heel, its plug lying out of the socket. Tick. |
| 10.3 | Lights off? | "Lights *off?*" (joins the list) | The switchboard: the last switch goes off on "off" and the room goes dim. Tick. |
| 11.2 | Charger nikala? | "Charger *nikala?*" (joins the list) | The phone charger, pulled out, on the table under its socket. Tick. |
| 12.5 | Sab confirm karke finally nikle. | "Sab confirm karke / *FINALLY* / nikle." | The front door from outside: the bolt goes across, the padlock is pulled twice, and the camera pulls back to the whole door of flat 302. |
| 15.0 | Lekin fridge? | "Lekin / *FRIDGE?*" | Inside the dark flat. The fridge, found by its own light. |
| 16.0 | Woh on rahega. | "Woh on rahega." | The same shot. |
| 17.5 | Wi-Fi router? | "WI-FI *ROUTER?*" | The camera moves to the router under the TV, its lights blinking. |
| 18.6 | On. | "On." | The same shot. |
| 19.4 | Inverter? | "*INVERTER?*" | The camera moves to the inverter on its battery trolley. |
| 20.3 | Connected. | "Connected." | The same shot. |
| 21.4 | Aur woh extension board jo sofa ke peeche chhupa hai? | "Aur woh extension board / jo sofa ke peeche / *CHHUPA* HAI?" | The camera moves to the sofa. On "sofa ke peeche" the sofa turns see-through, with a gold dashed outline: the extension board is behind it, every socket in use. |
| 24.8 | Usko last time kab dekha tha? | "Usko / *LAST* TIME / kab dekha tha?" | The camera goes in on the board. It is faintly warm. |
| 27.3 | Problem yahi hai. | "*PROBLEM* / yahi hai." | The camera comes back out; the sofa turns solid again and hides the board. |
| 28.9 | Hum ghar se nikalte waqt un cheezon ko check karte hain jo humein yaad aati hain. | "Hum ghar se nikalte waqt / un cheezon ko check / karte hain jo humein / *YAAD* AATI HAIN." | Four tiles arrive, one with each phrase: Gas band, Iron unplugged, Lights off, Charger nikala. Each gets its tick on "check". |
| 33.9 | Fire risk zaroori nahi wahi se aaye. | "Fire risk zaroori nahi / *WAHI* SE AAYE." | The tiles go. The whole room, wide: a gold question mark over the fridge, the router, the inverter and the sofa, one on each of "fire", "risk", "zaroori" and "wahi". |
| 36.8 | Aur agar ghar khaali ho… | "Aur agar ghar / *KHAALI* HO…" | The empty room. Behind the sofa the board is warmer: a glow under the sofa and over its back, and a thin line of smoke. |
| 38.7 | smoke alarm baj bhi gaya, toh sunega kaun? | "smoke alarm baj / bhi gaya, toh / SUNEGA *KAUN?*" | The camera goes up to the smoke alarm on the ceiling. It starts to ring on "alarm": red light, sound arcs, haze under the ceiling. |
| 41.7 | Extinguisher rakha hai, toh use karega kaun? | "Extinguisher rakha / hai, toh / USE KAREGA *KAUN?*" | The camera goes across to the extinguisher on the wall, where it was left. The alarm goes on ringing, further away. |
| 45.0 | Yahin The Protector difference create karta hai. | "Yahin / THE *PROTECTOR* / difference create / karta hai." | The real Protector render on a light-grey studio card. Label: THE PROTECTOR · FIRE SUPPRESSION AID. |
| 48.1 | Ceiling se flame, heat aur gas monitor karta rehta hai. | "Ceiling se / *MONITOR* / karta rehta hai." The words "flame", "heat" and "gas" appear as three chips, each on its word. | The room with the unit on the ceiling, gold sensing arcs coming down from it. |
| 51.4 | Threat confirm ho toh | "THREAT *CONFIRM* / ho toh" | The board is hot now. A gold viewfinder closes on the glow behind the sofa. |
| 52.8 | alert aapke phone par aa sakta hai, | "alert / AAPKE *PHONE* PAR / aa sakta hai," | A phone's lock screen rises. On "alert" the banner drops: "PROTECTOR · Alert: Living room · Threat confirmed". |
| 55.0 | photo capture hoti hai— | "*PHOTO* CAPTURE / hoti hai—" | A camera flash on "photo", then a photo card of the room: IMAGE CAPTURED. |
| 56.6 | aur suppression automatically activate ho sakta hai. | "aur suppression / *AUTOMATICALLY* / activate ho sakta hai." | The camera goes up to the unit. On "suppression" its status light turns red, the siren arcs start, the emergency light comes on and the nozzles catch the light. After "activate": the front door from outside, still locked, the light pulsing under it. No spray and no flames are drawn (see the first open point). |
| 60.1 | Ghar se nikalte waqt hum taala check karte hain. | "Ghar se nikalte waqt hum / *TAALA* CHECK / karte hain." | The camera goes in on the padlock. It is pulled twice again on "taala". |
| 63.0 | Shayad ab yeh bhi check karna chahiye ki | "Shayad ab yeh bhi / *CHECK* KARNA / chahiye ki" | The camera rises up the door to the door viewer and holds on it. |
| 65.6 | andar koi dekh raha hai ya nahi. | "andar koi / *DEKH* RAHA HAI / ya nahi." | On "andar" the camera goes through the door viewer into the room. The Protector is on the ceiling, sensing. |
| 68.5 | The Protector by The Fire Knight. | "THE PROTECTOR" / "BY" / the logo | The shield logo and wordmark on "by The Fire Knight", then "Because every second matters.", the WhatsApp number and the site. |

## Notes for the recording

- Nothing needs spelling out for the voice. "Wi-Fi" reads correctly as written.
- The picture changes with the voice at these places, so a clear pause helps most there:
  - after "ek thought aata hai…" (hard cut to the dark kitchen)
  - between "Iron unplugged?", "Lights off?" and "Charger nikala?" (each has its own shot)
  - before "Lekin fridge?" (the reel goes inside the flat)
  - after "Wi-Fi router?" and after "Inverter?" (the one-word answers "On." and "Connected." land on a held shot)
  - before "Problem yahi hai." and before "Yahin The Protector…"
  - after "photo capture hoti hai—" (the camera travels up to the unit)
  - after "…check karna chahiye ki" (the camera goes through the door viewer)
  - before "The Protector by The Fire Knight."
- When the take arrives the reel is re-synced to it, word by word: every caption word and every picture
  event already has its own cue in `src/taala/timing.ts`, so it is a data edit and a sound rerun
  (`scripts/vo_corp_sync.py` and `scripts/corp_vo.sh` are the templates). The voice is never stretched or
  cut; the picture moves to it.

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
3. **Length.** 177 words run 72 s at the client's speaking pace. A shorter cut means cutting lines; a
   list of proposed cuts can be made on request.
4. **No ask.** The script ends on the product's name, so the end frame carries the logo, the line, the
   WhatsApp number and the site, and nothing else. A send or comment line can be added.
5. **Three gold words in the checks list** ("unplugged?", "off?", "nikala?"). The house rule is one gold
   word per text group; here each line arrives with its own shot, so each keeps its own.
6. **Nobody is drawn.** The pulls on the lock are the padlock moving; the ride down is the lift's
   indicator; the checks are close-ups of the things themselves.
