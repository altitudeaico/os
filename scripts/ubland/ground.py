"""Paints the ground picture for the land: grass by region, pastel cobbled paths, beach and speckles."""
import numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter as G
from PIL import Image
W,H=2048,1621; X0,X1,Z0,Z1=-48,48,-54,22; x,z=np.meshgrid(np.linspace(X0,X1,W),np.linspace(Z0,Z1,H)); r=np.random.default_rng(5)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def seg(ax,az,bx,bz): dx,dz=bx-ax,bz-az; t=np.clip(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1); return np.hypot(x-ax-dx*t,z-az-dz*t)
c=lambda a,b,R:np.hypot(x-a,z-b)-R
wob=.55*np.sin(x*.43+1.1*np.sin(z*.31))+.45*np.sin(z*.57+x*.21)
d=smin(smin(smin(c(0,0,18),c(-28,-20,16),4),c(28,-20,16),4),c(0,-36,13.5),4); d=smin(d,np.minimum(np.minimum(seg(0,0,-28,-20),seg(0,0,28,-20)),np.minimum(seg(-28,-20,0,-36),seg(28,-20,0,-36)))-3.6,3)+wob*.6
def noise(s): n=G(r.normal(size=(H,W)).astype(np.float32),s,mode='wrap'); return n/n.std()
n1,n2,n3,n4=noise(60),noise(18),noise(5),noise(1.1)
col=lambda h:(np.array([int(h[i:i+2],16) for i in (1,3,5)])/255)[None,None]
mx=lambda a,b,t:a+(b-a)*np.clip(t,0,1)[...,None]
k=np.clip(.5+.20*n1+.16*n2+.10*n3+.07*n4,0,1)
mead=mx(col('#63b767'),col('#b6e58c'),k); uni=mx(col('#e58fc4'),col('#ffd0ea'),k); lou=mx(col('#8f86dc'),col('#cfc6ff'),k)
u=np.clip((17.5-(np.hypot(x+28,z+20)))/5+.5+.12*n2,0,1); b=np.clip((17.5-(np.hypot(x-28,z+20)))/5+.5+.12*n2,0,1); ss=lambda t:t*t*(3-2*t)
tc=np.clip((15-np.hypot(x,z+36))/5+.5+.12*n2,0,1); cas=mx(col('#7fc7d6'),col('#cdf3ee'),k); g=mx(mx(mx(mead,cas,ss(tc)),uni,ss(u)),lou,ss(b))
# little speckles of petals
for h,q in (('#fff6fb',2.7),('#ffe98f',2.95),('#ff9fd0',3.0)): s=noise(1.6); g=mx(g,col(h),(s>q)*.85)
# paths
P=[(0,6,0,-6.4),(-5,2.6,5,2.6),(-6.6,-3.0,6.6,-3.0),(-9.5,1.6,-3,.5)]
for q in (-1,1): P+=[(0,-1,q*28,-20),(q*28,-20,q*25.5,-16.5),(q*28,-20,q*32,-22.5),(q*28,-20,q*31.5,-17),(q*28,-20,q*24.5,-23.5),(q*28,-20,q*13,-29.5),(q*13,-29.5,0,-31.5)]
P+=[(28,-20,28.8,-26.5)]
pd=np.min([seg(*p) for p in P],0)-1.05+.16*n2; pd=np.minimum(pd,np.hypot(x,z+.6)-3.3+.14*n2); pd=np.minimum(pd,np.minimum(np.minimum(np.hypot(x+28,z+20),np.hypot(x-28,z+20))-2.6,np.hypot(x,z+30.8)-2.8)+.14*n2)
m=36000; pts=np.stack([r.uniform(X0,X1,m),r.uniform(Z0,Z1,m)],1)
for _ in range(2):
    t=cKDTree(pts); D,I=t.query(pts,k=6); pts=pts-.35*((pts[I[:,1:]]-pts[:,None])/(D[:,1:,None]+.05)).mean(1)*.18
T=cKDTree(pts); on=pd<.3; D,I=T.query(np.stack([x[on],z[on]],1),k=2); edge=np.zeros_like(x)+1; edge[on]=(D[:,1]-D[:,0]); idx=np.zeros(x.shape,int); idx[on]=I[:,0]
pal=np.array([[255,236,246],[244,226,255],[255,244,228],[226,238,255],[255,226,238]])/255; st=pal[r.integers(0,5,m)][idx]*(.93+.10*r.random(m)[idx])[...,None]; st=st*(1-.16*np.clip((.16-edge)/.12,0,1))[...,None]*(1+.03*n4[...,None]); gr=mx(col('#c9a9d9'),col('#d9bfe6'),k)
st=mx(gr,st,(edge-.045)/.035); g=mx(g,st,(.02-pd)/.10); rim=np.clip(1-np.abs(pd-.06)/.10,0,1)*.35; g=mx(g,col('#6fa86a')*.9,rim*(1-np.maximum(ss(tc),np.maximum(ss(u),ss(b))))); 
sand=mx(col('#ffe3c4'),col('#fff5e2'),k); g=mx(g,sand,(d+2.0+.35*n2)/.9); g=mx(g,col('#e9c9a8'),(d+.35)/.6)
Image.fromarray((np.clip(g,0,1)*255).astype(np.uint8)).save('../../hub/ubland/ground.jpg',quality=86,optimize=True)
