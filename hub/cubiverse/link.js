/* Phone controller link for Cubiverse. The TV and the phone meet on a live channel named after the
   code on the TV. Only button presses and screen names travel on it, and nothing is stored. */
(function(g){'use strict';
var URL_='https://fypwabbhxnnwcpfjwrda.supabase.co';
var KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5cHdhYmJoeG5ud2NwZmp3cmRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg1NDg3ODUsImV4cCI6MjEwNDEyNDc4NX0.BwzgTd8_-lxENXnTu9ukxnHsgh3diguZbJPnzzC7XD4'; /* public browser key, as used by hub/surface.js */
var LETTERS='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
g.CubiLink={
 clean:function(s){return String(s||'').toUpperCase().split('').filter(function(c){return LETTERS.indexOf(c)>=0}).join('').slice(0,5)},
 newCode:function(){var a=new Uint32Array(5),s='';crypto.getRandomValues(a);for(var i=0;i<5;i++)s+=LETTERS[a[i]%LETTERS.length];return s},
 open:function(code,hear,onState){
  var sb=g.supabase.createClient(URL_,KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'cubi-pad'},realtime:{params:{eventsPerSecond:25}}});
  var up=false,ch=sb.channel('cubi-tv-'+code,{config:{broadcast:{self:false,ack:false}}});
  ch.on('broadcast',{event:'m'},function(e){if(e&&e.payload)hear(e.payload)}).subscribe(function(s){up=s==='SUBSCRIBED';if(onState)onState(up,s)});
  return {send:function(m){if(up)ch.send({type:'broadcast',event:'m',payload:m})},up:function(){return up},close:function(){up=false;try{sb.removeChannel(ch)}catch(e){}}};
 }};
})(window);
