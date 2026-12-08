import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildFeed} from './sync-elsie-youtube.mjs';
const channel='UC'+'a'.repeat(22),other='UC'+'b'.repeat(22),approved='aaaaaaaaaaa',foreign='bbbbbbbbbbb',priv='ccccccccccc',blocked='ddddddddddd',live='eeeeeeeeeee',age='fffffffffff',unapproved='ggggggggggg';
const config={handle:'@TheElsieEdit-s8h',approvedVideoIds:[approved,foreign,priv,blocked,live,age],approvedPlaylistId:null,maxVideos:24};
function vid(id,changes={}){return {id,snippet:{channelId:channel,title:id,publishedAt:'2026-12-01T12:00:00Z',liveBroadcastContent:'none',...changes.snippet},status:{privacyStatus:'public',embeddable:true,uploadStatus:'processed',...changes.status},contentDetails:changes.contentDetails||{}};}
const rows=[vid(approved),vid(foreign,{snippet:{channelId:other}}),vid(priv,{status:{privacyStatus:'unlisted'}}),vid(blocked,{status:{embeddable:false}}),vid(live,{snippet:{liveBroadcastContent:'live'}}),vid(age,{contentDetails:{contentRating:{ytRating:'ytAgeRestricted'}}}),vid(unapproved)];
function api(resource,params){if(resource==='channels')return {items:[{id:channel,contentDetails:{relatedPlaylists:{uploads:'UU'+'a'.repeat(22)}}}]};if(resource==='videos')return {items:rows};throw Error('Unexpected call '+resource);}
test('only approved public embeddable processed videos on this channel',async()=>{const f=await buildFeed(config,api);assert.deepEqual(f.videos.map(v=>v.youtubeId),[approved]);assert.equal(f.channelId,channel);});
test('empty approval list returns no videos',async()=>{const f=await buildFeed({...config,approvedVideoIds:[]},api);assert.equal(f.videos.length,0);});
test('reject playlist owned by another channel',async()=>{await assert.rejects(buildFeed({...config,approvedPlaylistId:'PL'+'z'.repeat(24)},async(r,p)=>r==='playlists'?{items:[{snippet:{channelId:other},status:{privacyStatus:'public'}}]}:api(r,p)),/owned/);});
test('parent managed playlist adds approval without code change',async()=>{const f=await buildFeed({...config,approvedVideoIds:[],approvedPlaylistId:'PL'+'z'.repeat(24)},async(r,p)=>r==='playlists'?{items:[{snippet:{channelId:channel},status:{privacyStatus:'public'}}]}:r==='playlistItems'?{items:[{contentDetails:{videoId:approved}}]}:api(r,p));assert.equal(f.videos.length,1);});
