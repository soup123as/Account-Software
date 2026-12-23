# The Comodo real-demo reel: the script, as the video shows it

The client's script of 17 Dec 2026, built round the two real demo clips sent with it. On 21 Dec 2026 its
opening and closing lines were rewritten for a small store room in place of an electrical cabinet (the
choice made after the first cut: "Rewrite MCB lines"). On 23 Dec 2026 the client asked for the voiceover
of the video, which went out as text and as a cut with a stand-in machine voice, and then sent their own
ElevenLabs take of that text ("put this voiceover in the video and share the updated video draft"). The
reel is now timed, word by word, to that take. Every caption on screen is one of the lines below, word
for word, and the take says them word for word. `VO_ELEVENLABS.txt` is the same text (188 words).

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

The client's take of 23 Dec reads the five lines as rewritten.

Earlier cuts in the repository: the first cut, with the MCB lines and the distribution board, at commit
`10d6ef9`; the store-room preview without a voice (62 s, 21 Dec) at `9c3a367`; the store-room cut with
the stand-in voice (72.5 s, 23 Dec) at `4fbdc9e`.

## Where this cut stands

- **A draft with the client's own voice.** The reel is `ComodoDemo` (`src/demo/ComodoDemo.tsx`),
  **70.13 s** (2104 frames). The voice is the client's ElevenLabs take of 23 Dec 2026
  (`public/audio/vo-demo.mp3`, 68.36 s), used as recorded: no word and no pause is taken out or
  shortened, and its speed is not changed. 0.08 s of silence stand before it, and the logo holds for
  1.9 s after the last word.
- **The take, measured.** 188 words in 26 phrases. From the first word to the end of the last it is
  68.1 s: 55.7 s of speech (3.4 words a second while speaking) and 12.4 s in 25 pauses of 0.20 to
  0.68 s. It arrived at -18.4 LUFS with a true peak of -1.6 dB.
- **The timing is the take's.** `scripts/vo_demo_words.py` holds the start of every word, measured on
  the recording, and writes `src/demo/vo-demo.json`. `scripts/demo_vo_sync.py` writes the cue sheet
  (`src/demo/timing.ts`) from it: one cue per spoken word, 188 in all. The picture moved to the voice.
  The section "The client's take" says how the word starts were found and what was checked.
- **Why it is 70 s and not the "about 62 s" said with the stand-in cut.** That figure was the estimate
  made before any voice existed, at the pace of the client's last take ("Do baar"): 49.7 s of speech
  and 10.5 s of pauses for this script. This take speaks a little slower (5.7 syllables a second where
  the estimate had 6.4) and pauses longer: 55.7 s of speech and 12.4 s of pauses. The forecast was
  wrong by 8 s, and the hand-over says so.
- **A shorter reel from this same take (an offer, not built).** Only the pauses can be shortened without
  touching the voice. Shortened in proportion, so that the long pauses stay the longest: at 80% the
  reel is 67.7 s, at 70% 66.4 s, at 60% 65.2 s, at 50% 63.9 s. At 60% the shortest pause is 0.12 s and
  the longest 0.41 s; below that the read starts to sound pressed. With no pauses at all the speech,
  the lead and the logo hold come to 57.7 s, so nothing under about 64 s is honest with this take. A
  shorter script needs a new take (see "A shorter version").
- **What moved in the picture.** No scene was redesigned. Against the stand-in cut:
  - The lighter shot is cut in between "jab" and "controlled" (it was just before "jab"). From "jab"
    to the cut into the outdoor take this voice needs 133 frames and the lighter shot has 130.
  - The product card stays for 7.2 s (it was 8.0 s).
  - "The unit on test" starts four frames later in the indoor clip. The unit is in the frame, with its
    name tag, from 16.7 s, as "product demo" is said.
  - The outdoor take starts 13 frames later in itself (18.6 s of fire before the mist, where the
    stand-in had 19.0 s) and the indoor take 5 frames later (1.8 s before the discharge).
  - One caption is grouped differently: "Aap / REAL TIME MEIN / dekh sakte ho ki flame", then "quickly /
    KNOCK DOWN / hoti hai." The take says "dekh sakte ho ki flame" without a break: "ki" starts seven
    frames after "ho", and a caption needs eight to leave. So the caption changes after "flame": the
    fire starts to flare under the discharge on the frame after that word is heard.
    `scripts/demo_vo_sync.py` now checks every caption line this way and stops if a line would start
    to leave before its own last word has been heard.
  - The "Mosquito coil" viewfinder starts 45 frames into the camera's move through the door (it was
    35), on "ho raha ho toh?". Measured on full-size frames, its lower corners sat under the safe area
    for its first five frames in the two earlier store-room cuts (by up to 78 pixels). It is now inside
    from its first frame.
- **The real footage is not altered** beyond what the section "What was done to the footage" lists. Each
  test is one uncut take at its recorded speed. The cut into a take is placed so that one frame of the
  take falls on the word that names what it shows: outdoors the frame the mist enters the picture, on
  "responds"; indoors the last frame before the fire flares under the discharge, on "flame" in "ki flame
  quickly knock down hoti hai". Read frame by frame from the delivered file:
  - Outdoors the mist is first in the picture on frame 1453 (48.43 s), the frame "responds" is heard
    on. Its sound starts 0.1 s earlier, on the last syllable of "Comodo". The unit is outside the
    camera's frame in this take, so the mist is seen only as it reaches the fire.
  - Indoors the unit is in the picture. Its sound starts on frame 1618 (53.93 s) and the spray shows at
    the nozzle from frame 1620 (54.00 s), as "ho" ends. "flame" is heard on frame 1627 (54.23 s) and
    the fire starts to flare on frame 1628. The earlier notes called frame 1627's place in the take
    "the frame the discharge is first seen on"; that was read on the whole picture. The spray at the
    nozzle is small and was found on an enlargement, a quarter of a second earlier.
- **Sound:** `scripts/demo_vo.sh` runs the sync, writes the sound from the same cue sheet
  (`scripts/sound_demo.py`) and mixes three layers: the voice on top (one gain, 4.5 dB); the music and
  the drawn scenes' effects 10 dB down, dipping further under the voice; and the two clips' own sound at
  the level it had in the 62 s preview. The clips' sound is not dipped under the voice, because each
  discharge starts under the word that names it. Nobody speaks in the clips' own sound (of two speech
  recognisers, one returned nothing for the four shots and the other only descriptions of sounds). The
  mix (`public/audio/demo-mix-vo.wav`) reads -14.0 LUFS with a true peak of -1.6 dB.
  `scripts/demo_deliver.sh` makes the delivery file from the render and encodes its sound from that mix:
  the delivered file measures -14.0 LUFS with a true peak of -2.3 dB. The limiter holds the voice's
  loudest syllables back by up to 3.2 dB (1.8 s of the take in all), and 0.1 s of the reel by more than
  3 dB. Its two deepest moments are the clips' own sound: the lighter's flint at 27.4 s (6.7 dB for
  10 ms) and the pop of the outdoor discharge at 48.4 s (up to 4.9 dB over 30 ms, with the last
  syllable of "Comodo" on top of it).
- **The balance, measured and not heard** (`LAYERS=<dir> scripts/demo_vo.sh`, then
  `scripts/mix_balance.py`). Read as level, in tenths of a second, while the voice speaks: the voice is 17 to 32 dB above the music in the drawn scenes (the middle value of each scene)
  and 12 to 15 dB above the clips' own sound in the four footage shots. At the two discharges the
  clip's sound is as loud as the voice for a fraction of a second. Outdoors the pop lands on the last
  syllable of "Comodo" at the same level, and the vowels of "responds" are 5 to 13 dB above the hiss.
  Indoors the hiss is at its loudest from 54.1 s to 54.3 s: "ki" is 3 to 6 dB under it, the first
  sounds of "flame" are covered, and the vowel of "flame" is 1 to 5 dB above it. The captions carry
  both words. Whether that reads as impact or as a covered word is for the client's ear.
- **Delivered** as `out/TheFireKnight_Comodo_RealDemo_StoreRoom_VO_draft_70s.mp4` (1080 x 1920, 30 fps).
  The cover is unchanged (`out/TheFireKnight_Comodo_RealDemo_StoreRoom_Thumbnail.jpg`). Checked on the
  encoded file with `scripts/vo_verify.py`: 2104 frames and 70.13 s of picture and of sound; the sound
  sits 0 ms from the mix (correlation 1.000); of the 188 words, 14 are the opening caption, complete on
  the first frame, and 5 are the name and the logo of the end frame, and each of the other 169 shows
  its text arriving 0 to 4 frames before the word is heard (93 on the frame itself), none after. Also
  read: a sheet of the frames either side of every cut, strips of the three dips to black, the whole
  reel at 1.5 frames a second, and both real takes frame by frame with enlargements of the unit, the
  pile and the box (`scripts/frame_zoom.py`).
- **The stand-in cut is kept.** Its voice and word times are `public/audio/vo-demo-standin.wav` and
  `src/demo/vo-demo-standin.json`, and `VO=public/audio/vo-demo-standin.wav
  JSON=src/demo/vo-demo-standin.json VG=3.5 scripts/demo_vo.sh` writes that cut's sheet and mix again.
  It was a machine voice (Piper, `hi_IN-rohan-medium`), for review only: whether its training data's
  licence allows commercial use was never checked. Its notes are in this file at commit `4fbdc9e`.
- **The same timeline without the voice** is `scripts/demo_mix.sh` (`public/audio/demo-mix.wav`, built
  again for this cue sheet: -14.0 LUFS, true peak -1.7 dB, at a mastering gain of 9.3 dB).
  `python3 scripts/demo_estimate.py` writes the 62 s estimate sheet back.
- **Final only when the client says "final".**

## Line by line: what is on screen as each line is said

Times are where each line starts in the reel, in seconds, as the take says it. Captions are in quotes;
CAPITALS are the big Anton line, and the gold word is marked with *asterisks*. The real footage plays in
one fixed window in the lower half of the frame, with a small label under it.

| Time | Line | Caption | Picture |
|---|---|---|---|
| 0.1 | Jalne ki smell aayi, aapne ignore ki… par smell aayi kahan se, kabhi socha? | "Jalne ki smell aayi, / aapne ignore ki… / par smell aayi / *KAHAN* SE, / kabhi socha?" (already complete on the first frame) | Drawn. The door of a shop's store room at night, in one pool of light, standing ajar: thin smoke leaves the gap, and low in the gap something glows faintly on the floor of the room. On "ignore" the door is pushed shut; thin threads of smoke still seep round its edge. On "par smell aayi kahan se" the camera goes in on the door. |
| 5.7 | Smell chali gayi, toh lagta hai problem solve ho gayi. | "Smell chali gayi, / toh lagta hai / PROBLEM *SOLVE* / ho gayi." | The last threads of smoke thin out and are gone as "Smell chali gayi" is said. The bolt is shot across and lands on "solve"; a gold tick lands on the door. |
| 8.9 | But agar issue store room ke andar abhi bhi build ho raha ho toh? | "But agar issue store room / KE *ANDAR* / abhi bhi build / ho raha ho toh?" | On "ke andar" the wall and the door turn to glass and the camera goes through to the floor of the room: a mosquito coil on its stand, its ember under the corner of a sheet of bubble wrap that hangs down from the parcels. A gold viewfinder closes on it as "ho raha ho toh?" is said, tagged "Mosquito coil". The wrap browns and the smoke thickens. Nothing flames. |
| 12.5 | Aur isi liye aaj hum sirf baat nahi karenge. | "Aur isi liye aaj hum / SIRF *BAAT* NAHI / karenge." | The same shot, held on the coil; the smoulder grows. A dip to black after "karenge". |
| 15.1 | Hum aapko Comodo ka real product demo dikhayenge. | "Hum aapko Comodo ka / *REAL* PRODUCT DEMO / dikhayenge." | **Real footage** (the indoor clip), from 14.9 s: the wall of the test container and the top of the test box, then the camera tilts up to the unit on the wall. The unit is in the frame from 16.7 s, as "product demo" is said, with a small name tag, "Comodo". Label: REAL DEMO · THE UNIT ON TEST. |
| 18.4 | Yeh hai Comodo — enclosed, high-value spaces ke liye | "Yeh hai / *COMODO* — / enclosed, high-value / spaces ke liye" | The product render from the site on a light studio card, in the same window, from 18.3 s. Label: THE COMODO · FIRE SUPPRESSION AID. |
| 21.9 | automatic fire detection and suppression system. | "automatic fire detection / AND *SUPPRESSION* / system." | The same card. |
| 24.9 | Ab dekhiye, jab controlled fire actually start hoti hai, | "Ab dekhiye, jab / controlled fire / ACTUALLY *START* / hoti hai," | "Ab dekhiye, jab" is said over the card. **Real footage** (the outdoor clip) is cut in at 25.6 s, as "controlled" starts: the test fire is lit by hand with a lighter; the unit stands at the right, tagged "Comodo". Label: REAL DEMO · OUTDOOR TEST. |
| 28.1 | system kaise respond karta hai. | "system kaise / *RESPOND* / karta hai." | The same shot. |
| 30.1 | Controlled ignition start hoti hai. | "Controlled / *IGNITION* / start hoti hai." | **The outdoor test, one uncut take in real time** from 29.8 s to 52.4 s. The pile has just caught; small flames. Label: REAL DEMO · OUTDOOR TEST · REAL TIME. |
| 32.2 | Initially flame small hai. | "Initially flame / *SMALL* HAI." | The same take. |
| 34.1 | Yahi woh stage hai jahan early detection sabse zyada matter karti hai. | "Yahi woh stage hai jahan / *EARLY* DETECTION / sabse zyada matter / karti hai." | The same take. The fire grows. |
| 38.3 | Comodo protected zone ko continuously monitor karta hai. | "Comodo protected zone ko / continuously / *MONITOR* / karta hai." | The same take. (The unit is outside the camera's frame in this take: see open point 9.) |
| 41.6 | Threat detect aur verify hone ke baad, | "Threat detect aur / *VERIFY* / hone ke baad," | The same take. |
| 43.9 | system automatic response initiate kar sakta hai. | "system / *AUTOMATIC* RESPONSE / initiate kar sakta hai." | The same take. |
| 46.9 | Aur ab dekhiye— Comodo responds. | "Aur ab dekhiye— / COMODO *RESPONDS.*" | The same take. The discharge is heard from 48.3 s and the mist enters the picture at 48.43 s, on the frame "responds" is heard. |
| 49.6 | Suppression directly risk area par deploy hota hai. | "Suppression directly / *RISK AREA* PAR / deploy hota hai." | The same take: the mist over the fire. Within half a second no flame shows on the pile. A small orange glow then shows at the pile's lower left edge at 49.4 s and again from 49.9 s to 50.1 s, and on the upright stick until 50.6 s. From 50.7 s to the cut at 52.4 s nothing glows: the pile is charred and grey smoke rises. |
| 52.6 | Aap real time mein dekh sakte ho ki flame | "Aap / *REAL TIME* MEIN / dekh sakte ho ki flame" | **The indoor test, one uncut take in real time** from 52.4 s: a box burning in the test container, the unit on the wall above it, tagged "Comodo". Label: REAL DEMO · INDOOR TEST · REAL TIME. The discharge is heard from 53.9 s and the spray shows at the unit's nozzle from 54.0 s, as "ho" ends. The fire starts to flare on the frame after "flame" is heard (54.23 s). |
| 54.7 | quickly knock down hoti hai. | "quickly / *KNOCK DOWN* / hoti hai." | The fire flares for about a second as the discharge hits it: it is at its largest at 54.5 s, lifts off the box, and by 55.3 s only a small flame is left on the box top. Shown as recorded. |
| 56.3 | Without waiting for someone to first open the door or reach for an extinguisher. | "Without waiting for someone / to first / *OPEN* THE DOOR / or reach for an extinguisher." | The same take runs on. The small flame on the box top flickers up again between 55.5 s and 56.7 s (at its largest about a third as tall as the fire before the discharge) and is last seen at 56.9 s, 2.9 s after the spray starts. From 57.0 s to the end of the take nothing burns; dark marks are left on the box top. A dip to black after "extinguisher". |
| 60.5 | Smell ignore karna easy hai. | "Smell ignore karna / *EASY* HAI." | Drawn. The same door, bolted. Thin smoke is back at its foot and a warm light flickers under it. |
| 62.4 | Lekin andar kya ho raha hai, woh jaanna zyada important hai. | "Lekin andar kya / ho raha hai, / woh jaanna zyada / *IMPORTANT* HAI." | On "Lekin andar" the wall and the door turn to glass again and the camera goes through: the wrap has caught, a small flame at its foot on the floor, the coil beside it. The gold viewfinder closes on the flame on "kya". A dip to black after "hai". |
| 66.4 | Comodo by The Fire Knight. | "*COMODO*" / "BY" / the logo | The name on "Comodo"; the shield on "by" and the wordmark on "The Fire Knight"; then "Because every second matters.", WhatsApp +91 79080 54311 and thefireknight.in. |

The take says "Aap real time mein dekh sakte ho ki flame quickly knock down hoti hai." as one sentence;
the table splits it where the caption changes.

No product and no discharge is drawn anywhere in the reel. The unit and its mist are seen only in the
real footage and in the site's render.

## The client's take: how its words were timed, and what was checked

- **Used as recorded.** The file is the upload, byte for byte. The mix puts 0.08 s of silence before it
  (the take starts on its first word), runs a 70 Hz high-pass and one gain over it, and nothing else.
- **The words.** A character-level speech model (the Omnilingual CTC model of sherpa-onnx, run here)
  wrote each of the 26 phrases out with a time for every character. The words are the script's 188, in
  order.
- **The word starts.** The model's times are a first placement, good to about a tenth of a second. Every
  one of the 188 was then read on the sound itself: a strip of level and hiss in 10 ms steps round the
  cue, and the formants where the level says nothing. 55 cues were more than about 15 ms late or 70 ms
  early and were set by hand (the list, with what was read for each, is `FIX` in
  `scripts/vo_demo_words.py`). The rule throughout: a caption may lead its word a little and must never
  trail it.
- **The check.** Every phrase was cut at each word time and both halves transcribed: the first must end
  with the word before, the second must begin with the word. No word start was contradicted. Seventeen
  soft spots (words that run into their neighbours, such as "karta hai", "ho raha ho" and "aur ab")
  were probed again on the formants and stayed where they were.
- **What could not be checked.** Nobody here has listened to the reel. The tools read sound as numbers
  and as text. They can say where a word starts; they cannot say how the read sounds over the music, or
  whether the balance of voice, music and the clips' own sound is to the client's taste. The levels were
  measured in its place ("The balance" in the section above).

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
  discharge is heard before it can be seen, as recorded. Outdoors the mist enters the picture 0.1 s
  after its sound starts. Indoors the spray shows at the nozzle two frames (0.07 s) after its sound
  starts, and the fire reacts 0.3 s after the sound starts. (The earlier notes gave 0.3 s for the
  indoor take: that was measured to the fire's reaction, before the nozzle was read on an enlargement.)
- **Left out on purpose:** the outdoor clip's first 0.95 s, which open on the charred remains of an
  earlier test with the unit not yet in the frame; the same clip from 5.4 s to 7.4 s, where the person
  lighting the test is seen from the shoulders up; and the top rows of that clip's first seconds, where
  a maker's mark shows on the person's shorts. Their legs, hands and phone, and a mark on a shoe, are in
  the lighter shot.
- **Order.** "The unit on test" (14.9 s) is from the end of the indoor clip, after that test's discharge.
  It is used as a look at the unit before the tests.
- **How much of a shot a voice gets.** The shots are cut as long as the clips allow ("the unit on test"
  from 20.60 s of the indoor clip, the lighter from 0.95 s of the outdoor clip), and each voice uses
  what its own timing needs. No frame is held, slowed or repeated to fill time. The sync script stops if
  a voice would need that.

What this cut plays of each shot:

| Shot | From the clip | In the reel | Frames |
|---|---|---|---|
| The unit on test | indoor clip, 20.97 s to 24.43 s | 14.87 s to 18.33 s | 104 of the shot's 115 |
| The lighter | outdoor clip, 1.02 s to 5.28 s | 25.57 s to 29.83 s | 128 of 130 |
| The outdoor test | one take, from its frame 24 | 29.83 s to 52.40 s | 677: 18.6 s of fire before the mist is first seen, 4.0 s after |
| The indoor test | one take, from its frame 5 | 52.40 s to 60.20 s | 234 of 315: 1.6 s of fire before the spray shows at the nozzle and 1.9 s before the fire flares; 5.9 s after the flare starts |

## If another take comes

- Paste `VO_ELEVENLABS.txt`, or the changed text.
- The recording replaces `public/audio/vo-demo.mp3`. Its word times are measured again from nothing
  (`scripts/vo_demo_words.py`: `--list` for its phrases, then every cue read on the sound, then
  `--check`, then `--write`). `scripts/demo_vo.sh` then writes the cue sheet, the sound and the mix; set
  its voice gain until the mix reads -14 LUFS. The scenes, the cuts into the two real takes and the sound
  all follow the sheet. Look at frame sheets of every scene before rendering.
- Three places where the footage sets a limit, so a pause there helps:
  - The outdoor take has 19.4 s of fire before its discharge. This take uses 18.6 s of it: from the cut
    into the take, just before "Controlled ignition…", to the word "responds". A slower read of those
    lines moves the cut into the take to a later word; the sync script says so before anything is
    rendered.
  - The indoor take has 2.0 s of fire before the frame its cut is keyed to (its frame 60, the last
    before the fire flares; the spray shows at the nozzle from its frame 53). This take says "Aap real
    time mein dekh sakte ho ki" in 1.6 s and the take opens in the pause before it, so 1.8 s are used.
    A slower read of that line moves the cut into the take onto one of its words.
  - The lighter shot is 4.3 s long. In this take "jab controlled fire actually start hoti hai, system
    kaise respond karta hai." and the pause after it take 4.4 s, so the shot comes in just after "jab".
- A clear pause helps where the picture changes with the voice: before "Hum aapko Comodo…", before "Yeh
  hai Comodo", before "Controlled ignition…", before "Aur ab dekhiye—", before "Smell ignore karna easy
  hai." and before "Comodo by The Fire Knight." This take has all six (0.42 to 0.68 s).

## A shorter version (an offer, not built)

A shorter script needs a new take. The script as it stands is 188 words; the marks in the client's
script end at 47 s. Two steps down, both counted by script. The first figure is at the pace the 62 s
estimate assumed; the second is that figure scaled by how much longer this take ran than the estimate
(68.1 s against 60.2 s).

**Step 1: every beat kept.** 154 words: about 51 s of voice in the estimate, about 58 s at this take's
pace, a reel of about 60 s.

| Line now | Shorter |
|---|---|
| Aur isi liye aaj hum sirf baat nahi karenge. / Hum aapko Comodo ka real product demo dikhayenge. | Isi liye aaj sirf baat nahi karenge, Comodo ka real demo dikhayenge. |
| Ab dekhiye, jab controlled fire actually start hoti hai, system kaise respond karta hai. | (dropped: the next line and the footage say it) |
| Yahi woh stage hai jahan early detection sabse zyada matter karti hai. | Yahin early detection sabse zyada matter karti hai. |
| Comodo protected zone ko continuously monitor karta hai. | Comodo protected zone ko monitor karta hai. |
| Aap real time mein dekh sakte ho ki flame quickly knock down hoti hai. | Real time mein dekhiye, flame quickly knock down hoti hai. |
| Without waiting for someone to first open the door or reach for an extinguisher. | Without waiting for someone to open the door. |

All other lines stay as they are.

**Step 2: close to the 47 s marks.** 140 words: about 46 s of voice in the estimate, about 52 s at this
take's pace, a reel of about 54 s. Three more lines go, all from the wait before the outdoor discharge,
where the picture is the fire growing: "Initially flame small hai.", "Comodo protected zone ko monitor
karta hai." and "Aur ab dekhiye—". "Threat detect aur verify hone ke baad, system automatic response
initiate kar sakta hai." stays in full, and so do the lines over the two discharges: the footage needs
their time to show the result.

## Open points for the client

1. **The five rewritten lines** are the build's wording, in the client's sentence shapes, and the take
   reads them as written. The smell, the store room, the mosquito coil and the bubble wrap are the
   build's choices: the client's script named an MCB and a cabinet. Any of them can change; only the
   drawn opening and closing scenes follow them.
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
5. **Length:** 70.1 s with this take, against the script's 47 s marks and the 62 s said earlier. From
   this same take, with its pauses shortened to 60%: 65.2 s. With a new take of the shorter script:
   about 60 s with every beat kept, or about 54 s with three more lines out.
6. **"jaana" is spelt "jaanna"** in the voice text and the caption.
7. **"or reach for an extinguisher."** Close to saying the unit stands in for an extinguisher. The
   products are fire suppression aids and support, not replace, an extinguisher. Both steps of the shorter
   version end the line at "door".
8. **Monitoring and "verify" are said, not shown.** The footage shows a fire and a discharge. Nothing in
   it shows the unit sensing or checking, and no sensing graphic was drawn over real footage.
9. **The outdoor take.** The unit is outside the camera's frame while the fire burns, the flames are pale
   in the sun, and the camera's own framing cuts part of the fire. The indoor take reads better. After
   the mist, a small orange glow shows at the pile's edge and on the upright stick for about two
   seconds (until 50.6 s). It is a few dozen pixels of an enlarged copy: whether it is flame or ember
   cannot be told from this file. The notes of the earlier cuts said no flame was visible within half a
   second and left the glow out; they were read without enlarging.
10. **The indoor take.** The fire flares for about a second as the discharge hits it. A small flame is
    then left on the box top, flickers up again and is last seen at 56.9 s: 2.9 s after the spray
    starts and 2.7 s after the word "flame". The last 3.2 s of the take show the box with nothing
    burning. All of it is shown as recorded, under the captions "…dekh sakte ho ki flame" and "quickly
    knock down hoti hai" and the start of "Without waiting for someone…". The caption "quickly KNOCK
    DOWN hoti hai." stands from 54.7 s to about 56.2 s, so it is on screen while the small flame is
    still on the box.
11. **Two-word gold terms.** "RISK AREA", "REAL TIME" and "KNOCK DOWN" are each gold as one term. The
    house rule is one gold word per text group.
12. **No ask.** The script ends on the product's name, so the end frame carries the logo, the line, the
    WhatsApp number and the site, and nothing else.
13. **The cover** is the series recipe on the first line: the store room door ajar with smoke leaving
    the gap, and a gold lens on the coil behind it. It shows an ember, no flame and no product. A second
    cover built on a real frame of the test can be made if that is preferred.
14. **The voice** is the client's own take, as recorded. Nobody here has listened to the reel (see "The
    client's take"): the balance of voice, music and the clips' own sound is for the client's ear. The
    one place the levels point at is 54.1 s to 54.4 s, where the indoor discharge is louder than "ki"
    and the start of "flame" (see "The balance" above). Its sound can be taken down there if wanted.
15. **One caption follows the voice, not the grammar:** "Aap / REAL TIME MEIN / dekh sakte ho ki flame",
    then "quickly / KNOCK DOWN / hoti hai." The break after "flame" is where this take leaves room for
    it. A short pause after "dekh sakte ho" in a later take would put the break there.
