# The Comodo real-demo reel: the script, as the video shows it

The client's script of 17 Dec 2026, built round the two real demo clips sent with it. On 21 Dec 2026 its
opening and closing lines were rewritten for a small store room in place of an electrical cabinet (the
choice made after the first cut: "Rewrite MCB lines"). On 23 Dec 2026 the client asked for the voiceover
of the video, and the reel was re-timed, word by word, to a stand-in voice made here. Every caption on
screen is one of the lines below, word for word. `VO_ELEVENLABS.txt` is the same text (188 words), ready
to paste into ElevenLabs.

## The lines that changed on 21 Dec

The Comodo is water-based and made for small spaces; an electrical fire is for the clean agent models
(the client's note of 8 Dec 2026). The script as sent opened on a tripped MCB and a fault building
"cabinet ke andar", so a viewer would have taken the reel as "the Comodo for my electrical cabinet". The
demo itself is a small open fire and a burning box, so only the lines round it had to move.

| As sent on 17 Dec | Now |
|---|---|
| MCB trip hui, aapne reset ki… par trip hui kyun, kabhi socha? | Jalne ki smell aayi, aapne ignore ki… par smell aayi kahan se, kabhi socha? |
| Power wapas aa gayi, toh lagta hai problem solve ho gayi. | Smell chali gayi, toh lagta hai problem solve ho gayi. |
| But agar issue cabinet ke andar abhi bhi build ho raha ho toh? | But agar issue store room ke andar abhi bhi build ho raha ho toh? |
| Without waiting for someone to first open the cabinet or reach for an extinguisher. | Without waiting for someone to first open the door or reach for an extinguisher. |
| MCB reset karna easy hai. | Smell ignore karna easy hai. |

The other fifteen lines are as sent, with one spelling changed for the voice: "woh **jaanna** zyada
important hai" (to know). The script had "jaana", which a voice model reads as "to go".

The sentence shapes are the client's: a small sign, the easy thing done about it, the question it leaves,
and the same pair again at the close. The place is a shop's small store room and the cause is a mosquito
coil left burning against a sheet of bubble wrap. Nothing electrical is drawn in the room or on its wall.

The first cut, with the MCB lines and the distribution board, is kept in the repository at commit
`10d6ef9`. The store-room preview without a voice (62 s, 21 Dec) is at commit `9c3a367`.

## Where this cut stands

- **A cut with a stand-in voiceover.** The reel is `ComodoDemo` (`src/demo/ComodoDemo.tsx`), **72.50 s**
  (2175 frames). The voice reads `VO_ELEVENLABS.txt` line for line: 188 words in 70.6 s, of which 62.3 s
  is speech (3.0 words a second while speaking) and 8.2 s is pauses. The logo holds for 1.9 s after the
  last word.
- **The voice is not the client's.** It is a machine voice made in this workspace with Piper, an
  open-source text-to-speech program, and its Hindi voice "Rohan" (`hi_IN-rohan-medium`). It stands in
  until the client's own ElevenLabs take arrives. The section "The stand-in voice" says how it was made,
  what was checked and what could not be.
- **For review, not for posting.** The voice was trained on the IIT Madras IndicTTS recordings, and
  whether that licence allows commercial use has not been checked.
- **The timing is the voice's.** `scripts/vo_demo.py` takes the start of every word from the voice
  model's own sound lengths and writes `src/demo/vo-demo.json`. `scripts/demo_vo_sync.py` writes the cue
  sheet (`src/demo/timing.ts`) from it: one cue per spoken word, 188 in all. The voice was not stretched,
  cut or re-timed. The picture moved to it.
- **Why it is 72.5 s and the preview was 62 s.** The preview was timed at the pace of the client's last
  take ("Do baar"), which came to 60.3 s of voice for this script. This voice needs 70.6 s for the same
  words. A take in the client's usual voice should bring the reel back to about 62 s.
- **What moved in the picture for the longer read.** No scene was redesigned. Five things changed, and
  the section "What was done to the footage" has the numbers:
  - "The unit on test" starts earlier in the indoor clip, on the container wall, and the camera's own
    tilt brings the unit into the frame as "product demo" is said.
  - The lighter shot starts earlier in the outdoor clip, so that it is on screen from "jab".
  - The product card stays for 8.0 s (it was 6.0 s).
  - The indoor test is cut in at the pause before "Aap real time mein…" and plays from the first frame
    of that take.
  - "ki" now opens the caption "ki flame quickly / KNOCK DOWN / hoti hai." The voice says it a tenth of
    a second before "flame", too late for it to end the caption before.

  The "Mosquito coil" viewfinder also closes a few frames after "build" and not on it: the camera has
  to bring the coil up into the frame first.
- **The real footage is not altered** beyond what the section "What was done to the footage" lists. Each
  test is one uncut take at its recorded speed. The cut into a take is placed so that the frame the
  discharge is first seen on falls on the word that names it: "responds" for the outdoor test, "flame" in
  "flame quickly knock down hoti hai" for the indoor one. Read from the delivered file: the outdoor mist
  is first seen on the frame "responds" is heard on (49.53 s), and the indoor discharge one frame before
  "flame" is heard (56.03 s and 56.07 s).
- **Sound:** `scripts/demo_vo.sh` runs the sync, writes the sound from the same cue sheet
  (`scripts/sound_demo.py`) and mixes three layers: the voice on top; the music and the drawn scenes'
  effects 10 dB down, dipping further under the voice; and the two clips' own sound at the level it had
  in the 62 s preview. The clips' sound is not dipped under the voice, because each discharge starts
  under the word that names it. Nobody speaks in the clips' own sound (of two speech recognisers, one
  returned nothing for the four shots and the other only descriptions of sounds). The mix (`public/audio/demo-mix-vo.wav`) reads -14.0 LUFS with a true peak
  of -1.9 dB. `scripts/demo_deliver.sh` makes the delivery file from the render and encodes its sound
  from that mix: the delivered file measures -14.0 LUFS with a true peak of -1.6 dB. The limiter takes
  1 to 2 dB off the voice's highest peaks. Its two deeper moments are the lighter's flint at 28.1 s
  (5.4 dB for 75 ms) and the indoor burst at 56.0 s (3.3 dB for 85 ms).
- **Delivered** as `out/TheFireKnight_Comodo_RealDemo_StoreRoom_VO_standin_72s.mp4` (1080 x 1920, 30 fps),
  with the voice alone as `out/TheFireKnight_Comodo_RealDemo_Voiceover_standin.mp3` (70.9 s, as
  generated). The cover is unchanged (`out/TheFireKnight_Comodo_RealDemo_StoreRoom_Thumbnail.jpg`).
  Checked on the encoded file with `scripts/vo_verify.py`: the sound sits 0 ms from the mix, and all 169
  caption cues measure inside the window (the word starts arriving up to four frames before it is heard,
  or one frame after). The frame before and after every cut was looked at on a join sheet, the three dips
  to black on strips of their own frames, and both real takes frame by frame.
- **The same timeline without the voice** is `scripts/demo_mix.sh` (`public/audio/demo-mix.wav`,
  -14.0 LUFS). `python3 scripts/demo_estimate.py` writes the 62 s estimate sheet back.
- **Final only when the client says "final".**

## Line by line: what is on screen as each line is said

Times are where each line starts in the reel, in seconds, as the stand-in voice says it. Captions are in
quotes; CAPITALS are the big Anton line, and the gold word is marked with *asterisks*. The real footage
plays in one fixed window in the lower half of the frame, with a small label under it.

| Time | Line | Caption | Picture |
|---|---|---|---|
| 0.1 | Jalne ki smell aayi, aapne ignore ki… par smell aayi kahan se, kabhi socha? | "Jalne ki smell aayi, / aapne ignore ki… / par smell aayi / *KAHAN* SE, / kabhi socha?" (already complete on the first frame) | Drawn. The door of a shop's store room at night, in one pool of light, standing ajar: thin smoke leaves the gap, and low in the gap something glows faintly on the floor of the room. On "ignore" the door is pushed shut; thin threads of smoke still seep round its edge. On "par smell aayi kahan se" the camera goes in on the door. |
| 4.8 | Smell chali gayi, toh lagta hai problem solve ho gayi. | "Smell chali gayi, / toh lagta hai / PROBLEM *SOLVE* / ho gayi." | The last threads of smoke thin out and are gone as "Smell chali gayi" is said. The bolt is shot across and lands on "solve"; a gold tick lands on the door. |
| 7.9 | But agar issue store room ke andar abhi bhi build ho raha ho toh? | "But agar issue store room / KE *ANDAR* / abhi bhi build / ho raha ho toh?" | On "ke andar" the wall and the door turn to glass and the camera goes through to the floor of the room: a mosquito coil on its stand, its ember under the corner of a sheet of bubble wrap that hangs down from the parcels. A gold viewfinder closes on it just after "build", tagged "Mosquito coil". The wrap browns and the smoke thickens. Nothing flames. |
| 11.9 | Aur isi liye aaj hum sirf baat nahi karenge. | "Aur isi liye aaj hum / SIRF *BAAT* NAHI / karenge." | The same shot, held on the coil; the smoulder grows. A dip to black after "karenge". |
| 14.8 | Hum aapko Comodo ka real product demo dikhayenge. | "Hum aapko Comodo ka / *REAL* PRODUCT DEMO / dikhayenge." | **Real footage** (the indoor clip), from 14.6 s: the wall of the test container and the top of the test box, then the camera tilts up to the unit on the wall. The unit is in the frame from 16.5 s, as "product demo" is said, with a small name tag, "Comodo". Label: REAL DEMO · THE UNIT ON TEST. |
| 18.2 | Yeh hai Comodo — enclosed, high-value spaces ke liye | "Yeh hai / *COMODO* — / enclosed, high-value / spaces ke liye" | The product render from the site on a light studio card, in the same window. Label: THE COMODO · FIRE SUPPRESSION AID. |
| 21.9 | automatic fire detection and suppression system. | "automatic fire detection / AND *SUPPRESSION* / system." | The same card. |
| 25.5 | Ab dekhiye, jab controlled fire actually start hoti hai, | "Ab dekhiye, jab / controlled fire / ACTUALLY *START* / hoti hai," | "Ab dekhiye," is said over the card. **Real footage** (the outdoor clip) is cut in at 26.2 s, just before "jab": the test fire is lit by hand with a lighter; the unit stands at the right, tagged "Comodo". Label: REAL DEMO · OUTDOOR TEST. |
| 28.6 | system kaise respond karta hai. | "system kaise / *RESPOND* / karta hai." | The same shot. |
| 30.7 | Controlled ignition start hoti hai. | "Controlled / *IGNITION* / start hoti hai." | **The outdoor test, one uncut take in real time** from 30.5 s to 54.0 s. The pile has just caught; small flames. Label: REAL DEMO · OUTDOOR TEST · REAL TIME. |
| 32.8 | Initially flame small hai. | "Initially flame / *SMALL* HAI." | The same take. |
| 34.6 | Yahi woh stage hai jahan early detection sabse zyada matter karti hai. | "Yahi woh stage hai jahan / *EARLY* DETECTION / sabse zyada matter / karti hai." | The same take. The fire grows. |
| 38.9 | Comodo protected zone ko continuously monitor karta hai. | "Comodo protected zone ko / continuously / *MONITOR* / karta hai." | The same take. (The unit is outside the camera's frame in this take: see open point 9.) |
| 42.6 | Threat detect aur verify hone ke baad, | "Threat detect aur / *VERIFY* / hone ke baad," | The same take. |
| 44.9 | system automatic response initiate kar sakta hai. | "system / *AUTOMATIC* RESPONSE / initiate kar sakta hai." | The same take. |
| 47.8 | Aur ab dekhiye— Comodo responds. | "Aur ab dekhiye— / COMODO *RESPONDS.*" | The same take. The discharge is first seen on "responds" (49.5 s). |
| 50.5 | Suppression directly risk area par deploy hota hai. | "Suppression directly / *RISK AREA* PAR / deploy hota hai." | The same take: the mist over the fire. Within half a second no flame is visible on the pile, and the take runs on for four seconds more; a thin grey haze rises from the pile. |
| 54.3 | Aap real time mein dekh sakte ho | "Aap / *REAL TIME* MEIN / dekh sakte ho" | **The indoor test, one uncut take in real time** from 54.0 s: a box burning in the test container, the unit on the wall above it, tagged "Comodo". Label: REAL DEMO · INDOOR TEST · REAL TIME. |
| 55.9 | ki flame quickly knock down hoti hai. | "ki flame quickly / *KNOCK DOWN* / hoti hai." | The discharge is first seen at 56.0 s, one frame before "flame" is heard. The fire flares for under a second as the discharge hits it and is blown off the box. Shown as recorded. |
| 58.3 | Without waiting for someone to first open the door or reach for an extinguisher. | "Without waiting for someone / to first / *OPEN* THE DOOR / or reach for an extinguisher." | The same take runs on. A small flame is on the box top as this line starts and is out by 58.8 s (2.7 s after the discharge was first seen); the box stands with no flame on it for the rest of the take, to 62.9 s. A dip to black after "extinguisher". |
| 63.2 | Smell ignore karna easy hai. | "Smell ignore karna / *EASY* HAI." | Drawn. The same door, bolted. Thin smoke is back at its foot and a warm light flickers under it. |
| 65.2 | Lekin andar kya ho raha hai, woh jaanna zyada important hai. | "Lekin andar kya / ho raha hai, / woh jaanna zyada / *IMPORTANT* HAI." | On "Lekin andar" the wall and the door turn to glass again and the camera goes through: the wrap has caught, a small flame at its foot on the floor, the coil beside it. The gold viewfinder closes on the flame on "kya". A dip to black after "hai". |
| 69.2 | Comodo by The Fire Knight. | "*COMODO*" / "BY" / the logo | The name on "Comodo"; the shield on "by" and the wordmark on "The Fire Knight"; then "Because every second matters.", WhatsApp +91 79080 54311 and thefireknight.in. |

No product and no discharge is drawn anywhere in the reel. The unit and its mist are seen only in the
real footage and in the site's render.

## The stand-in voice

- **What it is.** Piper with the voice `hi_IN-rohan-medium`, a male Hindi voice, set a little quicker
  than its default (length scale 0.75). It runs on the machine this was built on: the script was not
  sent to any voice service, and no account or credits were used.
- **How it was made.** `scripts/vo_demo.py` reads the script one line at a time from a Devanagari
  spelling, with the English words spelt the way they are said. The spellings were chosen by test, three
  takes each: सम्वन for "someone", अरली for "early", क्वीकली for "quickly", सप्रैशन for "suppression"
  (with सप्रेशन an English ear hears "separation"). The voice's takes differ from run to run, so the weak
  lines were made several times and the take that read back best was kept. The file in the repository
  (`public/audio/vo-demo.wav`) is the set of takes the cue sheet was written from.
- **What was checked.** Every line of the finished file was transcribed back by two speech recognisers:
  one that writes what it hears sound by sound, and Whisper. All 188 words are there, in order. The
  starts of 21 words, spread over the reel, were checked by transcribing the sound up to the word and
  from the word on.
- **What could not be checked.** Nobody has listened to it yet. The tools used here read sound as
  numbers and as text. They cannot say whether the read sounds natural, whether a stress falls wrong, or
  whether "Comodo" is said the way the client says it. Someone has to listen before anything is decided
  on this voice.
- **Words to listen for.** The recognisers heard these loosely:

  | Line | Word | Heard as |
  |---|---|---|
  | Smell chali gayi, toh lagta hai problem solve ho gayi. | solve | "salo", "salv" |
  | Aur isi liye aaj hum sirf baat nahi karenge. | aaj | "aaz" |
  | Controlled ignition start hoti hai. | ignition start | run together |
  | Initially flame small hai. | flame small | "flem mal"; Whisper wrote "frame small" |
  | Threat detect aur verify hone ke baad… | Threat | "thread" |
  | Comodo responds. | responds | "respons" |
  | …flame quickly knock down hoti hai. | knock down | "nob-down" in one, "knocks down" in the other |
  | Without waiting for someone to first open the door or reach for an extinguisher. | the, extinguisher | "the" is clipped; "extinguisher" loose in one, exact in the other |
  | Smell ignore karna easy hai. | ignore | "ignod" in one, exact in the other |
  | Comodo by The Fire Knight. | Comodo, The | Whisper wrote "Commodore by the fire knight" |

## What was done to the footage

The two clips arrived as WhatsApp-size copies: the indoor one 848 x 478 (24.5 s), the outdoor one
752 x 480 (50.1 s). `scripts/demo_footage.py` cuts the four shots the reel plays; its header lists the
rules, and they are these:

- **Nothing is sped up, slowed, frozen, re-ordered inside a shot, generated or painted on.** A shot is one
  continuous piece of the clip at its recorded speed.
- **Cropped and enlarged.** Each shot is cropped to the reel's 4:3 window and enlarged to 820 x 616. In
  the outdoor shots the crop drifts slowly to follow the camera's own move. In the first half second of
  the lighter shot the camera is still swinging to its place, and the crop moves with it (39 pixels
  across and 22 down, in the clip's own pixels), so the unit sits where it comes to rest.
- **Mild clean-up, the same for every frame:** deblocking and a light denoise before enlarging, a light
  sharpen after. The outdoor clip, shot into full sun, also gets a small lift (contrast 1.07,
  saturation 1.10, gamma 0.96). No other colour change.
- **On the picture:** only the small "Comodo" name tag on the unit. The labels sit under the window.
- **Sound:** each clip's own sound plays under its shot, levelled and never covered. In both tests the
  discharge is heard before it can be seen, as recorded: 0.1 s before in the outdoor take, 0.3 s in the
  indoor one.
- **Left out on purpose:** the outdoor clip's first 0.95 s, which open on the charred remains of an
  earlier test with the unit not yet in the frame; the same clip from 5.4 s to 7.4 s, where the person
  lighting the test is seen from the shoulders up; and the top rows of that clip's first seconds, where
  a maker's mark shows on the person's shorts. Their legs, hands and phone, and a mark on a shoe, are in
  the lighter shot.
- **Order.** "The unit on test" (14.6 s) is from the end of the indoor clip, after that test's discharge.
  It is used as a look at the unit before the tests.
- **Longer shots for the slower voice.** Two shots now reach further back into the client's own clips:
  "the unit on test" to 20.60 s of the indoor clip (it started at 21.30 s) and the lighter shot to 0.95 s
  of the outdoor clip (it started at 1.45 s). No frame is held, slowed or repeated to fill time. The sync
  script stops if a voice would need that.

What this cut plays of each shot:

| Shot | From the clip | In the reel | Frames |
|---|---|---|---|
| The unit on test | indoor clip, 20.83 s to 24.43 s | 14.57 s to 18.17 s | 108 of the shot's 115 |
| The lighter | outdoor clip, 0.98 s to 5.28 s | 26.20 s to 30.50 s | 129 of 130 |
| The outdoor test | one take, from its frame 11 | 30.50 s to 54.03 s | 706: 19.0 s of fire before the mist is first seen, 4.5 s after |
| The indoor test | one take, from its first frame | 54.03 s to 62.90 s | 266 of 315: 2.0 s before the discharge is first seen, 6.9 s after |

## When the client's own take arrives

- Paste `VO_ELEVENLABS.txt`. "Comodo" as in the earlier takes.
- The take is used as recorded: nothing is cut and the speed is not changed. Its word times are measured
  as for the earlier reels (the pauses, a level profile of each phrase, every placement checked by
  transcription) and written into `src/demo/vo-demo.json` under the same cue names, and the recording
  goes to `public/audio/vo-demo.wav`. `scripts/demo_vo.sh` then writes the cue sheet, the sound and the
  mix, and the reel is rendered again. The scenes, the cuts into the two real takes and the sound all
  follow the sheet.
- Two places where the footage sets a limit, so a pause there helps:
  - The outdoor take has 19.4 s of fire before its discharge. The stand-in uses 19.0 s of it: from the
    cut into the take, just before "Controlled ignition…", to the word "responds". The estimate at the
    client's pace used 16.2 s. A read of those lines slower than the stand-in's moves the cut into the
    take to a later word; the sync script says so before anything is rendered.
  - The indoor take has 2.0 s of fire before its discharge. The stand-in says "Aap real time mein dekh
    sakte ho ki" in 1.8 s and the take opens in the pause before it, so all 2.0 s are used. A slower read
    of that line moves the cut into the take onto one of its words.
- A clear pause helps where the picture changes with the voice: before "Hum aapko Comodo…", before "Yeh
  hai Comodo", before "Controlled ignition…", before "Aur ab dekhiye—", before "Smell ignore karna easy
  hai." and before "Comodo by The Fire Knight."

## A shorter version (an offer, not built)

The figures here are at the client's own pace (the word model fitted to their last take), not the
stand-in's, which runs about a sixth longer. At the client's pace the script as it now stands (188 words)
is about 60 s of voice. The marks in the script end at 47 s. Two steps down, both counted and timed by
script with the same word model:

**Step 1: every beat kept.** 154 words, about 51 s of voice, a reel of about 53 s.

| Line now | Shorter |
|---|---|
| Aur isi liye aaj hum sirf baat nahi karenge. / Hum aapko Comodo ka real product demo dikhayenge. | Isi liye aaj sirf baat nahi karenge, Comodo ka real demo dikhayenge. |
| Ab dekhiye, jab controlled fire actually start hoti hai, system kaise respond karta hai. | (dropped: the next line and the footage say it) |
| Yahi woh stage hai jahan early detection sabse zyada matter karti hai. | Yahin early detection sabse zyada matter karti hai. |
| Comodo protected zone ko continuously monitor karta hai. | Comodo protected zone ko monitor karta hai. |
| Aap real time mein dekh sakte ho ki flame quickly knock down hoti hai. | Real time mein dekhiye, flame quickly knock down hoti hai. |
| Without waiting for someone to first open the door or reach for an extinguisher. | Without waiting for someone to open the door. |

All other lines stay as they are.

**Step 2: close to the 47 s marks.** 140 words, about 46 s of voice, a reel of about 48 s. Three more
lines go, all from the wait before the outdoor discharge, where the picture is the fire growing:
"Initially flame small hai.", "Comodo protected zone ko monitor karta hai." and "Aur ab dekhiye—".
"Threat detect aur verify hone ke baad, system automatic response initiate kar sakta hai." stays in
full, and so do the lines over the two discharges: the footage needs their time to show the result.

## Open points for the client

1. **The five rewritten lines are the build's wording**, in the client's sentence shapes. The smell, the
   store room, the mosquito coil and the bubble wrap are the build's choices: the client's script named an
   MCB and a cabinet. Any of them can change; only the drawn opening and closing scenes follow them.
2. **The Comodo does not sense a smell.** Its sensing is flame (infrared) and a fast rise in heat; it has
   no smoke or gas sensing. So the smell is the person's clue in this story, and nothing in the reel says
   or draws the unit noticing the smoulder: no unit is drawn in the store room, and the close shows a
   small flame, which is what the unit is made to see. A viewer may still read the hook as "the Comodo
   would have caught what I smelled". If that reading is a worry, the hook is the line to change.
3. **Did the unit activate by itself in both tests?** A thin wire runs to the unit in both clips. The
   lines over the footage say "automatic response". If either discharge was started by hand or from the
   app, that line should change or the label should say so.
4. **The original camera files.** These are WhatsApp-size copies, enlarged about 1.3 to 1.9 times. The
   camera's own files would be sharper in the same window.
5. **Length:** 72.5 s with the stand-in voice, and about 62 s expected with a take at the client's usual
   pace, against the script's 47 s marks. The shorter version above comes to about 53 s with every beat
   kept, or about 48 s with three more lines out.
6. **"jaana" is spelt "jaanna"** in the voice text and the caption.
7. **"or reach for an extinguisher."** Close to saying the unit stands in for an extinguisher. The
   products are fire suppression aids and support, not replace, an extinguisher. Both steps of the shorter
   version end the line at "door".
8. **Monitoring and "verify" are said, not shown.** The footage shows a fire and a discharge. Nothing in
   it shows the unit sensing or checking, and no sensing graphic was drawn over real footage.
9. **The outdoor take.** The unit is outside the camera's frame while the fire burns, the flames are pale
   in the sun, and the camera's own framing cuts part of the fire. The indoor take reads better.
10. **The indoor take.** The fire flares for under a second as the discharge hits it. A small flame then
    stays on the box top and is out 2.7 s after the discharge is first seen. All of it is shown as
    recorded, under the caption "ki flame quickly knock down hoti hai" and the first half second of
    "Without waiting for someone…".
11. **Two-word gold terms.** "RISK AREA", "REAL TIME" and "KNOCK DOWN" are each gold as one term. The
    house rule is one gold word per text group.
12. **No ask.** The script ends on the product's name, so the end frame carries the logo, the line, the
    WhatsApp number and the site, and nothing else.
13. **The cover** is the series recipe on the first line: the store room door ajar with smoke leaving
    the gap, and a gold lens on the coil behind it. It shows an ember, no flame and no product. A second
    cover built on a real frame of the test can be made if that is preferred.
14. **The voice.** A stand-in, for review (see "The stand-in voice"). The client's own take replaces it,
    and the reel is re-timed to it word by word. A second route, if wanted: the Envato voice tool that is
    connected to this workspace has Indian-accent voices ("Abhi", "Amanda"). This script is 1,116
    characters and needs 2 credits there; the account showed 1 on 23 Dec 2026. Nothing was generated
    there, and it would need the client's go-ahead in any case, because it spends their credits and sends
    the script to that service.
15. **One caption grouping changed with the voice:** "Aap / REAL TIME MEIN / dekh sakte ho", then "ki
    flame quickly / KNOCK DOWN / hoti hai." In the 62 s preview "ki" closed the first of the two.
