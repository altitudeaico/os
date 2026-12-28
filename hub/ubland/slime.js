/* The slime table: squish two slimes until they are big, push them together, and they stick. */
(function(g){'use strict';var T=g.THREE,K=g.UBKit;
var COL=g.UBSlimeColours=[['Bubblegum','#ff6fbe'],['Grape','#8f6bff'],['Blueberry','#3fb8ff'],['Apple','#5fe08a'],['Lemon','#ffd23f'],['Peach','#ff9a5f']],SH=g.UBSlimeShapes=[['Star jelly','slimestar'],['Slime ice cream','slimecone'],['Slime cake','slimecake']];
function mat(){var u={uT:K.time,uA:{value:new T.Color()},uB:{value:new T.Color()},uMix:{value:0},uSep:{value:0}},m=new T.MeshStandardMaterial({roughness:.07,metalness:0,envMapIntensity:1.25});m.userData.u=u;m.onBeforeCompile=function(s){Object.assign(s.uniforms,u);
 s.vertexShader='varying vec3 oP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\noP=position;');
 s.fragmentShader='uniform float uT,uMix,uSep;uniform vec3 uA,uB;varying vec3 oP;float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader
 .replace('#include <color_fragment>','float sw=oP.x*mix(14.,1.2,uMix)+uMix*1.9*(n3(oP*7.+uT*.05)-.5)*2.+uMix*sin(oP.y*16.+oP.x*9.)*.35;float w=smoothstep(-.5,.5,sw)*uSep;vec3 sc=mix(uA,uB,w);diffuseColor.rgb=sc;vec3 gp=oP*46.;vec3 gi=floor(gp);float gl=step(.955,h3(gi))*smoothstep(.42,.12,length(fract(gp)-.5));')
 .replace('#include <emissivemap_fragment>','float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2);totalEmissiveRadiance+=sc*(.07+.80*fr)+vec3(1.,.95,1.)*(fr*.10+gl*(.25+.55*step(.5,fract(h3(gi+3.)*9.+uT*.6))));')};return m}
var DIR=null,IX=null;function sphere(){if(DIR)return;var s=new T.IcosahedronGeometry(1,20),p=s.attributes.position,m={},v=[],ix=[];for(var i=0;i<p.count;i++){var k=p.getX(i).toFixed(4)+p.getY(i).toFixed(4)+p.getZ(i).toFixed(4);if(m[k]===undefined){m[k]=v.length/3;v.push(p.getX(i),p.getY(i),p.getZ(i))}ix.push(m[k])}DIR=new Float32Array(v);IX=ix}
function ball(){sphere();var b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(new Float32Array(DIR.length),3).setUsage(T.DynamicDrawUsage));b.setAttribute('normal',new T.BufferAttribute(new Float32Array(DIR.length),3));b.setIndex(IX);return b}
g.UBSlime=function(scene,at,cb){var S={at:at,st:0,ca:0,cb:2,sh:0,n:0,need:7,t:0,l:0,r:0,done:false},A,B,m=mat(),u=m.userData.u,grp=new T.Group();grp.scale.setScalar(.80);grp.position.set(at.x,at.y+.955,at.z+.80);scene.add(grp);
 A=new T.Mesh(ball(),m);B=new T.Mesh(ball(),m);A.castShadow=B.castShadow=true;A.frustumCulled=B.frustumCulled=false;grp.add(A,B);
 var s={ra:.02,rb:.02,ta:.115,tb:.115,d:.33,td:.33,qa:0,va:0,qb:0,vb:0,mix:0,tm:0,one:false},food=null;B.visible=false;
 function hue(){u.uA.value.set(COL[S.ca][1]).convertSRGBToLinear();u.uB.value.set(COL[S.cb][1]).convertSRGBToLinear()}hue();
 S.title=function(){return ['Pick a slime colour','Squish it!','Pick another colour','Squish this one too!','Push them together!','It’s sticking! Squish the big one!','What shall we make?','Yummy slime food!'][S.st]};
 S.opts=function(){return S.st===0||S.st===2?COL.map(function(c){return c[0]}):S.st===6?SH.map(function(c){return c[0]}):null};S.sel=function(){return S.st===0?S.ca:S.st===2?S.cb:S.sh};
 S.pick=function(d){var o=S.opts();if(!o)return;var i=(S.sel()+d+o.length)%o.length;S.set(i)};S.set=function(i){if(S.st===0)S.ca=i;else if(S.st===2)S.cb=i;else if(S.st===6){S.sh=i;show()}else return;hue();cb.fx('tick')};
 function show(){if(food)grp.remove(food);food=K.mesh(SH[S.sh][1],foodMat());food.scale.setScalar(2.1);food.position.set(0,0,0);grp.add(food)}
 function foodMat(){return K.material({tint:'#'+u.uA.value.clone().lerp(u.uB.value,.5).convertLinearToSRGB().getHexString()})}
 S.act=function(){var k=S.st;if(k===0){S.st=1;S.n=0;cb.fx('pop');return}if(k===2){S.st=3;S.n=0;cb.fx('pop');return}if(k===6){S.st=7;S.t=0;cb.fx('happy');cb.done(SH[S.sh][1],'#'+u.uA.value.clone().lerp(u.uB.value,.5).convertLinearToSRGB().getHexString());return}if(k===7)return;
  S.n++;if(S.n%2)S.l=1;else S.r=1;cb.fx('squish',S.n);
  if(k===1){s.va-=5.2;s.ta=.115+.019*S.n;if(S.n>=7){S.st=2;s.d=s.td=.33;B.visible=true;cb.fx('happy')}}
  else if(k===3){s.vb-=5.2;s.tb=.115+.019*S.n;if(S.n>=7){S.st=4;S.n=0;S.need=5;cb.fx('happy')}}
  else if(k===4){S.l=S.r=1;s.va-=2.6;s.vb-=2.6;s.td=.33-.062*S.n;if(S.n>=5){S.st=5;S.n=0;S.need=5;s.td=.10;s.tm=1;cb.fx('stick')}}
  else if(k===5){S.l=S.r=1;s.va-=5.5;s.vb-=5.5;s.td=Math.max(0,.10-.03*S.n);s.ta=s.tb=.248+.012*S.n;if(S.n>=5){S.st=6;cb.fx('build');A.visible=B.visible=false;show()}}};
 S.prog=function(){return S.st===1||S.st===3?S.n/7:S.st===4||S.st===5?S.n/5:0};
 function skin(mesh,cx,r,ox,or,q,both){var P=mesh.geometry.attributes.position.array,N=mesh.geometry.attributes.normal.array,n=DIR.length/3,t=S.t,e=.0025,sy=1+q,sx=1-q*.52,rr=r*r,oo=or*or,base=r*.80*sy;
  for(var i=0;i<n;i++){var x=DIR[i*3],y=DIR[i*3+1],z=DIR[i*3+2],a=r;if(or>0){/* walk out to where the two slimes' pull runs out */if(both){a=(Math.abs(cx)+r)*1.25;for(var j=0;j<7;j++){var X=a*x,p=X-cx,o=X-ox,yy=a*a*(y*y+z*z),f=rr/(p*p+yy)+oo/(o*o+yy);a*=1+(f-1)*.42;if(f>.99&&f<1.01)break}}else for(j=0;j<5;j++){X=cx+a*x;o=X-ox;f=rr/(a*a)+oo/(o*o+a*a*(y*y+z*z));a*=1+Math.max(-.3,Math.min(.35,(f-1)*.5));if(cx<0?cx+a*x>0:cx+a*x<0){a=Math.abs(cx/x);break}}}
   var wob=1+.018*Math.sin(t*3.1+x*5+y*4)+.012*Math.sin(t*4.3+z*7-y*5);a*=wob;var py=a*y*sy;if(py<-base*.72)py=-base*.72-(py+base*.72)*.02;P[i*3]=(both?0:cx)+a*x*sx;P[i*3+1]=py+base*.72;P[i*3+2]=a*z*sx}
  mesh.geometry.attributes.position.needsUpdate=true;mesh.geometry.computeVertexNormals()}
 S.tick=function(dt){S.t+=dt;S.l*=Math.pow(.004,dt);S.r*=Math.pow(.004,dt);var e=Math.min(1,dt*7);s.ra+=(s.ta-s.ra)*e;s.rb+=((B.visible||S.st>2?s.tb:.02)-s.rb)*e;s.d+=(s.td-s.d)*Math.min(1,dt*6);s.mix+=(s.tm-s.mix)*Math.min(1,dt*1.1);
  [['qa','va'],['qb','vb']].forEach(function(k){s[k[1]]+=(-s[k[0]]*190-s[k[1]]*8.5)*dt;s[k[0]]=Math.max(-.52,Math.min(.5,s[k[0]]+s[k[1]]*dt))});
  if(S.st<6){var solo=S.st<2,cx=solo?0:-s.d,near=!solo&&s.d<(s.ra+s.rb)*.95,one=!solo&&(s.ra*s.ra+s.rb*s.rb)/(s.d*s.d+1e-6)>=1.12;u.uSep.value=solo?0:1;u.uMix.value=s.mix;B.visible=!solo&&!one;
   if(one)skin(A,-s.d,s.ra,s.d,s.rb,(s.qa+s.qb)/2,true);else{skin(A,cx,s.ra,s.d,near?s.rb:0,s.qa);if(B.visible)skin(B,s.d,s.rb,-s.d,near?s.ra:0,s.qb)}}
  if(food){food.rotation.y=S.t*1.3;food.position.y=.02+Math.abs(Math.sin(S.t*2.4))*.05}
  if(S.st===7&&S.t>1.5)S.done=true};
 S.end=function(){scene.remove(grp);A.geometry.dispose();B.geometry.dispose();m.dispose()};
 S.cam=function(c,wide){c.position.set(at.x,at.y+1.90,at.z+(wide?2.85:3.5));c.lookAt(at.x,at.y+1.24,at.z+.45)};
 return S};
})(window);
