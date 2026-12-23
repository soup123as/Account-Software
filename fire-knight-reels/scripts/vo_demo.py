"""Comodo real-demo reel: a STAND-IN voiceover from a local open-source Hindi voice (Piper), with the start
and end of every spoken word.

usage: python3 scripts/vo_demo.py <piper model.onnx> <work dir> [--ls 0.75] [--retake 3,17 [--takes 4]] [--use 3:2,17:4]
writes public/audio/vo-demo-standin.wav (48 kHz mono) and src/demo/vo-demo-standin.json (every word, in
seconds of that file). scripts/demo_vo_sync.py writes the reel's cue sheet from a json like it, and
scripts/demo_vo.sh mixes.

The client's own take arrived on 23 Dec 2026 (public/audio/vo-demo.mp3, word times in src/demo/vo-demo.json,
measured by scripts/vo_demo_words.py) and the reel is cut to it. This script and its two files are kept so
the stand-in cut can be rebuilt: VO=public/audio/vo-demo-standin.wav JSON=src/demo/vo-demo-standin.json
VG=3.5 scripts/demo_vo.sh

The voice is `hi_IN-rohan-medium` (the sherpa-onnx `tts-models` release, vits-piper-hi_IN-rohan-medium),
the voice of scripts/vo_call.py. It was a stand-in until the client's own take arrived: its dataset licence
(IIT Madras IndicTTS) is not verified for commercial use.

What is different from vo_call.py:
  * one line of the script at a time, through Piper's Python API with `include_alignments`, which returns
    how many samples the model gave each phoneme. A word's start is the start of its first phoneme, so the
    cue sheet gets one cue per word without a forced aligner (the word count of every line is asserted);
  * the pace is set inside the model (`length_scale`, 0.75 = about 3 words a second). Nothing is stretched,
    cut or re-timed afterwards: a line is trimmed to its speech, levelled, and laid out with the pause that
    follows it in LINES;
  * Piper's takes differ from run to run (it adds noise), and at this pace one take in three swallows a
    consonant. A line's take is kept in <work dir> and reused. `--retake 15,20 --takes 4` makes four new
    takes of those lines (line-15.take1.wav ... to transcribe back), and `--use 15:2,20:4` keeps the ones
    that read best. The wav in the repository is the set of takes the cue sheet was written from.

Spelling for the voice (Devanagari, one written word per scripted word). Each of these was chosen from
three takes per spelling, transcribed back with a literal (CTC) recogniser:
  * "…" is not a pause for the phonemiser: a comma is ("ignore ki, par").
  * English words are spelt as they are said, without the vowels Hindi spelling would add: सम्वन not समवन
    ("someone"), इक्स्टिंग्विशर ("extinguisher"), प्रॉडक्ट, इश्यू, इनिशली, इन्क्लोज़्ड, स्पेसिज़.
  * अरली, not अर्ली: the conjunct loses its r ("ali detection", three takes of three).
  * क्वीकली, not क्विकली: the short vowel collapses ("kokli").
  * डिरेक्ट्ली, not डायरेक्ट्ली: the diphthong collapses ("darkli").
  * नाइठ, not नाइट: a final ट is not released ("fire nai"); the aspirate is heard as the t of "Knight".
  * सप्रैशन, not सप्रेशन: with the long e an English ear hears "separation" (Whisper, eight takes of eight);
    with ऐ it hears "suppression" (eight of eight).
"""
import argparse
import json
import os
import subprocess
import warnings

import numpy as np
import soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("model")
ap.add_argument("work")
ap.add_argument("--ls", type=float, default=0.75)  # Piper's length_scale: smaller is faster
ap.add_argument("--retake", default="")  # line numbers to synthesise again, e.g. 3,17
ap.add_argument("--takes", type=int, default=1)  # how many new takes of each --retake line (the first is used until --use)
ap.add_argument("--use", default="")  # line:take pairs to keep, e.g. 3:2,17:4
A = ap.parse_args()
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SR = 48000
LEAD = 0.10  # the first word starts here
RMS = 0.075  # every line is levelled to this before the file is normalised
PUNCT = set("—…,.?!।;:")

# scene, the line as scripted, Devanagari for the voice, one cue per spoken word ("-" = no cue of its own),
# pause after the line's last word (seconds). The cue names are the ones src/demo/scenes.tsx reads.
LINES = [
    ("hook", "Jalne ki smell aayi, aapne ignore ki… par smell aayi kahan se, kabhi socha?",
     "जलने की स्मेल आई, आपने इग्नोर की, पर स्मेल आई कहाँ से, कभी सोचा?",
     "jalne jalneKi smell aayi aapne ignore ki par smell2 aayi2 kahan se kabhi socha", 0.50),
    ("solved", "Smell chali gayi, toh lagta hai problem solve ho gayi.",
     "स्मेल चली गई, तो लगता है प्रॉब्लम सॉल्व हो गई।",
     "smell3 chali gayi toh lagta lagtaHai problem solve solveHo solveGayi", 0.45),
    ("inside", "But agar issue store room ke andar abhi bhi build ho raha ho toh?",
     "बट अगर इश्यू स्टोर रूम के अंदर अभी भी बिल्ड हो रहा हो तो?",
     "but agar issue store room ke andar abhi bhi build buildHo raha rahaHo rahaToh", 0.50),
    ("talk", "Aur isi liye aaj hum sirf baat nahi karenge.",
     "और इसी लिए आज हम सिर्फ़ बात नहीं करेंगे।",
     "aur isi liye aaj hum sirf baat nahi karenge", 0.50),
    ("intro", "Hum aapko Comodo ka real product demo dikhayenge.",
     "हम आपको कोमोडो का रियल प्रॉडक्ट डेमो दिखाएँगे।",
     "hum2 aapko comodo ka real product demo dikhayenge", 0.40),
    ("product", "Yeh hai Comodo — enclosed, high-value spaces ke liye automatic fire detection and suppression system.",
     "यह है कोमोडो — इन्क्लोज़्ड, हाई-वैल्यू स्पेसिज़ के लिए ऑटोमैटिक फ़ायर डिटेक्शन ऐंड सप्रैशन सिस्टम।",
     "yeh yehHai comodo2 enclosed high spaces keLiye liye2 automatic fire detection and suppression system", 0.42),
    ("setup", "Ab dekhiye, jab controlled fire actually start hoti hai, system kaise respond karta hai.",
     "अब देखिए, जब कंट्रोल्ड फ़ायर ऐक्चुअली स्टार्ट होती है, सिस्टम कैसे रिस्पॉन्ड करता है।",
     "ab dekhiye jab controlled fire2 actually start hoti hotiHai system2 kaise respond karta kartaHai", 0.42),
    ("take1", "Controlled ignition start hoti hai.",
     "कंट्रोल्ड इग्निशन स्टार्ट होती है।",
     "controlled2 ignition start2 hoti2 hoti2Hai", 0.36),
    ("take1", "Initially flame small hai.",
     "इनिशली फ़्लेम स्मॉल है।",
     "initially flame small smallHai", 0.38),
    ("take1", "Yahi woh stage hai jahan early detection sabse zyada matter karti hai.",
     "यही वो स्टेज है जहाँ अरली डिटेक्शन सबसे ज़्यादा मैटर करती है।",
     "yahi woh stage stageHai jahan early detection2 sabse zyada matter karti kartiHai", 0.38),
    ("take1", "Comodo protected zone ko continuously monitor karta hai.",
     "कोमोडो प्रोटेक्टेड ज़ोन को कंटीन्यूअसली मॉनिटर करता है।",
     "comodo3 protected zone ko continuously monitor monKarta monHai", 0.38),
    ("take1", "Threat detect aur verify hone ke baad, system automatic response initiate kar sakta hai.",
     "थ्रेट डिटेक्ट और वेरिफ़ाई होने के बाद, सिस्टम ऑटोमैटिक रिस्पॉन्स इनिशिएट कर सकता है।",
     "threat detect aur2 verify hone keBaad baad system3 automatic2 response initiate kar sakta saktaHai", 0.42),
    ("take1", "Aur ab dekhiye—",
     "और अब देखिए—",
     "aur3 ab2 dekhiye2", 0.40),
    ("take1", "Comodo responds.",
     "कोमोडो रिस्पॉन्ड्स।",
     "comodo4 responds", 0.42),
    ("take1", "Suppression directly risk area par deploy hota hai.",
     "सप्रैशन डिरेक्ट्ली रिस्क एरिया पर डिप्लॉय होता है।",
     "suppression2 directly risk area par2 deploy hota hotaHai", 0.42),
    ("take2", "Aap real time mein dekh sakte ho ki flame quickly knock down hoti hai.",
     "आप रियल टाइम में देख सकते हो कि फ़्लेम क्वीकली नॉक डाउन होती है।",
     "aap real2 time mein dekh sakte sakteHo ki2 flame2 quickly knock down hoti3 hoti3Hai", 0.38),
    ("take2", "Without waiting for someone to first open the door or reach for an extinguisher.",
     "विदाउट वेटिंग फ़ॉर सम्वन टू फ़र्स्ट ओपन द डोर ऑर रीच फ़ॉर ऐन इक्स्टिंग्विशर।",
     "without waiting for someone to first open the door or reach for2 an extinguisher", 0.50),
    ("close", "Smell ignore karna easy hai.",
     "स्मेल इग्नोर करना ईज़ी है।",
     "smell4 ignore2 karna easy easyHai", 0.40),
    ("close", "Lekin andar kya ho raha hai, woh jaanna zyada important hai.",
     "लेकिन अंदर क्या हो रहा है, वो जानना ज़्यादा इम्पॉर्टेंट है।",
     "lekin andar2 kya ho2 raha2 raha2Hai woh2 jaanna zyada2 important importantHai", 0.60),
    ("end", "Comodo by The Fire Knight.",
     "कोमोडो बाय द फ़ायर नाइठ।",
     "tp logo fireKnight - -", 0.0),
]


def words(s):
    return [w for w in s.split() if w not in ("—", "-", "–")]


_voice = None


def synth(de):
    """One line: (audio at the model's rate, rate, [(start, end) of each word in seconds])."""
    global _voice
    from piper_tts import PiperVoice, SynthesisConfig

    if _voice is None:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            _voice = PiperVoice.load(A.model, A.model + ".json", include_alignments=True)
    cfg = SynthesisConfig(length_scale=A.ls, normalize_audio=False)
    chunks = list(_voice.synthesize(de, cfg, include_alignments=True))
    audio = np.concatenate([c.audio_float_array for c in chunks]).astype(np.float32)
    sr = chunks[0].sample_rate
    spans, pos, cur = [], 0, None
    for c in chunks:
        assert c.phoneme_alignments, "the model gave no alignments"
        for a in c.phoneme_alignments:
            ph = a.phoneme
            if ph == " " or ph in ("^", "$") or ph in PUNCT:
                if cur is not None:
                    spans.append((cur / sr, pos / sr))
                    cur = None
            elif ph != "_" and cur is None:
                cur = pos
            pos += a.num_samples
    if cur is not None:
        spans.append((cur / sr, pos / sr))
    assert pos == len(audio), (pos, len(audio))
    return audio, sr, spans


os.makedirs(A.work, exist_ok=True)
retake = {int(x) for x in A.retake.split(",") if x}
use = {int(a): int(b) for a, b in (x.split(":") for x in A.use.split(",") if x)}
seen, takes = set(), []
for n, (scene, roman, de, cues, pause) in enumerate(LINES, 1):
    ws, cs = words(roman), cues.split()
    assert len(ws) == len(words(de)) == len(cs), f"line {n}: {len(ws)} scripted words, {len(words(de))} written, {len(cs)} cues"
    for k in cs:
        assert k == "-" or k not in seen, k
        seen.add(k)
    path = os.path.join(A.work, f"line-{n:02d}.npz")
    if n in use:  # a take made earlier with --takes
        t_ = np.load(os.path.join(A.work, f"line-{n:02d}.take{use[n]}.npz"), allow_pickle=False)
        assert str(t_["text"]) == de and float(t_["ls"]) == A.ls, f"line {n}: take {use[n]} was made from another spelling or pace"
        np.savez(path, **{k: t_[k] for k in t_.files})
    old = np.load(path, allow_pickle=False) if os.path.exists(path) else None
    if old is not None and n not in retake and str(old["text"]) == de and float(old["ls"]) == A.ls:
        audio, sr, spans = old["audio"], int(old["sr"]), [tuple(s) for s in old["spans"]]
    else:
        for k in range(A.takes, 0, -1):  # the first take ends up as the line's take
            audio, sr, spans = synth(de)
            assert len(spans) == len(ws), f"line {n}: the voice made {len(spans)} words of {len(ws)}"
            if A.takes > 1:
                np.savez(os.path.join(A.work, f"line-{n:02d}.take{k}.npz"), audio=audio, sr=sr, spans=np.array(spans), text=de, ls=A.ls)
                sf.write(os.path.join(A.work, f"line-{n:02d}.take{k}.wav"), audio, sr, subtype="PCM_16")
        np.savez(path, audio=audio, sr=sr, spans=np.array(spans), text=de, ls=A.ls)
        print(f"  line {n:2d}: {A.takes} new take{'s' if A.takes > 1 else ''}")
    takes.append((audio, sr, spans))

# ---------------- lay the lines out ----------------
sr = takes[0][1]
PAD_IN, PAD_OUT = 0.03, 0.07  # kept either side of a line's first and last word
t, pieces, out_words, out_lines = LEAD, [], [], []
for n, ((scene, roman, de, cues, pause), (audio, _, spans)) in enumerate(zip(LINES, takes), 1):
    a0, b0 = spans[0][0], spans[-1][1]
    i0, i1 = max(0, int((a0 - PAD_IN) * sr)), min(len(audio), int((b0 + PAD_OUT) * sr))
    x = audio[i0:i1].astype(np.float64)
    x *= RMS / (np.sqrt(np.mean(audio[int(a0 * sr) : int(b0 * sr)].astype(np.float64) ** 2)) + 1e-9)
    fi, fo = int(0.008 * sr), int(0.03 * sr)
    x[:fi] *= np.linspace(0, 1, fi)
    x[-fo:] *= np.linspace(1, 0, fo)
    off = t - a0  # file time of the take's sample 0
    pieces.append((off + i0 / sr, x))
    for w, k, (a, b) in zip(words(roman), cues.split(), spans):
        out_words.append({"line": n, "cue": None if k == "-" else k, "w": w, "start": round(off + a, 4), "end": round(off + b, 4)})
    out_lines.append({"n": n, "scene": scene, "text": roman, "start": round(t, 4), "end": round(off + b0, 4), "pause": pause})
    t = off + b0 + pause
end = out_lines[-1]["end"]
buf = np.zeros(int((end + 0.25) * sr))
for at, x in pieces:
    i = int(round(at * sr))
    buf[i : i + len(x)] += x
buf *= 0.89 / np.max(np.abs(buf))

tmp = os.path.join(A.work, "vo-demo-model-rate.wav")
sf.write(tmp, buf.astype(np.float32), sr, subtype="FLOAT")
out = os.path.join(HERE, "public", "audio", "vo-demo-standin.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", out], check=True)
speech = sum(l["end"] - l["start"] for l in out_lines)
meta = {
    "voice": "Piper hi_IN-rohan-medium (stand-in; dataset licence IIT Madras IndicTTS, not verified for commercial use)",
    "length_scale": A.ls,
    "duration": round(end, 4),
    "speech": round(speech, 3),
    "lines": out_lines,
    "words": out_words,
}
with open(os.path.join(HERE, "src", "demo", "vo-demo-standin.json"), "w") as f:
    json.dump(meta, f, ensure_ascii=False, indent=1)
    f.write("\n")
n_words = len(out_words)
print(f"{out}: {end:.2f} s, {n_words} words, speech {speech:.1f} s ({n_words / speech:.2f} words/s), pauses {end - LEAD - speech:.1f} s")
for l in out_lines:
    print(f"  {l['n']:2d} {l['start']:6.2f}-{l['end']:6.2f}  {l['text']}")
