# "Agar ghar mein aag lagi, toh sabse pehle kya lekar bhagoge?" × The Protector

The client's own script, sent on 29 Dec 2026 with: "create a video on this script, make sure the visuals
are good." It is used word for word: the captions on screen are the script's words, line by line, and
`VO_ELEVENLABS.txt` is the same text, ready to paste.

| | |
|---|---|
| Viewer | Anyone with a home and an EMI |
| Product | The Protector (ceiling unit), named at 53% of the reel |
| Length | 187 words. Reel 66.5 s, timed to the client's second voiceover take of 29 Dec 2026 (63.7 s, `public/audio/vo-ghar.mp3`; the first take, 65.0 s, gave a 67.4 s reel) |
| The fire | A candle in a power cut; the breeze carries the curtain's edge to it. Nothing electrical is in that corner, because the Protector's agent is water-based |
| Composition | `GharEmi` (`src/ghar/`), cue sheet `timing.ts` written by `scripts/ghar_estimate.py` |
| Sound | `scripts/ghar_vo.sh` → `public/audio/ghar-mix-vo.wav` (the voice as recorded, bed and effects ducked under it, −14 LUFS). `scripts/ghar_mix.sh` is the bed alone |

## Picture, line by line

| Line | Picture |
|---|---|
| Agar ghar mein aag lagi, toh sabse pehle kya lekar bhagoge? | The living room, its curtain alight, and somebody running out with a laptop held to the chest. The poster frame (client's request, 29 Dec) |
| Laptop? Locker ki chaabi? Ya woh iPhone jiski EMI abhi bhi chal rahi hai? | A table from above in firelight: each thing lights on its word; push to the phone, the bank's EMI reminder drops on "EMI" |
| Mummy ko toh almari mein rakhe sone ki tension hogi. | The locker drawer: necklace, bangles |
| Papa ko ghar ke documents ki. | The file "Ghar ke documents" |
| Lekin ek second… aisi situation aaye hi kyun? | The run again; on "ek second" it stops and plays backwards: the runner goes back, the fire shrinks into the curtain, the room is as it was (client's request) |
| Saalon tak paise bachaye, kitni cheezein khareedne se pehle budget dekha. | Gullak (a coin goes in) and the budget diary writing itself |
| Ghar ki ek-ek cheez banane mein saal lage. | The living room: its things light one by one |
| Aur unhe khone mein kitna waqt lagega? | Firelight comes into the room |
| Fire extinguisher rakha hai? Achhi baat hai. | The extinguisher on the wall, a tick |
| Lekin jab tak aapko aag ka pata chalega, tab tak kya-kya jal chuka hoga? | The candle and the curtain: it catches on "aag", the fire climbs towards the family photos, nobody there |
| Yahin kaam aata hai The Protector. | The real render on a studio card |
| Aag detect karte hi phone par instant alert bhejta hai, | Gold viewfinder locks on the flame; the phone's alert drops on "alert" |
| suppression se pehle insurance evidence ke liye photo capture karta hai | Flash, "Image captured" card |
| aur automatically fire suppression activate kar sakta hai. | Siren and light, then mist onto the curtain; flames knocked down, steam |
| Ghar par nahi ho? Phone se live system status check karo, aur zaroorat padne par remotely activate bhi kar sakte ho. | The locked flat door; the phone's unit screen, the button pressed on "activate" |
| Emergency mein aapka kaam safely bahar nikalna hai, samaan bachana nahi. | The table again: a door's light falls across it, the things stay in the dark |
| Ghar ki EMI khatam hone mein saal lagte hain. Agar EMI khatam hone se pehle ghar hi khatam ho jaye toh? | The phone with the home-loan reminder; the firelight returns on "se pehle". The second sentence is the client's change of 29 Dec (it was "Aag EMI khatam hone ka intezaar nahi karti.") |
| The Fire Knight. | Logo, tagline, WhatsApp, site |

## To confirm with the client
- "instant alert" is the script's wording. The brochure lists alerts by app, SMS and email but states no response time.
- The phone screens (bank reminder, alert, unit screen) are illustrative; no real app is copied.

## The voiceover sync
The take in use (the second) says the script word for word (29 phrases). `scripts/ghar_vo_list.py` writes each phrase with a
time per word, `scripts/ghar_vo_words.py` maps them to the script's 187 words (`src/ghar/vo-ghar.json`),
and `scripts/ghar_vo.sh` writes `timing.ts` from that file, rebuilds the bed on the new times and mixes
the voice on top. The word times are the speech model's placement (good to about a tenth of a second),
with the first word of every phrase on the phrase's own start; none was corrected by hand.
For a new take: replace the recording, run the list, write `MAP` again, run `scripts/ghar_vo.sh`, re-render.
