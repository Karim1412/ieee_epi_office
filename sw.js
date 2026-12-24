// A project on GitHub Pages may share an origin with unrelated sites.
// Stay inside this install's URL prefix, including when cleaning old caches.
const scope=new URL(self.registration.scope)
const prefix='ieee-epi-office:'+scope.pathname+':v'
const version=prefix+'2'
const asset=path=>new URL(path,scope).href
const launch=asset('./')
const offline=()=>new Response(`<!doctype html>
<html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0b1a2a"><title>IEEE EPI Office</title>
<style>
*{box-sizing:border-box}body{background:radial-gradient(ellipse at top,#20466b,#0a192c);color:#fff;display:grid;place-items:center;margin:0;min-height:100vh;min-height:100dvh;font:17px/1.55 system-ui,sans-serif;text-align:center}
main{max-width:26em;padding:26px}small{letter-spacing:.16em;text-transform:uppercase;font-size:11px;font-weight:700;color:#ffda90}h1{line-height:1.18;letter-spacing:-.035em;margin:12px 0;font-size:30px}
p{color:#d3e4f1;margin:16px auto 27px}a{display:inline-block;font-weight:660;text-decoration:none;color:#102c48;background:white;padding:11px 25px;border-radius:40px}
</style></head><body><main><small>IEEE EPI Student Branch</small>
<h1>Connect to open the office</h1><p>Check your connection and try again to load the 3D room.</p>
<a href="./">Try again</a></main></body></html>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})

self.addEventListener('activate',event=>event.waitUntil((async()=>{
 try{
  const names=await caches.keys()
  await Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==version).map(n=>caches.delete(n)))
 }catch{/* A browser can restrict Cache Storage without blocking play. */}
 await self.clients.claim()
})()))

// Only public, same-origin static assets are eligible for offline reuse.
// Keep every sign-in, navigation and byte-range audio request on the network.
function cacheable(response){
 return response.status===200&&response.type==='basic'&&!response.redirected&&
  /\bpublic\b/i.test(response.headers.get('Cache-Control')||'')&&
  !/private|no-store|no-cache/i.test(response.headers.get('Cache-Control')||'')&&
  !/cookie|authorization|\*/i.test(response.headers.get('Vary')||'')&&
  !/text\/html/i.test(response.headers.get('Content-Type')||'')
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url)
 if(request.method!=='GET'||!request.url.startsWith(launch)||request.headers.has('Range')||
   request.headers.has('Authorization'))return
 const path=url.pathname.slice(scope.pathname.length)
 if(request.mode==='navigate'&&(path===''||path==='index.html')){
  event.respondWith(fetch(request).catch(offline))
  return
 }
 // The private host must always enforce the current visitor's access.
 if(scope.hostname.endsWith('.chatgpt.site')||scope.hostname==='127.0.0.1'||(url.search&&url.search!=='?v=2')||
   !/^(?:(?:art|photos|js)\/[\w./-]+\.(?:css|png|jpg|webp|svg|ttf|json|js|wasm)|[\w-]+\.css)$/.test(path))return
 const result=fetch(request)
 event.respondWith(result.catch(async error=>{
  try{
   const cached=await (await caches.open(version)).match(request)
   if(cached)return cached
  }catch{}
  throw error
 }))
 event.waitUntil(result.then(async response=>{
  if(cacheable(response)){
   const copy=response.clone()
   const cache=await caches.open(version)
   await cache.put(request,copy)
  }
 }).catch(()=>{}))
})
