# Trial looks for The Daily in the new All Stories style. python3 build.py -> a.css b.css c.css (injected by a screenshot script; nothing here ships)
import os
T='html body '+'#grid'*9+'.rdw.paper'
D='html[data-theme=halcyond] body '+'#grid'*9+'.rdw.paper'
def r(sel,d,p=T): return ','.join(p+' '+x for x in sel.split('|'))+'{'+';'.join(x+'!important' for x in d.split(';'))+'}\n'
V=T+'{--cy:#175038;--cyt:#175038;--go:#dbb45f;--wp:#fffefa;--ash:0 1px 2px #0000000d,0 5px 16px #00000010;--hl:#ddd2b8;--ik:#16170f;--mu:#625d4e;--mv:#123524}\n'+D+'{--cy:#256a4c;--cyt:#e6c477;--go:#f5dc9c;--wp:#1a422f;--ash:none;--hl:#39634e;--ik:#f6f1e3;--mu:#b3b9a6;--mv:#184a33}\n'
H="font-family:'AS Serif',Georgia,serif;font-weight:800;letter-spacing:-.012em;color:var(--ik)"
NAMES='.cvl.dcv-l>small|.nr-top .sn|.webey button em'
base=V
base+=r('.dcv-low .cvl>small|.nr-top .src .sn',"display:block;font:800 17px/1.2 'AS Karla',sans-serif;letter-spacing:-.01em;text-transform:none;color:var(--cyt);margin:0 0 5px;opacity:1;white-space:nowrap;width:auto;max-width:none")
for k,f,w in (('b','AS Bask',700),('f','AS Fraun',700),('p','AS Play',900),('s','AS Serif',800)):
    base+=r(f'.dcv-low .cvl>small[data-lt={k}]|.nr-top .src .sn[data-lt={k}]',f"font-family:'{f}',Georgia,serif;font-weight:{w}")
base+=r('.nr-top .src::before|.nr-top .sn::before|.nr-top .ssec|.nr-top .card::before|.nr-top .card::after|.fbar.tipin|.cby','display:none')
base+=r('.dcv-low .cvl>span',H+';font-size:20px;line-height:1.2')
base+=r('.nr-top h3|.nr-top h3 a',H)
base+=r('.nr-row h3|.nr-row h3 a','font-size:21px;line-height:1.18')+r('.nr-t3 h3|.nr-t3 h3 a','font-size:18px;line-height:1.2')
base+=r('.nr-top .tx>p',"font:400 16px/1.45 'AS Serif',Georgia,serif;color:var(--mu)")
base+=r('.nr-top .cfoot|.nr-top .cfoot *','color:var(--mu);opacity:1;font-weight:500;font-size:13px')
base+=r('.nr-lw .cfoot,x','color:var(--mu)')
base+=r('.nr-ld','margin-inline:calc(-1*var(--gt,14px));border-radius:0')+r('.nr-ld pf-i|.nr-ld pf-i img','border-radius:0')+r('.nr-ld .tx','padding:15px 17px 18px')
base+=r('.nr-nu>span|.dpkg>h4',H+';font-size:28px;line-height:1.1;font-style:normal')+r('.nr-nu>small','font-size:13px;color:var(--mu)')
base+=r('.dwell','background:#123524')+r('.dwell-k span|.dwell-k b',"color:#f0cf87")+r('.dwell figcaption',"font:700 16px/1.25 'AS Serif',Georgia,serif;font-style:normal;color:#fff")+r('.dwell figcaption *','font-style:normal')+r('.dwell figcaption b',"font:800 14px/1.3 'AS Karla',sans-serif;letter-spacing:0;text-transform:none;color:#f0cf87")
base+=r('.weobj-t>b|.webey button>b',H+';font-size:19px;line-height:1.2')+r('.weobj-t>small|.webey>small',"font:800 14.5px/1.25 'AS Karla',sans-serif;letter-spacing:0;text-transform:none;color:var(--cyt)")
base+=r('.ess h3',H)
base+=r('.nr-top .src','margin-left:0;clip-path:none;width:auto;max-height:none')+r('.nr-t3 .card:only-child','grid-column:1/-1')
card='background:var(--wp);border:0;border-radius:14px;box-shadow:var(--ash)'
# A: the same family as All Stories
a=base+r('.dcv-low|.nr-rl|.nr-t3 .card',card+';overflow:hidden')+r('.dcv-low','padding:4px 17px;margin:16px 14px 18px;width:auto')+r('.dpkg','padding-top:14px;margin-top:4px')
a+=r('.dcv-low .cvl','padding:14px 0;border:0;border-top:1px solid var(--hl);margin:0')+r('.dcv-low .cvl:first-child','border-top:0')
a+=r('.nr-ld','background:var(--wp);box-shadow:var(--ash)')
a+=r('.nr-rl .card','padding:0;margin:0;border:0;background:none;border-radius:0')+r('.nr-rl .card .tx','padding:0 0 15px')+r('.nr-rl .card h3|.nr-rl .card .tx>p|.nr-rl .card .cfoot','margin-left:17px;margin-right:17px')+r('.nr-rl .card .cfoot','padding:0;border:0;margin-top:9px')
a+=r('.nr-rl .src','background:var(--cy);margin:0 0 11px;padding:0;max-height:none;overflow:visible')+r('.nr-rl .src .sn','color:var(--go);padding:7px 17px 8px;margin:0')
a+=r('.nr-t3 .card','margin:0 0 14px;padding:0')+r('.nr-t3 .card .tx','padding:11px 12px 13px')+r('.nr-t3 pf-i|.nr-t3 pf-i img','border-radius:0;margin:0')
a+=r('.dsec2 .dsh|.dsec2 .dsh span',H+';font-size:30px;text-transform:none')
a+=r('.weobj|.webey',"background:var(--wp);border:0;box-shadow:var(--ash)")
# B: the edition: green openers, stories set on the paper, a lead that melts into green
bar="background:var(--cy);margin:26px calc(-1*var(--gt,14px)) 6px;padding:11px 17px 12px;border:0;text-align:left;width:auto;max-width:none"
b=base+r('.dsec2',bar)+r('.dsec2 *','border:0;margin:0;padding:0;text-align:left;justify-content:flex-start;background:none')+r('.dsec2 .dsh span',"color:var(--go);font-size:31px;text-transform:none;letter-spacing:0;font-weight:500")+r('.dsec2 *::before|.dsec2 *::after|.dsec2::before|.dsec2::after','display:none')
b+=r('.nr-nu',bar+';display:flex;flex-direction:row;align-items:baseline;justify-content:space-between')+r('.nr-nu>span','font-family:"CyPress Display",serif;font-weight:500;color:var(--go);font-size:31px;letter-spacing:0;order:-1')+r('.nr-nu>small','color:#dfe6da')+r('.nr-nu::before|.nr-nu::after','display:none')
b+=r('.nr-ld','background:var(--mv)')+r('.nr-ld h3|.nr-ld h3 a',"color:#fff;font-size:34px;line-height:1.06;font-family:'CyPress Display',serif;font-weight:500;letter-spacing:0")+r('.nr-ld .src .sn','color:#f0cf87')+r('.nr-ld .tx>p|.nr-ld .cfoot|.nr-ld .cfoot *','color:#dfe6da')+r('.nr-ld .tx','margin-top:-70px;padding-top:62px;position:relative;z-index:1;background:linear-gradient(#0000,var(--mv) 76px)')
b+=r('.dcv-low .cvl','border-color:var(--hl);padding:15px 0')+r('.nr-rl .card','border-color:var(--hl);background:none')
b+=r('.weobj','border:0;border-radius:0;background:var(--cy);margin-inline:calc(-1*var(--gt,14px));padding:16px 17px;width:auto')+r('.weobj *','color:#fff')+r('.weobj-t>small','color:var(--go)')+r('.weobj-t>i','color:#dfe6da')+r('.webey','border:0;background:none;padding-inline:0')
b+=r('.weobj .weobj-t>b','color:#fff')+r('.weobj .weobj-t>u','color:#16170f;background:#f3ecdc')
for q in (0,1):
    x=r('.nr-rail','border-top:0')
    if q: b+=x
    else: a+=x
# C: light touch: today's page, new voices only
c=base+r('.nr-ld h3|.nr-ld h3 a',"font-size:36px;line-height:1.05;font-family:'CyPress Display',serif;font-weight:500;letter-spacing:0")+r('.dcv-low .cvl|.nr-rl .card','border-color:var(--hl)')+r('.weobj|.webey','background:none;border:0;border-top:1px solid var(--hl);border-radius:0;padding-inline:0')
c+=r('.nr-nu>span|.dpkg>h4',"font-family:'CyPress Display',serif;font-weight:500;font-size:32px;color:var(--cyt);letter-spacing:0")+r('.dsec2 .dsh span','color:var(--cyt)')
for n,x in zip('abc',(a,b,c)): open(os.path.join(os.path.dirname(os.path.abspath(__file__)),n+'.css'),'w').write(x)
