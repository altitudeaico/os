/* Phone controller link for Cubiverse. The TV and the phone meet on a live channel named after the
   code on the TV. Button presses, screen names and, for a phone that shows its
   own view, where things are in the game travel on it. Nothing is stored. */
(function(g){'use strict';
var URL_='https://fypwabbhxnnwcpfjwrda.supabase.co';
var KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5cHdhYmJoeG5ud2NwZmp3cmRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg1NDg3ODUsImV4cCI6MjEwNDEyNDc4NX0.BwzgTd8_-lxENXnTu9ukxnHsgh3diguZbJPnzzC7XD4'; /* public browser key, as used by hub/surface.js */
var LETTERS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
/* Straight from phone to TV across the home network. The channel above is only used to introduce them. */
var ICE={iceServers:[{urls:'stun:stun.cloudflare.com:3478'},{urls:'stun:stun.l.google.com:19302'}]};
function ready(pc,done){var t=setTimeout(fin,1800),d=false;function fin(){if(d)return;d=true;clearTimeout(t);if(pc.localDescription)done(pc.localDescription.sdp)}if(pc.iceGatheringState==='complete')fin();else pc.addEventListener('icegatheringstatechange',function(){if(pc.iceGatheringState==='complete')fin()})}
function watch(pc,lost){pc.addEventListener('connectionstatechange',function(){if(/failed|closed/.test(pc.connectionState)&&lost){lost();lost=null}})}
g.CubiLink={
 offer:function(send,open,lost){var pc=new RTCPeerConnection(ICE),c=pc.createDataChannel('view');watch(pc,lost);c.onopen=function(){open(c)};c.onclose=function(){if(lost){lost();lost=null}};
  pc.createOffer().then(function(o){return pc.setLocalDescription(o)}).then(function(){ready(pc,send)}).catch(function(){if(lost){lost();lost=null}});
  return {answer:function(sdp){if(pc.signalingState==='have-local-offer')pc.setRemoteDescription({type:'answer',sdp:sdp}).catch(function(){})},close:function(){lost=null;try{pc.close()}catch(e){}}}},
 answer:function(sdp,send,open,lost){var pc=new RTCPeerConnection(ICE);watch(pc,lost);pc.ondatachannel=function(e){var c=e.channel;c.onclose=function(){if(lost){lost();lost=null}};if(c.readyState==='open')open(c);else c.onopen=function(){open(c)}};
  pc.setRemoteDescription({type:'offer',sdp:sdp}).then(function(){return pc.createAnswer()}).then(function(a){return pc.setLocalDescription(a)}).then(function(){ready(pc,send)}).catch(function(){});
  return {close:function(){lost=null;try{pc.close()}catch(e){}}}},
 clean:function(s){return String(s||'').toUpperCase().split('').filter(function(c){return LETTERS.indexOf(c)>=0}).join('').slice(0,5)},
 newCode:function(){var a=new Uint32Array(5),s='';crypto.getRandomValues(a);for(var i=0;i<5;i++)s+=LETTERS[a[i]%LETTERS.length];return s},
 open:function(code,hear,onState){
  var sb=g.supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'cubi-pad'},realtime:{params:{eventsPerSecond:25}}});
  var up=false,ch=sb.channel('cubi-tv-'+code,{config:{broadcast:{self:false,ack:false}}});
  ch.on('broadcast',{event:'m'},function(e){if(e&&e.payload)hear(e.payload)}).subscribe(function(s){up=s==='SUBSCRIBED';if(onState)onState(up,s)});
  return {send:function(m){if(up)ch.send({type:'broadcast',event:'m',payload:m})},up:function(){return up},close:function(){up=false;try{sb.removeChannel(ch)}catch(e){}}};
 }};
})(window);
