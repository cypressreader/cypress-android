# The narration, through ElevenLabs (uses David's credits: ask first). Run in an empty folder: python3 voice.py [--tall] [voice...], then mix.py.
# One unbroken take each, so it sounds like a person talking (David, 28 Dec: lines read one by one, repeating the captions, were not natural).
# The script never repeats the words on the screen. Writes <voice>-<take>.mp3 and .json (where each sentence group starts and ends).
# The music came from POST /v1/music (43 s, instrumental): "Elegant, warm instrumental for a premium magazine app film. Felt piano
# motif, light pizzicato strings, soft upright bass and brushed percussion, 96 BPM, D major..." A new take needs new join points in mix.py.
import json,subprocess,sys,base64,concurrent.futures as F
CUE="[calm, confident, warm, premium television commercial] "
L=["You know that feeling... a good magazine, and nowhere to be?",
"That's this. All the sites you follow, in one feed, laid out the way you like.",
"Read page by page, or scroll like you always have. Up to you.",
"And every morning and evening, there's a new edition of what's going on in the world.",
"Got a phone that unfolds? Well... now it's a real magazine.",
"Put on a video, and keep scrolling. Open a story. It just keeps playing.",
"That novel you keep meaning to finish? It's in here too.",
"So are your podcasts.",
"Busy making dinner? It'll read to you.",
"Easy on the eyes, day or night.",
"And your next story's right there on your home screen.",
"You don't need an account. And what you read? That's your business.",
"Cypress Reader."]
if '--tall' in sys.argv: # the 15-second vertical cut
    sys.argv.remove('--tall');L=["Remember when reading the news felt good?",
"All your sites, in one beautiful feed.","Turn the pages, or just scroll.","Put on a video, and it plays while you read.","And what you read is your business.","Cypress Reader."]
V={'douglas':'9dOAtmZTvILoncEvsUKb','nate':'R0NHZSY77YjjG5oXHqmE','zara':'jqcCZkN6Knx8BJ5TBdYR','brian':'Gubgw9l4dtIoQA9YZHgx','david':'v1jVu1Ky28piIPEJqRrm'}
def go(a):
    n,k=a;T=CUE;at=[]
    for i,s in enumerate(L):at.append((len(T),len(T)+len(s)));T+=s+('\n\n' if i in(0,1,2,3,4,5,7,10,11) else ' ')
    b={"text":T.strip(),"model_id":"eleven_v4","seed":11+k,"voice_settings":{"stability":.45,"similarity_boost":.75}}
    r=json.loads(subprocess.run(['curl','-s','-m','150','-H','xi-api-key: x','-H','content-type: application/json','--data',json.dumps(b),f'https://api.elevenlabs.io/v1/text-to-speech/{V[n]}/with-timestamps?output_format=mp3_44100_192'],capture_output=True,text=True).stdout)
    if 'audio_base64' not in r:return n,k,str(r)[:300]
    open(f'{n}-{k}.mp3','wb').write(base64.b64decode(r['audio_base64']));A=r['alignment'];S,E=A['character_start_times_seconds'],A['character_end_times_seconds'];C=''.join(A['characters'])
    out=[]
    p=0
    for s in L:
        i=C.find(s,p);assert i>=0,(n,k,s,C[:200]);p=i+len(s);out.append([S[i],E[p-1]])
    json.dump(out,open(f'{n}-{k}.json','w'));return n,k,[(round(a,2),round(b-a,2)) for a,b in out]
if __name__=='__main__':
    with F.ThreadPoolExecutor(2) as x:
        for r in x.map(go,[(n,k) for n in(sys.argv[1:] or ['douglas']) for k in(1,2,3)]):print(*r)
