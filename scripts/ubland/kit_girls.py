"""Elsie and Emma: the family's own 3D characters, made light enough for the TV and given joints."""
from kit import *
import girls as G, face as FA
from girls import ARMD,ARM,nrm
SCALE=.2
# ---- lighter versions of the heavy pieces ----
_l=lib.lathe
def lathe(zs,a,b,nu=160,*r,**k):
    zs=np.asarray(zs,float); keep=np.unique(np.linspace(0,len(zs)-1,min(len(zs),7 if len(zs)<30 else 11)).round().astype(int)); pick=lambda x:x if np.ndim(x)==0 else np.asarray(x)[keep]
    nn=len(zs); w=r[0] if r else k.get('wave'); 
    if 'cy' in k: k['cy']=pick(k['cy'])
    return _l(zs[keep],pick(a),pick(b),{160:40,300:72,420:126,120:36,80:18,60:16}.get(nu,nu),*r,**k)
def braid(bag,P,r,c0,c1=None,turn=None,curl=.0,taper=.7,gold=None,cphase=0,curlr=.075,skip_curl=False):
    Q,L=spline(P,400); m=int(400*(1-curl)); lob=r*2.35; n=max(6,int(L*(1-curl)/lob)); 
    if L<1.3 and not curl: n=max(6,int(L/(r*3.3)))
    idx=np.linspace(0,m-1,n*2 if curl else n); q=np.stack([np.interp(idx,np.arange(400),Q[:,j]) for j in range(3)],1); T,N,B=frames(q); i=np.arange(len(q)); 
    if curl: k=i//2; big=(i%2==0); sg=np.where(k%2,1,-1); R=r*1.18*np.where(big,1.05,.66)*(1-(1-taper)*idx/400); q=q+(sg*r*.24*big)[:,None]*B; ks=4
    else: R=r*1.15*np.where(i%2,1.0,.8)*(1-(1-taper)*idx/400); ks=4; k=i
    g=np.clip((idx/400-.45)/.45,0,1)[:,None]; col=c0+((gold if gold is not None else c0)-c0)*g; col=col*np.where((k%2)[:,None],1.25,.85)*np.where((i%2==0)[:,None],1.15,.7)
    v,f=lib.tube(q,R,ks,flat=.85); bag.add(v,f,np.vstack([np.repeat(col,ks,0),col[0],col[-1]]))
    if curl:
        nt=12; ii=np.linspace(m-6,399,nt); g=np.stack([np.interp(ii,np.arange(400),Q[:,j]) for j in range(3)],1); w=np.linspace(0,1,nt); t=w*L*curl/.30*2*np.pi+cphase; rad=curlr*np.minimum(1,w*5)*(1-.25*w)
        for off in (0,2.4):
            Y=g+np.stack([rad*np.cos(t+off),rad*np.sin(t+off),0*t],1); c=c0+((gold if gold is not None else c0)-c0)*np.clip(.6+w*1.2,0,1)[:,None]; v,f=lib.tube(Y,r*.8*(1-.6*w),3); bag.add(v,f,np.vstack([np.repeat(c*np.where((np.arange(nt)%2)[:,None],1.12,.9),3,0),c[0],c[-1]]))
_r=G.ringlathe
def ringlathe(*a,nu=300,steps=16,**k): return _r(*a,nu={300:72,420:126,120:36}[nu],steps=6,**k)
G.ringlathe=ringlathe; G.lathe=lathe; G.braid=braid; G.solid=lambda o,*a,**k:o
CAP=dict(flutter=500,head=4600,body=3400,legs=900,cap=1500,brow=90,glint=36,glasses=620,hoop=150,inside=80,laces=260,lash=190,pearl=60,ring=100,scrunchie=300,sole=420,upper=900,teeth=220,tongue=70,collar=240,bow=700,knot=90,heart=160,hem=260,edge=80,sparkle=210,strap=120,trim=220)
LOOK=dict(skin=(.56,0,SKIN),eye=(.07,0,0),glint=(.3,0,1),lash=(.6,0,0),hair=(.46,0,0),dark=(.8,0,0),teeth=(.2,0,0),tongue=(.4,0,0),tweed=(.92,0,TWEED),gold=(.24,.9,0),pearl=(.18,.1,0),white=(.5,0,0),lilac=(.75,0,0),frame=(.12,.25,0),satin=(.34,.05,0),vc=(.45,0,0),gem=(.08,.2,0),orga=(.5,0,ORGANZA),orgh=(.3,.1,ORGANZA),sock=(.85,0,0),sequin=(.25,.35,SEQUIN),glitter=(.25,.4,SEQUIN))
FLAT=dict(glint='#ffffff',dark='#2a0808',tongue='#a8433f',tweed='#ece3d2',gold='#e8b04a',pearl='#f6eee6',white='#f3f1f0',lilac='#a884dc',frame='#cdbdd8',satin='#b28ae6',gem='#d86be0',orgh='#f4defd',sock='#d9c4f2',sequin='#d9c0f4',glitter='#c07be8')
def eyes(M,H,z0,iris):
    o=H.o; ic=srgb(iris)
    for sd in (-1,1):
        C=H.eye_c(sd)+V(0,0,z0); g=nrm(V(-sd*.07,-1,.03)); X=nrm(np.cross(g,V(0,0,1))); Y=np.cross(X,g); nu=28; v=[];c=[];f=[]
        rings=[(0,.002),(.30,.002),(.30,'i0'),(.42,'i1'),(.53,'i2'),(.62,'i3'),(.62,'w'),(.9,'w'),(1.25,'w'),(1.7,'w')]
        for a,k in rings:
            for j in range(nu):
                t=2*np.pi*j/nu; v.append(C+o['er']*(math.sin(a)*(math.cos(t)*X+math.sin(t)*Y)+math.cos(a)*g)); low=np.clip(-math.sin(t)+.35,0,1); fib=.85+.3*(j%2)
                c.append(np.full(3,.002) if k==.002 else srgb('#f7f3ee') if k=='w' else ic*{'i0':.5,'i1':1.0+.9*low,'i2':1.1+1.5*low,'i3':.3}[k]*fib)
        for i in range(len(rings)-1):
            for j in range(nu): f.append((i*nu+j,(i+1)*nu+j,(i+1)*nu+(j+1)%nu,i*nu+(j+1)%nu))
        M.add(v,f,c,rough=.07,keep=True)
        # eyelid: a skin cap that tucks inside the head until she blinks
        v,f=ball((0,0,0),1,16,10); er=o['er']+.030; keep=v[:,1]<.3; M.add(v*er+C,[q for q in f if keep[list(q)].all()],srgb(o['skin'])*.92,rough=.56,sp=LID,uv=np.tile([[C[0]*SCALE,C[2]*SCALE]],(len(v),1)),keep=True)
def girl(which):
    lib.reset(); mats=G.mats(); objs=getattr(G,which)(mats,.026); dg=bpy.context.evaluated_depsgraph_get(); names={m.name:k for k,m in mats.items()}; M=Model(which); tags=[]
    H0=dict(elsie=7.05,emma=5.55)[which]
    keep={}; 
    orig=FA.Head.build
    for o in objs:
        kind=o.name.split('.')[0]; mk=names[o.data.materials[0].name]
        if kind in('eye',): continue
        d=o.evaluated_get(dg).data; v=np.empty(len(d.vertices)*3,np.float32); d.vertices.foreach_get('co',v); v=v.reshape(-1,3).astype(float); A=np.array(o.matrix_world); v=v@A[:3,:3].T+A[:3,3]
        f=[tuple(p.vertices) for p in d.polygons]; bad=np.abs(v).max(1)>12
        if bad.any(): f=[q for q in f if not bad[list(q)].any()]; v[bad]=0
        c=srgb(FLAT[mk]) if mk in FLAT else None
        if c is None: a=np.empty(len(v)*4,np.float32); d.color_attributes['Col'].data.foreach_get('color',a); c=a.reshape(-1,4)[:,:3].astype(float)
        uv=None
        if d.uv_layers and mk=='tweed': u=np.empty(len(d.loops)*2,np.float32); d.uv_layers[0].data.foreach_get('uv',u); li=np.empty(len(d.loops),int); d.loops.foreach_get('vertex_index',li); uv=np.zeros((len(v),2)); uv[li]=u.reshape(-1,2)
        r=LOOK[mk]; M.add(v,f,c,rough=r[0],metal=r[1],sp=r[2] if kind!='glint' else 0,emis=1 if kind=='glint' else 0,target=CAP.get(kind),uv=uv); tags.append(kind)
    H=girl.heads[which]; n=len(M.P); eyes(M,H,H0,dict(elsie='#6b3a1f',emma='#4e2c14')[which]); tags+=['head']*(len(M.P)-n)
    print(which,M.tris(),{k:sum(len(p['f']) for p,t in zip(M.P,tags) if t==k) for k in sorted(set(tags))})
    A=ARM[which]; sh=A['S']; hip=dict(elsie=3.05,emma=2.5)[which]; knee=dict(elsie=2.05,emma=1.55)[which]; hx=.3; neck=H0-.75; waist=dict(elsie=4.45,emma=3.35)[which]
    B=[('root',-1,(0,0,0)),('hips',0,(0,.02,waist)),('chest',1,(0,.05,waist+.45)),('head',2,(0,.12,neck))]
    for s_,sd in (('L',1),('R',-1)): B+= [('arm'+s_,2,(sd*sh[0],sh[1],sh[2])),('fore'+s_,len(B),(sd*A['E'][0],A['E'][1],A['E'][2]))]
    for s_,sd in (('L',1),('R',-1)): B+= [('leg'+s_,1,(sd*hx,0,hip)),('shin'+s_,len(B),(sd*(hx+.03),-.03,knee))]
    B+= [('skirt',1,(0,0,waist-.1)),('hairL',3,(.75,0,H0+(.3 if which=='emma' else -.1))),('hairR',3,(-.75,0,H0+(.3 if which=='emma' else -.1))),('hairB',3,(0,.7,H0-.1))]
    ix={b[0]:i for i,b in enumerate(B)}; ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    def weights(v,own,s):
        n=len(v); kind=np.array([tags[i] for i in own]); W=np.zeros((n,len(B))); x,y,z=v.T; I=ix; head=np.isin(kind,['head','brow','glint','lash','inside','teeth','tongue','cap','hoop','glasses','sparkle'])|((np.isin(kind,['bow','knot']))&(z>5)); W[head,I['head']]=1
        hd=(kind=='head')&(z<neck+.12); t=ss(neck-.35,neck+.1,z[hd]); W[hd]=0; W[hd,I['head']]=t; W[hd,I['chest']]=1-t
        m=kind=='braids'; t=ss(H0+.25,H0-.9,z[m]) if which=='elsie' else ss(.78,1.1,np.hypot(x[m],y[m])); b=np.clip((y[m]-.35)/.4,0,1); r=(x[m]>0)
        W[m,I['head']]=1-t; W[m,I['hairB']]=t*b; W[np.where(m)[0][r],I['hairL']]=(t*(1-b))[r]; W[np.where(m)[0][~r],I['hairR']]=(t*(1-b))[~r]
        m=np.isin(kind,['body','scrunchie']); q=v[m].copy(); q[:,0]=np.abs(q[:,0]); a=(q-sh)@ARMD; arm=ss(-.10,.22,a)*ss(.0,.14,q[:,0]-.40); el=ss(-.16,.16,a-A['a']); L=x[m]>0; k=np.where(m)[0]; c=ss(waist-.2,waist+.5,z[m])
        nk=ss(neck-.3,neck+.1,z[m])*(q[:,0]<.45)
        for sd,sel in (('L',L),('R',~L)): W[k[sel],I['arm'+sd]]=(arm*(1-el))[sel]; W[k[sel],I['fore'+sd]]=(arm*el)[sel]
        W[k,I['head']]=(1-arm)*nk; W[k,I['chest']]=(1-arm)*(1-nk)*c; W[k,I['hips']]=(1-arm)*(1-nk)*(1-c)
        m=np.isin(kind,['top','collar','pearl','ring','bodice','trim','strap','flutter','edge']); c=ss(waist-.1,waist+.5,z[m]); W[m,I['chest']]=c; W[m,I['hips']]=1-c
        m=np.isin(kind,['flutter','edge']); t=.6*ss(.5,.8,np.abs(x[m])); k=np.where(m)[0]; W[k]*=(1-t)[:,None]; 
        for sd,s2 in (('L',1),('R',-1)): sel=x[m]*s2>0; W[k[sel],I['arm'+sd]]+=t[sel]
        W[(np.isin(kind,['sash','heart']))|(np.isin(kind,['bow','knot'])&(z<=5)),I['hips']]=1
        m=np.isin(kind,['legs','sock','upper','sole','laces'])|(np.isin(kind,['ruffle','hem'])&(z<1)); t=ss(knee-.22,knee+.22,z[m]); hp=ss(hip-.05,hip+.35,z[m]); k=np.where(m)[0]
        for sd,s2 in (('L',1),('R',-1)): sel=x[m]*s2>=0; W[k[sel],I['shin'+sd]]=(1-t)[sel]; W[k[sel],I['leg'+sd]]=(t*(1-hp))[sel]
        W[k,I['hips']]=hp
        m=np.isin(kind,['skirt','flap'])|(np.isin(kind,['ruffle','hem'])&(z>=1)); k=np.where(m)[0]; d=ss(waist,waist-1.2,z[m]); lg=(.42 if which=='elsie' else .22)*d*np.clip(np.abs(x[m])/.35,0,1)
        W[k,I['hips']]=1-d; W[k,I['skirt']]=d-lg
        for sd,s2 in (('L',1),('R',-1)): sel=x[m]*s2>=0; W[k[sel],I['leg'+sd]]=lg[sel]
        z0=W.sum(1)<1e-6; print('unweighted',z0.sum(),set(kind[z0])); W[z0,I['hips']]=1; return blend([(j,W[:,j]) for j in range(len(B))],n)
    M.bones=[[b[0],b[1],round(b[2][0]*SCALE,4),round(b[2][2]*SCALE,4),round(-b[2][1]*SCALE,4)] for b in B]
    M.extra=dict(eyez=round(float(-H.eye_c(1)[1]*SCALE),4)); M.finish(SCALE,ao=.62,dist=1.1,ground=False,weights=weights); return M
girl.heads={}
_H=FA.Head
class Head(_H):
    def build(s,*a,**k): girl.heads[girl.now]=s; return super().build(*a,**k)
G.Head=Head
def both():
    r=[]
    for w in ('elsie','emma'): girl.now=w; r.append(girl(w))
    return r
if __name__=='__main__': pack(both(),'/tmp/girls.bin')
