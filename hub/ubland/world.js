/* The land itself: shape of the island, sky, sea, ground, grass, trees, light. */
(function(g){'use strict';var T=THREE,K=g.UBKit,W=g.UBWorld={};
var SEG=[[0,0,-28,-20],[0,0,28,-20],[-28,-20,0,-36],[28,-20,0,-36]];
function smin(a,b,k){var h=Math.max(0,Math.min(1,.5+.5*(b-a)/k));return b+(a-b)*h-k*h*(1-h)}
function seg(x,z,s){var dx=s[2]-s[0],dz=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)}
W.seg=seg;W.SEG=SEG;
/* below zero is land */
W.sd=function(x,z){var d=smin(smin(smin(Math.hypot(x,z)-18,Math.hypot(x+28,z+20)-16,4),Math.hypot(x-28,z+20)-16,4),Math.hypot(x,z+36)-13.5,4);
 d=smin(d,Math.min(seg(x,z,SEG[0]),seg(x,z,SEG[1]),seg(x,z,SEG[2]),seg(x,z,SEG[3]))-3.6,3);return d+.6*(.55*Math.sin(x*.43+1.1*Math.sin(z*.31))+.45*Math.sin(z*.57+x*.21))};
W.h=function(x,z){var d=W.sd(x,z),t=Math.max(0,Math.min(1,(d+2.2)/3.4));return -1.15*t*t*(3-2*t)};
W.region=function(x,z){return Math.hypot(x+28,z+20)<15.5?'u':Math.hypot(x-28,z+20)<15.5?'b':Math.hypot(x,z+36)<13.5?'c':'m'};
var NOISE='float hh(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}\n';
var SDG='float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}float sg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}\n'+
 'float sdL(vec2 p){float d=sm(sm(sm(length(p)-18.,length(p-vec2(-28.,-20.))-16.,4.),length(p-vec2(28.,-20.))-16.,4.),length(p-vec2(0.,-36.))-13.5,4.);d=sm(d,min(min(sg(p,vec2(0.),vec2(-28.,-20.)),sg(p,vec2(0.),vec2(28.,-20.))),min(sg(p,vec2(-28.,-20.),vec2(0.,-36.)),sg(p,vec2(28.,-20.),vec2(0.,-36.))))-3.6,3.);return d+.6*(.55*sin(p.x*.43+1.1*sin(p.y*.31))+.45*sin(p.y*.57+p.x*.21));}\n';
var SKY='vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.98,.78,.86),vec3(.62,.74,.98),smoothstep(0.,.32,y));c=mix(c,vec3(.36,.52,.93),smoothstep(.25,.9,y));c=mix(c,vec3(1.,.90,.80),pow(1.-y,14.)*.65);return c;}\n';
W.build=function(scene,R,hi){
 scene.environment=K.env(R);scene.fog=new T.Fog(new T.Color('#f3cfe0').convertSRGBToLinear(),48,150);
 var hemi=new T.HemisphereLight('#dfe9ff','#d2a3c4',.26);scene.add(hemi);
 var sun=W.sun=new T.DirectionalLight('#ffe3bf',1.0);sun.castShadow=true;var sc=sun.shadow.camera;sc.left=-17;sc.right=17;sc.top=17;sc.bottom=-17;sc.near=5;sc.far=80;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0011;sun.shadow.normalBias=.10;sun.shadow.radius=2.6;scene.add(sun,sun.target);var fill=new T.DirectionalLight('#ffe9e0',.34);fill.position.set(3,7,16);scene.add(fill);
 /* sky */
 var dome=W.dome=new T.Mesh(new T.SphereGeometry(300,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uT:K.time},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uT;varying vec3 d;\n'+NOISE+SKY+'void main(){vec3 n=normalize(d);vec3 c=sky(n);vec2 q=n.xz/(n.y+.18);float f=0.,a=.55;vec2 p=q*1.5+vec2(uT*.006,0.);for(int i=0;i<4;i++){f+=a*vn(p);p=p*2.1+3.7;a*=.5;}float cl=smoothstep(.50,.80,f)*smoothstep(.02,.22,n.y);c=mix(c,mix(vec3(1.,.93,.97),vec3(.86,.80,.95),smoothstep(.62,.95,f)*.6),cl*.85);\n'+
  'vec3 s=normalize(vec3(-.42,.46,-.78));float g=max(dot(n,s),0.);c+=vec3(1.,.85,.62)*(pow(g,900.)*1.6+pow(g,24.)*.22);\n'+
  'vec3 rc=normalize(vec3(.30,-.10,-1.));float ra=acos(clamp(dot(n,rc),-1.,1.));float t=(ra-.44)/.085;if(t>0.&&t<1.){vec3 rb=clamp(abs(mod((1.-t)*.80*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);c=mix(c,rb*.5+.55,.42*smoothstep(0.,.14,t)*smoothstep(1.,.86,t)*smoothstep(.0,.16,n.y));}\n'+
  'gl_FragColor=vec4(pow(c,vec3(1./1.04)),1.);}'}));dome.renderOrder=-10;scene.add(dome);
 /* sea */
 W.sea=new T.Mesh(new T.CircleGeometry(290,64),new T.ShaderMaterial({uniforms:{uT:K.time,uC:{value:new T.Vector3()}},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'uniform float uT;varying vec3 w;\n'+NOISE+SDG+SKY+'void main(){vec2 p=w.xz;float r=length(p-vec2(0.,-16.));float d=r<80.?sdL(p):30.;float a=vn(p*.55+uT*.22)+vn(p*1.3-uT*.31)*.5,b=vn(p*.6-uT*.2+9.)+vn(p*1.45+uT*.27)*.5;vec3 n=normalize(vec3((a-.75)*.34,1.,(b-.75)*.34));vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(dot(n,v),0.),4.);\n'+
  'vec3 c=mix(vec3(.50,.93,.90),vec3(.20,.60,.86),smoothstep(.4,7.,d));c=mix(c,vec3(.26,.42,.83),smoothstep(7.,46.,d));c=mix(c,sky(reflect(-v,n)),.18+.62*f);\n'+
  'float wv=d+.35*sin(uT*.9+p.x*.5)+.5*vn(p*1.2);float foam=smoothstep(.55,.25,abs(wv-1.05))*.75+smoothstep(.30,.08,abs(fract(wv*.32-uT*.10)-.5))*.28*smoothstep(7.5,2.,d)*smoothstep(.36,.62,vn(p*1.6+uT*.1));c=mix(c,vec3(1.,.98,1.),clamp(foam,0.,.9));\n'+
  'vec3 s=normalize(vec3(-.42,.62,-.66)),hf=normalize(s+v);c+=vec3(1.,.94,.84)*pow(max(dot(n,hf),0.),260.)*.9;vec2 gc=floor(p*1.7),gf=abs(fract(p*1.7)-.5);float gk=fract(hh(gc)*7.+uT*.35);c+=step(.86,hh(gc+3.))*smoothstep(.22,0.,gf.x+gf.y+abs(gf.x-gf.y)*0.)*max(0.,sin(gk*3.14*6.)-.4)*1.3*smoothstep(.6,2.5,d)*smoothstep(60.,20.,length(cameraPosition-w));\n'+
  'c=mix(c,vec3(.98,.80,.87),smoothstep(70.,250.,r)*.85);gl_FragColor=vec4(c,1.);}'}));W.sea.rotation.x=-Math.PI/2;W.sea.position.set(0,-.42,-16);scene.add(W.sea);
 /* ground */
 var X0=-48,X1=48,Z0=-54,Z1=22,nx=112,nz=90,P=[],U=[],I=[],i,j;
 for(j=0;j<=nz;j++)for(i=0;i<=nx;i++){var x=X0+(X1-X0)*i/nx,z=Z0+(Z1-Z0)*j/nz;P.push(x,W.h(x,z),z);U.push(i/nx,1-j/nz)}
 for(j=0;j<nz;j++)for(i=0;i<nx;i++){var a=j*(nx+1)+i,x=X0+(X1-X0)*(i+.5)/nx,z=Z0+(Z1-Z0)*(j+.5)/nz;if(W.sd(x,z)<3.2)I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
 var gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(P,3));gg.setAttribute('uv',new T.Float32BufferAttribute(U,2));gg.setIndex(I);gg.computeVertexNormals();
 var tx=W.tex=new T.TextureLoader().load('ground.jpg');tx.encoding=T.sRGBEncoding;tx.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());
 var gm=new T.MeshStandardMaterial({map:tx,roughness:.95,metalness:0,envMapIntensity:.35});
 gm.onBeforeCompile=function(s){s.fragmentShader='varying vec3 wP;\n'+NOISE+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat dt=vn(wP.xz*7.)*.6+vn(wP.xz*19.)*.4;diffuseColor.rgb*=.88+.24*dt;');s.vertexShader='varying vec3 wP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;')};
 var gr=new T.Mesh(gg,gm);gr.receiveShadow=true;scene.add(gr);
 /* far islands and clouds */
 var m=W.mat=K.material({}),rnd=mul(77);
 [[-70,-95,16],[62,-110,20],[-20,-135,26],[105,-70,15],[-110,-50,15]].forEach(function(q,k){var o=new T.Mesh(new T.SphereGeometry(1,24,12,0,6.3,0,1.57),new T.MeshStandardMaterial({color:new T.Color(['#e9a8d4','#a9a4ec','#9fd9c9','#c7a4ec','#f0b7cf'][k]).convertSRGBToLinear(),roughness:1}));o.scale.set(q[2],q[2]*.42,q[2]*.7);o.position.set(q[0],-.8,q[1]);scene.add(o);for(var n=0;n<4;n++){var t=new T.Mesh(K.models[['tree1','tree2'][n%2]].geo,m);t.scale.setScalar(2.6+rnd()*1.6);var aa=n*1.7+k;t.position.set(q[0]+Math.cos(aa)*q[2]*.4,q[2]*.42*.86-1,q[1]+Math.sin(aa)*q[2]*.28);scene.add(t)}});
 W.clouds=[];for(i=0;i<9;i++){var c=new T.Mesh(K.models.cloud.geo,m);c.scale.setScalar(3+rnd()*4);c.position.set(-90+i*22+rnd()*10,17+rnd()*16,-62-rnd()*55);scene.add(c);W.clouds.push(c)}
 return W};
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}W.rand=mul;
/* Trees and flowers. keep(x,z,r) says whether a place must stay clear. */
W.plant=function(scene,keep,solid,bare){var r=mul(9),m=W.mat,n=0,tries=0,spots=[];
 while(n<46&&tries++<4000){var x=-46+r()*92,z=-52+r()*72,d=W.sd(x,z);if(d>-1.7||d<-6.5||keep(x,z,1.7))continue;if(z>7&&Math.abs(x)<13)continue;if(spots.some(function(s){return Math.hypot(s[0]-x,s[1]-z)<3.1}))continue;spots.push([x,z]);
  var q=W.region(x,z),k=q==='u'?(r()<.72?'tree1':'flosstree'):q==='b'?'tree2':q==='c'?(r()<.5?'tree1':'tree2'):(r()<.6?'tree3':'tree1');if(k==='flosstree')k='tree1';
  var t=K.mesh(k,m),s=.85+r()*.5;t.scale.set(s,s*(.92+r()*.2),s);t.rotation.y=r()*6.3;t.position.set(x,W.h(x,z)-.03,z);scene.add(t);solid.push({x:x,z:z,r:.38*s});n++}
 for(n=0,tries=0;n<34&&tries++<2000;){x=-46+r()*92;z=-52+r()*72;d=W.sd(x,z);if(d>-1.9||keep(x,z,1))continue;t=K.mesh(r()<.62?'bush':r()<.5?'rock':'shroom',m);s=.75+r()*.6;t.scale.setScalar(s);t.rotation.y=r()*6.3;t.position.set(x,W.h(x,z)-.02,z);scene.add(t);solid.push({x:x,z:z,r:.42*s});n++}
 /* grass and flowers, in patches so only what is near gets drawn */
 W.patches=[];var cells={},cs=12,M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color();
 function add(kind,x,z,s,col){var k=Math.floor(x/cs)+','+Math.floor(z/cs);var c=cells[k]=cells[k]||{x:(Math.floor(x/cs)+.5)*cs,z:(Math.floor(z/cs)+.5)*cs,l:{}};(c.l[kind]=c.l[kind]||[]).push([x,z,s,col])}
 var G={m:['#8ee07c','#d6ffa6'],u:['#f29fd0','#ffdcf0'],b:['#a79bf0','#dcd5ff'],c:['#8fd6de','#d6f7ef']};
 var i,x,z,d,q;for(i=0;i<15000;i++){x=-46+r()*92;z=-52+r()*72;if(Math.sin(x*.9+Math.sin(z*.7)*1.4)+Math.sin(z*1.1+Math.sin(x*.6)*1.7)<-.1+r()*.8)continue;if(W.sd(x,z)>-2.3||W.onPath(x,z)<.25||bare(x,z))continue;q=G[W.region(x,z)];C.set(q[0]).lerp(new T.Color(q[1]),r());add('tuft',x,z,.62+r()*.6,C.clone())}
 var fc=r;for(i=0;i<230;i++){x=-46+r()*92;z=-52+r()*72;if(W.sd(x,z)>-2.6||W.onPath(x,z)<.3)continue;var kind='flower'+Math.floor(r()*4),nf=4+Math.floor(r()*6);for(var f=0;f<nf;f++){var a=r()*6.3,rr=Math.sqrt(r())*.9,X=x+Math.cos(a)*rr,Z=z+Math.sin(a)*rr;if(W.onPath(X,Z)>.15&&W.sd(X,Z)<-2.3&&!bare(X,Z))add(kind,X,Z,.9+r()*.6,null)}}
 Object.keys(cells).forEach(function(k){var c=cells[k],o={x:c.x,z:c.z,m:[]};Object.keys(c.l).forEach(function(kind){var L=c.l[kind],im=new T.InstancedMesh(K.models[kind].geo,m,L.length);L.forEach(function(p,i){E.set(0,p[0]*17%6.3,0);Q.setFromEuler(E);M.compose(V.set(p[0],W.h(p[0],p[1]),p[1]),Q,S.set(p[2],p[2],p[2]));im.setMatrixAt(i,M);im.setColorAt(i,p[3]||C.setRGB(1,1,1))});im.frustumCulled=false;im.receiveShadow=true;im.userData.tuft=kind==='tuft';scene.add(im);o.m.push(im)});W.patches.push(o)})};
var PA=[[0,6,0,-6.4],[-5,2.6,5,2.6],[-6.6,-3,6.6,-3],[-9.5,1.6,-3,.5],[28,-20,28.8,-26.5]];[-1,1].forEach(function(q){PA.push([0,-1,q*28,-20],[q*28,-20,q*25.5,-16.5],[q*28,-20,q*32,-22.5],[q*28,-20,q*31.5,-17],[q*28,-20,q*24.5,-23.5],[q*28,-20,q*13,-29.5],[q*13,-29.5,0,-31.5])});
W.onPath=function(x,z){var d=9;for(var i=0;i<PA.length;i++)d=Math.min(d,seg(x,z,PA[i])-1.05);return Math.min(d,Math.hypot(x,z+.6)-3.3,Math.hypot(x+28,z+20)-2.6,Math.hypot(x-28,z+20)-2.6,Math.hypot(x,z+30.8)-2.8)};
W.near=function(x,z,far,grass){W.patches.forEach(function(p){var v=Math.hypot(p.x-x,p.z-z+3)<far;p.m.forEach(function(m){m.visible=v&&(grass||!m.userData.tuft)})})};
var D=new T.Vector3(-9,17,11);W.light=function(x,z,low){var s=W.sun,q=34/s.shadow.mapSize.x*2;x=Math.round(x/q)*q;z=Math.round(z/q)*q;s.target.position.set(x,0,z-2);if(low)s.position.set(x-9,11,z+26);else s.position.set(x+D.x*1.6,D.y*1.6,z-2+D.z*1.6)};
W.tick=function(dt){W.clouds.forEach(function(c){c.position.x+=dt*.35;if(c.position.x>120)c.position.x=-120})};
})(window);
