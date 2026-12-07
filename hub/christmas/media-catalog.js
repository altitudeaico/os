/* Shared Christmas collection reader. Existing approved public media only. No writes. */
(function(g){'use strict';
var base="https://fypwabbhxnnwcpfjwrda.supabase.co",key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ5cHdhYmJoeG5ud2NwZmp3cmRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg1NDg3ODUsImV4cCI6MjEwNDEyNDc4NX0.BwzgTd8_-lxENXnTu9ukxnHsgh3diguZbJPnzzC7XD4",prefix=base+'/storage/v1/object/public/family-media/';
var names={booth:'Christmas Photo Booth',adventure:'Christmas adventures',memories:'Christmas memories'};
function classify(row){if(!row||row.lifecycle_status!=='approved'||row.visibility!=='household'||row.source_provider!=='upload'||!row.creator_approved_at)return null;
var m=String(row.storage_path||'').match(/^christmas-2026\/(booth|adventure|memories)\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(png|jpg|webp|mp4|webm)$/i);
if(!m||row.source_ref!=='christmas-2026/'+m[1]+'/'+m[2]||row.id!==m[2]||row.source_view_url!==prefix+row.storage_path)return null;
return {id:row.id,title:String(row.title||'Christmas moment').slice(0,100),collection:m[1],url:prefix+row.storage_path,video:/^(mp4|webm)$/i.test(m[3]),orientation:row.orientation||'landscape',date:row.created_at||'',duration:row.duration_seconds||null};}
async function load(collection){if(collection&&collection!=='all'&&!Object.prototype.hasOwnProperty.call(names,collection))throw Error('Unknown collection.');
var q=new URLSearchParams({select:'id,title,storage_path,source_ref,source_view_url,source_provider,visibility,lifecycle_status,creator_approved_at,orientation,created_at,duration_seconds',source_ref:'like.christmas-2026/'+(collection&&collection!=='all'?collection+'/':'')+'*',lifecycle_status:'eq.approved',visibility:'eq.household',source_provider:'eq.upload',creator_approved_at:'not.is.null',order:'created_at.desc,id.asc',limit:'100'});
var r=await fetch(base+'/rest/v1/content_items?'+q.toString(),{headers:{apikey:key,Authorization:'Bearer '+key},cache:'no-store'});if(!r.ok)throw Error('Could not load Christmas media ('+r.status+').');var rows=await r.json();if(!Array.isArray(rows))throw Error('Invalid catalogue response.');return rows.map(classify).filter(Boolean).filter(function(x){return !collection||collection==='all'||x.collection===collection;});}
g.FOSChristmasMedia={load:load,classify:classify,names:names};
})(window);
