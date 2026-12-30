import sys
from PIL import Image
out=sys.argv[1];R=[]
for v in sys.argv[2:]:
    a=Image.open(v+'.jpg');s=a.width/412;h=int(980*s);i=Image.new('RGB',((a.width+16)*5,h),'#888')
    for k in range(5): i.paste(a.crop((0,k*h,a.width,min(a.height,(k+1)*h))),(k*(a.width+16),0))
    R.append(i.resize((1700,int(h*1700/i.width))))
o=Image.new('RGB',(1700*(2 if len(R)>3 else 1),sum(r.height+10 for r in R[::2 if len(R)>3 else 1])));
for n,r in enumerate(R):
    c=2 if len(R)>3 else 1;o.paste(r,((n%c)*1700,(n//c)*(r.height+10)))
o.save(out+'.jpg',quality=85)
