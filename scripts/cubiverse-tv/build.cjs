#!/usr/bin/env node
// Builds hub/cubiverse/index.html from an exported copy of the girls' Cubiverse page.
//   node scripts/cubiverse-tv/build.cjs path/to/cubiverse.html
// The game code is kept as it is. Each change below must match exactly once, or the build stops.
const fs=require('node:fs'),path=require('node:path');
const src=process.argv[2];if(!src){console.error('Usage: build.cjs <cubiverse.html>');process.exit(1);}
let h=fs.readFileSync(src,'utf8');
const swap=(name,from,to)=>{const n=h.split(from).length-1;if(n!==1)throw Error(`${name}: expected 1 match, found ${n}`);h=h.replace(from,()=>to);};
const here=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
// 1. Only the main game script. The later touch-only games are not offered on the TV.
const a=h.indexOf('<script>\n(()=>{\nif(!window.THREE)');if(a<0)throw Error('main script not found');
const end=h.indexOf('</script>',a)+9;h=h.slice(0,end)+'\n</body>\n</html>\n';
// 2. three.js from our own site rather than a third party.
swap('three.js','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','/hub/cubiverse/three.min.js');
// 3. Saves are kept per girl on this TV.
swap('saves','const store={get(k,d){try{const v=localStorage.getItem(k)','const store={get(k,d){try{const v=CUBI_STORE.getItem(k)');
swap('saves write','set(k,v){try{localStorage.setItem(k,JSON.stringify(v))','set(k,v){try{CUBI_STORE.setItem(k,JSON.stringify(v))');
// 4. Let the TV layer lower the drawing size on a slow TV.
swap('renderer',"const R=new THREE.WebGLRenderer({canvas:$('gl')","const R=window.CUBI_RENDERER=new THREE.WebGLRenderer({canvas:$('gl')");
swap('camera','window.__cube={','window.__cube={get yaw(){return camYaw},set yaw(v){camYaw=v},get joy(){return joy},set joy(v){joy=v},');
// 5. The TV layer.
swap('head end','</style>\n</head>','</style>\n<style>\n'+here('tv.css')+'</style>\n<script>\n'+here('tv.js')+'</script>\n</head>');
const out=path.join(__dirname,'../../hub/cubiverse/index.html');fs.writeFileSync(out,h);console.log('Built',out,(h.length/1e6).toFixed(1)+' MB');
