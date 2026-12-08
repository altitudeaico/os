// Private Family Calendar gateway. No public feed, persistent event storage, or write operations.
const ORIGIN="https://olatoyefamily.com";
const GOOGLE_TOKEN="https://oauth2.googleapis.com/token";
const SCOPE="https://www.googleapis.com/auth/calendar.events.readonly";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const headers={"Content-Type":"application/json; charset=utf-8","Cache-Control":"private, no-store, max-age=0","Pragma":"no-cache","Vary":"Origin","Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"GET, OPTIONS","X-Content-Type-Options":"nosniff"};
function json(body:unknown,status=200){return new Response(JSON.stringify(body),{status,headers});}
function env(name:string){return Deno.env.get(name)||"";}
function error(status:number,code:string){return json({error:code},status);}
function b64(input:Uint8Array){return btoa(String.fromCharCode(...input)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
const enc=new TextEncoder();
function encode(value:unknown){return b64(enc.encode(JSON.stringify(value)));}
async function getJSON(url:string,init:RequestInit={}){
  const r=await fetch(url,{...init,signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new Error("UPSTREAM_"+r.status);
  return await r.json();
}
async function director(jwt:string,household:string){
  const root=env("SUPABASE_URL"),anon=env("SUPABASE_ANON_KEY"),service=env("SUPABASE_SERVICE_ROLE_KEY");
  if(!root||!anon||!service||!UUID.test(household))return false;
  let user;try{user=await getJSON(root+"/auth/v1/user",{headers:{apikey:anon,Authorization:"Bearer "+jwt}});}catch{return false;}
  if(!UUID.test(user?.id||"")||user.is_anonymous===true)return false;
  const query=new URLSearchParams({select:"id",auth_user_id:"eq."+user.id,household_id:"eq."+household,active:"eq.true",family_role:"eq.director",limit:"1"});
  const rows=await getJSON(root+"/rest/v1/family_members?"+query,{headers:{apikey:service,Authorization:"Bearer "+service}});
  return Array.isArray(rows)&&rows.length===1;
}
let cached:{token:string,expires:number}|null=null;
async function googleToken(){
  if(cached&&cached.expires>Date.now()+60000)return cached.token;
  const raw=env("FAMILY_CALENDAR_SERVICE_ACCOUNT_JSON");
  if(!raw)throw Error("NOT_CONFIGURED");
  const c=JSON.parse(raw);
  if(c.type!=="service_account"||!/^.+@.+\.iam\.gserviceaccount\.com$/.test(c.client_email||"")||typeof c.private_key!=="string")throw Error("NOT_CONFIGURED");
  const pem=c.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,"");
  const key=await crypto.subtle.importKey("pkcs8",Uint8Array.from(atob(pem),x=>x.charCodeAt(0)),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["sign"]);
  const now=Math.floor(Date.now()/1000),assertion=encode({alg:"RS256",typ:"JWT"})+"."+encode({iss:c.client_email,scope:SCOPE,aud:GOOGLE_TOKEN,iat:now,exp:now+3600});
  const sig=await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,enc.encode(assertion));
  const r=await getJSON(GOOGLE_TOKEN,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion:assertion+"."+b64(new Uint8Array(sig))})});
  if(typeof r.access_token!=="string"||!Number.isFinite(Number(r.expires_in))||Number(r.expires_in)<=0)throw Error("TOKEN_FAILED");
  cached={token:r.access_token,expires:Date.now()+Math.min(3600,Number(r.expires_in))*1000};
  return cached.token;
}
function sources(){
  const data=JSON.parse(env("FAMILY_CALENDAR_SOURCES_JSON")||"[]");
  if(!Array.isArray(data)||data.length!==2||!data.every(x=>["family","academy"].includes(x?.key)&&typeof x.id==="string"&&x.id.length>0&&x.id.length<300)||new Set(data.map(x=>x.key)).size!==2||new Set(data.map(x=>x.id)).size!==2)throw Error("NOT_CONFIGURED");
  return data;
}
function safeEvent(e:any,key:string){
  if(!e||e.status==="cancelled")return null;
  const start=e.start?.dateTime||e.start?.date,end=e.end?.dateTime||e.end?.date;
  if(typeof start!=="string"||!Number.isFinite(Date.parse(start)))return null;
  return {calendar:key,title:e.visibility==="private"||e.visibility==="confidential"?"Private event":typeof e.summary==="string"?e.summary.slice(0,180):"Busy",start,end:typeof end==="string"?end:null,allDay:!!e.start?.date};
}
async function readSource(c:{key:string,id:string},token:string,from:string,to:string){
  let events:any[]=[],page="";
  for(let i=0;i<8;i++){
    const q=new URLSearchParams({timeMin:from,timeMax:to,singleEvents:"true",orderBy:"startTime",showDeleted:"false",timeZone:"Europe/London",maxResults:"250",fields:"nextPageToken,items(summary,start,end,status,visibility)"});
    if(page)q.set("pageToken",page);
    const r=await getJSON("https://www.googleapis.com/calendar/v3/calendars/"+encodeURIComponent(c.id)+"/events?"+q,{headers:{Authorization:"Bearer "+token}});
    events=events.concat((r.items||[]).map((e:any)=>safeEvent(e,c.key)).filter(Boolean));
    page=r.nextPageToken||"";if(!page)return events;
  }
  throw Error("RESULT_LIMIT");
}
Deno.serve(async(req:Request)=>{
  if(req.headers.get("origin")&&req.headers.get("origin")!==ORIGIN)return error(403,"ORIGIN_NOT_ALLOWED");
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(req.method!=="GET")return error(405,"READ_ONLY");
  const auth=req.headers.get("authorization")||"";
  if(!/^Bearer [A-Za-z0-9._-]+$/.test(auth))return error(401,"SIGN_IN_REQUIRED");
  const household=env("FAMILY_CALENDAR_HOUSEHOLD_ID");
  if(!UUID.test(household))return error(503,"NOT_CONFIGURED");
  try{
    if(!await director(auth.slice(7),household))return error(403,"HOUSEHOLD_ACCESS_REQUIRED");
    const config=sources(),days=Number(new URL(req.url).searchParams.get("days")||7);
    if(![1,7,14,30].includes(days))return error(400,"INVALID_RANGE");
    const now=new Date(),end=new Date(now.getTime()+days*86400000);
    const token=await googleToken();
    const groups=await Promise.all(config.map(c=>readSource(c,token,now.toISOString(),end.toISOString())));
    const events=groups.flat().sort((a,b)=>Date.parse(a.start)-Date.parse(b.start));
    return json({asOf:new Date().toISOString(),timezone:"Europe/London",events});
  }catch(e){
    const message=e instanceof Error?e.message:"";
    return error(message==="NOT_CONFIGURED"?503:502,message==="NOT_CONFIGURED"?"NOT_CONFIGURED":"CALENDAR_UNAVAILABLE");
  }
});
