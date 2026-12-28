# the sound: python3 mix.py <folder with music.mp3 and <voice>-00..12.mp3> <voice> <silent.mp4> <out.mp4>
# Each spoken line starts when its words appear (AT, seconds). The music is lengthened by two bars and starts .625 s in,
# so scene changes fall on the beat and the last chord on the logo. Lines and settings of the voices: HANDOFF.md.
import subprocess as sp,sys,numpy as np,wave
D,V,SI,OUT=sys.argv[1:];R=44100;LEN=43.6;N=int(LEN*R)
def rd(f,af='anull',ch=1):return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac',str(ch),'-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,dtype='f4').reshape(-1,ch).copy()
def wr(f,x):
    w=wave.open(f,'wb');w.setnchannels(x.shape[1]);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());w.close()
AT=[1.85,None,8.6,11.85,16.75,20.5,23.55,26.7,29.8,32.25,34.8,None,41.15]
CUT={'brian':[0,1.12,2.42,3.5],'sarah':[0,.92,1.92,3.5]}# where the closing line's three parts begin, and its end
v=np.zeros((N,1),'f4');ends=[]
def put(x,t):
    x=x.copy();f=int(.008*R);x[:f]*=np.linspace(0,1,f)[:,None];x[-f:]*=np.linspace(1,0,f)[:,None];i=int(t*R);v[i:i+len(x)]+=x[:N-i];ends.append((round(t,2),round(t+len(x)/R,2)))
trim='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,highpass=70'
def lev(x):# every line equally loud
    e=np.sqrt(np.convolve(x[:,0]**2,np.ones(2048)/2048,'same'));return x*(.13/np.sqrt((e[e>e.max()*.2]**2).mean()))
for i,t in enumerate(AT):
    x=lev(rd(f'{D}/{V}-{i:02d}.mp3','highpass=70' if i==11 else trim))
    if i==1:put(x,6.15)
    elif i==11:
        c=[int(s*R) for s in CUT[V]]
        for k,s in enumerate((37.2,38.2,39.25)):
            y=x[c[k]:c[k+1]];q=np.where(np.abs(y[:,0])>.006)[0];put(y[:q[-1]+int(.05*R)],s)
    else:put(x,t)
print(V,ends);assert all(a[1]<=b[0]+.02 for a,b in zip(ends,ends[1:])),'two lines overlap'
m=rd(D+'/music.mp3',ch=2);a,b=int(18.40*R),int(13.40*R);f=int(.05*R);r=np.linspace(0,1,f)[:,None]
m=np.concatenate([m[:a],m[a:a+f]*np.sqrt(1-r)+m[b:b+f]*np.sqrt(r),m[b+f:]]);m=np.concatenate([np.zeros((int(.625*R),2),'f4'),m])[:N];m[-int(.6*R):]*=np.linspace(1,0,int(.6*R))[:,None]
wr('v.wav',v);wr('m.wav',m)
G="[0:a]asplit=2[k][s];[1:a]volume=0.8[m];[m][k]sidechaincompress=threshold=0.02:ratio=5:attack=60:release=450[d];[s]aecho=0.9:0.25:28|47:0.10|0.06,pan=stereo|c0=c0|c1=c0[w];[d][w]amix=inputs=2:normalize=0"
sp.run(['ffmpeg','-y','-v','error','-i','v.wav','-i','m.wav','-filter_complex',G+'[o]','-map','[o]','x.wav'],check=True)
j=sp.run(['ffmpeg','-hide_banner','-i','x.wav','-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,text=True).stderr;import json;J=json.loads(j[j.rindex('{'):]);g=-14-float(J['input_i']);print('gain',round(g,1),J['input_tp'])
sp.run(['ffmpeg','-y','-v','error','-i',SI,'-i','x.wav','-map','0:v','-map','1:a','-c:v','copy','-af',f'volume={g}dB,alimiter=limit=0.84:level=0,aresample=48000','-c:a','aac','-b:a','256k','-movflags','+faststart',OUT],check=True)
