const CACHE_NAME = 'pidtrymka-table-v4-photos';
const BASE = self.registration.scope;
const APP_SHELL = [
  '', 'index.html', 'app.html', 'manifest.json', 'offline-data.js', 'service-worker.js',
  'icon-192.png', 'icon-512.png', 'app-icon.png',
  'p_1_2.webp', 'p_2_2_1.webp', 'p_2_2_2.webp',
  'p_3_1.webp', 'p_4_1.webp', 'p_5_1.webp'
].map(path => new URL(path, BASE).href);
self.addEventListener('install', e => e.waitUntil((async()=>{
  const c=await caches.open(CACHE_NAME); await c.addAll(APP_SHELL); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async()=>{
  const keys=await caches.keys(); await Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))); await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if(e.request.method!=='GET') return;
  const u=new URL(e.request.url); if(u.origin!==self.location.origin) return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE_NAME); const hit=await c.match(e.request); if(hit) return hit;
    try { const r=await fetch(e.request); if(r.ok) c.put(e.request,r.clone()); return r; }
    catch(_) { return e.request.mode==='navigate' ? (await c.match(new URL('app.html',BASE).href)) : new Response('',{status:503}); }
  })());
});
