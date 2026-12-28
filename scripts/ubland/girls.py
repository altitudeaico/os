import sys; from face import *; from PIL import Image, ImageFilter
UP=V(0,0,1)
def nrm(a): return a/(np.linalg.norm(a)+1e-9)
# ---------------- pictures used as cloth ----------------
def tweed():
    n=1024; r=np.random.default_rng(1); w=r.normal(0,1,(n,n)); w=np.asarray(Image.fromarray(((w*20)+128).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.3)),float)-128
    y,x=np.mgrid[:n,:n]; b=np.array([238,229,212.])[None,None]+(w*2.4+5*np.sin(x*.8)*np.sin(y*.8))[...,None]
    for a,o in ((x,y),(y,x)):
        d=np.abs((a+4*np.sin(o/40))%256-128); m=np.clip(4.6-d,0,1)*(.55+.45*(np.sin(o*.42)>-.35)); b=b*(1-m[...,None])+np.array([72,72,82.])*m[...,None]
    Image.fromarray(b.clip(0,255).astype(np.uint8)).save('/tmp/ubland-tweed.png')
def mats():
    M=dict(skin=mat('skin',vcol=True,rough=.52,sss=.10,bump=.02,bscale=90,spec=.38),eye=mat('eye',vcol=True,rough=.12,coat=1),glint=mat('g','#ffffff',emit=2.5),lash=mat('l',vcol=True,rough=.5),hair=mat('h',vcol=True,rough=.42,sheen=.25,spec=.5),dark=mat('d','#2a0808',rough=.7),teeth=mat('t',vcol=True,rough=.18,coat=.5,sss=.1),tongue=mat('to','#a8433f',rough=.4,sss=.2),
     tweed=mat('tw',img='/tmp/ubland-tweed.png',rough=.9,sheen=.4,bump=.35,bscale=45),gold=mat('go','#e0a63c',rough=.22,metal=1),pearl=mat('pe','#f3ebe2',rough=.2,coat=1,film=300),white=mat('wh','#f3f1f0',rough=.45,bump=.05,bscale=120),lilac=mat('li','#a884dc',rough=.7,sheen=.6),frame=mat('fr','#d9cfe0',rough=.08,trans=.75,coat=1),
     orgh=mat('oh','#f1d9fb',rough=.3,film=350,sheen=.4),satin=mat('sa','#b28ae6',rough=.3,sheen=.5,coat=.25),vc=mat('vc',vcol=True,rough=.45),gem=mat('ge','#d86be0',rough=.05,coat=1,film=420,trans=.4),orga=mat('or',vcol=True,rough=.55,film=320,alpha=.72,sheen=.7,spec=.35),sock=mat('so','#d9c4f2',rough=.85,sheen=.6))
    for k in ('orga',):
        b=M[k].node_tree.nodes['Principled BSDF']; b.inputs['Subsurface Weight'].default_value=.25; b.inputs['Subsurface Scale'].default_value=.15
    m=M['orga']; n=m.node_tree.nodes; L=m.node_tree.links; b=n['Principled BSDF']; t=n.new('ShaderNodeTexCoord'); vo=n.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=26; L.new(t.outputs['Object'],vo.inputs['Vector']); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.10; mr.inputs[2].default_value=.05; mr.inputs[3].default_value=0; mr.inputs[4].default_value=.8; L.new(vo.outputs['Distance'],mr.inputs[0]); L.new(mr.outputs[0],b.inputs['Emission Strength']); b.inputs['Emission Color'].default_value=(1,.9,1,1)
    for name,sc,c in (('sequin',15,('#e7c7f6','#bfb4f7','#f7c3e4','#c2e4f6','#f8ecc8')),('glitter',38,('#c07be8','#e09af0','#a56be0','#f0c0ff','#b583f0'))):
        m=mat(name,rough=.22,metal=.35,coat=.6); n=m.node_tree.nodes; L=m.node_tree.links; b=n['Principled BSDF']; t=n.new('ShaderNodeTexCoord'); v=n.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=sc; L.new(t.outputs['Object'],v.inputs['Vector']); sp=n.new('ShaderNodeSeparateColor'); L.new(v.outputs['Color'],sp.inputs[0]); cr=n.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation='CONSTANT'
        e=cr.color_ramp.elements; e[0].color=(*srgb(c[0]),1); e[1].position=.2; e[1].color=(*srgb(c[1]),1)
        for i in (2,3,4): q=e.new(.2*i); q.color=(*srgb(c[i]),1)
        L.new(sp.outputs[0],cr.inputs[0]); L.new(cr.outputs[0],b.inputs['Base Color'])
        g=n.new('ShaderNodeNewGeometry'); vm=n.new('ShaderNodeVectorMath'); vm.operation='SUBTRACT'; vm.inputs[1].default_value=(.5,.5,.5); L.new(v.outputs['Color'],vm.inputs[0]); s2=n.new('ShaderNodeVectorMath'); s2.operation='SCALE'; s2.inputs['Scale'].default_value=.55; L.new(vm.outputs[0],s2.inputs[0]); ad=n.new('ShaderNodeVectorMath'); L.new(g.outputs['Normal'],ad.inputs[0]); L.new(s2.outputs[0],ad.inputs[1]); no=n.new('ShaderNodeVectorMath'); no.operation='NORMALIZE'; L.new(ad.outputs[0],no.inputs[0]); L.new(no.outputs[0],b.inputs['Normal']); M[name]=m
    return M
# ---------------- body parts ----------------
def hand(p,w,d,nm,side,sc=1.0,curl=.25,spread=1.0):
    d=nrm(V(*d)); nm=V(*nm); nm=nrm(nm-d*(nm@d)); x=np.cross(nm,d)*side; q=(p-V(*w))/sc; q=np.stack([q@x,q@nm,q@d],-1)
    h=ell(q,(0,0,.18),(.145,.072,.20)); h=smin(h,cone(q,(0,0,-.05),(0,0,.12),.088,.095),.07)
    for i,(bx,ln) in enumerate(((-.105,.20),(-.037,.255),(.034,.245),(.10,.185))):
        a=V(bx,0,.30-.03*abs(bx)/.1); ang=bx*2.4*spread; pts=[a]; c=0
        for k in range(3): c+=curl*(.7+.3*k); L=ln*(.44,.32,.24)[k]; pts.append(pts[-1]+L*V(math.sin(ang)*math.cos(c),math.sin(c),math.cos(ang)*math.cos(c)))
        h=smin(h,poly(q,pts,(.044,.041,.037,.032)),.022)
    h=smin(h,poly(q,[V(-.09,.0,.08),V(-.20,.03,.19),V(-.235,.05,.31)],(.055,.046,.036)),.045)
    return h*sc
def limb(p,pts,rs,k=.06):
    d=None
    for i in range(len(pts)-1): e=cone(p,pts[i],pts[i+1],rs[i],rs[i+1]); d=e if d is None else smin(d,e,k)
    return d
def skinmesh(name,f,lo,hi,M,col,h=.022,tint=None):
    v,t=grid(f,lo,hi,h); c=np.tile(srgb(col),(len(v),1)); 
    if tint: c=tint(v,c)
    return obj(name,v,t,M['skin'],c,relax=3)
def scalp(H,dirs,off):
    dirs=dirs/np.linalg.norm(dirs,axis=1)[:,None]; r=np.full(len(dirs),1.9)
    for _ in range(50): r=r-.75*(H.base(dirs*r[:,None]*V(1,1,1))-off)
    return dirs*r[:,None]
HLY=[-1.2,-.80,-.55,-.28,-.05,.18,.40,1.2]; HLZ=[.86,.82,.66,.38,.06,-.20,-.50,-.60]
def cap(H,M,z0,col,off=.045):
    f=lambda p:smax(H.base(p)-off,np.interp(p[...,1],HLY,HLZ)-.05*np.cos(p[...,0]*3)-p[...,2],.035)
    v,t=grid(f,(-1.05,-1.1,-.75),(1.05,1.15,1.2),.02); c=np.tile(srgb(col),(len(v),1)); m=(np.abs(v[:,0])<.013)&(v[:,1]<.35)&(v[:,2]>.5); c[m]=srgb('#7d5038'); return obj('cap',v+V(0,0,z0),t,M['hair'],c,relax=2)
def place(o,loc,R=None,s=1.0):
    from mathutils import Matrix
    A=np.eye(4); A[:3,:3]=(R if R is not None else np.eye(3))*s; A[:3,3]=loc; o.matrix_world=Matrix(A.tolist()); return o
def bow(M,m,loc,R,s,knot='satin'):
    def f(p):
        q=p.copy(); q[...,0]=np.abs(q[...,0]); a=np.arctan2(q[...,2],q[...,0]); fold=.012*np.sin(a*9)
        d=ell(q,(.42,0,.02),(.36,.13,.235)); d=smin(d,ell(q,(.62,0,.04),(.17,.12,.27)),.08); d=smax(d,-ell(q,(.70,-.12,.03),(.17,.10,.15)),.05); return d+fold
    v,t=grid(f,(-.95,-.25,-.4),(.95,.25,.45),.022); o=place(obj('bow',v,t,M[m],relax=2),loc,R,s); vb,fb=ball((0,-.05,.01),(.105,.13,.135)); k=place(obj('knot',vb,fb,M[knot]),loc,R,s); return [o,k]
def shoe(M,loc,yaw,s,style):
    c,sn=math.cos(yaw),math.sin(yaw); R=np.array([[c,-sn,0],[sn,c,0],[0,0,1.]]); hi=style=='emma'
    up=lambda p:smax(smin(smin(ell(p,(0,-.40,.20),(.235,.30,.185)),ell(p,(0,.02,.27),(.215,.30,.23)),.12),cone(p,(0,.06,.30),(0,.09,.56 if hi else .44),.205,.195),.08),p[...,2]-(.62 if hi else .47),.03)
    sole=lambda p:np.maximum(smin(ell(p,(0,-.36,.08),(.275,.37,.5)),ell(p,(0,.05,.08),(.245,.34,.5)),.12),np.abs(p[...,2]-.085)-.075)-.012
    v,t=grid(up,(-.35,-.8,.02),(.35,.45,.72),.018); a,b,l=srgb('#f6f3f6'),srgb('#b48be8'),srgb('#e6a9e4'); col=np.tile(a,(len(v),1))
    if hi: m=(v[:,1]<-.50)&(v[:,2]<.30); col[m]=l; m=(v[:,1]>.17)&(v[:,2]<.45); col[m]=b; m=(np.abs(v[:,1]+.12-.5*(v[:,2]-.25))<.045)&(np.abs(v[:,0])>.13)&(v[:,2]<.42); col[m]=b
    out=[obj('upper',v,t,M['vc'],col,relax=2)]; v,t=grid(sole,(-.35,-.8,-.03),(.35,.45,.2),.018); out.append(obj('sole',v,t,M['vc'],np.where(v[:,2:3]<.05,b if hi else srgb('#e9e4e2'),srgb('#ffffff')),relax=1))
    bag=Bag(); lc=srgb('#a274e0' if hi else '#ffffff')
    for i in range(5 if hi else 4):
        z=.335+.062*i; y0=-.30+.062*i; x=np.linspace(-.15,.15,13); y=[]
        for xx in x:
            yy=-.9
            for _ in range(50): yy+=.8*float(up(np.array([[xx,yy,z]]))[0])
            y.append(yy)
        for sg in (1,-1): vb,fb=tube(np.stack([x,np.array(y)-.010,z+sg*x*.16],1),.021,8,flat=.6); bag.add(vb,fb,lc)
    out.append(bag.make('laces',M['vc']))
    for o in out: place(o,loc,R,s)
    return out
def ringlathe(z0,z1,r0,r1,n,amp,M,m,cols=None,hem=None,seed=0,t=.012,p=1.6,b=.92,cy=0,nu=300,steps=16):
    r=np.random.default_rng(seed); ph=r.uniform(0,6.3,4); T=np.linspace(0,1,steps); zs=z0+(z1-z0)*T**1.25; a=r0+(r1-r0)*np.sin(T*np.pi/2)**.9
    def wave(th,q): k=q**p; g=np.sin(n*th+ph[0]+.55*np.sin(2*th+ph[1])+.4*np.sin(3*th+ph[2])); return amp*k*g,amp*.75*k*np.sin(n*th+ph[0]+1.3+.55*np.sin(2*th+ph[1]))
    v,f,uv=lathe(zs,a,a*b,nu,wave,cy=cy,uvs=(3,.735)); c=None
    if cols: th=np.tile(np.linspace(0,1,nu+1),steps); tt=np.repeat(T,nu+1); C=np.array([srgb(x) for x in cols]); k=(th*len(C)*1.0+.9*np.sin(th*31+tt*3)+tt*1.4)%len(C); i=k.astype(int); w=(k-i)[:,None]; w=w*w*(3-2*w); c=C[i]*(1-w)+C[(i+1)%len(C)]*w; c=c*(.80+.25*tt[:,None])
    o=solid(obj('ruffle',v,f,M[m],c,uv),t); out=[o]
    if hem: P=v[-(nu+1):-1]; vb,fb=tube(P,.017,6,close=True); q=obj('hem',vb,fb,M[hem]); out.append(q)
    return out
ARMD=nrm(V(.66,-.04,-.75)); ARMN=nrm(np.cross(ARMD,V(0,-1,0))*-1)
def _arm(S,a,b): S=V(*S); return dict(S=S,E=S+ARMD*a,W=S+ARMD*(a+b),a=a,b=b)
ARM=dict(elsie=_arm((.60,.03,5.55),.92,.88),emma=_arm((.54,.03,4.20),.82,.74))
def moveall(objs,x):
    for o in objs: o.location.x+=x
# ================= ELSIE =================
def elsie(M,hh=.0145):
    H0=7.05; SK='#a3694a'; H=Head(dict(skin=SK,lip='#b96a5c',blush='#bd6a58')); out=H.build(M,h=hh,browdz=.0)
    for o in out: o.location.z+=H0
    S=5.55
    def body(p):
        d=smin(ell(p,(0,.04,5.32),(.52,.32,.62)),cone(p,(0,.12,5.6),(0,.15,6.35),.25,.225),.12); q=p.copy(); q[...,0]=np.abs(q[...,0]); d=smin(d,cone(q,(.1,.05,5.72),(.55,.04,5.55),.17,.165),.10)
        A=ARM['elsie']; a=limb(q,[A['S'],A['E'],A['W']],(.165,.125,.092)); a=smin(a,hand(q,A['W'],ARMD,ARMN,-1,1.10,.10,.9),.04)
        return smin(d,a,.05)
    out.append(skinmesh('body',body,(-2.45,-.75,3.55),(2.45,.6,6.75),M,SK,.02))
    legs=lambda p:np.minimum(limb(p,[V(-.27,.02,3.3),V(-.30,-.03,2.05),V(-.33,.05,.35)],(.25,.175,.105),.14),limb(p,[V(.27,.02,3.3),V(.32,-.03,2.05),V(.38,.05,.35)],(.255,.185,.12),.12))
    out.append(skinmesh('legs',legs,(-.7,-.4,.3),(.75,.4,3.3),M,SK,.022))
    # top, peplum, skirt
    zs=[4.42,4.55,4.8,5.1,5.32,5.48,5.60,5.70,5.76,5.80]; v,f,uv=lathe(spline_z(zs),*[np.interp(spline_z(zs),zs,x) for x in ([.50,.485,.50,.54,.565,.575,.555,.49,.42,.38],[.385,.375,.385,.405,.405,.39,.37,.345,.325,.315])],160,cy=np.interp(spline_z(zs),zs,[.02]*6+[.03,.05,.08,.10]),uvs=(2.5,.735),sup=2.25); out.append(solid(obj('top',v,f,M['tweed'],None,uv),.035))
    P=v[-41:-1]; vb,fb=tube(P,.026,8,close=True); out.append(obj('collar',vb,fb,M['tweed'],None,np.stack([np.linspace(0,3,len(vb)),.1+0*vb[:,0]],1)))
    out+=ringlathe(4.52,3.98,.50,.86,9,.085,M,'tweed',b=.82,t=.03,seed=3,p=1.2)
    zz=np.linspace(4.4,2.72,14); v,f,uv=lathe(zz,np.interp(zz,[2.72,3.7,4.4],[.70,.68,.52]),np.interp(zz,[2.72,3.7,4.4],[.50,.50,.40]),160,uvs=(3,.735)); out.append(solid(obj('skirt',v,f,M['tweed'],None,uv),.035))
    fl=lambda th,t:(0*th,-.34*t*np.clip((th-1.12*np.pi)/(.55*np.pi),0,1)); v,f,uv=lathe(zz,np.interp(zz,[2.72,3.7,4.4],[.735,.71,.54]),np.interp(zz,[2.72,3.7,4.4],[.535,.53,.42]),80,fl,th0=1.12*np.pi,th1=1.67*np.pi,uvs=(3,.735)); out.append(solid(obj('flap',v,f,M['tweed'],None,uv),.03))
    for z in (5.52,5.12,4.74):
        y=-np.interp(z,zs,[.385,.375,.385,.405,.405,.39,.37,.335,.30,.285])-.02; vb,fb=ball((0,y-.02,z),(.062,.035,.062)); out.append(obj('pearl',vb,fb,M['pearl'])); a=np.linspace(0,2*np.pi,40,endpoint=False); vb,fb=tube(np.stack([.074*np.cos(a),0*a+y-.018,z+.074*np.sin(a)],1),.017,8,close=True); out.append(obj('ring',vb,fb,M['gold']))
    # scrunchie
    a=np.linspace(0,2*np.pi,120,endpoint=False); ax=nrm(ARMD*V(-1,1,1)); n1=nrm(np.cross(ax,V(0,1,0))); n2=np.cross(ax,n1); c=ARM['elsie']['W']*V(-1,1,1)-ax*.10; vb,fb=tube(c+.105*(np.cos(a)[:,None]*n1+np.sin(a)[:,None]*n2),.066+.013*np.sin(a*17),12,close=True); out.append(obj('scrunchie',vb,fb,M['lilac']))
    out+=shoe(M,(-.35,-.02,0),-.18,1.12,'elsie')+shoe(M,(.40,-.02,0),.22,1.12,'elsie')
    # hoops and glasses
    for sd in (-1,1):
        a=np.linspace(0,2*np.pi,60,endpoint=False); vb,fb=tube(np.stack([sd*(.90+.03*np.cos(a)),-.0+.15*np.cos(a),H0-.46+.155*np.sin(a)],1),.022,10,close=True); out.append(obj('hoop',vb,fb,M['gold']))
    g=Bag(); o=H.o; yg=H.eye_c(1)[1]-o['er']-.150
    for sd in (-1,1):
        a=np.linspace(0,2*np.pi,90,endpoint=False); e=2/3.2; X=.315*np.sign(np.cos(a))*np.abs(np.cos(a))**e; Z=.265*np.sign(np.sin(a))*np.abs(np.sin(a))**e; Z=Z+.02*(X/.315); x=o['ex']+.005+X; vb,fb=tube(np.stack([sd*x,yg+.30*np.clip(x-.30,0,1)**2,.02+Z],1),.0165,8,close=True); g.add(vb,fb,(1,1,1))
        vb,fb=tube(np.array([[sd*.66,yg+.05,.14],[sd*.80,yg+.20,.15],[sd*.885,-.35,.13],[sd*.90,.02,.08]]),.0145,8); g.add(vb,fb,(1,1,1))
    x=np.linspace(-.055,.055,9); vb,fb=tube(np.stack([x,yg-.01+0*x,.09-2*x**2*3],1),.0155,8); g.add(vb,fb,(1,1,1)); q=g.make('glasses',M['frame']); q.location.z=H0; out.append(q)
    # hair
    DK=srgb('#1c100b'); GO=srgb('#dba455'); out.append(cap(H,M,H0,'#1c100b')); bag=Bag(); r=np.random.default_rng(7)
    def fall(E,sd,front,L,k):
        x,y,z=E; 
        if front: return [V(x,y,z),V(sd*.86,-.18,z-.30),V(sd*(.80+.05*k),-.36,-.85),V(sd*(.70+.08*k),-.50,-1.25),V(sd*(.66+.10*k),-.56,-1.25-L)]
        o=nrm(V(x,y,0)); return [V(x,y,z),V(*(E+o*.10-UP*.25)),V(*(V(x,y,0)*1.10+V(0,.03,-.85))),V(x*1.16,max(y*1.12,.38),-1.35),V(x*(1.25+.1*k),max(y*1.1,.42),-1.35-L)]
    N=9
    for sd in (-1,1):
        for i in range(N):
            u=i/(N-1); al=math.radians(51+69*u); d0=V(sd*.03,-math.cos(al),math.sin(al)); az=math.radians(74+88*u); d1=V(sd*math.sin(az),-math.cos(az),-.02-.22*u); t=np.linspace(0,1,14)[:,None]; mid=nrm(d0+d1)+V(sd*.18,-.20*(1-u),.10); D=(1-t)**2*d0+2*t*(1-t)*mid+t**2*d1; P=scalp(H,D,.062)
            fr=i<3; L=(.55+.25*i) if fr else .75+r.uniform(-.1,.35); Q=np.vstack([P,fall(P[-1],sd,fr,L,i if fr else r.uniform(0,1))[1:]])+V(0,0,0); braid(bag,Q,.062,DK,gold=GO,curl=.30 if fr else .34,cphase=r.uniform(0,6),curlr=.085)
        for i in range(7):   # crown to nape
            u=i/6; al=math.radians(124+44*u); d0=V(sd*.03,-math.cos(al),math.sin(al)); az=math.radians(150+27*u); d1=V(sd*math.sin(az),-math.cos(az),-.24); t=np.linspace(0,1,14)[:,None]; D=(1-t)*d0+t*d1+np.sin(np.pi*t)*V(sd*.10*(1-u),.05,0); P=scalp(H,D,.062)
            braid(bag,np.vstack([P,fall(P[-1],sd,False,.8+r.uniform(-.1,.3),r.uniform(0,1))[1:]]),.062,DK,gold=GO,curl=.34,cphase=r.uniform(0,6),curlr=.085)
        for i in range(8):   # fuller underneath
            az=math.radians(88+88*(i+.5)/8); d=V(sd*math.sin(az),-math.cos(az),r.uniform(-.42,.05)); P=scalp(H,d[None],.05)[0]; braid(bag,fall(P,sd,False,r.uniform(.55,1.2),r.uniform(0,1.6)),.058,DK,gold=GO,curl=.36,cphase=r.uniform(0,6),curlr=.09)
    q=bag.make('braids',M['hair']); q.location.z=H0; out.append(q); return out
def spline_z(zs): return np.linspace(zs[0],zs[-1],40)
# ================= EMMA =================
def emma(M,hh=.0145):
    H0=5.55; SK='#9c6242'; H=Head(dict(ex=.35,er=.27,ew=.215,eu=.165,ed=.125,mw=.285,mo=.15,mc=.105,mz=-.42,skin=SK,lip='#c26a62',blush='#c0675a',jaw=1.05)); out=H.build(M,h=hh,iris='#40230f',shadow='#a56aa6',browdz=-.01)
    bag=Bag(); r=np.random.default_rng(3)
    for sd in (-1,1):   # cheek sparkles
        for i in range(26):
            x=sd*(.46+r.normal(0,.09)); z=-.17+r.normal(0,.055); y=float(H.front(x,z)[0]); vb,fb=ball((x,y-.002,z),r.uniform(.005,.012),8,6); bag.add(vb,fb,srgb(['#ffe9ff','#f0b8ff','#ffffff'][i%3]))
    out.append(bag.make('sparkle',M['teeth']))
    for o in out: o.location.z+=H0
    def body(p):
        d=smin(ell(p,(0,.04,3.98),(.50,.33,.60)),cone(p,(0,.12,4.25),(0,.15,4.8),.24,.215),.12); q=p.copy(); q[...,0]=np.abs(q[...,0]); d=smin(d,cone(q,(.1,.05,4.33),(.50,.04,4.20),.165,.165),.10)
        A=ARM['emma']; a=limb(q,[A['S'],A['E'],A['W']],(.165,.13,.098)); a=smin(a,hand(q,A['W'],ARMD,ARMN,-1,1.0,.10,.9),.04); return smin(d,a,.05)
    out.append(skinmesh('body',body,(-2.05,-.7,2.3),(2.05,.55,5.35),M,SK,.02))
    legs=lambda p:(lambda q:limb(q,[V(.27,.02,2.6),V(.31,-.02,1.55),V(.36,.05,.45)],(.255,.20,.14),.12))(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1))
    out.append(skinmesh('legs',legs,(-.75,-.4,.4),(.75,.4,2.6),M,SK,.022))
    zs=np.linspace(3.3,4.22,16); A=np.interp(zs,[3.3,3.6,4.0,4.22],[.50,.52,.565,.555]); B=np.interp(zs,[3.3,3.6,4.0,4.22],[.40,.40,.405,.385]); v,f,uv=lathe(zs,A,B,160,sup=2.25,cy=.02); out.append(solid(obj('bodice',v,f,M['sequin'],None,uv),.035)); a=v[-41:-1]; vb,fb=tube(a,.028+.008*np.sin(np.arange(40)*7.6),8,close=True); out.append(obj('trim',vb,fb,M['satin']))
    zz=np.linspace(3.22,3.50,6); v,f,uv=lathe(zz,.535,.43,160,sup=2.25,cy=.02); out.append(solid(obj('sash',v,f,M['satin']),.03))
    out+=bow(M,'satin',(0,-.50,3.38),np.eye(3),.62); a=np.linspace(0,2*np.pi,60,endpoint=False); hx=.16*np.sin(a)**3; hz=.13*np.cos(a)-.05*np.cos(2*a)-.02*np.cos(3*a)-.01*np.cos(4*a); vb,fb=ball((0,0,0),1,60,14); th=np.arctan2(vb[:,1],vb[:,0]); rr=np.hypot(vb[:,0],vb[:,1]); hh2=np.stack([.105*rr*np.interp(th%(2*np.pi),a,hx/.16),-.62-.045*vb[:,2],3.395+.105*rr*np.interp(th%(2*np.pi),a,hz/.16)],1); out.append(obj('heart',hh2,fb,M['gem']))
    C=['#d9b6f4','#f3bfe6','#c3b2f6','#b9dcf6','#e6c4f5','#f6cfe2']; 
    for i,(z0,z1,r0,r1,amp,n) in enumerate(((3.30,2.78,.50,1.16,.105,17),(3.22,2.44,.50,1.34,.115,19),(3.14,2.10,.50,1.46,.12,21),(3.0,2.02,.48,1.30,.10,16))): out+=ringlathe(z0,z1,r0,r1,n,amp,M,'orga',C,hem='orgh',seed=i+5,b=.90,t=.006,p=1.25,nu=420)
    # flutter sleeves
    for sd in (-1,1):
        s=np.linspace(0,1,70); Q,_=spline([V(sd*.40,-.36,4.20),V(sd*.42,-.27,4.40),V(sd*.44,.03,4.53),V(sd*.42,.30,4.38),V(sd*.40,.38,4.2)],70); vb,fb=tube(Q,.045,10,flat=.8); out.append(obj('strap',vb,fb,M['satin'])); nt=14; vv=[];cc=[]
        for t in np.linspace(0,1,nt):
            env=np.sin(np.pi*s)**.55; d=V(sd*.88,0,.42); w=np.sin(s*2*np.pi*4.5+1)*.075*t; vv.append(Q+d*(t*.40*env)[:,None]+np.stack([sd*w*.35,(s-.5)*.42*t*env,w-.10*t*t],1)); k=(s*5+t)%1; cc.append(srgb(C[0])*(1-k[:,None])+srgb(C[1])*k[:,None])
        v=np.concatenate(vv); f=np.array([(i*70+j,(i+1)*70+j,(i+1)*70+j+1,i*70+j+1) for i in range(nt-1) for j in range(69)]); out.append(solid(obj('flutter',v,f,M['orga'],np.concatenate(cc)),.012)); vb,fb=tube(vv[-1],.014,6); out.append(obj('edge',vb,fb,M['satin']))
        x=sd*.355; v,f,uv=lathe(np.linspace(.5,.86,10),.165,.165,60,cx=x,cy=.05); out.append(solid(obj('sock',v,f,M['sock']),.03)); fr=ringlathe(.86,.70,.165,.29,9,.03,M,'orga',C,hem='satin',seed=9+sd,b=1,nu=120,steps=8)
        for o in fr: o.location.x=x; o.location.y=.05
        out+=fr; out+=shoe(M,(sd*.37,-.02,0),sd*.16,1.10,'emma')
    # hair
    DK=srgb('#1a0f0b'); GO=srgb('#bd7f42'); out.append(cap(H,M,H0,'#1a0f0b')); bag=Bag()
    for sd in (-1,1):
        base=nrm(V(sd*.80,.30,.62)); BP=scalp(H,base[None],.07)[0]; st=[]
        for u in np.linspace(0,1,24): al=math.radians(50+150*u); st.append(V(sd*.03,-math.cos(al),math.sin(al)))
        for az,z in ((16,.93),(28,.86),(40,.76),(50,.62),(60,.47),(70,.30),(80,.12),(92,-.08),(106,-.22),(122,-.35),(138,-.44),(155,-.5),(140,-.2),(150,.05),(120,-.1),(130,.12)): st.append(V(sd*math.sin(math.radians(az)),-math.cos(math.radians(az)),z))
        for d in st:
            d=nrm(d); t=np.linspace(0,1,16)[:,None]; P=scalp(H,(1-t)*d+t*base+np.sin(np.pi*t)*.06*nrm(d+base),.050); braid(bag,P,.038,DK*1.2,taper=.8)
        vb,fb=ball(BP+base*.03,(.17,.17,.17)); bag.add(vb,fb,DK)
        for i in range(15):
            a=2*math.pi*i/15*1.0; rr=.05 if i%3==0 else .13; n1=nrm(np.cross(base,UP)); n2=np.cross(base,n1); o=(math.cos(a)*n1+math.sin(a)*n2)*rr; out_=V(sd*(.42+.24*r.uniform(0,1)),.10*math.cos(a)+.05,0); e=BP+o; L=r.uniform(-.1,.30); wv=r.uniform(-.05,.05)
            braid(bag,[e,e+base*.17+UP*.05+o*.4,V(BP[0],BP[1],0)+out_*.80+o+UP*(BP[2]+.06),V(BP[0],BP[1],0)+out_*1.12+o*1.3+UP*.05,V(BP[0],BP[1],0)+out_*1.10+o*1.5+V(wv,wv,-.75),V(BP[0],BP[1],0)+out_*1.02+o*1.6+V(wv*2,0,-1.25-L)],.062,DK,gold=GO,curl=.24,cphase=r.uniform(0,6),curlr=.075)
        z=nrm(V(sd*.38,-1,.12)); xx=nrm(np.cross(V(0,0,1),-z)); R=np.stack([xx,-z,np.cross(xx,-z)],1); tl=sd*.75; c,s_=math.cos(tl),math.sin(tl); R=R@np.array([[c,0,s_],[0,1,0],[-s_,0,c]]); out+=bow(M,'glitter',BP+V(0,0,H0)+base*.10+V(-sd*.05,-.24,.10),R,.50,knot='glitter')
    q=bag.make('braids',M['hair']); q.location.z=H0; out.append(q); return out
def floor():
    m=mat('floor','#b89fe0',rough=.55); n=80; prof=[(-14,0),(3.2,0)]+[(3.2+2.6*math.sin(a),2.6-2.6*math.cos(a)) for a in np.linspace(0,np.pi/2,14)[1:]]+[(5.8,16)]
    v=[(x,y,z) for y,z in prof for x in (-20,20)]; f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]; obj('floor',v,f,m)
