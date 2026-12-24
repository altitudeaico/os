#!/usr/bin/env python3
"""Turns a Suno track into a looping game track for hub/cubiverse/music.
  python3 scripts/cubiverse-tv/loops.py tag-1=146=/path/song.mp3 rlgl-1=128=/path/song.mp3
Each argument is name=tempo=file. Use the track's measured tempo (Suno drifts a few BPM from the prompt).
It finds two matching moments a whole number of bars apart, blends the join over 80 ms, levels the track to
-16 LUFS and prints the loop times to paste into LOOP in music.js. Needs librosa, soundfile and ffmpeg."""
import librosa,numpy as np,soundfile as sf,subprocess,os,sys,tempfile
OUT=os.path.join(os.path.dirname(__file__),'../../hub/cubiverse/music');TMP=tempfile.mkdtemp();SR=44100;T={};BPM={};meta={}
for a in sys.argv[1:]:
    k,b,f=a.split('=',2);T[k]=f;BPM[k]=float(b)
for k,f in T.items():
    x,_=librosa.load(f,sr=SR,mono=False)
    m=x.mean(0);y=librosa.resample(m,orig_sr=SR,target_sr=22050);h=512;fps=22050/h
    C=librosa.feature.chroma_cqt(y=y,sr=22050,hop_length=h);C=C/(np.linalg.norm(C,axis=0)+1e-9)
    M=librosa.feature.mfcc(y=y,sr=22050,hop_length=h,n_mfcc=13);lv=librosa.power_to_db(librosa.feature.rms(y=y,hop_length=h)[0]**2)
    M=(M-M.mean(1,keepdims=True))/M.std(1,keepdims=True);M=M/(np.linalg.norm(M,axis=0)+1e-9)
    on=librosa.onset.onset_strength(y=y,sr=22050,hop_length=h);on=on/on.max()
    n=min(C.shape[1],M.shape[1],len(lv),len(on));dur=n/fps;W=int(2*fps);best=[]
    mn=max(16,dur*.45)
    for L in range(int(mn*fps),n-int(3*fps)):
        bt=L/fps*BPM[k]/60;near=round(bt/8)*8
        if abs(bt-near)>.12:continue
        N=n-L;s=(C[:,:N]*C[:,L:n]).sum(0)*.5+(M[:,:N]*M[:,L:n]).sum(0)*.3-np.minimum(1,np.abs(lv[:N]-lv[L:n])/12)*.3-np.abs(on[:N]-on[L:n])*.8
        c=np.convolve(s,np.ones(2*W+1)/(2*W+1),'valid')
        if not len(c):continue
        a,b=int(1.*fps),len(c)-int(1.0*fps)
        if b<=a:continue
        i=a+int(np.argmax(c[a:b]));best.append((c[i]+.06*L/n+(.04 if near%16==0 else 0),i+W,L,c[i]))
    best.sort(reverse=True);sc,s,L,raw=best[0]
    # fine alignment on a sharp onset curve
    hh=64;o=librosa.onset.onset_strength(y=y,sr=22050,hop_length=hh,n_fft=512);r=22050/hh
    a=int(s/fps*r);l=int(L/fps*r);w=int(2*r);bestd=max(range(-25,26),key=lambda d:np.dot(o[a-w:a+w],o[a+l+d-w:a+l+d+w]) if a+l+d+w<len(o) and a-w>=0 else -1)
    # place the seam just before a strong beat
    st=s/fps;en=st+(l+bestd)/r;seg=o[a:a+int(.6*r)];st2=(a+int(np.argmax(seg)))/r-.03;en+=st2-st;st=st2
    S,E=int(st*SR),int(en*SR);X=int(.08*SR)
    # sample-level polish
    ref=m[S-X:S+X*3];cand=max(range(-220,221),key=lambda d:float(np.dot(ref,m[E+d-X:E+d+X*3])));E+=cand
    q=np.linspace(0,np.pi/2,X);out=x[:,:E].copy();out[:,E-X:E]=x[:,E-X:E]*np.cos(q)+x[:,S-X:S]*np.sin(q);out=np.concatenate([out,x[:,S:S+int(.4*SR)]],1)
    sf.write(f'{TMP}/{k}.wav',out.T,SR)
    lufs=float([z for z in subprocess.run(['ffmpeg','-hide_banner','-i',f'{TMP}/{k}.wav','-af','loudnorm=print_format=summary','-f','null','-'],capture_output=True,text=True).stderr.split('\n') if 'Input Integrated' in z][0].split()[2])
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{TMP}/{k}.wav','-af',f'volume={-16-lufs:.2f}dB','-map_metadata','-1','-c:a','libmp3lame','-b:a','128k',f'{OUT}/{k}.mp3'],check=True)
    meta[k]=[round(S/SR+.15,4),round(E/SR+.15,4)]
    print(k,'beats',round((E-S)/SR*BPM[k]/60,2),'dur',round(dur,1),'start',round(S/SR,2),'loop',round((E-S)/SR,2),'score',round(raw,3),'top',[(round(b[2]/fps,1),round(b[3],2)) for b in best[:1]],flush=True)
print(meta)
