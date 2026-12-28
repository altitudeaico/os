import numpy as np, bpy, math
from skimage.measure import marching_cubes
V=lambda *a:np.array(a,float)
rng=np.random.default_rng(4)
# ---------- distance shapes (p: ...x3) ----------
def ell(p,c,r):
    q=(p-V(*c))/V(*r); k0=np.linalg.norm(q,axis=-1); k1=np.linalg.norm(q/V(*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
def sph(p,c,r): return np.linalg.norm(p-V(*c),axis=-1)-r
def cone(p,a,b,ra,rb):
    a=V(*a);b=V(*b);ab=b-a;t=np.clip(((p-a)@ab)/(ab@ab),0,1);return np.linalg.norm(p-(a+t[...,None]*ab),axis=-1)-(ra+(rb-ra)*t)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def poly(p,pts,rs):  # tapered path
    d=None
    for i in range(len(pts)-1):
        e=cone(p,pts[i],pts[i+1],rs[i],rs[i+1]); d=e if d is None else np.minimum(d,e)
    return d
def grid(f,lo,hi,h):
    ax=[np.arange(lo[i],hi[i]+h,h) for i in range(3)]
    out=np.empty([len(a) for a in ax],np.float32)
    for i0 in range(0,len(ax[0]),24):
        g=np.stack(np.meshgrid(ax[0][i0:i0+24],ax[1],ax[2],indexing='ij'),-1); out[i0:i0+24]=f(g)
    v,t,_,_=marching_cubes(out,0,spacing=(h,)*3); return v+V(*lo),t[:,::-1]
# ---------- blender ----------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(name,v,f,mat,col=None,uv=None,smooth=True,relax=0):
    me=bpy.data.meshes.new(name); me.from_pydata(np.asarray(v).tolist(),[],np.asarray(f).tolist() if not isinstance(f,list) else f); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if col is not None:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); c=np.ones((len(v),4),np.float32); c[:,:3]=col; a.data.foreach_set('color',c.ravel())
    if uv is not None:
        l=me.uv_layers.new(name='UV'); idx=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',idx); l.data.foreach_set('uv',np.asarray(uv,np.float32)[idx].ravel())
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(mat)
    if relax:
        m=o.modifiers.new('s','LAPLACIANSMOOTH') if False else o.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=relax
    return o
def srgb(h):
    h=h.lstrip('#'); c=V(*[int(h[i:i+2],16)/255 for i in (0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def mat(name,color=None,rough=.5,sss=0,sheen=0,coat=0,metal=0,trans=0,alpha=1,img=None,bump=0,bscale=60,emit=0,vcol=False,noise=0,film=0,ior=1.45,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; L=m.node_tree.links; b=n['Principled BSDF']; I=b.inputs
    I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Alpha'].default_value=alpha; I['IOR'].default_value=ior; I['Specular IOR Level'].default_value=spec
    I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.08; I['Sheen Weight'].default_value=sheen; I['Transmission Weight'].default_value=trans
    if film: I['Thin Film Thickness'].default_value=film
    if color is not None: I['Base Color'].default_value=(*srgb(color),1)
    src=None
    if vcol: a=n.new('ShaderNodeVertexColor'); a.layer_name='Col'; src=a.outputs['Color']; L.new(src,I['Base Color'])
    if img: t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(img); L.new(t.outputs['Color'],I['Base Color'])
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(1,.35,.18); I['Subsurface Scale'].default_value=.09
    if emit: I['Emission Color'].default_value=(1,1,1,1); I['Emission Strength'].default_value=emit
    if bump:
        t=n.new('ShaderNodeTexCoord'); x=n.new('ShaderNodeTexNoise'); x.inputs['Scale'].default_value=bscale; x.inputs['Detail'].default_value=3; L.new(t.outputs['Object'],x.inputs['Vector'])
        u=n.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.02; L.new(x.outputs['Fac'],u.inputs['Height']); L.new(u.outputs['Normal'],I['Normal'])
    return m
class Bag:
    """collects many small pieces into one mesh"""
    def __init__(s): s.v=[];s.f=[];s.c=[];s.n=0
    def add(s,v,f,c):
        v=np.asarray(v); c=np.broadcast_to(np.asarray(c,float),(len(v),3)); s.v.append(v); s.c.append(c); s.f.append(np.asarray(f)+s.n); s.n+=len(v)
    def make(s,name,m): return obj(name,np.concatenate(s.v),[q for a in s.f for q in a.tolist()],m,np.concatenate(s.c))
def frames(P):
    T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.empty_like(P); a=V(0,1,0) if abs(T[0]@V(0,1,0))<.9 else V(1,0,0)
    n=a-T[0]*(a@T[0])
    for i in range(len(P)): n=n-T[i]*(n@T[i]); n/=np.linalg.norm(n)+1e-9; N[i]=n
    return T,N,np.cross(T,N)
def tube(P,r,k=8,flat=1.0,close=False):
    P=np.asarray(P,float); n=len(P); r=np.broadcast_to(r,(n,)).astype(float); T,N,B=frames(P); a=np.linspace(0,2*np.pi,k,endpoint=False)
    v=(P[:,None]+r[:,None,None]*(np.cos(a)[None,:,None]*N[:,None]+flat*np.sin(a)[None,:,None]*B[:,None])).reshape(-1,3)
    f=[]; m=n if close else n-1
    for i in range(m):
        j=(i+1)%n
        for q in range(k): f.append((i*k+q,i*k+(q+1)%k,j*k+(q+1)%k,j*k+q))
    f=np.array(f)
    if not close:
        v=np.vstack([v,P[0],P[-1]]); c0=n*k; caps=[(c0,(q+1)%k,q,q) for q in range(k)]+[(c0+1,(n-1)*k+q,(n-1)*k+(q+1)%k,(n-1)*k+(q+1)%k) for q in range(k)]
        f=[tuple(x) for x in f.tolist()]+[c[:3] for c in caps]; return v,FL(f)
    return v,f
class FL(list):
    def __add__(s,k): return FL([tuple(i+k for i in q) for q in s])
    def tolist(s): return s
np_as=np.asarray
def _asarray(a,*x,**k): return a if isinstance(a,FL) else np_as(a,*x,**k)
def bag_add(self,v,f,c):
    v=np_as(v); c=np.broadcast_to(np_as(c,float),(len(v),3)); self.v.append(v); self.c.append(c); self.f.append((f if isinstance(f,FL) else np_as(f))+self.n); self.n+=len(v)
Bag.add=bag_add
def spline(P,n):
    from scipy.interpolate import CubicSpline
    P=np.asarray(P,float); d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; s=CubicSpline(d,P); return s(np.linspace(0,d[-1],n)),d[-1]
def ball(c,r,nu=24,nv=16,rot=None):
    u=np.linspace(0,2*np.pi,nu,endpoint=False); w=np.linspace(0,np.pi,nv); g=np.array([[np.sin(b)*np.cos(a),np.sin(b)*np.sin(a),np.cos(b)] for b in w for a in u])*V(*(r if np.ndim(r) else (r,)*3))
    if rot is not None: g=g@rot.T
    f=np.array([(i*nu+j,(i+1)*nu+j,(i+1)*nu+(j+1)%nu,i*nu+(j+1)%nu) for i in range(nv-1) for j in range(nu)]); return g+V(*c),f
def braid(bag,P,r,c0,c1=None,turn=None,curl=.0,taper=.7,gold=None,cphase=0,curlr=.075,skip_curl=False):
    """three plaited strands along P; the last `curl` share opens into a ringlet"""
    n0=40; Q,L=spline(P,400); m=int(400*(1-curl)); per=r*4.6
    A=Q[:m]; T,N,B=frames(Q); s=np.linspace(0,L,400); rr=r*(1-(1-taper)*s/L)
    k=max(12,int(s[m-1]/per*9)); idx=np.linspace(0,m-1,k)
    ip=lambda a:np.stack([np.interp(idx,np.arange(400),a[:,j]) for j in range(3)],1)
    q,nn,bb=ip(Q),ip(N),ip(B); ss=np.interp(idx,np.arange(400),s); R=np.interp(idx,np.arange(400),rr)
    for j in range(3):
        t=ss/per*2*np.pi+j*2*np.pi/3
        X=q+(R*.62*np.sin(t))[:,None]*bb+(R*.42*np.sin(2*t))[:,None]*nn
        col=c0 if gold is None else c0+(gold-c0)*np.clip((ss/L-.55)/.4,0,1)[:,None]
        if gold is not None and j==0: col=c0+(gold-c0)*np.clip((ss/L-.25)/.5,0,1)[:,None]
        v,f=tube(X,R*.62,6); 
        if np.ndim(col)==2: col=np.vstack([np.repeat(col,6,0),col[0],col[-1]])
        bag.add(v,f,col)
    if curl:
        i=np.linspace(m-6,399,int(60+L*curl*70)); g=np.stack([np.interp(i,np.arange(400),Q[:,j]) for j in range(3)],1); w=np.linspace(0,1,len(i))
        t=w*L*curl/.19*2*np.pi+cphase; rad=curlr*np.minimum(1,w*5)*(1-.25*w)
        X=g+np.stack([rad*np.cos(t),rad*np.sin(t),0*t],1)
        for off in (0,.9):
            Y=g+np.stack([rad*np.cos(t+off),rad*np.sin(t+off),0*t+.02*off],1); c=c0+((gold if gold is not None else c0)-c0)*np.clip(.55+w*1.2,0,1)[:,None]
            v,f=tube(Y,r*.5*(1-.65*w),6); bag.add(v,f,np.vstack([np.repeat(c,6,0),c[0],c[-1]]))
def lathe(zs,a,b,nu=160,wave=None,cy=0,cx=0,th0=0,th1=2*np.pi,uvs=(1,1),sup=2.0):
    """elliptical tube through heights zs; wave(theta,t)->(dr,dz)"""
    full=abs(th1-th0-2*np.pi)<1e-6; th=np.linspace(th0,th1,nu+1); z=np.asarray(zs,float); v=[];uv=[]; a=np.broadcast_to(a,z.shape);b=np.broadcast_to(b,z.shape);cy=np.broadcast_to(cy,z.shape);cx=np.broadcast_to(cx,z.shape); s=0
    for i in range(len(z)):
        t=i/(len(z)-1); dr,dz=wave(th,t) if wave else (0,0); c,d=np.cos(th),np.sin(th); e=2/sup
        X=np.sign(c)*np.abs(c)**e*(a[i]+dr)+cx[i]; Y=np.sign(d)*np.abs(d)**e*(b[i]+dr)+cy[i]; v.append(np.stack([X,Y,z[i]+dz+0*th],1))
        if i: s+=math.hypot(z[i]-z[i-1],a[i]-a[i-1])
        uv.append(np.stack([(th-1.5*np.pi)/(2*np.pi)*uvs[0],-s*uvs[1]+0*th],1))
    n=nu+1; f=np.array([(i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1) for i in range(len(z)-1) for j in range(nu)]); return np.concatenate(v),f,np.concatenate(uv)
def solid(o,t=.03,off=0):
    m=o.modifiers.new('t','SOLIDIFY'); m.thickness=t; m.offset=off; return o
