// The thank you page: every file it names exists, messages are only ever shown as plain text, and the link preview suits WhatsApp.
const assert=require('node:assert/strict'),fs=require('node:fs');const h=fs.readFileSync('thankyou/index.html','utf8');
for(const p of new Set(h.match(/\/(?:thankyou|hub)\/[\w\/-]+\.(?:jpg|webp|woff2|mp4)/g)))assert(fs.existsSync('.'+p),p);
assert(!/innerHTML|insertAdjacentHTML|document\.write/.test(h));assert(/noindex/.test(h));assert(fs.statSync('thankyou/preview.jpg').size<300e3);
const q=fs.readFileSync('supabase/migrations/20261226_thank_you_wall.sql','utf8');for(const f of ['thanks_list','thanks_add','thanks_remove'])assert(h.includes(f)&&q.includes('function public.'+f));assert(/enable row level security/.test(q));
console.log('PASS: thank you page files, plain text wall and storage names.');
