# Corporate owners × The Sentinel (clean agent variant): voiceover

This is the client's script as the video shows it: every caption on screen is one of these lines, word
for word. `VO_ELEVENLABS.txt` is the same text (176 words), ready to paste into ElevenLabs.

## What changed on 8 Dec 2026, and what it means for the voice

The reel was built and recorded for the Comodo. The client's feedback on it: "Comodo is used for small
spaces and it has only water based variant. In this fire i.e. Electrical fire as said earlier clean agent
model can be used which is sentinel or ranger. As sentinel is most versatile product you can use sentinel
here." Three lines of the script changed; every other line is word for word as recorded.

| Was (in the recording) | Now (script and captions) |
|---|---|
| Yahin The Comodo ka role aata hai. | Yahin The Sentinel ka role aata hai. |
| Comodo enclosed electrical spaces ko monitor karta hai, threat detect karta hai, camera se verify karta hai, alert bhejta hai... aur automatic suppression initiate kar sakta hai. | Sentinel ka clean agent variant enclosed electrical spaces ko monitor karta hai, threat detect karta hai, alert bhejta hai... aur automatic suppression initiate kar sakta hai. |
| The Comodo... by The Fire Knight. | The Sentinel... by The Fire Knight. |

- **Those three lines are silent in the current cut.** The recording (`public/audio/vo-corp.mp3`,
  ElevenLabs, 67.5 s) still says the Comodo lines, and a voice must not name one product over pictures of
  another, so phrases 23 to 25 and 30 are muted (`MUTE="23-25,30"` in `scripts/corp_vo.sh`) and keep their
  time: 42.2 to 54.2 s and 65.5 to 66.1 s carry the music and effects only. "by The Fire Knight." is still
  spoken. The captions show the new words through the silence.
- **The new words sit on estimated cues.** In `scripts/vo_corp_sync.py` the words of the changed lines
  are placed inside the old lines' time at speaking pace (the ten words from "alert" to "sakta hai" keep
  their measured times). Everything outside those lines is measured on the recording, as before.
- **When the new take arrives:** replace the mp3, list its phrases again (a new take pauses in different
  places), measure `PHRASES` and `WORDS` word by word, set `MUTE=""`, run `scripts/corp_vo.sh`, render.
- A short pause after "…ka role aata hai." and another after "variant" would help the picture: the product
  card holds through "Sentinel ka clean agent variant" and the cut to the cabinet lands on "enclosed".

## How the reel is synced (unchanged)

- The voice is used exactly as recorded: no pause shortened, nothing cut, no tempo change. Reel length
  69.5 s (the voice plus the logo hold).
- `scripts/vo_corp_sync.py` holds one cue for every word and writes `timing.ts`; `scripts/corp_vo.sh` runs
  it, rebuilds the sound bed from the same sheet and mixes the voice over it (-14.3 LUFS with the three
  lines silent). Every caption word arrives as it is said, every picture event sits on the word that names
  it, and every cut sits in a pause.
- The take is quick (a little over three words a second, pauses of 0.2 to 0.6 s). Where the voice leaves
  no gap between two lines, a caption cannot leave before the next one arrives, so those lines build as
  one group and stay (marked "builds" in the table below). Three captions also run on for a few frames
  into the next scene with their shot, and leave just before its first word.
- Spelt for the voice, shown differently on screen: "ten minutes" (screen: "10 minutes"), "I.T. issue"
  (screen: "IT ISSUE"). The emoji after "Coffee bhi aa gayi." is not spoken and not shown.
- Pauses that help the picture most in any new take: after "Phir suddenly...", and between "Client
  waiting." / "Team stuck." / "Operations stop." (each has its own shot, under a second long in this take).

## Line by line: what is on screen as each line is said

| Line | Picture |
|---|---|
| Corporate owners, this one is for you... | An office tower before dawn; one louvred window glows. The camera pulls back from it. |
| Imagine Monday morning. | The sun comes up on the tower, the floors light. |
| Aaj company ki biggest client presentation hai. | In through a window to the meeting room: the lead, two colleagues at the table. |
| Team ready. | The light comes up on the team. |
| Presentation ready. | The slide appears on the wall display; the lead points at it. |
| Client ten minutes mein join karega. | "Client · joining in 10 min" on the display. |
| Bas ek problem hai... jo abhi kisi ko pata nahi. | The corridor: a shut steel door, SERVER ROOM plate, DANGER 415 VOLTS sign. |
| Server room ke electrical cabinet mein | Inside the room: racks, and the cabinet. A viewfinder closes on it on "electrical"; its door goes clear on "cabinet". Caption builds: "Server room ke / ELECTRICAL CABINET / mein ek connection raat se / HEAT LE RAHA HAI." is one group of four lines. |
| ek connection raat se heat le raha hai. | The camera goes down to one cable lug on the main breaker: loose, discoloured, glowing. Tag: "Loose connection". |
| Bahar? Everything looks perfectly normal. | The meeting room again, everything as it was. |
| Laptop on. / Wi-Fi on. / Coffee bhi aa gayi. | One desk: the laptop wakes, the access point's light and arcs come on, a cup slides in. |
| Phir suddenly... network down. | The same desk: the access point turns red on "network", the laptop shows "No connection" on "down". |
| Systems offline. | The racks: their lights go from green to red to dark. Smoke from the cabinet's vents. |
| Aur electrical room se smoke. | The corridor door again: a glow behind the louvre, smoke round the door. |
| Ab problem sirf I.T. issue nahi hai. | "IT ISSUE" is struck through on "nahi". |
| Client waiting. | The client's laptop: "Waiting for the host to start the meeting..." Caption builds: the three lines are one list, "CLIENT waiting. / TEAM stuck. / OPERATIONS stop.", each row arriving with its shot and staying. |
| Team stuck. | The meeting room: "No connection" on the display, the team looking at it. |
| Operations stop. | The open floor: the monitors go to "Offline..." one after another. |
| Aur sab ek aise fault ki wajah se... | Inside the cabinet: the connection burning. |
| jo cabinet ke andar quietly build ho raha tha. | The night played back at the lug: warm, glowing, the sleeve charring, a wisp, the first flame. |
| Yahin The Sentinel ka role aata hai. | The Sentinel on a white studio card: the cover render of the client's brochure (steel cylinder, four sensor modules, braided hoses). Label: "The Sentinel · fire suppression aid". |
| Sentinel ka clean agent variant | The same card; the caption becomes "Sentinel ka / CLEAN AGENT / variant". |
| enclosed electrical spaces ko monitor karta hai, | The cut lands on "enclosed": the same cabinet with the Sentinel on it. The steel cylinder is on the wall above the cabinet, one braided hose goes in through the roof, and one sensor module hangs inside at the top left, turned to the connection. Gold sensing arcs on "monitor". |
| threat detect karta hai, | The connection flares; a gold viewfinder locks on it on "detect"; the module's light turns red. Caption builds from here: one list, "THREAT DETECT karta hai, / ALERT bhejta hai, aur / AUTOMATIC SUPPRESSION / initiate kar sakta hai.", each row arriving on its words and staying; the gold word is the one being said. |
| alert bhejta hai... | Gold signal arcs leave the cylinder's end cap (where its electronics are) on "alert". |
| aur automatic suppression initiate kar sakta hai. | On "suppression" a white vapour leaves the module's nozzle towards the connection and fills the enclosure; the flame goes out. Tag under the cylinder: "Clean agent". No drops, nothing wet. |
| So problem ka first sign smoke nahi... | The corridor door, with nothing coming out of it. |
| system ka alert ho sakta hai. | A phone: "SENTINEL · Alert: Server room · Threat detected · electrical cabinet", landing on "alert". |
| Because corporate fire safety sirf office bachane ke liye nahi hai. | The tower in the morning, lit. |
| Business ko rukne se bachane ke liye hai. | The meeting room: "Client joined" on the display, the presentation running. |
| The Sentinel... by The Fire Knight. | THE SENTINEL, by, the shield and wordmark, "DM us for a free consultation", WhatsApp +91 79080 54311, thefireknight.in. |

## What went with the Comodo

- **The camera beat.** "camera se verify karta hai" is out of the script, and with it the lens flash, the
  still image of the connection and "image attached" on the phone alert. The Sentinel's brochure lists
  flame and heat sensing and alerts by SMS, email and app; it has no camera.
- The unit that sat inside the cabinet with an antenna and two nozzles. The Sentinel is a cylinder, a
  hose and a sensor module that carries the nozzle.
- The white fog from two nozzles. The discharge is now one jet of white vapour from the module.

## For the client to confirm

1. **The clean agent variant rests on the client's two statements** (3 Dec and 8 Dec 2026). The Sentinel
   brochure sent on 8 Dec describes a water-based system for vehicles and does not mention a clean agent
   variant. So the reel says "clean agent" and nothing more: no agent name, tank size, pressure or
   discharge time. If there is a sheet for the clean agent variant, we will check the reel against it.
2. **The installation is our drawing.** The brochure shows the Sentinel in vehicles only. Here the cylinder
   is on the wall above the cabinet, the hose enters through the roof, and one module is inside at the
   top. If they have a photo or drawing of a cabinet or server-room installation, the set is redrawn to it.
3. **The discharge is drawn as a white vapour that billows and thins, with no drops.** If the clean agent
   looks different when it leaves the nozzle, tell us how.
4. **Two things on screen are not in the script:** the tags "Loose connection" (it names the cause the
   camera is showing) and "Clean agent" (it names what leaves the nozzle). Either can come off.
5. **The door plate reads SERVER ROOM and carries a DANGER 415 VOLTS sign**, so the same door serves
   "Server room ke electrical cabinet" and "electrical room se smoke".
6. **Two earlier reels show the Comodo discharging at an electrical panel fire in a server room:** Smoke
   Alarm (24 Nov) and Raat ka call (25 Nov). Under the 8 Dec rule they need the same change before they
   are posted or reused.
