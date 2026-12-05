#!/usr/bin/env python3
"""Card pictures sit in a window element, <pf-i> (see card() and the `pf-i` rules in www/index.html), so the picture
can slide inside it on the compositor. A rule written for a card's picture (`.card>img`, `#grid .nr-row>img`, ...)
must therefore also reach the window. This gives every such selector its twin:
   X>img            ->  X>img, X>pf-i
   X>img.ld         ->  X>img.ld, X>:where(pf-i):has(>img.ld)      (same weight: the picture keeps the state class)
   X:has(>img)      ->  X:has(>img,>pf-i)
   X>:not(img)      ->  X>:not(img,pf-i)
Reader, cover and magazine rules are left alone. Safe to run again.
   python3 scripts/css-pf.py          report what still needs a twin (exit 1 if anything does)
   python3 scripts/css-pf.py apply    write them, then run: node scripts/css-keys.js
"""
import re,sys,os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','www','index.html')
s=open(P,encoding='utf8').read()
APPLY='apply' in sys.argv
CTX=re.compile(r'card|nr-|\.lead\b|wcol|#grid|\.grid|\.tpl|\.cu\b|dq-')
NOT=re.compile(r'\.cover|\.dcv-|#rd|\.we-|\.cols|\.cine|\.fin-art|\.src |#tpk|\.wmom')
def comp_end(t,i):
    # end of the compound starting at i (after 'img'): up to combinator/comma/brace at depth 0
    d=0
    while i<len(t):
        c=t[i]
        if c in '([':d+=1
        elif c in ')]':
            if d==0:break
            d-=1
        elif d==0 and c in ' >+~,{':break
        i+=1
    return i
def bounds(t,i):
    # the complex selector containing position i: scan to , or unmatched paren or { } or */
    d=0;a=i
    while a>0:
        c=t[a-1]
        if c in ')]':d+=1
        elif c in '([':
            if d==0:break
            d-=1
        elif d==0 and c in ',{}':break
        elif d==0 and c=='/' and a>1 and t[a-2]=='*':break
        a-=1
    d=0;b=i
    while b<len(t):
        c=t[b]
        if c in '([':d+=1
        elif c in ')]':
            if d==0:break
            d-=1
        elif d==0 and c in ',{':break
        b+=1
    return a,b
def top(t,i):
    a=i
    while a>0 and t[a-1] not in '{}' and not (t[a-1]=='/' and a>1 and t[a-2]=='*'):a-=1
    b=t.index('{',i) if '{' in t[i:] else len(t)
    return t[a:b]
out=[];log=[];skip=[]
pos=0
for m in re.finditer(r'<style[^>]*>(.*?)</style>',s,re.S):
    t=m.group(1);st=m.start(1)
    # mask comments so braces/commas inside don't confuse; keep length
    tm=re.sub(r'/\*.*?\*/',lambda k:'/*'+'_'*(len(k.group(0))-4)+'*/',t,flags=re.S)
    ins=[] # (index, text) insertions or (a,b,text) replacements
    done=set()
    for k in re.finditer(r'>\s*img(?![\w-])',tm):
        a,b=bounds(tm,k.start())
        sel=tm[a:b]
        if '{' in tm[a:b] or not sel.strip():continue
        whole=top(tm,k.start())
        if tm[b:b+1] not in ',{)' :continue
        if '_'*3 in sel: continue
        if not CTX.search(whole) or NOT.search(sel) or (NOT.search(whole) and not CTX.search(sel)):
            skip.append(sel.strip());continue
        if (a,b) in done:continue
        if tm[max(0,a-17):a]==':where(pf-i):has(' or re.search(r'pf-i\s*>\s*img',sel):continue  # already a twin, or a rule for the picture inside the window
        done.add((a,b))
        # build twin: replace every >img<rest> in sel
        def rep(mm):
            e=comp_end(sel,mm.end());rest=sel[mm.end():e]
            return ('>pf-i' if not rest else '>:where(pf-i):has(>img'+rest+')'),e
        tw='';i=0
        for mm in re.finditer(r'>\s*img(?![\w-])',sel):
            if mm.start()<i:continue
            r,e=rep(mm);tw+=sel[i:mm.start()]+r;i=e
        tw+=sel[i:]
        # :has(>img) special: sel like X:has(>img) -> the k match is inside has(); bounds gives '>img' only
        if tm[b:b+1+len(tw.strip())]==','+tw.strip():continue
        ins.append((b,','+tw.strip()));log.append(sel.strip()+'   ==>   '+tw.strip())
    # >:not(img)
    for k in re.finditer(r'>:not\(img\)',tm):
        whole=top(tm,k.start())
        if CTX.search(whole):ins.append((k.start(),k.end(),'>:not(img,pf-i)'));log.append('NOT: '+whole.strip()[:120])
    new=t
    for x in sorted(ins,key=lambda x:-x[0]):
        if len(x)==2:new=new[:x[0]]+x[1]+new[x[0]:]
        else:new=new[:x[0]]+x[2]+new[x[1]:]
    out.append(s[pos:st]+new);pos=m.end(1)
out.append(s[pos:])
for l in log:print(('  twinned  ' if APPLY else '  NEEDS A TWIN  ')+l[:200])
print(len(log),'card-picture selector(s)',('twinned' if APPLY else 'without a twin'))
if APPLY and log:open(P,'w',encoding='utf8').write(''.join(out))
sys.exit(0 if APPLY or not log else 1)
