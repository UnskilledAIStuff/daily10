const CACHE='daily10-v18-position-coach';
const FILES=[
  "./index.html",
  "./app.js",
  "./form-coach.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./gifs/bent-over-rows.gif",
  "./gifs/bicep-curls.gif",
  "./gifs/dead-bugs.gif",
  "./gifs/dumbbell-floor-press.gif",
  "./gifs/dumbbell-overhead-press.gif",
  "./gifs/gentle-stretching.gif",
  "./gifs/goblet-squats.gif",
  "./gifs/hammer-curls.gif",
  "./gifs/jumping-jacks.gif",
  "./gifs/overhead-triceps-extensions.gif",
  "./gifs/push-ups.gif",
  "./gifs/reverse-flyes.gif",
  "./gifs/reverse-lunges.gif",
  "./gifs/romanian-deadlifts.gif",
  "./gifs/side-planks.gif",
  "./gifs/squat-to-press.gif",
  "./gifs/suitcase-march.gif",
  "./gifs/weighted-calf-raises.gif",
  "./gifs/weighted-crunches.gif",
  "./gifs/weighted-glute-bridges.gif"
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('daily10-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  if(e.request.mode==='navigate') return (await c.match('./index.html'))||fetch(e.request);
  return (await c.match(e.request))||fetch(e.request);
 }));
});
