/* Unicorn and Butterfly Land: loads the models in kit.bin and gives them one material that knows
   skin, tweed, sequins, jelly, organza, leaves in the wind and blinking eyelids. */
(function(g){'use strict';var T=THREE;
var time={value:0},K=g.UBKit={models:{},time:time,wind:{value:1}};
var HEAD='attribute vec4 aM;attribute vec2 aUv;varying vec4 vM;varying vec2 vU;varying vec3 vOP;varying vec3 vWN;uniform float uT,uBlink,uEyeZ,uWind;\n';
var FN='varying vec4 vM;varying vec2 vU;varying vec3 vOP;varying vec3 vWN;uniform float uT;uniform vec3 uA,uB,uC,uTint;uniform float uGhost,uFlash;\n'+
'float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\n'+
'vec3 h33(vec3 p){return vec3(h31(p),h31(p+17.3),h31(p+41.7));}\n'+
'vec4 cell(vec3 p){vec3 i=floor(p),f=fract(p),b=vec3(0.);float d=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(float(x),float(y),float(z)),r=o+h33(i+o)*.8-f;float e=dot(r,r);if(e<d){d=e;b=i+o;}}return vec4(h33(b+7.),d);}\n';
/* o: skin, tint colours, double, clear (see-through amount) */
K.material=function(o){o=o||{};var u={uT:time,uWind:K.wind,uBlink:{value:0},uEyeZ:{value:o.eyez||0},uA:{value:new T.Color(o.a||'#f7a8d8')},uB:{value:new T.Color(o.b||'#b79bf5')},uC:{value:new T.Color(o.c||'#8fd8f7')},uTint:{value:new T.Color(o.tint||'#ffffff')},uGhost:{value:0},uFlash:{value:0}};
 Object.keys(u).forEach(function(k){if(u[k].value.isColor)u[k].value.convertSRGBToLinear()});
 var m=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,side:o.single?T.FrontSide:T.DoubleSide,skinning:!!o.skin,transparent:!!o.clear,opacity:o.clear||1,envMapIntensity:o.env||.42});
 m.userData.u=u;m.customProgramCacheKey=function(){return 'ub1'+(o.simple?'s':'')};
 m.onBeforeCompile=function(s){Object.assign(s.uniforms,u);
  s.vertexShader=HEAD+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vU=aUv;vOP=position;float sp=floor(aM.w*255.+.5);\n'+
   'if(sp>5.5&&sp<6.5){vec3 c=vec3(aUv,uEyeZ);transformed=c+(position-c)*mix(.84,1.,uBlink);}\n'+
   'if(sp>2.5&&sp<3.5){vec3 w=(modelMatrix*vec4(position,1.)).xyz;\n#ifdef USE_INSTANCING\nw=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;\n#endif\nfloat k=uWind*position.y*.035;transformed.x+=sin(uT*1.3+w.x*.35+w.z*.2)*k;transformed.z+=cos(uT*1.1+w.z*.4)*k*.7;transformed.y+=sin(uT*2.6+w.x*2.+w.z*1.7+position.y*3.)*.012*uWind;}')
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvWN=normalize(mat3(modelMatrix)*objectNormal);');
  s.fragmentShader=FN+s.fragmentShader
  .replace('#include <color_fragment>','vec3 base=pow(max(vColor.rgb,vec3(0.)),vec3(2.2));float sp=floor(vM.w*255.+.5);float spark=0.;vec3 bend=vec3(0.);\n'+
   'if(sp==1.){vec2 q=abs(fract(vU*4.)-.5)*2.;q=1.-q;vec2 w=fwidth(vU*4.)*2.;vec2 l=1.-smoothstep(vec2(.045),vec2(.045)+w+.012,q);float wv=sin(vU.x*210.)*sin(vU.y*210.);base*=.94+.07*wv;base=mix(base,vec3(.075,.075,.10),max(l.x,l.y)*.72);}\n'+
   'else if(sp==2.){vec4 c=cell(vOP*78.);base=mix(base,base*(.55+c.xyz*1.05),.75);bend=(c.xyz-.5)*.95;spark=step(.90,fract(c.x*7.3+c.y*3.1+dot(normalize(vViewPosition),vec3(2.1,3.3,1.7))*1.6));}\n'+
   'else if(sp==4.){float k=vU.x*3.;vec3 t=k<1.?mix(uA,uB,smoothstep(.2,.8,k)):k<2.?mix(uB,uC,smoothstep(.2,.8,k-1.)):mix(uC,uA,smoothstep(.2,.8,k-2.));base*=t*1.12;}\n'+
   'else if(sp==5.)base*=uTint;\n'+
   'if(sp==1.||sp==2.||sp==8.)base*=uTint;\n'+
   'if(sp==9.||sp==6.)base=min(base*vec3(1.34,1.30,1.28),vec3(1.));\n'+
   'diffuseColor.rgb*=base;')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=max(.05,vM.x);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.y;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(sp==2.)normal=normalize(normal+bend);')
  .replace('#include <emissivemap_fragment>','float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.6);totalEmissiveRadiance+=base*vM.z*1.15+vec3(1.,.95,1.)*spark*.55;\n'+
   'if(sp==9.||sp==6.)totalEmissiveRadiance+=base*vec3(1.,.5,.38)*fr*.42+base*vec3(.30,.25,.22);\nif(sp==7.)totalEmissiveRadiance+=base*(.20+.55*fr);\nif(sp==8.)totalEmissiveRadiance+=base*(.13+.35*fr);\nif(sp==3.)totalEmissiveRadiance+=base*(.05+.22*fr);\nif(sp==4.||sp==5.)totalEmissiveRadiance+=base*(.04+.22*fr);\ntotalEmissiveRadiance+=vec3(1.,.9,.6)*uFlash;\nif(uGhost>.0){diffuseColor.a*=.62;totalEmissiveRadiance+=vec3(.35,.8,.5)*uGhost*.5;}');
 };return m};
K.depth=function(){return new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,skinning:true})};
K.load=function(url,done,prog){var x=new XMLHttpRequest();x.open('GET',url);x.responseType='arraybuffer';x.onprogress=function(e){if(prog)prog(e.loaded/(e.total||K.size||4e6))};x.onload=function(){if(x.status>=400||!x.response){done(false);return}parse(x.response);done(true)};x.onerror=function(){done(false)};x.send()};
function parse(b){var n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o0=4+n;
 H.forEach(function(h){var q=new Uint16Array(b,o0+h.p,h.v*4),P=new Float32Array(h.v*3),i,k,g=new T.BufferGeometry();for(i=0;i<h.v;i++)for(k=0;k<3;k++)P[i*3+k]=h.lo[k]+q[i*4+k]/65535*h.sz[k];
  g.setAttribute('position',new T.BufferAttribute(P,3));
  function four(A,o,s,nm){g.setAttribute(nm,new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new A(b,o0+o,h.v*4),4),s,0,true))}
  four(Int8Array,h.nr,3,'normal');four(Uint8Array,h.c,3,'color');four(Uint8Array,h.m,4,'aM');
  g.setAttribute('aUv',new T.BufferAttribute(h.uv===undefined?new Float32Array(h.v*2):new Float32Array(b,o0+h.uv,h.v*2),2));
  if(h.bi!==undefined){g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b,o0+h.bi,h.v*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b,o0+h.bw,h.v*4),4,true))}
  g.setIndex(new T.BufferAttribute(h.w32?new Uint32Array(b,o0+h.ix,h.i):new Uint16Array(b,o0+h.ix,h.i),1));g.computeBoundingSphere();g.computeBoundingBox();K.models[h.n]={geo:g,h:h}})}
/* A jointed character. b.name is a bone; rest positions are kept so poses can be written as offsets. */
K.actor=function(name,o){var M=K.models[name],bs=[],by={};M.h.bones.forEach(function(d){var b=new T.Bone();b.name=d[0];var p=d[1]<0?[0,0,0]:M.h.bones[d[1]].slice(2);b.position.set(d[2]-p[0],d[3]-p[1],d[4]-p[2]);b.userData.p=b.position.clone();if(d[1]>=0)bs[d[1]].add(b);bs.push(b);by[d[0]]=b});
 var mat=K.material(Object.assign({skin:true,eyez:M.h.eyez||0},o)),m=new T.SkinnedMesh(M.geo,mat);m.add(bs[0]);m.updateMatrixWorld(true);m.bind(new T.Skeleton(bs));m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
 var g=new T.Group();g.add(m);return {root:g,mesh:m,b:by,u:mat.userData.u}};
K.mesh=function(name,mat){var m=new T.Mesh(K.models[name].geo,mat);m.castShadow=m.receiveShadow=true;return m};
/* Bright areas roll off gently instead of clipping. */
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { vec3 x=color*toneMappingExposure;float l=dot(x,vec3(.3,.5,.2));x=mix(vec3(l),x,1.10); return mix(x,.58+.42*(1.-exp(-(x-.58)/.42)),step(.58,x)); }');
K.renderer=function(R){R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.CustomToneMapping;R.toneMappingExposure=1};
K.env=function(R){var s=new T.Scene(),c=document.createElement('canvas');c.width=128;c.height=64;var x=c.getContext('2d'),a=x.createLinearGradient(0,0,0,64);a.addColorStop(0,'#eaf4ff');a.addColorStop(.42,'#cfe0ff');a.addColorStop(.5,'#ffdff0');a.addColorStop(.56,'#c7b4dc');a.addColorStop(1,'#8a7a9c');x.fillStyle=a;x.fillRect(0,0,128,64);
 [[34,16,16,'#fffbe8'],[96,20,12,'#ffd9f2'],[70,12,7,'#ffffff']].forEach(function(q){var w=x.createRadialGradient(q[0],q[1],1,q[0],q[1],q[2]);w.addColorStop(0,q[3]);w.addColorStop(1,'rgba(255,230,220,0)');x.fillStyle=w;x.fillRect(0,0,128,64)});
 s.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.BackSide,toneMapped:false})));var p=new T.PMREMGenerator(R),t=p.fromScene(s,.02).texture;p.dispose();return t};
})(window);
