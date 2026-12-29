#!/usr/bin/env python3
"""Writes www/licenses.txt (and its copy in docs/app), the page behind Settings > About CyPress > Open source licenses.
The font list is read from the font files themselves, so a new font lists itself: run this after adding one.
--check: exit 1 when the file no longer matches the fonts. Needs fonttools and brotli."""
import glob,os,re,sys
from fontTools.ttLib import TTFont
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');L=os.path.join(R,'scripts','licenses')
rd=lambda f:open(f,encoding='utf-8').read()
def flow(t):# the licenses are cut into short lines; a phone sets its own
    return '\n\n'.join(p if re.search(r'^\s*-{5}',p) else re.sub(r'\s*\n(?!\s*(?:\(|\d[.)]))\s*',' ',p.strip()) for p in re.split(r'\n\s*\n',t.strip()))
fonts={}
for f in sorted(glob.glob(R+'/www/fonts/*.woff2')):
    n=TTFont(f)['name'];g=lambda i:(n.getDebugName(i) or '').strip()
    fam=re.sub(r'(?<=[a-z])(?=[A-Z])',' ',os.path.basename(f).split('-')[0]).replace('Cy Press','CyPress').replace('Open Dyslexic','OpenDyslexic').replace('EBGaramond','EB Garamond').replace('Serif4','Serif 4')
    c=g(0)
    if fam=='OpenDyslexic':c='Copyright (c) 2019-07-29, Abbie Gonzalez (https://abbiecod.es), with Reserved Font Name OpenDyslexic. Copyright (c) 12/2012 - 2019'
    if fam=='Libre Baskerville':c+=', with Reserved Font Name Libre Baskerville'
    if fam=='CyPress Display':fam+=' (Instrument Serif, cut down and renamed)'
    if fam=='CyPress Section':fam+=' (cut down from Playfair Display and renamed)'
    fonts[fam]=c
out=['CyPress Reader is built with these fonts and free software. Thank you to the people who made them.',
'FONTS','All the fonts are under the SIL Open Font License, Version 1.1. Its full text is below the list.',
*[f'{k}\n{v}' for k,v in fonts.items()],'SIL OPEN FONT LICENSE, VERSION 1.1',flow(rd(L+'/OFL.txt')),
'SOFTWARE IN THE ANDROID APP',
'Capacitor\nCopyright (c) 2017-present Drifty Co. MIT License.','ONNX Runtime\nCopyright (c) Microsoft Corporation. MIT License.',
'AndroidX and Kotlin\nCopyright The Android Open Source Project; JetBrains s.r.o. and Kotlin contributors. Apache License 2.0.',
'Apache OpenNLP\nCopyright The Apache Software Foundation. This product includes software developed at The Apache Software Foundation (https://www.apache.org/). Apache License 2.0.',
'sherpa-onnx\nCopyright the k2-fsa and sherpa-onnx authors. Apache License 2.0.',
'Offline translation and on-device summaries use Google ML Kit, under Google’s own terms (https://developers.google.com/ml-kit/terms).',
'THE NATURAL VOICE',rd(R+'/native/neural/VOICE-NOTICES.txt').split('\n',1)[1].split('. Recipe:')[0].replace('\n  ',' ').strip()+'.',
'CMU PRONOUNCING DICTIONARY',flow(rd(R+'/native/neural/CMUDICT-LICENSE.txt')),
'MIT LICENSE',flow(rd(L+'/MIT.txt')),'APACHE LICENSE, VERSION 2.0',flow(rd(L+'/Apache-2.0.txt'))]
t='\n\n'.join(out)+'\n'
if '--check' in sys.argv:sys.exit(0 if all(rd(R+p)==t for p in ('/www/licenses.txt','/docs/app/licenses.txt')) else 'licenses.txt is out of date: run python3 scripts/licenses.py')
for p in ('/www/licenses.txt','/docs/app/licenses.txt'):open(R+p,'w',encoding='utf-8').write(t)
print(len(fonts),'fonts,',len(t),'bytes')
