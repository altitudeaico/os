// Refresh the TV's built-in copy of Elsie's gallery from a checkout of altitudeaico/butterflii.
//   node scripts/sync-butterflii.mjs ../butterflii
// The TV also reads the live gallery each time it opens; this copy is what it shows straight away,
// and what it falls back to if the shop cannot be reached.
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';
const shop=path.resolve(process.argv[2]||'../butterflii'),out='hub/butterflii';
const {galleryWorks}=await import(pathToFileURL(path.join(shop,'concepts/commission-studio/gallery-data.mjs')));
fs.rmSync(out+'/art',{recursive:true,force:true});fs.mkdirSync(out+'/art',{recursive:true});
const bytes=src=>fs.readFileSync(path.join(shop,'images',path.basename(src)));
const works=galleryWorks.map(w=>{
 const full=w.imageSrc||'assets/art-'+w.slug+'.jpg',card=w.cardImageSrc||full,a=bytes(full),b=bytes(card);
 fs.writeFileSync(`${out}/art/${w.slug}.jpg`,a);
 const same=a.equals(b);if(!same)fs.writeFileSync(`${out}/art/${w.slug}-wall.jpg`,b);
 return {slug:w.slug,title:w.title,description:w.description,imageSrc:full,cardImageSrc:card,local:`/hub/butterflii/art/${w.slug}.jpg`,localCard:`/hub/butterflii/art/${w.slug}${same?'':'-wall'}.jpg`};
});
fs.writeFileSync(out+'/works.json',JSON.stringify(works,null,1)+'\n');console.log(works.length+' works');
