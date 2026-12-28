/* Music and sounds, all made here on the spot. */
(function(g){'use strict';var S=g.UBSound={on:true},ac=null,out,mus,rev,timer=0,step=0,next=0;
S.start=function(){if(ac){if(ac.state==='suspended')ac.resume();return}try{ac=new (g.AudioContext||g.webkitAudioContext)()}catch(e){return}
 var c=ac.createDynamicsCompressor();out=ac.createGain();out.gain.value=.85;out.connect(c);c.connect(ac.destination);mus=ac.createGain();mus.gain.value=S.on?.5:0;mus.connect(out);
 var n=ac.sampleRate*1.9|0,b=ac.createBuffer(2,n,ac.sampleRate);for(var k=0;k<2;k++){var d=b.getChannelData(k);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.8)}rev=ac.createConvolver();rev.buffer=b;var w=ac.createGain();w.gain.value=.30;rev.connect(w);w.connect(out);
 next=ac.currentTime+.1;timer=setInterval(plan,90)};
S.music=function(v){S.on=v;if(mus)mus.gain.setTargetAtTime(v?.5:0,ac.currentTime,.2)};
S.stop=function(){clearInterval(timer);if(ac)try{ac.close()}catch(e){}ac=null};
function hz(n){return 440*Math.pow(2,(n-69)/12)}
function tone(f,t,d,v,type,to,dest,wet){var o=ac.createOscillator(),a=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.006);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(a);a.connect(dest||out);if(wet)a.connect(rev);o.start(t);o.stop(t+d+.05)}
function bell(n,t,v,dest){tone(hz(n),t,1.1,v,'sine',0,dest,1);tone(hz(n)*3.01,t,.28,v*.24,'sine',0,dest);tone(hz(n)*5.4,t,.10,v*.12,'sine',0,dest)}
function noise(t,d,v,f0,f1,q,dest){var n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),x=b.getChannelData(0);for(var i=0;i<n;i++)x[i]=Math.random()*2-1;var s=ac.createBufferSource(),f=ac.createBiquadFilter(),a=ac.createGain();s.buffer=b;f.type='bandpass';f.Q.value=q||1;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(a);a.connect(dest||out);s.start(t)}
/* A soft skipping tune: bass, off-beat chords, a bell melody that wanders inside the chord. 104 beats a minute. */
var CH=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,66-1],[57,60,64,69],[50,57,60,65],[53,57,60,65],[55,59,62,67]],MEL=[[4,-1,2,3,-1,1,2,-1],[3,-1,-1,2,1,-1,0,-1],[2,3,-1,4,-1,3,2,-1],[1,-1,2,-1,3,-1,-1,-1]],e8=60/104/2;
function plan(){if(!ac)return;if(next<ac.currentTime-.5)next=ac.currentTime+.05;while(next<ac.currentTime+.35){if(S.on){var bar=(step>>3)%8,b=step&7,c=CH[bar],m=MEL[(bar+((step>>6)%2?1:0))%4][b],t=next+(b%2?e8*.12:0);
  if(b===0||b===3||b===6)tone(hz(c[0]-12),t,.42,.34,'triangle',0,mus);if(b===2||b===6)c.forEach(function(n,i){tone(hz(n),t+i*.012,.34,.060,'triangle',0,mus,1)});
  if(m>=0&&(step>>5)%4!==3)bell((c.concat(c[0]+12))[m]+12,t,.13,mus);if((step>>5)%4===3&&b%2===0)bell(c[(b/2)%4]+24,t,.07,mus);
  if(b===0||b===4)tone(120,t,.14,.22,'sine',48,mus);noise(t,.035,b%2?.030:.055,7000,9000,1.2,mus);if(b===4)noise(t,.10,.075,1900,2600,.8,mus)}
 step++;next+=e8}}
S.fx=function(k,i){if(!ac)return;var t=ac.currentTime+.005;i=i||0;
 if(k==='gem'){tone(hz(84+i%6*2),t,.16,.12,'triangle');tone(hz(91+i%6*2),t+.05,.22,.10,'sine',0,0,1)}
 else if(k==='pop'){tone(320,t,.10,.22,'sine',760)}
 else if(k==='give'){bell(76,t,.16);bell(83,t+.09,.16)}
 else if(k==='happy'){[72,76,79,84].forEach(function(n,j){bell(n,t+j*.07,.13)})}
 else if(k==='build'){[60,64,67,72,76,79,84].forEach(function(n,j){bell(n,t+j*.06,.15)});noise(t,.7,.10,500,6000,.6)}
 else if(k==='land'){[60,67,72,76,79,84,88,91,96].forEach(function(n,j){bell(n,t+j*.1,.17)});noise(t,1.4,.12,300,8000,.5)}
 else if(k==='tick'){tone(hz(79),t,.06,.07,'triangle')}
 else if(k==='pay'){tone(hz(72+i%14),t,.07,.07,'square')}
 else if(k==='no'){tone(230,t,.14,.13,'triangle',170)}
 else if(k==='squish'){var p=1-Math.min(.5,i*.035);noise(t,.20,.55,900*p,190*p,2.2);tone(210*p,t,.17,.32,'sine',70*p);noise(t+.10,.13,.24,260*p,1100*p,4)}
 else if(k==='stick'){noise(t,.55,.5,200,1500,3);tone(90,t,.5,.35,'sine',300);[72,79,84].forEach(function(n,j){bell(n,t+.35+j*.08,.14)})}
 else if(k==='wing'){noise(t,.35,.12,500,1700,.8)}
 else if(k==='boom'){noise(t,.7,.22,900,120,.5);[88,91,95,98].forEach(function(n){bell(n,t+.05+Math.random()*.3,.05)})}
 else if(k==='munch'){for(var j=0;j<3;j++)noise(t+j*.14,.07,.16,1500,700,1.5)}};
})(window);
