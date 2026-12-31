import re,json,numpy as np,collections
H={};
for l in open('all.tsv',encoding='utf-8'):
    i,s,d,t=l.rstrip('\n').split('\t',3);H[int(i)]=(s,t)
SUB=['world','us','biz','tech','sci','health','cult','life','sport'];X=[]
for k in range(1,5):
    for l in open(f'm{k}.tsv',encoding='utf-8'):
        p=l.rstrip('\n').split('\t')
        if len(p)<4 or p[1] not in SUB:continue
        X.append((H[int(p[0])],SUB.index(p[1]),float(p[2]),p[3]))
def feats(t):
    t=t.lower().replace('’',"'").replace("u.s.","usa").replace("u.k.","uk").replace("u.n.","un")
    t=re.sub(r"'s\b",'',t);w=[re.sub(r'(ies)$','y',re.sub(r'(?<=[a-z]{3})(es|s|ed|ing)$','',x)) for x in re.findall(r"[a-z]+|\d+",t)]
    w=[('#'+str(len(x)) if x.isdigit() else x) for x in w]
    b=[w[i]+'_'+w[i+1] for i in range(len(w)-1)]
    return set(w+b+(['?'] if '?' in t else []))
def fit(tr,mn=3):
    df=collections.Counter(f for (h,s,w,k) in tr for f in feats(h[1]));V={f:i for i,f in enumerate(sorted(f for f,c in df.items() if c>=mn))}
    def M(R):
        A=np.zeros((len(R),len(V)+1),np.float32);A[:,-1]=1
        for r,(h,*_) in enumerate(R):
            q=[V[f] for f in feats(h[1]) if f in V]
            if q:A[r,q]=1/np.sqrt(len(q))
        return A
    A=M(tr);Y=np.full((len(tr),len(SUB)),-1.,np.float32);Y[range(len(tr)),[s for _,s,_,_ in tr]]=1
    y=np.array([w for _,_,w,_ in tr],np.float32);so=np.array([1. if k in('roundup','promo','video','service') else 0 for *_,k in tr],np.float32)
    def rid(l,Y):
        G=A.T@A+l*np.eye(A.shape[1],dtype=np.float32);G[-1,-1]-=l*.99;return np.linalg.solve(G,A.T@Y)
    return V,M,rid(1.2,Y),rid(1.5,y),rid(1.5,so)
if __name__=='__main__':
    print(len(X),collections.Counter(SUB[s] for _,s,_,_ in X),collections.Counter(k for *_,k in X))
    rng=np.random.default_rng(1);ix=rng.permutation(len(X));cut=len(X)*4//5;tr=[X[i] for i in ix[:cut]];te=[X[i] for i in ix[cut:]]
    V,M,Ws,Ww,Wk=fit(tr);B=M(te);p=(B@Ws).argmax(1);y=np.array([s for _,s,_,_ in te]);w=B@Ww;yw=np.array([q for _,_,q,_ in te]);so=np.array([k in('roundup','promo','video','service') for *_,k in te])
    print('features',len(V),'subject right',(p==y).mean().round(3),'importance corr',np.corrcoef(w,yw)[0,1].round(3))
    k=B@Wk;o=np.argsort(-k)[:so.sum()];print('soft found',so[o].mean().round(2),'of',so.sum());
    big=yw>=5.5;print('top headlines: real',big.sum(),'found among the same number of picks',big[np.argsort(-w)[:big.sum()]].mean().round(2))
    m=np.sort(B@Ws,1);c=m[:,-1]-m[:,-2]>.35;print('sure on',c.mean().round(2),'right then',(p==y)[c].mean().round(3))
    V,M,Ws,Ww,Wk=fit(X);T={f:[round(float(v)*20) for v in [*Ws[i],Ww[i]/2,Wk[i]]] for f,i in V.items()}
    T={f:v for f,v in T.items() if any(v)}
    o={'b':[round(float(v)*20) for v in [*Ws[-1],Ww[-1]/2,Wk[-1]]],'t':T};json.dump(o,open('words.json','w'),separators=(',',':'));import gzip;b=open('words.json','rb').read();print('size KB',len(b)//1024,'packed',len(gzip.compress(b))//1024,len(T))
