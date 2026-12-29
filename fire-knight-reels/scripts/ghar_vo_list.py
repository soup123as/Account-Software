import subprocess, re, sys, json
import numpy as np, sherpa_onnx
SRC, D = sys.argv[1], sys.argv[2]
sr=16000
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",SRC,"-ac","1","-ar",str(sr),"-f","s16le","-"],capture_output=True,check=True).stdout,dtype=np.int16).astype(np.float32)/32768
dur=len(x)/sr
log=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",SRC,"-af","silencedetect=noise=-38dB:d=0.18","-f","null","-"],capture_output=True,text=True).stderr
sil=[];st=None
for m in re.finditer(r"silence_(start|end): ([0-9.]+)",log):
    if m.group(1)=="start": st=float(m.group(2))
    elif st is not None: sil.append((st,float(m.group(2)))); st=None
segs=[];t=0.0
for a,b in sil:
    if a-t>0.12: segs.append((t,a))
    t=b
if dur-t>0.12: segs.append((t,dur))
rec=sherpa_onnx.OfflineRecognizer.from_omnilingual_asr_ctc(model=D+"/model.int8.onnx",tokens=D+"/tokens.txt",num_threads=4)
out=[]
for a,b in segs:
    a0,b0=max(0,a-0.1),min(dur,b+0.1)
    s=rec.create_stream(); s.accept_waveform(sr,x[int(a0*sr):int(b0*sr)]); rec.decode_stream(s); r=s.result
    ws=[];cur=None
    for c,tt in zip(r.tokens,r.timestamps):
        if c==" ": cur=None
        else:
            if cur is None: cur=["",a0+tt]; ws.append(cur)
            cur[0]+=c
    out.append({"a":round(a,3),"b":round(b,3),"words":[[w,round(t,3)] for w,t in ws]})
    print("%6.2f-%6.2f %2d  %s"%(a,b,len(ws)," ".join("%s@%.2f"%(w,t) for w,t in ws)))
json.dump(out,open(sys.argv[3],"w"),ensure_ascii=False)
