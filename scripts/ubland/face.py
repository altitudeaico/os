from lib import *
class Head:
    """head in its own space: centre 0, faces -y, about 1.9 tall"""
    def __init__(s,o):
        s.o=dict(ex=.345,ez=.05,er=.285,ew=.235,eu=.185,ed=.14,tilt=.10,mz=-.44,mw=.255,mo=.135,mc=.085,lip='#a85a50',skin='#8b5c40',blush='#a9584a',jaw=1.0); s.o.update(o)
    def base(s,p):
        q=p.copy(); q[...,0]=np.abs(q[...,0]); j=s.o['jaw']
        d=ell(q,(0,.08,.22),(.86,.90,.82)); d=smin(d,ell(q,(0,-.12,-.30),(.68*j,.66,.56)),.22)
        d=smin(d,sph(q,(.36,-.42,-.28),.29),.26); d=smin(d,sph(q,(0,-.52,-.70),.17),.22)
        d=smax(d,-ell(q,(.40,-1.06,.08),(.30,.24,.20)),.14)            # eye hollows
        n=cone(q,(0,-.80,.02),(0,-.89,-.13),.035,.070); n=smin(n,sph(q,(0,-.935,-.165),.095),.06); n=smin(n,ell(q,(.095,-.86,-.185),(.068,.075,.055)),.05)
        d=smin(d,n,.09)
        e=ell(q,(.87,.10,-.05),(.085,.19,.25)); e=smax(e,-ell(q,(.945,.02,-.02),(.06,.10,.15)),.05); d=smin(d,e,.05)  # ears
        d=smin(d,cone(q,(0,.14,-.55),(0,.16,-1.5),.225,.235),.16)
        return d
    def front(s,x,z,f=None):
        f=f or s.base; x=np.atleast_1d(np.asarray(x,float)); z=np.atleast_1d(np.asarray(z,float)); y=np.full(x.shape,-1.6)
        for _ in range(60): y=y+.8*f(np.stack([x,y,z],-1))
        return y
    def lids(s,x,z):
        o=s.o; ax=np.abs(x); u=np.clip((ax-o['ex'])/o['ew'],-1,1); c=np.sqrt(np.clip(1-np.abs(u)**2.3,0,1)); t=o['ez']+o['tilt']*o['ew']*u
        return t+o['eu']*c,t-o['ed']*c,ax
    def mouth(s,x):
        o=s.o; t=np.clip(np.abs(x)/o['mw'],0,1); up=o['mz']+o['mc']*t**2; return up,up-o['mo']*np.clip(1-t**2,0,1)**.75
    def eye_c(s,sd): o=s.o; y=float(s.front(o['ex'],o['ez'])[0]); return V(sd*o['ex'],y+o['er']-.045,o['ez'])
    def full(s,p):
        o=s.o; d=s.base(p); ex=s.eye_c(1); q=p.copy(); q[...,0]=np.abs(q[...,0])
        d=smin(d,sph(q,ex,o['er']+.036),.05)
        a,b,ax=s.lids(p[...,0],p[...,2]); ap=np.maximum(np.maximum(p[...,2]-a,b-p[...,2]),ax-o['ex']-o['ew']); ap=np.maximum(ap,o['ex']-o['ew']-ax); ap=np.maximum(ap,p[...,1]+.35)
        d=smax(d,-ap,.022)
        up,lo=s.mouth(p[...,0]); mm=np.maximum(np.maximum(p[...,2]-up,lo-p[...,2]),np.abs(p[...,0])-o['mw']); mm=np.maximum(mm,p[...,1]+.42)
        d=smin(d,s.lipd(p),.035); d=smax(d,-mm,.02)
        return d
    def lipd(s,p):
        if not hasattr(s,'_l'):
            o=s.o; x=np.linspace(-o['mw']-.015,o['mw']+.015,25); up,lo=s.mouth(x); t=np.abs(x)/x.max(); cup=.022*np.exp(-((np.abs(x)-.075)/.05)**2)-.012*np.exp(-(x/.03)**2)
            U=np.stack([x,s.front(x,up+.02)+.018,up+.022+cup],1); L=np.stack([x,s.front(x,lo-.02)+.012,lo-.028],1); s._l=(U,.027*(1-t**3)+.009,L,.038*(1-t**2.2)+.009)
        U,ru,L,rl=s._l; m=(np.abs(p[...,2]-s.o['mz'])<.42)&(p[...,1]<-.3)&(np.abs(p[...,0])<.6); d=np.full(p.shape[:-1],.3)
        if m.any(): q=p[m]; d[m]=np.minimum(poly(q,U,ru),poly(q,L,rl))
        return d
    def build(s,M,h=.0145,lash='#120a08',brow='#23130d',iris='#5a3018',browdz=0,shadow=None):
        o=s.o; v,f=grid(s.full,(-1.05,-1.15,-1.45),(1.05,1.1,1.15),h)
        sk=srgb(o['skin']); c=np.tile(sk,(len(v),1)); ld=s.lipd(v); w=np.clip(1-(ld-.004)/.022,0,1)[:,None]; 
        ck=np.exp(-(((np.abs(v[:,0])-.47)/.19)**2+((v[:,2]+.24)/.16)**2))*(v[:,1]<-.2); c=c+(srgb(o['blush'])-c)*(.55*ck)[:,None]
        nz=np.exp(-((v[:,0]/.13)**2+((v[:,2]+.17)/.10)**2))*(v[:,1]<-.7); c=c+(srgb(o['blush'])-c)*(.22*nz)[:,None]
        a,b,ax=s.lids(v[:,0],v[:,2]); 
        if shadow is not None:
            e=np.exp(-((np.abs(v[:,0])-o['ex'])/.25)**4)*np.clip((v[:,2]-a+.02)/.05,0,1)*np.clip(1-(v[:,2]-a)/.13,0,1)*(v[:,1]<-.4); c=c+(srgb(shadow)-c)*(.5*e)[:,None]
        c=c+(srgb(o['lip'])-c)*w
        head=[obj('head',v,f,M['skin'],c,relax=3)]
        # eyes
        for sd in (-1,1):
            C=s.eye_c(sd); nu,nv=160,120; g=V(-sd*.07,-1,.03); g/=np.linalg.norm(g); R=np.stack([np.cross(g,V(0,0,1)),np.cross(np.cross(g,V(0,0,1)),g),g],1); R/=np.linalg.norm(R,axis=0)
            vv,ff=ball((0,0,0),1,nu,nv); an=np.arccos(np.clip(vv[:,2],-1,1)); th=np.arctan2(vv[:,1],vv[:,0]); ir=.62; pu=.30; ic=srgb(iris)
            col=np.tile(srgb('#f4efe9'),(len(vv),1)); k=an<ir; fib=.85+.25*np.sin(th*37)*np.sin(th*23+1); gr=np.clip((an-pu)/(ir-pu),0,1); lo=np.clip((-np.sin(th)+.3),0,1)
            iri=ic*(fib*(.55+.9*gr*(.4+lo)))[:,None]; iri=iri*(1-.75*np.clip((an-.53)/.09,0,1))[:,None]; col[k]=iri[k]; col[an<pu]=.002; vv=vv*(1-.0*an)[:,None]
            head.append(obj('eye',(vv*o['er'])@R.T+C,ff,M['eye'],col))
            for (dx,dz,r) in ((-.075,.085,.036),(.065,-.07,.016)):
                q=g+V(dx/o['er'],0,dz/o['er']); q/=np.linalg.norm(q); vb,fb=ball(C+q*(o['er']+.004),r,14,10); head.append(obj('glint',vb,fb,M['glint']))
            # lashes: a soft dark line plus a few flicks at the outer corner
            bag=Bag(); x=np.linspace(-o['ew']*.98,o['ew']*1.03,30); X=sd*(o['ex']+x); up,_,_=s.lids(X,0*X); uu=np.clip(np.abs(x/o['ew']),0,1); Z=np.where(uu>=.98,o['ez']+o['tilt']*x,up)
            Yy=np.array([C[1]-math.sqrt(max(.001,(o['er']+.040)**2-(X[i]-C[0])**2-(Z[i]-C[2])**2)) for i in range(30)]); P=np.stack([X,Yy,Z],1); vb,fb=tube(P,.004+.0145*np.clip((x+o['ew'])/(o['ew']),0,1),8); bag.add(vb,fb,srgb(lash))
            for i in (16,19,22,25,28):
                w=i/29; d=V(sd*(.35+.75*w**2),-.7,.30+.10*w); d/=np.linalg.norm(d); Ln=.03+.05*w; t=np.linspace(0,1,7)[:,None]; q=P[i]+d*Ln*t+V(0,0,1)*Ln*.45*t**2; vb,fb=tube(q,.010*(1-t[:,0]*.85),6); bag.add(vb,fb,srgb(lash))
            head.append(bag.make('lash',M['lash']))
            # brow
            t=np.linspace(0,1,26); bx=sd*(.135+.42*t); bz=o['ez']+.315+browdz+.075*np.sin(np.pi*(t*.80+.10))-.045*t; by=s.front(bx,bz)-.016; vb,fb=tube(np.stack([bx,by,bz],1),(.056*np.sin(np.pi*np.clip(t*.84+.16,0,1))**.6+.004),10,flat=.45); bag=Bag(); bag.add(vb,fb,srgb(brow)); head.append(bag.make('brow',M['hair']))
        # mouth inside, teeth, tongue
        cy=float(s.front(0,o['mz'])[0]); vb,fb=ball((0,cy+.32,o['mz']-.05),(o['mw']*1.05,.22,.24)); head.append(obj('inside',vb,fb,M['dark']))
        bag=Bag(); xs=[-3.35,-2.5,-1.55,-.52,.52,1.55,2.5,3.35]; ws=[.036,.040,.046,.052]
        for i,xx in enumerate(xs):
            x=xx*.082*o['mw']/.33; wd=ws[int(3-min(3,abs(abs(xx)-.5)//.95))]*o['mw']/.33; up,_=s.mouth(np.array([x])); y=float(s.front(x,o['mz'])[0])+.085; hh=.047*(1-.05*abs(xx)); u=np.linspace(0,2*np.pi,20,endpoint=False)
            vv,ff=ball((0,0,0),1,20,14); vv=np.sign(vv)*np.abs(vv)**.42; a=-x*1.5; Rz=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]); bag.add((vv*V(wd,.03,hh))@Rz.T+V(x,y,up[0]-hh*.62),ff,srgb('#fbf7f0'))
        head.append(bag.make('teeth',M['teeth']))
        vb,fb=ball((0,cy+.17,o['mz']-o['mo']-.005),(o['mw']*.55,.14,.06)); head.append(obj('tongue',vb,fb,M['tongue']))
        return head
