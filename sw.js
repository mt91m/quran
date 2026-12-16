const ROOT=self.registration.scope;
const PREFIX=`hamrah-reader:${ROOT}:`;
const CACHE=`${PREFIX}v3.0.12`;
const absolute=name=>new URL(name,ROOT).href;
const icon=size=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 192 192"><rect width="192" height="192" rx="42" fill="#154b45"/><path d="M96 57C76 41 55 41 36 49v86c20-7 41-6 60 10 19-16 40-17 60-10V49c-19-8-40-8-60 8zm0 0v88" fill="none" stroke="#fff4d2" stroke-width="8" stroke-linejoin="round"/><path d="M114 78h24m-24 24h24M54 78h24m-24 24h24" stroke="#83c8ac" stroke-width="5" stroke-linecap="round"/></svg>');

const SHELL=[
  'index.html','style.css','app.js','data.js',
  'quran-simple.txt','fa.makarem.txt'
].map(absolute);

const allowed=new Set(SHELL);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    // اگر حتی یکی از دو فایل متن نباشد، نسخهٔ ناقص فعال نشود.
    await cache.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})));
    // عمداً skipWaiting نمی‌کنیم؛ صفحهٔ باز با فایل‌های دو نسخه مخلوط نشود.
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const u=new URL(request.url);
  u.search='';u.hash='';
  if(u.href===absolute('manifest.webmanifest')){
    event.respondWith(Promise.resolve(new Response(JSON.stringify({
      id:ROOT,name:'همراه مصحف',short_name:'مصحف',lang:'fa',dir:'rtl',start_url:ROOT,scope:ROOT,display:'standalone',
      theme_color:'#154b45',background_color:'#f1f7f3',icons:[192,512].map(size=>({src:icon(size),sizes:size+'x'+size,type:'image/svg+xml',purpose:'any'}))
    }),{headers:{'Content-Type':'application/manifest+json; charset=utf-8'}})));
    return;
  }
  const url=u.href===ROOT?absolute('index.html'):u.href;
  if(!allowed.has(url))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(url);
    if(hit)return hit;
    const response=await fetch(request);
    if(response.ok)await cache.put(url,response.clone());
    return response;
  })());
});
