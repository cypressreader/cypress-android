# the sound: python3 mix.py <folder with music.mp3 and <take>.mp3/.json from voice.py> <take> <silent.mp4> <out.mp4>
# Each sentence starts near its scene (AT, seconds). The music is lengthened by four bars and starts .625 s in,
# so scene changes fall on the beat and the last chord on the logo.
import json,subprocess as sp,sys,numpy as np,wave
TALL='--tall' in sys.argv;D,V,SI,OUT=[a for a in sys.argv[1:] if a!='--tall'];R=44100;LEN=15 if TALL else 48.6;N=int(LEN*R)
def rd(f,af='anull',ch=1):return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac',str(ch),'-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype='f4').reshape(-1,ch).copy()
def wr(f,x):
    w=wave.open(f,'wb');w.setnchannels(x.shape[1]);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()
AT=[.4,4.1,9.1,13.5,17.9,22.75,29.1,32.3,34.8,37.2,39.7,42.2,46.3]
if TALL:AT=[.2,2.6,5.3,7.3,10,12.9]
# the take is only cut in the silences between sentences, and only its pauses change length: no line is sped up or leveled by itself
T=json.load(open(f'{D}/{V}.json'));x=rd(f'{D}/{V}.mp3','highpass=70,acompressor=threshold=0.12:ratio=2.2:attack=12:release=180')
e=np.sqrt(np.convolve(x[:,0]**2,np.ones(882)/882,'same'));x*=.1/np.sqrt((e[e>e.max()*.2]**2).mean())
def quiet(a,b):i,j=int(a*R),max(int(b*R),int(a*R)+1);return i+int(e[i:j].argmin())
C=[max(0,int((T[0][0]-.1)*R))]+[quiet(T[i][1]-.25,T[i+1][0]+.2) for i in range(len(T)-1)]+[len(x)]
v=np.zeros((N,1),'f4');last=0;log=[]
for i,(a,b) in enumerate(T):
    lead=a-C[i]/R;dur=b-a;gap=.06 if TALL else .12 if i==7 else .2
    t=max(AT[i],last+gap) if i else AT[0]
    y=x[C[i]:C[i+1]].copy();f=int(.012*R);y[:f]*=np.linspace(0,1,f)[:,None];y[-f:]*=np.linspace(1,0,f)[:,None]
    p=int((t-lead)*R);y=y[:N-p];v[p:p+len(y)]+=y;last=t+dur;log.append((round(t,2),round(last,2),round(float(e[C[i+1]-1 if i==len(T)-1 else C[i+1]]),4)))
print(V,log);assert last<LEN-.4,'the voice runs past the end'
m=rd(D+'/music.mp3',ch=2);a,b=int(18.40*R),int(13.40*R);f=int(.05*R);r=np.linspace(0,1,f)[:,None]
for _ in(1,2):m=np.concatenate([m[:a],m[a:a+f]*np.sqrt(1-r)+m[b:b+f]*np.sqrt(r),m[b+f:]])
m=np.concatenate([np.zeros((int(.625*R),2),'f4'),m])[:N];
if TALL:# the end of the same music, from a beat, so its last chord is again on the logo (12.5 s)
    m=rd(D+'/music.mp3',ch=2)[int(22.76*R):][:N];m[:int(.03*R)]*=np.linspace(0,1,int(.03*R))[:,None]
m[-int(.6*R):]*=np.linspace(1,0,int(.6*R))[:,None]
wr('v.wav',v);wr('m.wav',m)
G="[0:a]asplit=2[k][s];[1:a]volume=0.615[m];[m][k]sidechaincompress=threshold=0.0154:ratio=4:attack=80:release=700[d];[s]aecho=0.9:0.25:28|47:0.10|0.06,pan=stereo|c0=c0|c1=c0[w];[d][w]amix=inputs=2:normalize=0"
sp.run(['ffmpeg','-y','-v','error','-i','v.wav','-i','m.wav','-filter_complex',G+'[o]','-map','[o]','x.wav'],check=True)
j=sp.run(['ffmpeg','-hide_banner','-i','x.wav','-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr;J=json.loads(j[j.rindex('{'):]);g=-14-float(J['input_i']);print('gain',round(g,1),J['input_tp'])
sp.run(['ffmpeg','-y','-v','error','-i',SI,'-i','x.wav','-map','0:v','-map','1:a','-c:v','copy','-af',f'volume={g}dB,alimiter=limit=0.84:level=0,aresample=48000','-c:a','aac','-b:a','256k','-movflags','+faststart',OUT],check=True)
