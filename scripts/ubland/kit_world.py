"""Unicorn, butterfly, food and everything you can build. Sculpted from smooth shapes; metres, z up, fronts face -y."""
from kit import *
from girls import nrm,spline
S=srgb; TAU=2*np.pi; rs=np.random.default_rng(11)
def rbox(p,c,b,r=.03): q=np.abs(p-V(*c))-(V(*b)-r); return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def cyl(p,c,r,h,k=.02): d=np.stack([np.hypot(p[...,0]-c[0],p[...,1]-c[1])-r+k,np.abs(p[...,2]-c[2])-h/2+k],-1); return np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)-k
def tor(p,c,R,r,ax=2): q=p-V(*c); o=[i for i in range(3) if i!=ax]; return np.hypot(np.hypot(q[...,o[0]],q[...,o[1]])-R,q[...,ax])-r
def bumps(p,s,a): return a*np.sin(p[...,0]*s+1.3*np.sin(p[...,1]*s*.7))*np.sin(p[...,1]*s+.7)*np.sin(p[...,2]*s*1.1+.4)
def mix(a,b,t): a=S(a) if isinstance(a,str) else a; b=S(b) if isinstance(b,str) else b; t=np.asarray(t)[...,None]; return a+(b-a)*np.clip(t,0,1)
def turn(M,prof,c,nu=24,loc=(0,0,0),wave=None,**k):
    """spin a profile [(r,z),...]; c one colour or one per row"""
    P=np.array(prof,float); a=np.linspace(0,TAU,nu,endpoint=False); v=[];col=[]; cs=c if isinstance(c,list) else [c]*len(P)
    for (r,z),q in zip(P,cs):
        w=wave(a,r,z) if wave else (0,0); rr=r+w[0]; v.append(np.stack([rr*np.cos(a)+loc[0],rr*np.sin(a)+loc[1],z+w[1]+0*a+loc[2]],1)); q=S(q) if isinstance(q,str) else q; col.append(np.broadcast_to(q,(nu,3)))
    f=[(i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j) for i in range(len(P)-1) for j in range(nu)]; return M.add(np.concatenate(v),f,np.concatenate(col),**k)
def tb(M,P,r,c,k=6,n=None,**kw):
    P=np.asarray(P,float)
    if n: P,_=spline(P,n)
    m=len(P); fit=lambda a:np.interp(np.linspace(0,1,m),np.linspace(0,1,len(a)),a)
    if np.ndim(r) and len(r)!=m: r=fit(r)
    v,f=tube(P,r,k); c=S(c) if isinstance(c,str) else np.asarray(c)
    if np.ndim(c)==2 and len(c)!=m: c=np.stack([fit(c[:,i]) for i in range(3)],1)
    if np.ndim(c)==2: c=np.vstack([np.repeat(c,k,0),c[0],c[-1]])
    return M.add(v,f,c,**kw)
def bl(M,c,r,col,nu=14,nv=10,**k): v,f=ball(c,r,nu,nv); return M.add(v,f,S(col) if isinstance(col,str) else col,**k)
def eye(M,C,r,g,iris,lash=True,sd=1,lashc='#2a1626'):
    g=nrm(V(*g)); X=nrm(np.cross(g,V(0,0,1))); Y=np.cross(X,g); nu=22; v=[];c=[];f=[]; ic=S(iris); C=V(*C)
    R=[(0,.004),(.42,.004),(.42,0),(.60,1),(.74,2),(.84,3),(.84,4),(1.2,4),(1.7,4)]
    for a,k in R:
        for j in range(nu):
            t=TAU*j/nu; v.append(C+r*(math.sin(a)*(math.cos(t)*X+math.sin(t)*Y*1.12)+math.cos(a)*g)); lo=np.clip(.35-math.sin(t),0,1); c.append(np.full(3,.004) if k==.004 else S('#fffafa') if k==4 else ic*[.5,1+lo,1.2+1.6*lo,.35][k])
    for i in range(len(R)-1):
        for j in range(nu): f.append((i*nu+j,(i+1)*nu+j,(i+1)*nu+(j+1)%nu,i*nu+(j+1)%nu))
    M.add(v,f,c,rough=.06,keep=True)
    for dx,dy,q in ((-.22,.30,.17),(.24,-.26,.08)): d=nrm(g+(dx*X+dy*Y)*1.0); bl(M,C+d*r*1.0,r*q,'#ffffff',8,6,emis=1,rough=.2)
    if lash:
        P=[C+r*1.05*nrm(math.sin(a)*Y*1.10+math.cos(a)*X*-sd+g*.55) for a in np.linspace(.15,2.5,9)]; tb(M,P,r*np.linspace(.13,.05,9),lashc,5)
        for a in (.35,.75,1.15): b=C+r*1.05*nrm(math.sin(a)*Y*1.1+math.cos(a)*X*-sd+g*.55); d=nrm(math.sin(a)*Y+math.cos(a)*X*-sd+g*.3); tb(M,[b,b+d*r*.28+Y*r*.05,b+d*r*.42+Y*r*.18],[r*.09,r*.06,r*.015],lashc,4)
def lock(M,P,r,u,n=11,k=6,fl=.6):
    """a lock of rainbow hair; u picks its place in the three tint colours"""
    Q,_=spline(P,n); t=np.linspace(0,1,n); R=r*(np.sin(np.pi*np.clip(t*.80+.16,0,1))**.7); v,f=tube(Q,R,k,flat=fl); c=np.repeat((.80+.35*np.sin(np.pi*t))[:,None]*np.ones(3),k,0); c=np.vstack([c,c[0],c[-1]]); uv=np.zeros((len(v),2)); uv[:,0]=(u+np.r_[np.repeat(t*.22,k),0,.22])%.999; M.add(v,f,c*.95,rough=.36,sp=TINTA,uv=uv)
# ================= creatures =================
def unicorn():
    M=Model('unicorn'); tag=[]
    def body(p):
        q=p.copy(); q[...,0]=np.abs(q[...,0]); d=smin(ell(p,(0,.10,.63),(.25,.40,.255)),sph(p,(0,-.17,.68),.235),.14); d=smin(d,sph(p,(0,.33,.655),.245),.14)
        d=smin(d,cone(p,(0,-.22,.80),(0,-.42,1.14),.165,.145),.12); d=smin(d,ell(p,(0,-.50,1.28),(.275,.265,.255)),.10); d=smin(d,ell(p,(0,-.725,1.175),(.150,.135,.115)),.11)
        for y in (-.22,.36): d=smin(d,smin(cone(q,(.135,y,.55),(.145,y-.01,.16),.100,.070),cone(q,(.145,y-.01,.15),(.15,y-.02,.05),.072,.092),.03),.09)
        d=smin(d,cone(q,(.15,-.42,1.45),(.205,-.40,1.63),.062,.012),.035); d=smax(d,-cone(q,(.165,-.475,1.47),(.215,-.44,1.60),.03,.004),.02)
        
        return np.maximum(d,-p[...,2]+.005)
    def col(v):
        c=np.tile(S('#fdf4fb'),(len(v),1)); x,y,z=np.abs(v[:,0]),v[:,1],v[:,2]; c=mix(c,'#f6c3e4',np.clip((.16-np.hypot(np.hypot(x,(y+.80)),(z-1.15)))/.10,0,1)*.55); c=mix(c,'#ff9cc6',np.exp(-(((x-.20)/.05)**2+((z-1.165)/.045)**2))*(y<-.5)*.8); c=mix(c,'#ff9fd0',(z>1.44)*(np.hypot(x-.19,y+.47)<.035)*(y<-.43)*1.0); c=mix(c,'#d9a7ee',np.clip((.135-z)/.02,0,1)); return c
    M.sdf(body,(-.34,-.98,0),(.34,.68,1.70),.0125,col,3600,rough=.42,sp=TINTB); tag.append('b')
    t=np.linspace(0,1,15); H=V(0,-.545,1.47)[None]+t[:,None]*V(0,-.13,.38); r=.052*(1-t*.93)*np.where(np.arange(15)%2,1.10,.90); a=np.arange(15); tb(M,H,r,np.where((a%2)[:,None],S('#ffe9a8'),S('#ffc04d')),10,rough=.18,metal=.35,emis=.15); tag.append('h')
    for sd in (-1,1): n=len(M.P); eye(M,(sd*.172,-.640,1.325),.104,(sd*.42,-1,.03),'#8a4fd0',sd=sd); tag+=['h']*(len(M.P)-n)
    n=len(M.P); a=np.linspace(-1,1,11); tb(M,[(.085*q,-.853+.055*q*q,1.128+.034*q*q) for q in a],.0085,'#8a4a78',6); [bl(M,(sd*.050,-.850,1.200),(.012,.010,.016),'#c27aa8',7,5) for sd in (-1,1)]; tag+=['h']*(len(M.P)-n)
    n=len(M.P)
    for i in range(6):   # fringe
        sd=1 if i%2 else -1; x=sd*(.02+.028*(i//2)); lock(M,[(x*.4,-.46,1.485),(x*1.5+sd*.03,-.62,1.55),(x*2.2+sd*.05,-.70,1.46),(x*2.6+sd*.045,-.70,1.375+.03*(i//2))],.050,(i*.17)%1,9)
    tag+=['h']*(len(M.P)-n); n=len(M.P)
    for i in range(15):   # mane down both sides
        u=i/14; sd=1 if i%2 else -1; b=V(0,-.34,1.50)*(1-u)+V(0,-.03,.93)*u; w=.10+.03*math.sin(i*2.1); ln=.42+.10*math.sin(i*1.7)
        lock(M,[b,b+V(sd*w,.07,.03),b+V(sd*(w+.10),.06,-.16),b+V(sd*(w+.045),.03+.05*math.sin(i),-.30),b+V(sd*(w+.10),.09,-ln)],.066,(i*.21)%1,10)
    tag+=['m']*(len(M.P)-n); n=len(M.P)
    for i in range(9):
        a=TAU*i/9; o=V(math.cos(a),0,math.sin(a))*(.02 if i%3==0 else .055); s=1+.25*math.sin(i*2.3); lock(M,[V(0,.52,.77)+o*.4,V(0,.68,.86)+o,V(o[0]*2.6,.86*s*.98,.70+o[2]*1.8),V(o[0]*3.2+.04*math.sin(i*2),.90,.44+o[2]*1.4),V(o[0]*2.4,.80+.05*math.cos(i),.22+.05*math.sin(i*3)),V(o[0]*3+.03,.95,.13+.03*i/9)],.070,(i*.23)%1,12)
    tag+=['t']*(len(M.P)-n)
    B=[('root',-1,(0,0,0)),('body',0,(0,.1,.62)),('neck',1,(0,-.2,.82)),('head',2,(0,-.43,1.17)),('legFL',1,(.14,-.22,.52)),('legFR',1,(-.14,-.22,.52)),('legBL',1,(.14,.36,.52)),('legBR',1,(-.14,.36,.52)),('tail',1,(0,.52,.77)),('tail2',8,(0,.86,.60))]
    ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
    def W(v,own,s):
        k=np.array([tag[i] for i in own]); x,y,z=v.T; w=np.zeros((len(v),10)); h=k=='h'; w[h,3]=1; m=k=='m'; s_=ss(1.05,1.42,z[m]-.55*y[m]-.16); w[m,3]=s_; w[m,2]=1-s_; m=k=='t'; q=ss(.72,1.0,y[m]+.5*(.75-z[m])); w[m,8]=1-q; w[m,9]=q
        m=k=='b'; t=z[m]-.75*y[m]; hd=ss(1.36,1.52,t); nk=ss(.88,1.12,t)*(y[m]<.1); lg=ss(.56,.38,z[m]); R=1-nk; w[m,3]=nk*hd; w[m,2]=nk*(1-hd); w[m,1]=R*(1-lg); i=np.where(m)[0]
        for b,sx,fr in ((4,1,1),(5,-1,1),(6,1,0),(7,-1,0)): sel=(x[m]*sx>=0)&((y[m]<.07)==bool(fr)); w[i[sel],b]=(R*lg)[sel]
        return blend([(j,w[:,j]) for j in range(10)],len(v))
    M.bones=[[b[0],b[1],b[2][0],b[2][2],-b[2][1]] for b in B]; return M.finish(1,.55,.4,True,weights=W)
def butterfly():
    M=Model('butterfly'); tag=[]
    fz=lambda p:smin(smin(ell(p,(0,0,.86),(.215,.20,.20)),ell(p,(0,.03,.50),(.115,.105,.20)),.05),smin(cone(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1),(.05,.02,.36),(.065,.0,.10),.042,.034),ell(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1),(.066,-.025,.065),(.045,.07,.035)),.02),.04)
    def body(p):
        q=p.copy(); q[...,0]=np.abs(q[...,0]); d=smin(fz(p),cone(q,(.09,-.01,.60),(.20,-.05,.44),.034,.030),.03); d=smin(d,sph(q,(.205,-.052,.43),.040),.02); return d
    def col(v): c=np.tile(S('#f3e2ff'),(len(v),1)); x,z=np.abs(v[:,0]),v[:,2]; c=mix(c,'#ff9cc6',np.exp(-(((x-.13)/.035)**2+((z-.80)/.03)**2))*(v[:,1]<0)*.9); b=np.clip((.60-z)/.04,0,1)*np.clip((.14-x)/.03,0,1); return mix(c,'#c08cf0',b*(.35+.35*np.sin(z*62)))
    M.sdf(body,(-.3,-.26,0),(.3,.26,1.12),.010,col,2600,rough=.6,sp=TINTB); tag.append('b')
    for sd in (-1,1):
        n=len(M.P); eye(M,(sd*.092,-.118,.895),.082,(sd*.24,-1,.02),'#3f8fd8',sd=sd); tb(M,[(sd*.06,-.02,1.04),(sd*.09,-.06,1.18),(sd*.17,-.10,1.26),(sd*.225,-.12,1.23)],[.012,.011,.010,.009],'#8a5cc0',5,10); bl(M,(sd*.228,-.12,1.225),.034,'#ffd46b',10,8,rough=.15,metal=.4); tag+=['h']*(len(M.P)-n)
    n=len(M.P); a=np.linspace(-1,1,11); tb(M,[(.055*q,-.196+.020*q*q,.800+.020*q*q) for q in a],.007,'#8a4a78',6); tag+=['h']*(len(M.P)-n); n=len(M.P)
    turn(M,[(.05,.655),(.13,.640),(.165,.605),(.135,.575),(.07,.57)],'#fff3fb',22,wave=lambda a,r_,z:(.022*np.sin(a*9)*(r_>.1),0*a),rough=.9,sp=ORGANZA); tag+=['b']*(len(M.P)-n)
    B=[('root',-1,(0,0,0)),('body',0,(0,0,.45)),('head',1,(0,0,.68)),('wing',1,(0,.10,.56))]
    def W(v,own,s): k=np.array([tag[i] for i in own]); t=np.where(k=='h',1,np.clip((v[:,2]-.64)/.08,0,1)); return blend([(1,1-t),(2,t)],len(v))
    M.bones=[[b[0],b[1],b[2][0],b[2][2],-b[2][1]] for b in B]; return M.finish(1,.5,.3,True,weights=W)
def wing():
    """one side; mirrored for the other"""
    M=Model('wing')
    def leaf(cx,cz,ang,L,w,dots,n=13,m=17,frill=.05):
        v=[];c=[];uv=[]; d=V(math.cos(ang),0,math.sin(ang)); e=V(-math.sin(ang),0,math.cos(ang))
        for i in range(n):
            t=i/(n-1); W_=w*(math.sin(math.pi*min(1,t*.93+.03))**.75)*(.55+.62*t)
            for j in range(m):
                s=2*j/(m-1)-1; fr=1+frill*math.sin(s*9)*t; p=V(cx,0,cz)+d*L*t*fr*(1-.10*s*s)+e*W_*s; p[1]=.05*math.sin(t*3)*(1-abs(s))+.03*abs(s)*t; v.append(p); ed=max(abs(s)**2.2,t**5); vein=abs(math.sin(s*7.5+t*1.2))**10*.30*(t>.12); k=(1-np.clip((ed-.70)/.12,0,1)*.86)*(1-vein); dot=any(math.hypot((s-a)*W_,(t-b)*L)<q for a,b,q in dots); c.append(np.full(3,1.25) if dot else np.full(3,k)); uv.append((min(.98,.04+t*.62+.10*abs(s)),0))
        f=[(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j) for i in range(n-1) for j in range(m-1)]; M.add(v,f,c,rough=.32,emis=.12,sp=TINTA,uv=uv,keep=True)
    leaf(.02,.02,.72,.72,.27,[(.0,.90,.030),(.42,.86,.024),(-.42,.86,.024),(.72,.74,.018),(-.7,.74,.018),(.1,.52,.062)]); leaf(.02,-.03,-.55,.50,.215,[(0,.88,.028),(.45,.84,.02),(-.45,.84,.02),(0,.50,.05)]); return M.finish(1,0)
# ================= food and treasure =================
def swirl(M,z0,r0,turns,col,h=.09,n=46,k=8,R=.032,**kw):
    t=np.linspace(0,1,n); a=t*turns*TAU; r=r0*(1-t)**.85; P=np.stack([r*np.cos(a),r*np.sin(a),z0+h*t*(1+.4*t)],1); return tb(M,P,R*(1-.65*t),col if not callable(col) else col(t),k,rough=.35,**kw)
def cupcake():
    M=Model('cupcake'); turn(M,[(.0,0),(.062,0),(.088,.085),(.080,.09)],['#e58bc0','#e58bc0','#ffc1e2','#ffc1e2'],28,wave=lambda a,r,z:(.004*np.sign(np.sin(a*14)),0*a),rough=.6)
    swirl(M,.095,.066,3.1,lambda t:np.array([mix(S('#ff9ed2'),S('#b9a0ff'),np.clip(x*2,0,1)) if x<.5 else mix(S('#b9a0ff'),S('#9fe3ff'),np.clip(x*2-1,0,1)) for x in t]),.085); 
    for i in range(16): a=i*2.4; z=.10+.055*(i/16); r=.088*(1-i/19); d=V(-math.sin(a),math.cos(a),.3)*.009; c=V(r*math.cos(a),r*math.sin(a),z); tb(M,[c-d,c+d],.0042,['#fff06b','#ff5fa2','#6be3ff','#8dff9a'][i%4],5,emis=.2)
    bl(M,(0,0,.20),.020,'#ffd46b',10,8,rough=.12,metal=.5); return M.finish(1,.45,.1)
def nectar():
    M=Model('nectar'); turn(M,[(0,.02),(.05,.02),(.066,.06),(.072,.115),(.064,.116)],'#ffb43c',20,rough=.05,sp=JELLY); turn(M,[(.0,0),(.045,0),(.02,.012),(.016,.024)],'#8fd97a',16,rough=.4)
    for i in range(6):
        a=TAU*i/6; d=V(math.cos(a),math.sin(a),0); e=V(-d[1],d[0],0); v=[];g=6
        for q in range(g): t=q/(g-1); w=.045*math.sin(math.pi*(t*.82+.12)); z=.02+.10*t; r=.052+.045*t**1.6; v+=[d*r+e*w*s+V(0,0,z+.006*(1-s*s)) for s in (-1,0,1)]
        M.add(v,[(q*3+s,q*3+s+1,q*3+s+4,q*3+s+3) for q in range(g-1) for s in (0,1)],mix('#ff7fc0','#ffd2ec',np.repeat(np.linspace(0,1,g),3)),rough=.5,sp=ORGANZA)
    tb(M,[(.02,0,.05),(.03,0,.16),(.055,0,.195)],.006,'#ffffff',6); return M.finish(1,.35,.1)
def floss():
    M=Model('floss'); turn(M,[(.004,0),(.026,.12)],'#fff6ea',12,rough=.7); f=lambda p:smin(smin(ell(p,(0,0,.19),(.085,.085,.075)),sph(p,(.035,.0,.235),.05),.03),sph(p,(-.04,.02,.225),.045),.03)+bumps(p,55,.006); M.sdf(f,(-.14,-.14,.08),(.14,.14,.31),.007,lambda v:mix('#ffb3dc','#a9d8ff',(v[:,2]-.14)/.13),700,rough=.95,sp=ORGANZA); return M.finish(1,.4,.1)
def slimefood(kind):
    M=Model('slime'+kind)
    if kind=='star':
        def f(p): a=np.arctan2(p[...,2]-.10,p[...,0]); r=np.hypot(p[...,0],p[...,2]-.10); return smax(r-(.072+.026*np.cos(5*(a-np.pi/2))),np.abs(p[...,1])-.034,.03)
        M.sdf(f,(-.13,-.07,-.01),(.13,.07,.22),.006,S('#ffffff'),600,rough=.05,sp=TINTB)
        for sd in (-1,1): bl(M,(sd*.026,-.036,.115),(.010,.006,.013),'#2a1626',8,6,rough=.1)
        tb(M,[(-.018,-.038,.092),(0,-.040,.084),(.018,-.038,.092)],.0035,'#2a1626',5,6)
    if kind=='cone':
        turn(M,[(.006,0),(.05,.115),(.056,.13),(.045,.13)],['#d98f45','#f0b468','#f7c888','#d98f45'],18,rough=.7); f=lambda p:np.minimum(smin(sph(p,(0,0,.165),.060),smin(cone(p,(.045,-.02,.15),(.05,-.024,.095),.018,.014),cone(p,(-.03,-.045,.15),(-.032,-.05,.11),.016,.012),.02),.025),smin(sph(p,(0,0,.235),.044),sph(p,(0,0,.275),.022),.03)); M.sdf(f,(-.09,-.09,.07),(.09,.09,.31),.006,S('#ffffff'),700,rough=.05,sp=TINTB)
    if kind=='cake':
        f=lambda p:smin(cyl(p,(0,0,.05),.085,.08,.02),smin(cyl(p,(0,0,.115),.058,.06,.018),sph(p,(0,0,.16),.026),.012),.012)-.004*np.sin(np.arctan2(p[...,1],p[...,0])*8)*np.clip(1-np.abs(p[...,2]-.07)*30,0,1); M.sdf(f,(-.12,-.12,0),(.12,.12,.2),.006,S('#ffffff'),800,rough=.05,sp=TINTB); turn(M,[(0,.0),(.115,.0),(.122,.010),(0,.010)],'#fff4fb',24,rough=.2)
        for i in range(8): a=TAU*i/8; bl(M,(.088*math.cos(a),.088*math.sin(a),.092),.013,'#ffffff',8,6,rough=.1)
    return M.finish(1,.3,.08)
def gem():
    M=Model('gem'); r=.10; k=6; a=np.arange(k)*TAU/k; T=np.stack([r*.6*np.cos(a),r*.6*np.sin(a),0*a+.17],1); Q=np.stack([r*np.cos(a+.52),r*np.sin(a+.52),0*a+.125],1); v=[];f=[];c=[]
    def t3(*p):
        n=len(v); v.extend(p); f.append((n,n+1,n+2)); q=.75+.5*rs.random(); c.extend([S('#ffe08a')*q]*3)
    for i in range(k): j=(i+1)%k; t3(V(0,0,.175),T[i],T[j]); t3(T[i],Q[i],T[j]); t3(T[j],Q[i],Q[j]); t3(Q[i],V(0,0,0),Q[j])
    M.add(v,f,c,rough=.08,metal=.25,emis=.55,keep=True); return M.finish(1,0)
def tray():
    M=Model('tray'); turn(M,[(0,0),(.17,0),(.19,.025),(.18,.025),(.165,.010),(0,.010)],'#f6e9ff',28,rough=.2,metal=.15); return M.finish(1,.2,.1)
# ================= plants =================
def tree(name,kind):
    M=Model(name); r=np.random.default_rng(len(name)*7+ord(kind[0]))
    if kind=='blossom':
        tb(M,[(0,0,-.1),(.05,0,.5),(-.06,.02,1.1),(.02,0,1.7)],[.20,.13,.11,.09],np.array([S('#8d6076'),S('#a57288'),S('#a57288'),S('#b98299')]),9,rough=.85); tb(M,[(-.03,0,1.0),(.35,.05,1.35),(.6,.0,1.7)],[.07,.05,.04],'#a57288',6); tb(M,[(-.03,0,1.15),(-.35,-.1,1.5),(-.55,-.1,1.8)],[.07,.05,.04],'#a57288',6)
        cs=[(0,0,2.25,.72),(.62,.05,1.9,.50),(-.60,-.08,1.95,.52),(.25,-.38,2.0,.48),(-.2,.42,2.05,.50),(.30,.2,2.70,.44),(-.28,-.05,2.68,.42)]; pal=('#e86fb0','#ffc2e4')
    elif kind=='lilac':
        tb(M,[(0,0,-.1),(-.04,0,.6),(.03,0,1.3)],[.17,.10,.08],np.array([S('#7d6a92'),S('#9581ab'),S('#9581ab')]),9,rough=.85); cs=[(0,0,1.75,.70),(.05,0,2.35,.52),(-.03,0,2.85,.34)]; pal=('#8a63d8','#d6bcff')
    else:
        tb(M,[(0,0,-.1),(0,0,.9)],[.14,.10],'#8a7a9a',9,rough=.85); cs=[(0,0,1.05,.62),(.33,.0,1.35,.42),(-.33,.05,1.3,.44),(.0,-.3,1.4,.40),(0,.05,1.75,.44)]; pal=('#4fbfa6','#bdf5dc')
    f=lambda p:_u([ell(p,(x,y,z),(q,q,q*.86)) for x,y,z,q in cs],.10)+bumps(p,13,.045)+bumps(p+3,29,.018)
    lo=[min(c[i]-c[3] for c in cs)-.15 for i in range(3)]; hi=[max(c[i]+c[3] for c in cs)+.15 for i in range(3)]; z0,z1=lo[2]+.2,hi[2]-.2
    M.sdf(f,lo,hi,.042,lambda v:mix(*pal,(v[:,2]-z0)/(z1-z0)*.9+.35*(bumps(v,13,-1)+bumps(v+3,29,-.6))),1500,rough=.9,sp=LEAF,relax=1); 
    if kind=='blossom':
        for i in range(36):
            c=cs[i%7]; d=nrm(r.normal(size=3)+V(0,-.3,.3)); bl(M,V(*c[:3])+d*c[3]*V(1,1,.86)*1.02,.045,'#fff2fa',6,4,sp=LEAF,rough=.8)
    return M.finish(1,.6,.8)
def _u(ds,k):
    d=ds[0]
    for e in ds[1:]: d=smin(d,e,k)
    return d
def bush():
    M=Model('bush'); f=lambda p:_u([ell(p,(0,0,.22),(.38,.32,.28)),ell(p,(.3,.05,.17),(.24,.24,.20)),ell(p,(-.3,-.03,.18),(.26,.24,.21))],.06)+bumps(p,22,.022); M.sdf(f,(-.7,-.5,-.02),(.7,.5,.6),.026,lambda v:mix('#5fae7e','#b9f0b0',v[:,2]/.5+.4*bumps(v,22,-1)),600,rough=.9,sp=LEAF,relax=1)
    for i in range(16): a=i*2.4; r=.33*math.sqrt((i+.5)/16); x,y=1.25*r*math.cos(a),r*math.sin(a); bl(M,(x,y,.47-.62*r*r*2.0),.036,['#ff9fd2','#fff3b0','#d3b4ff'][i%3],6,4,rough=.7,sp=LEAF)
    return M.finish(1,.6,.5)
def petals(M,c,n,L,w,col,col2,tilt=.3,z=0,up=0,seg=5,sp=LEAF,off=0,rough=.55,cup=.25,emis=0):
    for i in range(n):
        a=TAU*(i+off)/n; d=V(math.cos(a),math.sin(a),0); e=V(-d[1],d[0],0); v=[]
        for q in range(seg): t=q/(seg-1); W_=w*math.sin(math.pi*(t*.80+.13))**.8; h=math.sin(tilt+up*t)*L*t; v+=[V(*c)+d*(L*t*math.cos(tilt+up*t))+e*W_*s+V(0,0,h+cup*W_*(s*s)) for s in (-1,0,1)]
        M.add(v,[(q*3+s,q*3+s+1,q*3+s+4,q*3+s+3) for q in range(seg-1) for s in (0,1)],mix(col2,col,np.repeat(np.linspace(0,1,seg),3)),rough=rough,sp=sp,emis=emis)
def flower(name,k):
    M=Model(name); g='#5fae6e'
    if k==0: tb(M,[(0,0,0),(.01,0,.15),(0,0,.27)],.010,g,4,sp=LEAF); petals(M,(0,0,.27),7,.085,.030,'#ffffff','#ffe6f4',.25,seg=3); bl(M,(0,0,.285),(.030,.030,.02),'#ffcc4a',8,5,sp=LEAF)
    if k==1: tb(M,[(0,0,0),(-.01,0,.17),(0,0,.30)],.010,g,4,sp=LEAF); petals(M,(0,0,.30),5,.115,.044,'#ff8cc4','#ff5fa6',1.15,up=.25,seg=4,cup=.4)
    if k==2:
        tb(M,[(0,0,0),(.0,0,.2),(.01,0,.42)],.010,g,4,sp=LEAF)
        for i in range(12): a=i*2.4; z=.17+.022*i; r=.030*(1-i/16); bl(M,(r*math.cos(a),r*math.sin(a),z),.028*(1-i/20),['#a478ee','#c3a2ff'][i%2],5,4,sp=LEAF)
    if k==3: tb(M,[(0,0,0),(.01,0,.13),(0,0,.22)],.010,g,4,sp=LEAF); petals(M,(0,0,.22),5,.085,.042,'#8fd6ff','#4fa8f0',.35,seg=3); bl(M,(0,0,.235),.022,'#fff3b0',7,5,sp=LEAF)
    for a in (.5,3.4): d=V(math.cos(a),math.sin(a),0); M.add([V(0,0,.01),d*.06+V(.018,0,.09),d*.06+V(-.018,0,.09),d*.11+V(0,0,.13)],[(0,1,2),(1,3,2)],S('#6fbf74'),rough=.8,sp=LEAF)
    return M.finish(1,.3,.2)
def tuft():
    M=Model('tuft')
    for i in range(7):
        a=i*2.4; b=V(math.cos(a),math.sin(a),0)*.055*math.sqrt(i/7+.1); d=V(math.cos(a*1.3),math.sin(a*1.3),0); e=V(-d[1],d[0],0)*.017; h=.10+.04*math.sin(i*1.9); M.add([b-e,b+e,b+d*.02+V(0,0,h*.6)+e*.6,b+d*.02+V(0,0,h*.6)-e*.6,b+d*.06+V(0,0,h)],[(0,1,2),(0,2,3),(3,2,4)],np.array([S('#d2d2d2')]*2+[S('#ececec')]*2+[S('#ffffff')]),rough=.9,sp=LEAF)
    s=M.finish(1,0); s.n[:]=(0,1,0); return s
def shroom(name='shroom',glow=True):
    M=Model(name); tb(M,[(0,0,0),(.02,0,.22),(0,0,.42)],[.10,.07,.06],'#fff1e6',9,rough=.7); turn(M,[(.05,.40),(.26,.37),(.30,.42),(.25,.54),(.13,.63),(0,.655)],['#ffd9ee','#ffd9ee','#e85fa8','#ff7fc0','#ff9fd2','#ffb6de'],20,rough=.3)
    for a,b,q in ((0,.30,.045),(1.2,.7,.035),(2.4,.35,.05),(3.7,.6,.038),(4.7,.3,.042),(5.6,.75,.03)): r=.285*math.cos(b); bl(M,(r*math.cos(a),r*math.sin(a),.425+.215*math.sin(b)),q,'#fff6d8',8,6,emis=.75,rough=.4)
    return M.finish(1,.5,.3)
# ================= things to build =================
CREAM,PINK,LIL,GOLD,MINT,SKY='#fff6ee','#ff9fd0','#b897f2','#f0b64e','#a6ecd0','#a5dcff'
def blanket():
    M=Model('picnic'); n=21; x=np.linspace(-1,1,n); v=[(a*1.25,b*1.05,.022+.012*math.sin(a*7+b*3)*(abs(a)>.7 or abs(b)>.7)) for a in x for b in x]; f=[];c=[];vv=[]
    for i in range(n-1):
        for j in range(n-1):
            q=[i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1]; k=len(vv); vv+=[v[t] for t in q]; f.append((k,k+1,k+2,k+3)); a,b=(i//2)%2,(j//2)%2; edge=i in(0,n-2) or j in(0,n-2); c+=[S('#fffafc') if edge else mix('#ffffff','#ff7fb8',np.array((a+b)*.5))]*4
    M.add(vv,f,c,rough=.95,keep=True)
    f=lambda p:smax(rbox(p,(0,.05,.15),(.24,.17,.13),.05),-rbox(p,(0,.05,.24),(.21,.14,.14),.04),.01)+.005*np.sin(p[...,2]*110)*np.sign(np.sin((p[...,0]+p[...,1])*42)); M.sdf(f,(-.3,-.2,0),(.3,.3,.32),.012,lambda v:mix('#c98a4e','#eeb878',.5+.5*np.sin(v[:,2]*110)),900,rough=.8,relax=0); tb(M,[(-.22,.05,.27),(-.16,.05,.44),(0,.05,.50),(.16,.05,.44),(.22,.05,.27)],.018,'#d99a5a',6,12); 
    for px,py,q in ((-.08,.02,'#ffd27a'),(.07,.08,'#ff8fc0'),(.0,.0,'#fff3c4')): bl(M,(px,py,.27),.075,q,10,7,rough=.5)
    for sx,sy,q in ((-.92,-.42,PINK),(.92,-.42,LIL),(-.92,.48,SKY),(.92,.48,MINT)): M.sdf(lambda p:ell(p,(sx,sy,.075),(.25,.23,.075)),(sx-.3,sy-.3,-.02),(sx+.3,sy+.3,.2),.03,S(q),160,rough=.8); bl(M,(sx,sy,.142),.022,'#fff6ee',7,5)
    for i in range(3): a=i*2.1; bl(M,(.5*math.cos(a)*.6,-.45+.12*math.sin(a),.045),(.10,.10,.012),'#ffffff',14,5,rough=.15)
    return M.finish(1,.6,.4)
def lounge():
    M=Model('lounge'); petals(M,(0,0,.02),10,1.35,.42,'#c4a4ff','#8f68e0',.03,seg=6,sp=SKIN*0,cup=.06); tb(M,[(0,0,0),(0,0,.40)],[.16,.09],'#6fbf8a',10); turn(M,[(0,.38),(.42,.40),(.50,.45),(.46,.47),(0,.46)],['#ffd9f0','#ffd9f0','#ffb3de','#fff0fa','#fff6fc'],26,wave=lambda a,r,z:(.03*np.sin(a*7)*(r>.3),0*a),rough=.2); turn(M,[(0,.46),(.10,.47),(.12,.52),(0,.56)],'#ffd46b',16,rough=.4)
    for sx,sy in ((-.95,-.42),(.95,-.42),(-.95,.48),(.95,.48)):
        a=math.atan2(sy,sx); q=Model('c'); bl(q,(0,0,.14),(.27,.27,.12),'#ffb6de',16,8,rough=.75); petals(q,(.10,0,.10),5,.44,.17,'#ff9fd6','#d86ab8',1.0,up=.35,seg=5,sp=0,cup=.2,off=-.0,rough=.6)
        k=[p for p in q.P]; q.P=[k[0]]+[p for p in k[1:] if p['v'][:,0].mean()>.05]; M.join(q,(sx,sy,0),a)
    return M.finish(1,.6,.5)
def awning(M,x0,x1,y0,y1,z0,z1,cols,n=8,drop=.12):
    w=(x1-x0)/n; m=7
    for i in range(n):
        v=[]; 
        for q in range(m):
            t=q/(m-1); y=y1+(y0-y1)*t; z=z1+(z0-z1)*t**1.6; v+=[(x0+w*i,y,z),(x0+w*(i+.5),y,z+.03),(x0+w*(i+1),y,z)]
        v+=[(x0+w*i,y0-.01,z0-drop*.55),(x0+w*(i+.5),y0-.01,z0-drop),(x0+w*(i+1),y0-.01,z0-drop*.55)]; M.add(v,[(q*3+s,q*3+s+1,q*3+s+4,q*3+s+3) for q in range(m) for s in (0,1)],S(cols[i%2]),rough=.75)
def wheel(M,c,r): M.sdf(lambda p:np.minimum(tor(p,c,r,.032,1),cyl(p[...,[0,2,1]],(c[0],c[2],c[1]),.06,.09,.02)),(c[0]-r-.05,c[1]-.07,c[2]-r-.05),(c[0]+r+.05,c[1]+.07,c[2]+r+.05),.02,S(GOLD),420,rough=.3,metal=.6); [tb(M,[c,(c[0]+r*math.cos(a),c[1],c[2]+r*math.sin(a))],.014,CREAM,5) for a in np.arange(8)*TAU/8]
def bigcake(M,loc,s):
    q=Model('q'); t=np.linspace(0,1,34); turn(q,[(0,0),(.27,0),(.38,.34),(.35,.36)],['#e58bc0','#e58bc0','#ffc9e6','#ffc9e6'],36,wave=lambda a,r,z:(.018*np.sign(np.sin(a*12)),0*a),rough=.55); swirl(q,.40,.27,2.6,lambda t:np.array([mix('#fff2fa','#ff9ed2',np.array(x)) for x in t]),.36,40,9,.14); bl(q,(0,0,.86),.08,'#ff4f8f',12,9,rough=.1)
    for i in range(20): a=i*2.4; r=.37*(1-i/25); c=V(r*math.cos(a),r*math.sin(a),.44+.26*(i/20)); d=V(-math.sin(a),math.cos(a),.4)*.035; tb(q,[c-d,c+d],.016,['#fff06b','#9a7bff','#6be3ff','#8dff9a'][i%4],5,emis=.15)
    M.join(q,loc,0,s)
def cart():
    M=Model('cart'); M.sdf(lambda p:rbox(p,(0,.1,.62),(.78,.40,.26),.07),(-.9,-.4,.3),(.9,.6,1.0),.035,lambda v:mix('#ffb3da','#ffe3f2',(v[:,2]-.4)/.5),500,rough=.4); M.sdf(lambda p:rbox(p,(0,.1,.91),(.88,.50,.035),.03),(-1,-.5,.8),(1,.7,1),.03,S(CREAM),300,rough=.25)
    for i in range(6): x=-.62+.248*i; M.sdf(lambda p:tor(p,(x,-.31,.70),.115,.022,1),(x-.15,-.35,.55),(x+.15,-.27,.85),.018,S(GOLD),160,rough=.3,metal=.6)
    wheel(M,(-.55,-.38,.30),.27); wheel(M,(.55,-.38,.30),.27)
    for x in (-.80,.80): tb(M,[(x,-.30,.9),(x,-.30,1.72)],.03,CREAM,8,rough=.3); tb(M,[(x,.48,.9),(x,.48,1.95)],.03,CREAM,8,rough=.3); bl(M,(x,-.3,1.75),.05,GOLD,8,6,metal=.7,rough=.2)
    awning(M,-.98,.98,-.58,.56,1.70,2.02,('#ff8cc4','#fffaf4'),10); bigcake(M,(0,.15,2.0),.85); cc=cupcake_part()
    for i in range(5): M.join(cc,(-.62+.31*i,-.18+.10*(i%2),.945),i,1.35)
    return M.finish(1,.6,.6)
_cc=None
def cupcake_part():
    global _cc
    if _cc is None:
        _cc=Model('cc'); turn(_cc,[(0,0),(.062,0),(.088,.085),(.08,.09)],['#c78be5','#c78be5','#e6c1ff','#e6c1ff'],12,rough=.6); turn(_cc,[(.094,.085),(.098,.105),(.075,.13),(.078,.145),(.05,.165),(.045,.18),(0,.215)],['#ff9ed2','#ffb9e0','#ff9ed2','#ffb9e0','#ff9ed2','#ffb9e0','#fff0f8'],12,rough=.35); bl(_cc,(0,0,.215),.02,'#ffd46b',6,5)
    return _cc
def fountain():
    M=Model('nectarbar'); turn(M,[(0,0),(.95,0),(1.0,.10),(.98,.34),(.88,.36),(.84,.26),(0,.24)],['#c9a6f7','#c9a6f7','#e8d4ff','#fff2fc','#fff2fc','#d9b8ff','#d9b8ff'],40,wave=lambda a,r,z:(.035*np.sin(a*8)*(r>.7),0*a),rough=.35); turn(M,[(.80,.30),(.4,.315),(0,.32)],'#ffb43c',32,rough=.04,sp=JELLY,emis=.12)
    tb(M,[(0,0,.2),(.05,0,.7),(-.02,0,1.2)],[.13,.08,.07],'#6fbf8a',10,9); petals(M,(0,0,1.22),8,.62,.24,'#ff8fcb','#ffd66e',.55,up=-.7,seg=8,sp=0,cup=.12); petals(M,(0,0,1.24),6,.40,.17,'#ffc3e6','#ffd66e',.95,up=-.5,seg=6,sp=0,off=.5,cup=.15); turn(M,[(.0,1.25),(.12,1.26),(.13,1.34),(.06,1.40),(0,1.41)],['#ffcf5a']*5,14,rough=.5)
    for i in range(5):   # nectar arcs
        a=TAU*(i+.3)/5; d=V(math.cos(a),math.sin(a),0); tb(M,[d*.55+V(0,0,1.32),d*.68+V(0,0,1.20),d*.72+V(0,0,.8),d*.70+V(0,0,.32)],[.022,.03,.026,.034],'#ffbe4c',6,10,rough=.04,sp=JELLY,emis=.15)
    for sd in (-1,1): petals(M,(sd*.02,0,.55),1,.5,.13,'#8fdca0','#5fae7e',.5,up=-.9,seg=6,sp=0,off=0 if sd>0 else .5)
    return M.finish(1,.6,.6)
SL=('#ff7fc4','#9d7bff','#5fd0ff','#7ff0a8','#ffd95f')
def kitchen():
    M=Model('kitchen'); turn(M,[(0,0),(2.35,0),(2.4,.06),(2.3,.10),(0,.10)],['#e9d6ff','#e9d6ff','#fff4fb','#fff4fb','#fbeaff'],48,rough=.5)
    M.sdf(lambda p:rbox(p,(0,-.75,.50),(1.0,.36,.38),.07),(-1.1,-1.2,.05),(1.1,-.3,1.0),.04,lambda v:mix('#a98bf0','#d9c4ff',(v[:,2]-.1)/.7),420,rough=.4); M.sdf(lambda p:rbox(p,(0,-.75,.905),(1.12,.46,.045),.04),(-1.3,-1.3,.8),(1.3,-.2,1),.035,S('#fffaf6'),300,rough=.15)
    for i,x in enumerate((-.72,-.36,0,.36,.72)):   # drips over the front
        M.sdf(lambda p:smin(cone(p,(x,-1.215,.90),(x,-1.215,.74-.10*(i%2)),.075,.055),sph(p,(x,-1.215,.72-.10*(i%2)),.065),.03),(x-.12,-1.31,.5),(x+.12,-1.1,1.0),.022,S(SL[i]),160,rough=.05,sp=JELLY)
    M.sdf(lambda p:smax(rbox(p,(0,1.25,1.15),(1.75,.12,1.10),.06),-rbox(p,(0,1.10,1.45),(1.5,.1,.62),.04),.02),(-1.9,1.0,0),(1.9,1.5,2.4),.06,S('#ffe3f3'),600,rough=.6); M.sdf(lambda p:rbox(p,(0,1.12,1.18),(1.5,.17,.03),.02),(-1.6,.9,1.1),(1.6,1.35,1.25),.04,S('#fffaf4'),160)
    for i in range(5):   # giant slime jars
        x=-1.2+.6*i; turn(M,[(0,1.22),(.17,1.22),(.20,1.28),(.20,1.60),(.14,1.67)],S(SL[i]),16,(x,1.12,0),rough=.05,sp=JELLY,emis=.08); turn(M,[(.15,1.66),(.16,1.67),(.16,1.74),(0,1.76)],GOLD,14,(x,1.12,0),rough=.3,metal=.6); bl(M,(x-.09,.94,1.52),(.02,.015,.07),'#ffffff',6,5,emis=.8)
    for i in range(7): M.join(cupcake_part(),(-1.25+.4*i,1.05,.98+.0),i,1.1) if i in(0,2,4,6) else None
    for x in (-1.75,1.75):
        for y in (-1.0,1.2): 
            t=np.linspace(0,1,17); tb(M,[(x,y,.05+2.35*q) for q in t],.075,np.where((np.arange(17)%2)[:,None],S('#ff8cc4'),S('#fffaf4')),10,rough=.25)
    awning(M,-2.1,2.1,-1.45,1.5,2.36,2.86,('#b897f2','#fff6fc'),14,.18)
    f=lambda p:smin(_u([sph(p,(0,.1,2.98),.52),sph(p,(.44,.05,2.86),.32),sph(p,(-.46,.12,2.87),.34)],.12),_u([cone(p,(.2,-.40,2.85),(.24,-.60,2.55),.10,.07),cone(p,(-.35,-.25,2.8),(-.4,-.62,2.62),.09,.06)],.03),.12); M.sdf(f,(-.95,-.8,2.45),(.95,.75,3.6),.05,lambda v:mix('#ff6fbe','#ffb0e0',(v[:,2]-2.5)/.9),900,rough=.05,sp=JELLY)
    for sd in (-1,1): bl(M,(sd*.17,-.40,3.08),(.075,.05,.10),'#2a1626',12,8,rough=.06); bl(M,(sd*.17-.025,-.445,3.12),.024,'#ffffff',7,5,emis=1); bl(M,(sd*.31,-.36,2.97),(.07,.03,.04),'#ff4f9f',8,6)
    tb(M,[(-.09,-.44,2.97),(0,-.46,2.93),(.09,-.44,2.97)],.016,'#2a1626',6,8); return M.finish(1,.6,.8)
def bridge():
    """rainbow gate to a new land; path runs through along y"""
    M=Model('gate'); cols=['#ff7f9f','#ffb36b','#ffe57a','#9deaa0','#8fd0ff','#b79bff']; a=np.linspace(0,np.pi,30)
    for i,c in enumerate(cols): R=1.95-.135*i; tb(M,np.stack([R*np.cos(a),0*a,R*1.12*np.sin(a)+.25],1),.082,c,9,rough=.25,emis=.12)
    for sd in (-1,1): f=lambda p:_u([sph(p,(sd*1.62,0,.32),.42),sph(p,(sd*2.0,.05,.25),.32),sph(p,(sd*1.25,-.05,.22),.28),sph(p,(sd*1.65,-.25,.18),.28)],.10); M.sdf(f,(sd*1.62-1.0,-.7,-.02),(sd*1.62+1.0,.7,.9),.05,lambda v:mix('#e6d8ff','#ffffff',v[:,2]/.5),420,rough=.95,sp=ORGANZA)
    return M.finish(1,.45,.7)
def flosstree():
    M=Model('flosstree'); t=np.linspace(0,1,15); tb(M,[(.08*math.sin(q*5),0,-.05+1.7*q) for q in t],.12-.03*t,np.where((np.arange(15)%2)[:,None],S('#ff9ccb'),S('#fffaf4')),10,rough=.3)
    cs=[(0,0,2.15,.62),(.5,.05,1.9,.40),(-.5,0,1.95,.42),(.1,-.38,1.95,.38),(0,.1,2.65,.36)]; f=lambda p:_u([sph(p,c[:3],c[3]) for c in cs],.14)+bumps(p,16,.028)+bumps(p,37,.012); M.sdf(f,(-1.05,-.9,1.4),(1.05,.8,3.15),.045,lambda v:mix(mix('#ff9ed2','#cba4ff',(v[:,2]-1.5)/.8),S('#a5e0ff'),(v[:,2]-2.2)/.7),1500,rough=.95,sp=ORGANZA,relax=1)
    fl=Model('f'); turn(fl,[(.004,0),(.026,.12)],'#fff6ea',8); bl(fl,(0,0,.18),(.08,.08,.07),'#ffb3dc',10,8,sp=ORGANZA,rough=.9); 
    for x,y in ((-.55,-.55),(0,-.68),(.55,-.55)): turn(M,[(.13,0),(.15,.35),(.0,.36)],'#e6d2ff',14,(x,y,0),rough=.4); M.join(fl,(x-.05,y,.34),0,1.5); M.join(fl,(x+.06,y+.03,.34),0,1.3)
    return M.finish(1,.55,.7)
def sparklefountain():
    M=Model('sparklefountain'); w=lambda k:(lambda a,r,z:(.05*np.sin(a*k)*(r>.3),0*a)); turn(M,[(0,0),(1.15,0),(1.2,.12),(1.18,.42),(1.05,.45),(1.0,.32),(0,.30)],['#e6d3f7','#e6d3f7','#fff4fb','#fffafd','#fffafd','#cfe8ff','#cfe8ff'],44,wave=w(10),rough=.3); turn(M,[(1.0,.38),(.5,.39),(0,.39)],'#8fd8ff',30,rough=.03,sp=JELLY,emis=.1)
    tb(M,[(0,0,.3),(0,0,1.0)],[.16,.09],'#fff4fb',12,rough=.3); turn(M,[(.08,.95),(.5,1.02),(.60,1.14),(.52,1.15),(0,1.10)],'#fff4fb',32,wave=w(8),rough=.3); turn(M,[(.52,1.13),(0,1.14)],'#8fd8ff',24,rough=.03,sp=JELLY); tb(M,[(0,0,1.1),(0,0,1.45)],[.08,.05],'#fff4fb',10,rough=.3)
    def st(p): a=np.arctan2(p[...,2]-1.72,p[...,0]); r=np.hypot(p[...,0],p[...,2]-1.72); return smax(r-(.20+.075*np.cos(5*(a-np.pi/2))),np.abs(p[...,1])-.07,.07)
    M.sdf(st,(-.35,-.12,1.4),(.35,.12,2.05),.018,S('#ffd46b'),500,rough=.15,metal=.4,emis=.3)
    for i in range(8): a=TAU*i/8; d=V(math.cos(a),math.sin(a),0); tb(M,[d*.55+V(0,0,1.14),d*.72+V(0,0,1.10),d*.80+V(0,0,.75),d*.80+V(0,0,.38)],[.02,.028,.026,.034],'#bfeaff',6,9,rough=.03,sp=JELLY,emis=.2)
    return M.finish(1,.55,.6)
def stable():
    M=Model('stable'); M.sdf(lambda p:smax(rbox(p,(0,.3,1.0),(1.45,.85,1.0),.10),-smin(rbox(p,(0,-.2,.6),(.62,1.1,.75),.1),ell(p,(0,-.2,1.32),(.64,1.15,.5)),.05),.05),(-1.6,-.7,-.02),(1.6,1.3,2.2),.06,lambda v:mix('#ffd3ec','#fff4fb',v[:,2]/2),1300,rough=.6)
    f=lambda p:smax(_u([ell(p,(0,.3,2.15),(1.15,1.05,.62)),ell(p,(1.05,.3,1.95),(.75,.95,.45)),ell(p,(-1.05,.3,1.95),(.75,.95,.45)),ell(p,(.35,.2,2.6),(.6,.6,.42))],.14),1.72-p[...,2],.10); M.sdf(f,(-1.95,-1.0,1.6),(1.95,1.6,3.15),.07,lambda v:mix('#d9c6ff','#ffffff',(v[:,2]-1.7)/.7),1100,rough=.95,sp=ORGANZA)
    t=np.linspace(0,1,13); tb(M,[(0,-.42-.30*q,2.5+.85*q) for q in t],.13*(1-.92*t)*np.where(np.arange(13)%2,1.08,.92),np.where((np.arange(13)%2)[:,None],S('#ffe2a0'),S('#f0a93c')),12,rough=.2,metal=.7)
    for sd in (-1,1): bl(M,(sd*.42,-.66,2.18),(.10,.05,.03),'#6a4a8a',10,6); petals(M,(sd*1.05,-.62,.9),6,.20,.075,'#ff9fd0','#ffd46b',.1,seg=4,sp=0); bl(M,(sd*1.05,-.62,.92),.06,'#ffd46b',8,6)
    for i in range(12): a=i*2.4; r=.5*math.sqrt(i/12); tb(M,[(r*math.cos(a)-.12,.35+r*math.sin(a),.04),(r*math.cos(a)+.12,.38+r*math.sin(a),.07)],.03,'#ffe59a',5)
    return M.finish(1,.7,1.0)
def carousel():
    M=Model('carousel'); turn(M,[(0,0),(2.0,0),(2.05,.12),(1.95,.24),(0,.24)],['#ff9fd0','#ff9fd0','#ffd9ee','#fff6fb','#fbe6ff'],48,rough=.4); tb(M,[(0,0,.2),(0,0,2.6)],[.24,.20],'#ffe6f5',16,rough=.3)
    n=16; a=np.linspace(0,TAU,n+1)
    for i in range(n): 
        v=[]
        for r,z in ((0,3.45),(.7,3.15),(1.5,2.85),(2.15,2.62),(2.17,2.42)): 
            for q in (a[i],(a[i]+a[i+1])/2,a[i+1]): v.append((r*math.cos(q),r*math.sin(q),z-(.10 if z==2.42 and q==(a[i]+a[i+1])/2 else 0)))
        M.add(v,[(q*3+s,q*3+s+1,q*3+s+4,q*3+s+3) for q in range(4) for s in (0,1)],S(('#c9a4ff','#fff6fc')[i%2]),rough=.5); bl(M,(2.12*math.cos(a[i]),2.12*math.sin(a[i]),2.60),.055,'#ffe59a',7,5,emis=.9)
    bl(M,(0,0,3.52),.14,GOLD,12,9,metal=.7,rough=.15); return M.finish(1,.5,.8)
def horse():
    M=Model('horse'); q=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1); f=lambda p:_u([ell(p,(0,0,.0),(.14,.30,.15)),cone(p,(0,-.2,.08),(0,-.34,.34),.10,.08),ell(p,(0,-.42,.38),(.085,.15,.09)),cone(q(p),(.08,-.2,-.08),(.08,-.36,-.26),.05,.04),cone(q(p),(.08,.2,-.08),(.08,.30,-.32),.05,.04),cone(q(p),(.05,-.34,.45),(.06,-.33,.53),.022,.008)],.05); M.sdf(f,(-.25,-.65,-.4),(.25,.45,.6),.018,S('#fffafd'),900,rough=.2,sp=TINTB); t=np.linspace(0,1,9); tb(M,[(0,-.45-.10*q,.46+.24*q) for q in t],.030*(1-.9*t),GOLD,8,metal=.7,rough=.2)
    for i in range(7): b=V(0,-.36+.05*i,.46-.055*i); sd=1 if i%2 else -1; lock(M,[b,b+V(sd*.09,.05,-.02),b+V(sd*.12,.06,-.16)],.045,i*.19%1,6,5)
    for i in range(4): lock(M,[(0,.28,.04),((i-1.5)*.05,.44,.05),((i-1.5)*.07,.50,-.16)],.05,i*.27%1,7,5)
    tb(M,[(0,.02,-1.0),(0,.02,1.5)],.022,GOLD,8,metal=.8,rough=.2); M.sdf(lambda p:ell(p,(0,.04,.12),(.13,.14,.07)),(-.2,-.2,0),(.2,.3,.25),.03,S('#ff8cc4'),120,rough=.3); return M.finish(1,.4,.3,False)
def tower(M,x,y,r,h,wall,roof,rz=1.1,flag=None):
    turn(M,[(r*1.12,0),(r*1.05,.15),(r,.3),(r*.96,h*.7),(r,h*.86),(r*1.2,h*.94),(r*1.2,h),(r*1.05,h)],[mix(wall,'#ffffff',np.array(k)) for k in (0,.1,.2,.4,.4,.6,.7,.7)],26,(x,y,0),rough=.5); turn(M,[(r*1.30,h-.02),(r*1.05,h+rz*.16),(r*.55,h+rz*.55),(r*.16,h+rz*.88),(0,h+rz)],[roof,mix(roof,'#ffffff',np.array(.10)),mix(roof,'#ffffff',np.array(.22)),mix(roof,'#ffffff',np.array(.32)),GOLD],26,(x,y,0),wave=lambda a,q,z:(.012*np.sin(a*13)*(q>.1),0*a),rough=.35); bl(M,(x,y,h+rz+.05),.075,GOLD,10,8,metal=.7,rough=.15)
    for a in (-1.57,-.6,-2.5): 
        for z in ((h*.55,) if h<3 else (h*.40,h*.68)): c=(x+r*.99*math.cos(a),y+r*.99*math.sin(a)); bl(M,(c[0],c[1],z),(.10 if a==-1.57 else .07,.06,.17),'#ffe9a8',10,8,emis=.65,rough=.3)
def castle():
    M=Model('castle'); W1,W2,W3='#ffd0ea','#e2ccff','#cfe6ff'
    M.sdf(lambda p:smax(rbox(p,(0,.5,1.1),(2.0,1.2,1.1),.10),-smin(rbox(p,(0,-.8,.5),(.50,.6,.75),.05),ell(p,(0,-.8,1.2),(.52,.6,.52)),.05),.04),(-2.2,-.9,-.02),(2.2,1.9,2.4),.07,lambda v:mix(W1,'#fff6fb',v[:,2]/2.2),1300,rough=.55)
    for i in range(9): x=-1.8+.45*i; M.sdf(lambda p:rbox(p,(x,-.62,2.30),(.13,.11,.16),.04),(x-.2,-.8,2.1),(x+.2,-.4,2.55),.04,S('#fff6fb'),60)
    tower(M,-2.05,-.45,.55,2.7,W2,'#8f6be6',1.5); tower(M,2.05,-.45,.55,2.7,W2,'#8f6be6',1.5); tower(M,-1.15,1.1,.60,4.0,W1,'#ff7fbd',1.9); tower(M,1.15,1.1,.60,4.0,W3,'#5fb6f2',1.9); tower(M,0,1.0,.80,5.2,'#ffe3f3','#b07cf0',2.4)
    M.sdf(lambda p:smin(rbox(p,(0,-.66,.5),(.46,.05,.72),.04),ell(p,(0,-.66,1.2),(.47,.05,.46)),.03),(-.6,-.75,0),(.6,-.55,1.8),.04,lambda v:mix('#a56be0','#c89af5',(np.sin(v[:,0]*24)>0)*.6),260,rough=.5); bl(M,(.16,-.73,.62),.045,GOLD,8,6,metal=.7)
    cols=['#ff7f9f','#ffb36b','#ffe57a','#9deaa0','#8fd0ff','#b79bff']; a=np.linspace(0,np.pi,26)
    for i,c in enumerate(cols): R=.98-.065*i; tb(M,np.stack([R*np.cos(a),-.72+0*a,1.12+R*np.sin(a)],1),.036,c,7,rough=.2,emis=.2)
    return M.finish(1,.55,1.4)
def wardrobe():
    M=Model('wingshop'); turn(M,[(0,0),(1.05,0),(1.1,.08),(1.0,.14),(0,.14)],['#d9c0ff']*2+['#fff4fb']*2+['#fbeaff'],40,rough=.4); a=np.linspace(-.5,np.pi+.5,26); tb(M,np.stack([.82*np.cos(a),.35+0*a,1.15+1.0*np.sin(a)],1),.085,GOLD,10,rough=.2,metal=.75); v,f=ball((0,.38,1.15),(.78,.02,.95),30,16); M.add(v,f,S('#d3ecff'),rough=.03,metal=.55,emis=.12)
    for i in range(9): b=-.3+i*(np.pi+.6)/8; petals(M,(.84*math.cos(b),.27,1.15+1.02*math.sin(b)),5,.13,.05,'#ff9fd0','#ffd46b',.1,seg=3,sp=0); bl(M,(.84*math.cos(b),.25,1.17+1.02*math.sin(b)),.04,'#fff3b0',7,5)
    return M.finish(1,.5,.6)
def dance():
    M=Model('dance'); n=6; q=.62; cols=['#ff8fc8','#b795ff','#7fd4ff','#9df0b8','#ffe07a']
    M.sdf(lambda p:rbox(p,(0,0,.06),(n*q/2+.14,n*q/2+.14,.06),.05),(-2.2,-2.2,-.02),(2.2,2.2,.16),.07,S('#fff4fb'),300,rough=.3)
    for i in range(n):
        for j in range(n): x,y=(i-n/2+.5)*q,(j-n/2+.5)*q; h=q/2-.03; M.add([(x-h,y-h,.13),(x+h,y-h,.13),(x+h,y+h,.13),(x-h,y+h,.13)],[(0,1,2,3)],S(cols[(i*2+j*3)%5]),rough=.12,emis=.25)
    for sd in (-1,1): 
        x=sd*2.15; tb(M,[(x,1.6,0),(x+.05,1.6,1.2),(x-sd*.12,1.55,2.0)],[.09,.06,.05],'#6fbf8a',9,9); petals(M,(x-sd*.12,1.5,2.05),7,.55,.21,'#ffb0de','#a06be0',.9,up=-.35,seg=6,sp=0,cup=.2); bl(M,(x-sd*.12,1.5,2.18),.16,'#fff3b0',12,8,emis=.8)
        M.sdf(lambda p:rbox(p,(x*.98,.6,.42),(.24,.22,.40),.06),(x*.98-.3,.3,0),(x*.98+.3,.9,.9),.04,S('#8f6be6'),200,rough=.4); [bl(M,(x*.98,.37,z),(r,.03,r),'#ffd9f0',12,6) for z,r in ((.30,.16),(.63,.10))]
    return M.finish(1,.45,.6)
def waterfall():
    M=Model('waterfall'); 
    def f(p): return _u([rbox(p,(0,.7,.9),(1.3,.5,1.1),.25),rbox(p,(-1.1,.4,.55),(.6,.55,.75),.22),rbox(p,(1.15,.35,.45),(.6,.55,.65),.22),ell(p,(0,.8,2.0),(.9,.5,.5))],.15)+bumps(p,5,.07)
    M.sdf(f,(-2,-.4,-.02),(2,1.5,2.7),.075,lambda v:mix('#8f7fb8','#dccdf5',v[:,2]/2.4),1100,rough=.75,relax=1); turn(M,[(0,.05),(1.5,.05),(1.62,.16),(1.5,.24),(1.42,.14),(0,.13)],'#efe2ff',40,(0,-.5,0),rough=.4); turn(M,[(1.44,.18),(0,.19)],'#8fdcff',32,(0,-.5,0),rough=.03,sp=JELLY,emis=.1)
    n=9; v=[];
    for i in range(12): t=i/11; y=.35-.45*min(1,t*2.2); z=2.2-2.02*max(0,t-.05)**1.2; v+=[(x*.55*(1+.25*t),y-.05*math.cos(x*9)*.6,z) for x in np.linspace(-1,1,n)]
    M.add(v,[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j) for i in range(11) for j in range(n-1)],mix('#c9f2ff','#ffffff',np.abs(np.sin(np.tile(np.arange(n),12)*1.9))),rough=.05,sp=JELLY,emis=.18)
    for x,y,z,s,c in ((-1.3,.0,.9,.5,'#c79bff'),(-1.0,-.1,.75,.34,'#ff9fd8'),(1.35,.0,.75,.52,'#8fd8ff'),(1.05,-.12,.65,.32,'#c79bff'),(.75,.4,2.2,.42,'#ff9fd8'),(-.7,.4,2.2,.5,'#8fd8ff')): crystal_(M,(x,y,z),s,c)
    return M.finish(1,.6,.8)
def crystal_(M,loc,s,c):
    for dx,dy,h,t in ((0,0,1,0),(.22,.02,.65,.35),(-.2,.05,.72,-.32)):
        a=np.arange(6)*TAU/6; v=[]; f=[]; col=[]; d=V(math.sin(t),-.05,math.cos(t)); b=V(*loc)+V(dx,dy,0)*s
        for i in range(6):
            j=(i+1)%6; P=lambda q,r,z:b+V(math.cos(a[q])*r,math.sin(a[q])*r,0)*s+d*z*h*s; k=len(v); v+=[P(i,.13,0),P(j,.13,0),P(j,.16,.7),P(i,.16,.7),b+d*h*s]; f+=[(k,k+1,k+2,k+3),(k+3,k+2,k+4)]; col+=[S(c)*(.7+.12*((i*2)%5))]*5
        M.add(v,f,col,rough=.06,metal=.1,sp=JELLY,emis=.2,keep=True)
def crystal(): M=Model('crystal'); crystal_(M,(0,0,0),.75,'#c79bff'); crystal_(M,(.32,-.12,0),.42,'#ff9fd8'); return M.finish(1,.3,.4)
def cottage():
    M=Model('cottage'); f=lambda p:smax(smin(ell(p,(0,.2,.9),(1.35,1.15,1.25)),rbox(p,(0,.2,.5),(1.15,1.0,.55),.3),.2),-smin(rbox(p,(0,-1.0,.45),(.33,.3,.55),.05),ell(p,(0,-1.0,1.0),(.33,.3,.32)),.04),.03); M.sdf(f,(-1.5,-1.1,-.02),(1.5,1.5,2.0),.06,lambda v:mix('#fff0e2','#fffaf5',v[:,2]/1.5),1000,rough=.7)
    turn(M,[(1.30,1.42),(1.95,1.22),(2.05,1.36),(1.75,1.85),(1.2,2.4),(.55,2.75),(0,2.85)],['#ffd9ee','#ffd9ee','#e85fa8','#f576b6','#ff8cc4','#ffa3d2','#ffb6de'],44,(0,.2,0),wave=lambda a,r,z:(.05*np.sin(a*7),0*a),rough=.35)
    for a,b,q in ((-1.57,.35,.17),(-.7,.25,.14),(-2.4,.3,.15),(.4,.4,.16),(-1.0,.85,.13),(-2.1,.9,.12),(2.6,.35,.16),(1.5,.5,.15)): r=1.88*math.cos(b); bl(M,(r*math.cos(a),.2+r*math.sin(a),1.42+1.32*math.sin(b)),(q,q,q*.6),'#fffaf0',12,7,rough=.5)
    M.sdf(lambda p:smin(rbox(p,(0,-.78,.45),(.30,.05,.52),.04),ell(p,(0,-.78,.98),(.30,.05,.30)),.03),(-.4,-.9,0),(.4,-.65,1.4),.035,lambda v:mix('#8f6be6','#b795f5',(np.sin(v[:,0]*30)>0)*.6),220,rough=.5); bl(M,(.17,-.85,.52),.04,GOLD,8,6,metal=.7)
    for sd in (-1,1): v,f=ball((sd*.78,-.62,.95),(.22,.10,.22),16,10); M.add(v,f,S('#ffe9a8'),emis=.7,rough=.2); a=np.linspace(0,TAU,24,endpoint=False); tb(M,np.stack([sd*.78+.24*np.cos(a),-.74+.06*sd*np.cos(a)*0,.95+.24*np.sin(a)],1),.035,'#b897f2',7); [bl(M,(sd*.78-.2+.1*i,-.86,.68),.07,['#ff8cc4','#fff3b0','#a7e08f'][i%3],7,5) for i in range(5)]
    tb(M,[(.9,.5,2.0),(.95,.5,2.75)],[.15,.13],'#fff0e2',10); turn(M,[(.17,2.72),(.18,2.82),(.10,2.84)],'#e85fa8',12,(.95,.5,0)); return M.finish(1,.65,1.0)
def lamp():
    M=Model('lamp'); turn(M,[(.13,0),(.10,.08),(.035,.16),(.03,1.3)],'#fff4fb',12,rough=.3); tb(M,[(0,0,1.28),(0,0,1.5),(.12,0,1.62),(.24,0,1.55)],[.03,.028,.024,.02],'#fff4fb',8,12,rough=.3); petals(M,(.24,0,1.52),6,.17,.075,'#ff9fd6','#ffd9f0',-1.1,up=.3,seg=4,sp=0,cup=.1); bl(M,(.24,0,1.42),.075,'#fff0b8',10,8,emis=1); return M.finish(1,.3,.3)
def bench():
    M=Model('bench'); M.sdf(lambda p:rbox(p,(0,0,.38),(.62,.22,.045),.04),(-.7,-.3,.3),(.7,.3,.46),.03,S('#ffb3da'),260,rough=.4)
    def h(p): x=np.abs(p[...,0])-.30; return smax(smin(np.hypot(x,p[...,2]-.80)-.28,np.maximum(np.abs(p[...,0])+ (.80-p[...,2])*.0-.58,np.abs(p[...,2]-.62)-.18),.08),np.abs(p[...,1]-.20)-.04,.03)
    M.sdf(h,(-.7,.1,.4),(.7,.3,1.15),.03,S('#ff8cc4'),420,rough=.4)
    for x in (-.5,.5):
        for y in (-.14,.14): tb(M,[(x,y,0),(x,y,.36)],.035,GOLD,7,metal=.6,rough=.3)
    return M.finish(1,.5,.4)
def balloons():
    M=Model('balloons'); bl(M,(0,0,.05),(.12,.12,.06),GOLD,12,7,metal=.5,rough=.3)
    for i,(x,y,z) in enumerate(((0,0,1.75),(.27,.05,1.5),(-.27,.0,1.52),(.12,-.2,1.32),(-.13,-.16,1.28),(.02,.2,1.45))): c=['#ff7fbd','#a98bf5','#7fd4ff','#ffd95f','#8ff0b0','#ffa3d8'][i]; bl(M,(x,y,z),(.175,.175,.21),c,16,11,rough=.06,sp=JELLY); bl(M,(x-.06,y-.14,z+.08),(.02,.012,.035),'#ffffff',6,4,emis=1); tb(M,[(x,y,z-.2),(x*.6,y*.6,.7),(0,0,.1)],.006,'#ffffff',4,7)
    return M.finish(1,.25,.3)
def fence():
    M=Model('fence')
    for i in range(5): x=-.6+.3*i; M.sdf(lambda p:smin(rbox(p,(x,0,.26),(.055,.03,.26),.025),ell(p,(x,0,.54),(.075,.035,.07)),.03),(x-.12,-.08,0),(x+.12,.08,.65),.022,S('#fffafd'),90,rough=.4)
    for z in (.18,.40): tb(M,[(-.75,.02,z),(.75,.02,z)],.022,'#ffd9ee',6)
    return M.finish(1,.3,.3)
def toadhouse():
    M=Model('toadhouse'); tb(M,[(0,0,0),(0,0,.35),(0,0,.75)],[.42,.36,.30],'#fff3e6',18,rough=.7); turn(M,[(.28,.70),(.62,.60),(.68,.70),(.55,.98),(.28,1.18),(0,1.24)],['#ffe3f2','#ffe3f2','#7f5fe0','#9a7bf0','#b397f7','#c7b0ff'],28,rough=.35)
    for a,b,q in ((-1.57,.35,.09),(-.6,.5,.07),(-2.5,.45,.08),(.6,.3,.08),(2.2,.4,.08)): r=.62*math.cos(b); bl(M,(r*math.cos(a),r*math.sin(a),.72+.50*math.sin(b)),q,'#fff6d8',9,6,emis=.6)
    bl(M,(0,-.36,.22),(.13,.04,.22),'#ff8cc4',12,8,rough=.5); bl(M,(.05,-.40,.22),.018,GOLD,6,5); bl(M,(.24,-.27,.44),(.07,.05,.07),'#ffe9a8',9,7,emis=.8); return M.finish(1,.55,.4)
def cloudm():
    M=Model('cloud'); f=lambda p:smax(_u([ell(p,(0,0,.3),(1.1,.7,.62)),ell(p,(1.0,.1,.15),(.8,.55,.42)),ell(p,(-1.05,0,.15),(.85,.6,.45)),ell(p,(.45,-.1,.65),(.6,.5,.45)),ell(p,(-.5,.1,.55),(.6,.5,.42))],.15),-.12-p[...,2],.15)+bumps(p,6,.03); M.sdf(f,(-2.1,-.95,-.3),(2.0,.95,1.3),.075,S('#ffffff'),700,rough=1,relax=1); return M.finish(1,.25,1.0,False)
def rock():
    M=Model('rock'); f=lambda p:smin(ell(p,(0,0,.12),(.36,.28,.22)),ell(p,(.25,.08,.08),(.2,.2,.15)),.06)+bumps(p,11,.03); M.sdf(f,(-.5,-.4,-.03),(.55,.4,.42),.03,lambda v:mix('#9a8fb0','#e0d6ee',v[:,2]/.35),260,rough=.85,relax=1); return M.finish(1,.5,.4)
def wand():
    return None
ALL=[unicorn,butterfly,wing,cupcake,nectar,floss,lambda:slimefood('star'),lambda:slimefood('cone'),lambda:slimefood('cake'),gem,tray,lambda:tree('tree1','blossom'),lambda:tree('tree2','lilac'),lambda:tree('tree3','mint'),bush]+[(lambda k:lambda:flower('flower%d'%k,k))(k) for k in range(4)]+[tuft,shroom,blanket,lounge,cart,fountain,kitchen,bridge,flosstree,sparklefountain,stable,carousel,horse,castle,wardrobe,dance,waterfall,crystal,cottage,lamp,bench,balloons,fence,toadhouse,cloudm,rock]
def world():
    import time; lib.reset(); r=[]
    for f in ALL: t=time.time(); m=f(); r.append(m); print(m.name,len(m.f),round(time.time()-t,1),flush=True)
    return r
if __name__=='__main__':
    import sys; 
    if len(sys.argv)>1:
        from kit_girls import both; pack(both()+world(),sys.argv[1])
    else: pack(world(),'/home/claude/os/hub/ubland/world.bin')
