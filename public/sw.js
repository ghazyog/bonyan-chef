/* Public offline cooking pack. Private responses and mutations are never cached. */
const BUILD='__BUILD_ID__';
const CACHE=`bc-pack-${BUILD}`;
const MAX_BYTES=40*1024*1024;
const privatePath=p=>/^\/(api\/(auth|admin)|bot|admin)(\/|$)/.test(p);
const publicApi=p=>p==='/api/catalog'||/^\/api\/recipes\/[a-z][a-z0-9-]*$/.test(p);
self.addEventListener('install',()=>{});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 // Retain the immediately previous pack for existing clients. Never activate mid-cook automatically.
 const keys=(await caches.keys()).filter(k=>k.startsWith('bc-pack-'));
 for(const key of keys.slice(0,-2))if(key!==CACHE)await caches.delete(key);
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='ACTIVATE'){void self.skipWaiting();return;}
 if(event.data?.type!=='PREPARE_OFFLINE')return;
 event.waitUntil((async()=>{try{
 const manifest=await (await fetch('/offline-pack.json',{cache:'no-cache'})).json();
 if(!Array.isArray(manifest.urls)||manifest.urls.length>500)throw new Error('حزمة غير صالحة');
 const urls=[...new Set(['/', '/api/catalog', '/manifest.webmanifest', ...manifest.urls])];
 const responses=[];let bytes=0;
 for(const url of urls){if(typeof url!=='string'||!url.startsWith('/')||url.startsWith('//')||privatePath(url)||url.includes('..'))throw new Error('عنوان غير صالح');const r=await fetch(url,{credentials:'omit',cache:'reload'});if(!r.ok)throw new Error('تعذّر تنزيل بعض الملفات. أعد المحاولة.');const b=await r.clone().arrayBuffer();bytes+=b.byteLength;if(bytes>MAX_BYTES)throw new Error('الحزمة تتجاوز الحد المسموح.');responses.push([url,r]);}
 const cache=await caches.open(CACHE);for(const [url,response] of responses)await cache.put(url,response);
 await cache.put('/__pack_ready__',new Response(JSON.stringify({build:BUILD,bytes,files:urls.length})));
 event.ports[0]?.postMessage({ok:true,bytes,files:urls.length});
 }catch(e){event.ports[0]?.postMessage({ok:false,error:e.message||'تعذّر الحفظ. تحقق من مساحة التخزين.'});}})());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==location.origin||req.headers.has('Authorization')||privatePath(url.pathname))return;
 if(url.pathname.startsWith('/api/')&&!publicApi(url.pathname))return;
 if(req.mode==='navigate'){
 event.respondWith(fetch(req).catch(async()=>{const cache=await caches.open(CACHE);return await cache.match('/')||new Response('افتح التطبيق مع اتصال وجهّز الطبخ دون اتصال أولًا.',{status:503,headers:{'content-type':'text/plain;charset=utf-8'}});}));return;
 }
 if(publicApi(url.pathname)){event.respondWith((async()=>{try{const response=await fetch(req);if(response.ok){const cache=await caches.open(CACHE);await cache.put(req,response.clone());}return response;}catch{const cache=await caches.open(CACHE);return await cache.match(req)||new Response('{}',{status:503,headers:{'content-type':'application/json'}});}})());return;}
 if(url.pathname.startsWith('/assets/')||url.pathname.startsWith('/brand/')||url.pathname.startsWith('/dishes/')||url.pathname==='/manifest.webmanifest')event.respondWith((async()=>{const cached=await caches.match(req);return cached||fetch(req);})());
});
