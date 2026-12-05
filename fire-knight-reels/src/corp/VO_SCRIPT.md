# Corporate owners × The Comodo: voiceover

This is the client's script, uncut, exactly as the video shows it: every caption on screen is one of
these lines, word for word. Paste `VO_ELEVENLABS.txt` (the same text) into ElevenLabs.

- **Length:** 177 words. At this client's reading pace that is about 68 seconds of voice, so the preview
  runs 70.5 s with the logo hold. The video is cut to the recording (pauses tightened, voice at its
  natural speed), so the final length follows the take.
- **No voiceover exists yet.** The preview's timing is an estimate (`scripts/corp_estimate.py` writes
  `timing.ts`, one cue per caption word). When the recording arrives, a `vo_corp_sync.py` written from
  `scripts/vo_resto2_sync.py` replaces the estimate: the cue names stay, so it is a data edit, a sound
  rerun and a re-render.
- **Spelt for the voice, shown differently on screen:** "ten minutes" (screen: "10 minutes"),
  "I.T. issue" (screen: "IT ISSUE"). The emoji after "Coffee bhi aa gayi." is not spoken and not shown.
- The pauses that matter for the picture: after "Phir suddenly...", and between "network down." /
  "Systems offline." / "Aur electrical room se smoke." and "Client waiting." / "Team stuck." /
  "Operations stop." Each of those lines has its own shot, so a full stop's pause after each helps.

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
| Server room ke electrical cabinet mein | Inside the room: racks, and the cabinet. A viewfinder closes on it on "electrical"; its door goes clear on "cabinet". |
| ek connection raat se heat le raha hai. | The camera goes down to one cable lug on the main breaker: loose, discoloured, glowing. Tag: "Loose connection". |
| Bahar? Everything looks perfectly normal. | The meeting room again, everything as it was. |
| Laptop on. / Wi-Fi on. / Coffee bhi aa gayi. | One desk: the laptop wakes, the access point's light and arcs come on, a cup slides in. |
| Phir suddenly... network down. | The same desk: the access point turns red, the laptop shows "No connection". |
| Systems offline. | The racks: their lights go from green to red to dark. Smoke from the cabinet's vents. |
| Aur electrical room se smoke. | The corridor door again: a glow behind the louvre, smoke round the door. |
| Ab problem sirf I.T. issue nahi hai. | "IT ISSUE" is struck through on "nahi". |
| Client waiting. | The client's laptop: "Waiting for the host to start the meeting..." |
| Team stuck. | The meeting room: "No connection" on the display, the team looking at it. |
| Operations stop. | The open floor: the monitors go to "Offline..." one after another. |
| Aur sab ek aise fault ki wajah se... | Inside the cabinet: the connection burning. |
| jo cabinet ke andar quietly build ho raha tha. | The night played back at the lug: warm, glowing, the sleeve charring, a wisp, the first flame. |
| Yahin The Comodo ka role aata hai. | The Comodo (the site's render) on a studio card. Label: "The Comodo · fire suppression aid". |
| Comodo enclosed electrical spaces ko monitor karta hai, | The same cabinet with the unit inside it, top left; gold sensing arcs on "monitor". |
| threat detect karta hai, | The connection flares; a viewfinder locks on it on "detect"; the unit's light turns red. |
| camera se verify karta hai, | The lens flashes on "camera"; a still image of the connection lands on "verify". |
| alert bhejta hai... | The antenna sends on "alert". Small line: "App · SMS · Email". |
| aur automatic suppression initiate kar sakta hai. | A white fog leaves both nozzles on "suppression" and fills the top of the enclosure; the flame goes out. |
| So problem ka first sign smoke nahi... | The corridor door, with nothing coming out of it. |
| system ka alert ho sakta hai. | A phone: "COMODO · Alert: Server room · Threat detected · image attached", landing on "alert". |
| Because corporate fire safety sirf office bachane ke liye nahi hai. | The tower in the morning, lit. |
| Business ko rukne se bachane ke liye hai. | The meeting room: "Client joined" on the display, the presentation running. |
| The Comodo... by The Fire Knight. | THE COMODO, by, the shield and wordmark, "DM us for a free consultation", WhatsApp +91 79080 54311, thefireknight.in. |

## For the client to confirm

1. **The discharge is drawn as a fine white fog inside the cabinet, with no drops and nothing wet.** The
   site says the Comodo's suppressant is water-based and "suitable for sensitive environments", and asks
   customers to confirm compatibility with The Fire Knight team. The caption says only what the script
   says ("automatic suppression initiate kar sakta hai"). If a live electrical cabinet is not a use they
   want shown with this agent, the last beat can show the alert and the remote activation instead.
2. **The unit is shown mounted inside the cabinet, at the top.** The site lists "electrical cabinets"
   among its uses and offers the 0.5 L size for very small enclosed spaces; the mounting position is our
   drawing, not a published installation detail.
3. **Two things on screen are not in the script:** the tag "Loose connection" (it names the cause the
   camera is showing) and the small line "App · SMS · Email" under "ALERT" (the site's three alert
   channels). Either can come off.
4. **The door plate reads SERVER ROOM and carries a DANGER 415 VOLTS sign**, so the same door serves
   "Server room ke electrical cabinet" and "electrical room se smoke".
