# The spoken lines, through ElevenLabs (uses David's credits: ask first). Run in an empty folder, then mix.py.
# The music came from POST /v1/music (43 s, instrumental): "Elegant, warm instrumental for a premium magazine app film. Felt piano
# motif, light pizzicato strings, soft upright bass and brushed percussion, 96 BPM, D major..." A new take needs new join points in mix.py.
import json,subprocess,sys,concurrent.futures as F
L=["The news, made beautiful.","Turn pages. Don't scroll.","Every site you love, your way.","A fresh World Edition, twice a day.","Unfold it, and one page becomes two.","Bring your own books.","Play your podcasts.","Watch videos, right here.","Have any story read aloud.","Day, night, or newsprint.","On your home screen, too.","No accounts. Nothing tracked. Just your stories.","Cypress Reader."]
V={'brian':'nPczCjzI2devNBz1zQrb','sarah':'EXAVITQu4vr4xnSDxMaL'}
def go(a):
    n,i=a;f=f'{n}-{i:02d}.mp3'
    b={"text":L[i],"model_id":"eleven_multilingual_v2","seed":7,"previous_text":" ".join(L[max(0,i-2):i]) or None,"next_text":L[i+1] if i+1<len(L) else None,"voice_settings":{"stability":.5,"similarity_boost":.8,"style":.15,"use_speaker_boost":True,"speed":.95}}
    r=subprocess.run(['curl','-s','-m','60','-o',f,'-w','%{http_code}','-H','xi-api-key: x','-H','content-type: application/json','--data',json.dumps(b),f'https://api.elevenlabs.io/v1/text-to-speech/{V[n]}?output_format=mp3_44100_192'],capture_output=True,text=True).stdout
    d=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout.strip();return f,r,d
with F.ThreadPoolExecutor(4) as x:
    for r in x.map(go,[(n,i) for n in V for i in range(len(L))]):print(*r)
