// Official YouTube Data API, read-only. Never expose credentials or unapproved upload metadata.
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const idOk=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{11}$/.test(x);
const playlistOk=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{10,100}$/.test(x);
export async function buildFeed(config,api,now=new Date()){
  if(config.handle!=='@TheElsieEdit-s8h')throw Error('Unexpected channel configuration');
  const result=await api('channels',{part:'snippet,contentDetails',forHandle:config.handle});
  const ch=result.items?.[0];
  if(!ch||!/^UC[A-Za-z0-9_-]{22}$/.test(ch.id))throw Error('Channel could not be resolved');
  const uploads=ch.contentDetails?.relatedPlaylists?.uploads;
  if(!playlistOk(uploads))throw Error('Uploads playlist unavailable');
  // A parent-managed PUBLIC playlist is an optional automatic approval source.
  // No playlist configured means only explicitly approved IDs are eligible.
  const approved=new Set((config.approvedVideoIds||[]).filter(idOk));
  if(config.approvedPlaylistId){
    if(!playlistOk(config.approvedPlaylistId))throw Error('Invalid approved playlist');
    const owner=await api('playlists',{part:'snippet,status',id:config.approvedPlaylistId});
    const p=owner.items?.[0];
    if(!p||p.id!==config.approvedPlaylistId||p.status?.privacyStatus!=='public')throw Error('Approval playlist must be the configured public playlist');
    // An exact parent-confirmed playlist may belong to another family account.
    // Its entries still must pass the original Elsie channel and public-video checks below.
    if(p.snippet?.channelId!==ch.id&&(config.approvedPlaylistMode!=='parent-confirmed'||config.approvedPlaylistId!=='PLOx0xz1FWBjk'))throw Error('Approval playlist owner not authorised');
    let page,round=0;
    do{
      const r=await api('playlistItems',{part:'contentDetails',playlistId:config.approvedPlaylistId,maxResults:'50',...(page?{pageToken:page}:{})});
      for(const row of r.items||[])if(idOk(row.contentDetails?.videoId))approved.add(row.contentDetails.videoId);
      page=r.nextPageToken;round++;
    }while(page&&round<5);
    if(page)throw Error('Approval playlist exceeds supported size');
  }
  const ids=[...approved];if(ids.length>250)throw Error('Approval list exceeds supported size');
  const videos=[];
  for(let i=0;i<ids.length;i+=50){
    const r=await api('videos',{part:'snippet,status,contentDetails',id:ids.slice(i,i+50).join(',')});
    for(const v of r.items||[]){
      if(!approved.has(v.id)||v.snippet?.channelId!==ch.id||v.status?.privacyStatus!=='public'||v.status?.embeddable!==true||v.status?.uploadStatus!=='processed'||v.snippet?.liveBroadcastContent!=='none'||v.contentDetails?.contentRating?.ytRating==='ytAgeRestricted')continue;
      if(typeof v.snippet.title!=='string'||!v.snippet.title.trim())continue;
      videos.push({youtubeId:v.id,title:v.snippet.title.slice(0,200),publisher:'The Elsie Edit',format:'YouTube video',publishedAt:v.snippet.publishedAt||null,thumbnail:'https://i.ytimg.com/vi/'+v.id+'/hqdefault.jpg'});
    }
  }
  videos.sort((a,b)=>String(b.publishedAt).localeCompare(String(a.publishedAt)));
  return {version:1,channelId:ch.id,generatedAt:now.toISOString(),videos:videos.slice(0,Math.min(24,Math.max(1,Number(config.maxVideos)||24)))};
}
export function makeApi(key){
  if(!key)throw Error('YOUTUBE_DATA_API_KEY is not configured');
  return async function(resource,params){
    const url=new URL('https://www.googleapis.com/youtube/v3/'+resource);
    for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
    // Key sent as a header, not in the URL or logs.
    const response=await fetch(url,{headers:{'X-Goog-Api-Key':key},signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw Error('YouTube API request failed ('+response.status+')');
    return response.json();
  };
}
async function main(){
  const config=JSON.parse(await fs.readFile('hub/entertainment/elsie-feed-config.json','utf8'));
  const out=await buildFeed(config,makeApi(process.env.YOUTUBE_DATA_API_KEY));
  await fs.writeFile('hub/entertainment/elsie-feed.json',JSON.stringify(out,null,2)+'\n');
  console.log('Verified approved video count: '+out.videos.length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main().catch(()=>{console.error('YouTube feed refresh failed; no new snapshot published. Check the API key, API enablement and approval configuration.');process.exitCode=1;});
