/* Elsie, Emma, unicorns and butterflies: how everyone moves. */
(function(g){'use strict';var T=THREE,K=g.UBKit,P=g.UBPeople={};
var PAL=P.PAL=[{tint:'#ffffff',a:'#ff9fd4',b:'#b79bf5',c:'#8fd8f7'},{tint:'#f1dcff',a:'#ffd76b',b:'#ff8fc4',c:'#a583ff'},{tint:'#dff3ff',a:'#6fd0ff',b:'#7fe8c8',c:'#b79bff'},{tint:'#ffe3ee',a:'#ff6fae',b:'#ffb36b',c:'#ffe07a'},{tint:'#fff3d6',a:'#ff8fb8',b:'#ffd36b',c:'#7fd8ff'},{tint:'#e0ffee',a:'#5fd8a8',b:'#a5e86b',c:'#ffe27a'}];
var OUT=P.OUTFITS=['#ffffff','#ffc4e2','#cdb8ff','#b8e4ff','#fff0a8','#b9f2cf'];
function wings(b,o,s){var m=K.material(o),r=[];[1,-1].forEach(function(q){var w=new T.Mesh(K.models.wing.geo,m);w.scale.set(q*s,s,s);w.castShadow=true;w.userData.q=q;b.add(w);r.push(w)});return r}
P.make=function(kind,look){look=look||0;var o=PAL[look%PAL.length],a=K.actor(kind,kind==='unicorn'||kind==='butterfly'?o:{});a.kind=kind;a.girl=kind==='elsie'||kind==='emma';a.look=look;a.t=Math.random()*9;a.sp=0;a.blink=1+Math.random()*3;a.ph=0;a.mood='';a.moodT=0;a.sq=0;a.y=0;a.vy=0;a.wing=null;a.lift=0;
 if(kind==='butterfly'){a.wing=wings(a.b.wing,o,1)}
 a.h=kind==='elsie'?1.65:kind==='emma'?1.34:kind==='unicorn'?1.5:1.15;return a};
P.outfit=function(a,i){a.u.uTint.value.set(OUT[i%OUT.length]).convertSRGBToLinear();a.outfit=i};
P.fairy=function(a,on){if(!a.girl||!!a.wing===on)return;if(on){var h=new T.Group();h.position.set(0,.10,-.10);a.b.chest.add(h);a.wh=h;a.wing=wings(h,PAL[a.kind==='elsie'?0:3],a.kind==='elsie'?.98:.86)}else{a.b.chest.remove(a.wh);a.wing=null}};
function flap(a,s,am){var f=Math.sin(a.t*s)*am;a.wing.forEach(function(w){w.rotation.y=w.userData.q*(-.42+f)})}
P.play=function(a,m,t){a.mood=m;a.moodT=t||1.5;a.mt=0};
function d(b,k,x,y,z){var r=b[k].rotation;r.x+=(x-r.x)*S;r.y+=(y-r.y)*S;r.z+=(z-r.z)*S}var S=.3;
/* v: ground speed, o: {carry,ride,seat,squish} */
P.move=function(a,dt,v,o){o=o||{};a.t+=dt;S=1-Math.pow(.00002,dt);a.sp+=(v-a.sp)*Math.min(1,dt*10);var t=a.t,b=a.b,sp=a.sp,run=Math.min(1,sp/3.2);a.ph+=dt*(2.2+sp*2.15);var p=a.ph,s=Math.sin(p),c=Math.cos(p);
 a.blink-=dt;if(a.blink<-.16)a.blink=1.6+Math.random()*3.6;a.u.uBlink.value+=((a.blink<0||a.mood==='love'?1:0)-a.u.uBlink.value)*Math.min(1,dt*26);
 if(a.moodT>0){a.moodT-=dt;a.mt+=dt;if(a.moodT<=0)a.mood=''}
 var m=a.mood,mt=a.mt||0,up=0;
 if(a.girl){var k=run*.75,air=a.lift>.1;
  if(o.ride||o.seat){d(b,'legL',-1.35,0,.28);d(b,'legR',-1.35,0,-.28);d(b,'shinL',1.15,0,0);d(b,'shinR',1.15,0,0)}
  else if(air){d(b,'legL',.25+.15*Math.sin(t*3),0,0);d(b,'legR',.45-.15*Math.sin(t*3),0,0);d(b,'shinL',.5,0,0);d(b,'shinR',.75,0,0)}
  else{d(b,'legL',-s*k,0,0);d(b,'legR',s*k,0,0);d(b,'shinL',Math.max(0,c*k*1.25),0,0);d(b,'shinR',Math.max(0,-c*k*1.25),0,0)}
  up=o.ride||air?0:Math.abs(c)*.035*run+Math.sin(t*2.1)*.004;
  var br=Math.sin(t*2.1)*.02;d(b,'hips',o.ride?0:.06*run,s*.10*run,0);d(b,'chest',.07*run+br,-s*.16*run,Math.sin(t*1.05)*.015);d(b,'head',-.05*run-br+Math.sin(t*.9)*.025,Math.sin(t*.63)*.10*(1-run),Math.sin(t*.8)*.03);
  if(m==='wave'){d(b,'armL',0,0,-.45);d(b,'armR',-.12,0,-1.50);d(b,'foreR',0,0,-.62+Math.sin(mt*11)*.34);d(b,'foreL',-.3,0,0);d(b,'head',0,0,.12)}
  else if(m==='five'){d(b,'armR',-2.35,0,.45);d(b,'foreR',-.1,0,0);d(b,'armL',.2,0,-.35);up+=Math.max(0,Math.sin(mt*5))*.14}
  else if(m==='cheer'){var q=Math.sin(mt*12)*.16;d(b,'armL',-.1,0,1.52+q);d(b,'armR',-.1,0,-1.52-q);d(b,'foreL',0,0,.40);d(b,'foreR',0,0,-.40);up+=Math.abs(Math.sin(mt*8))*.16}
  else if(m==='dance'){var w=mt*4.3,sw=Math.sin(w),mv=Math.floor(mt/2.9)%3;d(b,'hips',0,sw*.28,sw*.13);d(b,'chest',0,-sw*.30,-sw*.10);d(b,'head',0,sw*.18,sw*.14);up+=Math.abs(Math.sin(w))*.06;
   d(b,'legL',-Math.max(0,sw)*.55,0,.06);d(b,'legR',-Math.max(0,-sw)*.55,0,-.06);d(b,'shinL',Math.max(0,sw)*.9,0,0);d(b,'shinR',Math.max(0,-sw)*.9,0,0);
   if(mv===0){d(b,'armL',-.4,0,1.5+sw*.7);d(b,'armR',-.4,0,-1.5+sw*.7);d(b,'foreL',0,0,.5);d(b,'foreR',0,0,-.5)}else if(mv===1){d(b,'armL',-1.1+sw*.5,0,-.1);d(b,'armR',-1.1-sw*.5,0,.1);d(b,'foreL',-1.2,0,0);d(b,'foreR',-1.2,0,0)}else{d(b,'armL',0,0,sw>0?2.1:-.3);d(b,'armR',0,0,sw>0?.3:-2.1);d(b,'foreL',0,0,.2);d(b,'foreR',0,0,-.2);a.root.children[0].rotation.y+=dt*4.4}}
  else if(o.squish!==undefined){var L=o.squish.l,R=o.squish.r;d(b,'chest',.16+.10*Math.max(L,R),0,0);d(b,'head',.18,0,Math.sin(t*2)*.05);d(b,'armL',-.95+L*.42,-.42,-.32);d(b,'armR',-.95+R*.42,.42,.32);d(b,'foreL',-.55+L*.35,0,-.30);d(b,'foreR',-.55+R*.35,0,.30)}
  else if(o.carry){d(b,'armL',-.62,-.15,-.50);d(b,'armR',-.62,.15,.50);d(b,'foreL',-.98,0,-.42);d(b,'foreR',-.98,0,.42);d(b,'chest',-.05,-s*.05*run,0)}
  else if(o.ride){d(b,'armL',-.75,0,-.40);d(b,'armR',-.75,0,.40);d(b,'foreL',-.4,0,-.2);d(b,'foreR',-.4,0,.2)}
  else if(air){d(b,'armL',.1,0,.35+Math.sin(t*3)*.12);d(b,'armR',.1,0,-.35-Math.sin(t*3)*.12);d(b,'foreL',0,0,.1);d(b,'foreR',0,0,-.1)}
  else{d(b,'armL',s*k*.95,0,-.46+.03*Math.sin(t*2.1));d(b,'armR',-s*k*.95,0,.46-.03*Math.sin(t*2.1));d(b,'foreL',-.18-.65*run,0,0);d(b,'foreR',-.18-.65*run,0,0)}
  if(m!=='dance')a.root.children[0].rotation.y*=Math.pow(.001,dt);
  var hs=Math.sin(p-.8);d(b,'skirt',-.10*run+hs*.02,s*.12*run,c*.05*run);d(b,'hairL',.16*run+hs*.06*(run+.15),0,.03+hs*.09*(run+.12));d(b,'hairR',.16*run-hs*.06*(run+.15),0,-.03+hs*.09*(run+.12));d(b,'hairB',.26*run+Math.abs(hs)*.07*run,0,hs*.05*run);
  if(a.wing)flap(a,air?15:3.2,air?.42:.16)}
 else if(a.kind==='unicorn'){k=.10+run*.62;var g2=o.gallop?1.25:1;d(b,'legFL',-s*k*run*g2*1.2,0,0);d(b,'legBR',-Math.sin(p-(o.gallop?.7:0))*k*run*g2*1.2,0,0);d(b,'legFR',s*k*run*g2*1.2,0,0);d(b,'legBL',Math.sin(p-(o.gallop?.7:0))*k*run*g2*1.2,0,0);
  up=Math.abs(c)*.05*run*g2;d(b,'body',c*.035*run*g2,0,0);d(b,'neck',.05*run+Math.sin(t*1.4)*.025-s*.04*run,Math.sin(t*.5)*.14*(1-run),0);d(b,'head',Math.sin(t*1.4-.5)*.03,Math.sin(t*.5-.3)*.16*(1-run),Math.sin(t*.7)*.05);d(b,'tail',-.18*run+Math.sin(t*1.7)*.05,Math.sin(t*2.3+s*run)*.16,0);d(b,'tail2',-.10*run,Math.sin(t*2.3-.8)*.22,0);
  if(m==='eat'){d(b,'neck',.55,0,0);d(b,'head',.28+Math.sin(mt*13)*.12,0,0)}
  else if(m==='cheer'||m==='five'){up+=Math.abs(Math.sin(mt*7))*.22;d(b,'body',-.22*Math.max(0,Math.sin(mt*7)),0,0);d(b,'legFL',-.7,0,0);d(b,'legFR',-.7,0,0)}
  else if(m==='wave'){d(b,'legFR',-1.15+Math.sin(mt*10)*.3,0,-.2);d(b,'head',0,0,.2)}
  else if(m==='dance'){w=mt*4.3;sw=Math.sin(w);d(b,'body',0,sw*.16,sw*.10);d(b,'neck',0,-sw*.2,-sw*.2);d(b,'head',0,0,sw*.25);d(b,'legFL',-Math.max(0,sw)*.8,0,0);d(b,'legFR',-Math.max(0,-sw)*.8,0,0);up+=Math.abs(sw)*.07}}
 else{up=.16+Math.sin(t*2.6)*.045+run*.10;flap(a,9+run*7,.36);d(b,'body',.20*run,0,Math.sin(t*1.6)*.04);d(b,'head',-.12*run,Math.sin(t*.7)*.14,Math.sin(t*1.1)*.06);if(o.seat)up=.05+Math.sin(t*2.6)*.02;
  if(m==='eat'){d(b,'body',.28,0,0);d(b,'head',.12+Math.sin(mt*13)*.10,0,0)}else if(m==='cheer'||m==='five'){up+=Math.abs(Math.sin(mt*6))*.3}else if(m==='dance'||m==='wave'){sw=Math.sin(mt*4.3);d(b,'body',0,0,sw*.28);d(b,'head',0,0,-sw*.3);up+=Math.abs(sw)*.10}}
 a.sq*=Math.pow(.002,dt);var q2=a.sq*Math.sin(t*26);a.mesh.scale.set(1-q2*.5,1+q2,1-q2*.5);a.mesh.position.y=up+a.lift};
})(window);
