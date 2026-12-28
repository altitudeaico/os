"""Turns sculpted parts into light, game-ready models and packs them into hub/ubland/kit.bin."""
import json,struct,math,numpy as np,bpy
from scipy.spatial import cKDTree
from mathutils.bvhtree import BVHTree
import lib
from lib import *
TWEED,SEQUIN,LEAF,TINTA,TINTB,LID,JELLY,ORGANZA,SKIN=1,2,3,4,5,6,7,8,9
def tri(f):
    o=[]
    for q in f:
        q=list(q); 
        for i in range(1,len(q)-1):
            if len({q[0],q[i],q[i+1]})==3: o.append((q[0],q[i],q[i+1]))
    return np.array(o,int).reshape(-1,3)
def normals(v,f):
    n=np.zeros_like(v); a=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for i in range(3): np.add.at(n,f[:,i],a)
    return n/(np.linalg.norm(n,axis=1)[:,None]+1e-12)
def weld(v,f):
    k=np.round(v,5); u,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); f=inv[f]; ok=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]); return v[i],f[ok],i
def decimate(v,f,target):
    if len(f)<=target: return v,f
    me=bpy.data.meshes.new('d'); me.from_pydata(v.tolist(),[],f.tolist()); me.update(); o=bpy.data.objects.new('d',me); bpy.context.scene.collection.objects.link(o)
    m=o.modifiers.new('d','DECIMATE'); m.ratio=target/len(f); d=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; d.calc_loop_triangles()
    V_=np.empty(len(d.vertices)*3,np.float32); d.vertices.foreach_get('co',V_); F=np.empty(len(d.loop_triangles)*3,np.int32); d.loop_triangles.foreach_get('vertices',F); V_=V_.reshape(-1,3).astype(float); F=F.reshape(-1,3).astype(int); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return V_,F
class Model:
    def __init__(s,name): s.name=name; s.P=[]
    def add(s,v,f,c,rough=.6,metal=0,emis=0,sp=0,target=None,uv=None,nrm_=None,w=None,relax=0,dark=None,keep=False):
        """v,f any polygons; c linear colour (one or per vertex)"""
        v=np.asarray(v,float); f=tri(f); c=np.broadcast_to(np.asarray(c,float),(len(v),3)).copy(); uv=None if uv is None else np.asarray(uv,float)
        if not keep: v,f,i=weld(v,f); c=c[i]; uv=None if uv is None else uv[i]
        if relax:
            import scipy.sparse as sp_; e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); A=sp_.csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(v),)*2); A.data[:]=1; d=np.asarray(A.sum(1)).ravel()[:,None]
            for _ in range(relax): v=v*.5+.5*(A@v)/np.maximum(d,1)
        n=normals(v,f)
        if target and len(f)>target:
            v2,f2=decimate(v,f,target); D,I=cKDTree(v).query(v2,k=3); W=1/(D+1e-5); W/=W.sum(1)[:,None]; c=(c[I]*W[...,None]).sum(1); n2=(n[I]*W[...,None]).sum(1); n=n2/(np.linalg.norm(n2,axis=1)[:,None]+1e-9); uv=None if uv is None else uv[I[:,0]]; v,f=v2,f2
        k=len(v); m=np.zeros((k,4)); m[:,0]=rough; m[:,1]=metal; m[:,2]=emis; m[:,3]=sp/255
        s.P.append(dict(v=v,f=f,n=n,c=c,m=m,uv=np.zeros((k,2)) if uv is None else uv,w=w,ao=emis<.5)); return s
    def sdf(s,fn,lo,hi,h,c,target=None,**k):
        v,f=grid(fn,lo,hi,h); return s.add(v,f,c(v) if callable(c) else c,target=target,relax=k.pop('relax',2),**k)
    def join(s,o,loc=(0,0,0),rot=0,sc=1.0,tilt=None):
        a,b=math.cos(rot),math.sin(rot); R=np.array([[a,-b,0],[b,a,0],[0,0,1.]]); 
        if tilt is not None: R=R@tilt
        S=np.broadcast_to(np.asarray(sc,float),(3,))
        for p in o.P:
            q=dict(p); q['v']=(p['v']*S)@R.T+V(*loc); n=(p['n']/S)@R.T; q['n']=n/np.linalg.norm(n,axis=1)[:,None]; s.P.append(q)
        return s
    def tris(s): return sum(len(p['f']) for p in s.P)
    def finish(s,scale=1,ao=.75,dist=1.2,ground=True,rays=26,weights=None):
        v=np.concatenate([p['v'] for p in s.P]); n=np.concatenate([p['n'] for p in s.P]); c=np.concatenate([p['c'] for p in s.P]); m=np.concatenate([p['m'] for p in s.P]); uv=np.concatenate([p['uv'] for p in s.P]); k=0; F=[]; own=[]
        for i,p in enumerate(s.P): F.append(p['f']+k); own+= [i]*len(p['v']); k+=len(p['v'])
        f=np.concatenate(F); own=np.array(own)
        if ao:
            bv=v.copy(); bf=f
            if ground: g=len(bv); r=60; bv=np.vstack([bv,[(-r,-r,-.02),(r,-r,-.02),(r,r,-.02),(-r,r,-.02)]]); bf=np.vstack([f,[(g,g+1,g+2),(g,g+2,g+3)]])
            T=BVHTree.FromPolygons(bv.tolist(),bf.tolist()); r=np.random.default_rng(1); D=r.normal(size=(rays,3)); D/=np.linalg.norm(D,axis=1)[:,None]; occ=np.zeros(len(v)); cast=T.ray_cast
            for i in range(len(v)):
                if not s.P[own[i]]['ao']: continue
                nn=n[i]; o=v[i]+nn*.02; dd=D+nn*1.02; h=0
                for d in dd:
                    q=cast(o,d,dist)
                    if q[0] is not None: h+=1-.7*q[3]/dist
                occ[i]=h/rays
            a=1-ao*np.clip(occ,0,1); tint=np.array([1.0,1.14,1.05]); c=c*np.clip(a[:,None],0,1)**tint
        s.v=np.stack([v[:,0],v[:,2],-v[:,1]],1)*scale; s.n=np.stack([n[:,0],n[:,2],-n[:,1]],1); s.c=c; s.m=m; s.uv=uv; s.f=f; s.own=own; s.w=None; s.raw=v
        if weights: s.w=weights(v,own,s)
        return s
def pack(models,path):
    head=[];blob=b''
    def put(a):
        nonlocal blob; o=len(blob); b=a.tobytes(); blob+=b+b'\0'*((-len(b))%4); return o
    for m in models:
        lo=m.v.min(0); hi=m.v.max(0); sz=np.maximum(hi-lo,1e-5); nv=len(m.v); h=dict(n=m.name,v=nv,i=int(m.f.size),lo=[round(float(x),5) for x in lo],sz=[round(float(x),5) for x in sz])
        h['p']=put(np.pad(np.round((m.v-lo)/sz*65535).astype(np.uint16),((0,0),(0,1)))); h['nr']=put(np.pad(np.round(m.n*127).astype(np.int8),((0,0),(0,1))))
        c=np.clip(m.c,0,1)**(1/2.2); h['c']=put(np.hstack([np.round(c*255),np.full((nv,1),255)]).astype(np.uint8)); h['m']=put(np.round(np.clip(m.m,0,1)*255).astype(np.uint8)); 
        if m.uv.any(): h['uv']=put(m.uv.astype(np.float32))
        if m.w is not None: h['bi']=put(m.w[0].astype(np.uint8)); h['bw']=put(np.round(m.w[1]*255).astype(np.uint8)); h['bones']=m.bones
        h.update(getattr(m,'extra',{})); h['ix']=put(m.f.astype(np.uint16 if nv<65536 else np.uint32)); h['w32']=int(nv>=65536); head.append(h)
    j=json.dumps(head,separators=(',',':')).encode(); j+=b' '*((-len(j))%4); open(path,'wb').write(struct.pack('<I',len(j))+j+blob); print(path,round((len(j)+len(blob))/1e6,2),'MB'); 
def blend(pairs,n):
    """pairs: list of (bone, weight array); keeps the best four"""
    W=np.zeros((n,24)); 
    for b,w in pairs: W[:,b]+=w
    ix=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,ix,1); w/=w.sum(1)[:,None]+1e-9; w=np.round(w*255)/255; w[:,0]+=1-w.sum(1); return ix,w
