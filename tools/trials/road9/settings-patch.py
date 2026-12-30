import re
R='/tmp/claude-0/s/743573651923/scratchpad/'
s=open(R+'wt-p/www/index.html',encoding='utf8').read();css=open(R+'work3/set1/trial.css').read();js=open(R+'work3/set1/trial.js').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a));s=s.replace(a,b)
i=s.index('</style></head>');s=s[:i]+'\n'+css+s[i:]
rep('function setBuild(){\n if(SET_BUILT)return;SET_BUILT=true;',js+'\nfunction setBuild(){\n if(SET_BUILT)return;setBuild1();setTidy()}\nfunction setBuild1(){\n SET_BUILT=true;')
rep("document.querySelectorAll('[data-sum]').forEach(e=>{if(t[e.dataset.sum])","Object.assign(t,setVals());document.querySelectorAll('[data-sum]').forEach(e=>{if(t[e.dataset.sum])")
rep("$('#settitle').textContent=(p&&!setWide())?p.t:'Settings';\n const pane","$('#settitle').textContent=(p&&!setWide())?p.t:'Settings';\n const pane")
m=re.search(r"box=\$\('#sybox'\);if\(!box\)return;",s);assert m;s=s[:m.end()]+'setTimeout(tidySync,0);box.className="pad";'+s[m.end():]
s=s.replace('No, none of them','No').replace('Same as my setting, all of them','My setting')
open(R+'work3/set1/app.html','w',encoding='utf8').write(s)
