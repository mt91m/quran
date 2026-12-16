import {
  names,counts,offsets,verses,loadCorpus,addr,span,parseRange,divide,
  norm,fa,ints,check,today,iso,dateLabel,pageLesson,newAccount,pageRange,juzRange,curriculum,lessonInfo,
  award,dailyMissions,progress,missionsFor,missionAvailable,stats,leagues,weekOf,settleLeagues,quizFormats,makeQuestions,grade,quizPolicy
} from './data.js';

const $=s=>document.querySelector(s);
const main=$('#main'),nav=$('#nav');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[c]);
const link=(path,label)=>`<a class="card" href="#${path}">${label}</a>`;
const btn=(act,text,extra='')=>
  `<button type="button" data-act="${act}" ${extra}>${text}</button>`;
const routes=[['home','خانه','⌂'],['read','قرائت','۞'],['plans','ختم','◷'],
  ['learn','حفظ','✦'],['missions','مأموریت','◉'],['account','حساب','◯']];
const path=()=>location.hash.slice(1).split('/');
const go=s=>{location.hash=s};
const err=e=>note(e?.message||'عملیات انجام نشد.');
let currentMode='read';
let db,dbOpening,A,selection=0,playVersion=0,objectURL='',timer,renderVersion=0,continuous=false,quizSession=null,rankPeriod='all',rankCategory='total';
const currentKey='hamrah-reader-v2-account';
function note(msg){
  $('#notice').textContent=msg;
  clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',4500);
}

function open(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('hamrah-reader-v2',1);
    req.onupgradeneeded=()=>{
      req.result.createObjectStore('accounts',{keyPath:'id'});
      req.result.createObjectStore('audio');
    };
    req.onsuccess=()=>{
      const connection=req.result;
      connection.onversionchange=()=>{connection.close();if(db===connection)db=null};
      connection.onclose=()=>{if(db===connection)db=null};
      resolve(connection);
    };
    req.onblocked=()=>note('برای دسترسی به داده‌ها، زبانه‌های قدیمی برنامه را ببندید.');
    req.onerror=()=>reject(req.error);
  });
}

// در تراکنش نوشتن، ابتدا تازه‌ترین نسخهٔ همان حساب خوانده می‌شود.
async function connection(){
  if(db)return db;
  if(!dbOpening)dbOpening=open().then(value=>(db=value)).finally(()=>{dbOpening=null});
  return dbOpening;
}
async function tx(store,mode,run){
  let database=await connection(),transaction;
  try{transaction=database.transaction(store,mode)}catch(error){
    if(error.name!=='InvalidStateError')throw error;
    if(db===database)db=null;
    database=await connection();
    transaction=database.transaction(store,mode);
  }
  return new Promise((resolve,reject)=>{
    const t=transaction;
    let result,error;
    const set=value=>{result=value};
    const fail=e=>{error=e;try{t.abort()}catch{}};
    t.oncomplete=()=>resolve(result);
    t.onabort=()=>reject(error||t.error||Error('تراکنش ذخیره نشد.'));
    try{run(t.objectStore(store),set,fail)}catch(e){fail(e)}
  });
}
const get=(store,key)=>tx(store,'readonly',(s,set)=>{
  const r=s.get(key);r.onsuccess=()=>set(r.result);
});
const put=(store,value,key)=>tx(store,'readwrite',s=>{
  if(key===undefined)s.put(value);else s.put(value,key);
});
const allAccounts=()=>tx('accounts','readonly',(s,set)=>{
  const r=s.getAll();r.onsuccess=()=>set(r.result);
});
async function change(fn){
  check(A,'ابتدا حساب را انتخاب کنید.');
  const id=A.id;
  const fresh=await tx('accounts','readwrite',(s,set,fail)=>{
    const r=s.get(id);
    r.onsuccess=()=>{
      try{
        const a=r.result;
        check(a,'حساب پیدا نشد.');
        fn(a);s.put(a);set(a);
      }catch(e){fail(e)}
    };
  });
  if(A?.id===id){A=fresh;updateHeader();}
}
function theme(){
  document.documentElement.classList.toggle('dark',!!A?.prefs.dark);
  document.documentElement.dataset.palette=A?.prefs.palette||'emerald';
  document.documentElement.style.setProperty('--arabic-size',`${A?.prefs.size||29}px`);
  main.classList.toggle('hide-translation',A?.prefs.tr===false);
  updateHeader();
  $('#theme-tools').hidden=!A;
  if(A){$('#palette').value=A.prefs.palette||'emerald';$('#theme-toggle').textContent=A.prefs.dark?'☀️':'🌙';$('#theme-toggle').setAttribute('aria-label',A.prefs.dark?'حالت روشن':'حالت تاریک');}
}
function updateHeader(){
  const box=$('#who');
  if(!A||!A.privacyConsent){box.innerHTML='';return}
  const {xp,current,level}=stats(A);
  box.innerHTML=`<a class="header-stat" href="#account" aria-label="حساب: ${esc(A.name)}"><b>${esc(A.avatar||'👤')} ${esc(A.name)}</b><span>⭐ ${fa(xp)} امتیاز</span> <span>🔥 ${fa(current)} روز</span> <span>🏅 سطح ${fa(level)}</span></a>`;
}
const voices=['مشاری العفاسی','عبدالباسط، مجوّد'];
function stop(){
  playVersion++;
  const audio=$('#audio');
  audio.pause();audio.removeAttribute('src');audio.load();
}
async function play(id){
  const verse=verses[id];if(!verse)return;
  stop();
  const version=playVersion,audio=$('#audio');
  const voice=Number(A.prefs.voice)===1?1:0;
  const file=`${voice?'AbdulBaset/Mujawwad':'Alafasy'}/mp3/${String(verse.s).padStart(3,'0')}${String(verse.v).padStart(3,'0')}.mp3`;
  const sources=['https://verses.quran.foundation/','https://verses.quran.com/'];
  let index=0;
  const start=async()=>{
    if(version!==playVersion)return;
    let failed=false;
    const fallback=()=>{
      if(failed||version!==playVersion)return;
      failed=true;
      if(++index<sources.length)start();
      else{audio.onerror=null;note('پخش صوت ممکن نشد؛ اتصال اینترنت را بررسی کنید.')}
    };
    audio.onerror=fallback;
    audio.src=sources[index]+file;
    try{await audio.play()}catch(error){if(version===playVersion&&error.name!=='AbortError')fallback()}
  };
  await start();
}
const keysFor=owner=>tx('audio','readonly',(store,set)=>{const request=store.getAllKeys();request.onsuccess=()=>set(request.result.filter(key=>typeof key==='string'&&key.startsWith(owner+':audio:')))});
async function accountScreen(ticket){
  const rows=await allAccounts();
  if(ticket!==renderVersion)return;
  main.innerHTML=`<h1>حساب‌های این دستگاه</h1>
    ${rows.map(a=>btn('enter',esc(a.name),`data-id="${esc(a.id)}" class="card"`)).join('')}
    <form id="createAccount" class="card"><label>نام مستعار حساب جدید
      <input name="name" required maxlength="50" autocomplete="off"></label>
      <p class="muted">برای حفظ حریم خصوصی، نام مستعار انتخاب کنید و نام کامل یا اطلاعات تماس ننویسید. کودکان با کمک والد یا سرپرست حساب بسازند.</p>
      <button class="primary">ساخت حساب</button></form>
    <p class="muted">حساب و پیشرفت فقط در همین مرورگر ذخیره می‌شوند.</p>`;
}
function consentScreen(){
  nav.hidden=true;$('#main-nav').hidden=true;$('#theme-tools').hidden=true;
  main.innerHTML=`<section class="card"><h1>🔒 رضایت برای ذخیرهٔ پیشرفت</h1>
    <p>نشانک‌ها، قرائت، حفظ، آزمون و ختم در این مرورگر ذخیره می‌شوند و ممکن است اطلاعات مربوط به فعالیت مذهبی شما باشند.</p>
    <p>این داده‌ها برای نمایش پیشرفت و قابلیت‌های برنامه استفاده می‌شوند. پخش صوت با انتخاب شما مستقیماً به سرور بنیاد قرآن متصل می‌شود و نشانی اینترنتی دستگاه را در اختیار آن قرار می‌دهد. والد یا سرپرست، پیش از استفادهٔ کودک، این توضیحات را با او بررسی کند. برای پس‌گرفتن رضایت می‌توانید حساب و داده‌های محلی آن را حذف کنید؛ فایل‌های پشتیبان را باید جداگانه پاک کنید.</p>
    <form id="privacyConsent"><label><span><input type="checkbox" name="consent" required> با ذخیره و استفاده از داده‌های فعالیت قرآنی‌ام در این مرورگر برای قابلیت‌های برنامه موافقم.</span></label><button class="primary">ادامه</button></form>
    <div class="row">${btn('exit','انتخاب حساب دیگر')}${btn('deleteAccount','حذف این حساب و داده‌های آن')}</div>
    <p>متن حریم خصوصی در پایین همین صفحه در دسترس است.</p></section>`;
}
function home(){
  const last=verses[A.last]||verses[1];
  const xp=Object.values(A.events).reduce((s,e)=>s+e.x,0);
  main.innerHTML=`<section class="hero"><div><span class="eyebrow">هر روز، یک قدم نزدیک‌تر</span>
    <h1>سلام، ${esc(A.name)} ✨</h1><p>امروز دوست داری از کجا شروع کنی؟</p>
    <a class="hero-action" href="#read/${last.s}/${last.v}">ادامهٔ قرائت · ${addr(last.id)} ←</a></div>
    <div class="hero-mark" aria-hidden="true">۞</div></section>
    <div class="section-heading"><h2>مسیرهای تو</h2><span>${fa(xp)} امتیاز</span></div>
    <div class="home-grid">
    <a class="feature-card" href="#read"><span>۞</span><strong>قرائت قرآن</strong><small>آیات و ترجمه</small></a>
    <a class="feature-card" href="#plans"><span>◷</span><strong>ختم قرآن</strong><small>برنامه و سهم روزانه</small></a>
    <a class="feature-card" href="#learn"><span>✦</span><strong>مسیر حفظ</strong><small>صفحه به صفحه</small></a>
    <a class="feature-card" href="#missions"><span>◉</span><strong>مأموریت‌ها</strong><small>چالش‌های امروز</small></a></div>

    <h2>مأموریت‌های امروز</h2><div class="grid">${dailyMissions(A).map(m=>link('missions',`<strong>${esc(m.label)}</strong><small>${fa(Math.min(m.n,progress(A,m,today())))} از ${fa(m.n)} · ${fa(m.reward)} امتیاز</small>`)).join('')}</div>
    <h2>نشانک‌ها</h2><div class="grid">${A.marks.map(id=>{
      const a=verses[id];return link(`read/${a.s}/${a.v}`,addr(id));
    }).join('')||'<p>هنوز نشانکی ثبت نشده است.</p>'}</div>`;
}
const pagesToday=(account,day=today())=>Object.values(account.events).filter(event=>event.type==='readPage'&&event.d===day).length;
const readingProgress=()=>`${fa(pagesToday(A))} از ${fa(A.prefs.pageGoal||1)} صفحهٔ امروز`;
const readingGoal=(compact=false)=>`<form id="readingGoal" class="row reading-goal"><label>🎯 هدف روزانه (صفحه)<input type="number" name="goal" min="1" max="604" value="${A.prefs.pageGoal||1}" required></label><button>ذخیرهٔ هدف</button><output id="reading-progress">${readingProgress()}</output></form>`;
function profile(){
  const data=stats(A),events=Object.values(A.events);
  main.innerHTML=`<section class="page-heading"><span>👤 حساب محلی</span><h1>${esc(A.avatar||'👤')} ${esc(A.name)}</h1><p>${esc(A.username||'')} · ${leagues[A.league?.tier||0]}</p></section>
    <div class="home-grid"><div class="card">⭐ ${fa(data.xp)} امتیاز</div><div class="card">🏅 سطح ${fa(data.level)}</div><div class="card">🔥 ${fa(data.current)} روز استمرار</div><div class="card">🏆 بهترین: ${fa(data.best)} روز</div></div>
    <section class="card"><h2>🎖️ نشان‌ها</h2><div class="row">${data.badges.map(badge=>`<span class="chip">${badge}</span>`).join('')||'<p>با اولین فعالیت، نشان‌هایت اینجا ظاهر می‌شوند.</p>'}</div></section>
    <section class="card"><h2>📊 فعالیت‌های من</h2><p>📖 ${fa(data.pages)} صفحه · 🌙 ${fa(A.plans.length)} برنامهٔ ختم · 🧠 ${fa(events.filter(event=>event.type==='lesson').length)} درس · 🎯 ${fa((A.quizAttempts||[]).length)} آزمون و مرور</p>
    <h3>📌 یادآوری‌ها</h3><p>${fa(Object.entries(A.reviews||{}).filter(([group,item])=>lessonInfo(+group)&&item.due<=today()).length)} مرور سررسیدشده · ${readingProgress()}</p></section>
    <form id="renameAccount" class="card"><h2>✏️ اطلاعات حساب</h2><label>نام حساب<input name="name" maxlength="50" required value="${esc(A.name)}"></label>
    <label>نام کاربری (اختیاری)<input name="username" maxlength="30" value="${esc(A.username||'')}"></label><label>نشان حساب<select name="avatar">${['👤','🌱','🌙','📖','🕊️','💎','🌸'].map(icon=>`<option ${icon===(A.avatar||'👤')?'selected':''}>${icon}</option>`).join('')}</select></label><button class="primary">ذخیره</button></form>
    <section class="card"><h2>⚙️ تنظیمات قرائت</h2>${readingGoal()}<div class="row"><label>🔤 اندازهٔ متن<input id="size" type="range" min="20" max="46" value="${A.prefs.size||29}"></label><label><span><input id="tr" type="checkbox" ${A.prefs.tr?'checked':''}> نمایش ترجمه</span></label></div></section>
    <section class="card"><h2>💾 داده‌ها</h2><div class="row">${btn('backup','📦 دریافت پشتیبان')}${btn('exit','🔄 تعویض حساب')}${btn('deleteAccount','🗑 حذف حساب')}</div>
    <form id="restoreBackup"><label>بازیابی پشتیبان حساب‌ها<input name="backup" type="file" accept="application/json,.json" required></label><button>بررسی و بازیابی</button></form>
    </section>`;
}
async function backup(){
  const accounts=await allAccounts();
  const downloads=Object.fromEntries(await Promise.all(accounts.map(async account=>[account.id,(await keysFor(account.id)).map(key=>key.split(':').slice(-2).map(Number))])));
  const blob=new Blob([JSON.stringify({format:'hamrah-reader-backup',version:2,accounts,downloads})],
    {type:'application/json'});
  const url=URL.createObjectURL(blob),anchor=document.createElement('a');
  anchor.href=url;anchor.download=`hamrah-backup-${iso(today())}.json`;
  anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function restore(file){
  check(file&&file.size<=20*1024*1024,'فایل پشتیبان معتبر یا اندازهٔ آن قابل قبول نیست.');
  let backup;
  try{backup=JSON.parse(await file.text())}catch{throw Error('فایل پشتیبان JSON معتبر نیست.')}
  check(backup?.format==='hamrah-reader-backup'&&[1,2].includes(backup.version)&&Array.isArray(backup.accounts),
    'نوع یا نسخهٔ پشتیبان پشتیبانی نمی‌شود.');
  const ids=new Set(),object=value=>value&&typeof value==='object'&&!Array.isArray(value),verse=id=>Number.isInteger(id)&&!!verses[id],safeId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
  const range=value=>Array.isArray(value)&&value.length===2&&value.every(verse)&&value[0]<=value[1];
  for(const a of backup.accounts){
    check(object(a)&&safeId(a.id)&&typeof a.name==='string'&&a.name.trim()&&a.name.length<=50&&
      object(a.prefs)&&Array.isArray(a.marks)&&a.marks.every(verse)&&Array.isArray(a.plans)&&object(a.lessons)&&object(a.events)&&object(a.missions)&&
      Object.values(a.events).every(event=>object(event)&&typeof event.type==='string'&&Number.isInteger(event.d)&&Number.isFinite(event.x)&&event.x>=0)&&
      !ids.has(a.id),'دادهٔ یکی از حساب‌ها نامعتبر یا تکراری است.');
    check(a.plans.every(plan=>object(plan)&&safeId(plan.id)&&typeof plan.name==='string'&&range(plan.range)&&Array.isArray(plan.members)&&plan.members.every(name=>typeof name==='string')&&Array.isArray(plan.shares)&&plan.shares.length===plan.members.length&&plan.shares.every(range)&&Number.isInteger(plan.start)&&Array.isArray(plan.days)&&plan.days.every(value=>value===null||value===false||range(value))&&object(plan.done)),'دادهٔ ختم در پشتیبان معتبر نیست.');
    check(!a.reviews||object(a.reviews)&&Object.entries(a.reviews).every(([key,item])=>/^\d+$/.test(key)&&(+key<121||lessonInfo(+key))&&object(item)&&Number.isInteger(item.due)&&Number.isInteger(item.interval)&&item.interval>=1&&Array.isArray(item.wrong)&&item.wrong.every(verse)),'دادهٔ مرور در پشتیبان معتبر نیست.');
    for(const key of Object.keys(a.missions).filter(key=>/^(daily|weekly|special):v2:/.test(key))){
      const items=a.missions[key];
      check(Array.isArray(items)&&items.every(mission=>object(mission)&&typeof mission.label==='string'&&/^(read(?:\/\d+\/\d+)?|learn(?:\/(?:exam|contest|\d+(?:\/(?:due|[hrq]\d+))?))?|plans(?:\/[a-zA-Z0-9_-]+)?)$/.test(mission.to)&&typeof mission.key==='string'&&Number.isInteger(mission.start)&&Number.isInteger(mission.end)&&Number.isFinite(mission.reward)&&mission.reward>=0&&Number.isInteger(mission.n)&&mission.n>0),'دادهٔ مأموریت در پشتیبان معتبر نیست.');
    }
    if(!verse(a.last))a.last=1;
    ids.add(a.id);
  }
  check(backup.accounts.length>0,'پشتیبان هیچ حسابی ندارد.');
  if(!confirm(`حساب‌ها: ${backup.accounts.slice(0,8).map(account=>account.name).join('، ')} (${fa(backup.accounts.length)} حساب). حساب‌های هم‌شناسه جایگزین می‌شوند. ادامه می‌دهید؟`))return;
  await tx('accounts','readwrite',store=>backup.accounts.forEach(a=>store.put(a)));
  A=await get('accounts',A.id);await draw();note('پشتیبان بازیابی شد.');
}
function pageLines(page,allowed){
  const [first,last]=pageRange(page),chunks=[];
  for(const id of ints(first,last)){
    const verse=verses[id],words=verse.ar.split(/\s+/).map((word,index,list)=>({id,word,last:index===list.length-1}));
    if(verse.v===1){
      chunks.push({items:[{id}],fixed:true,type:'heading'});
      if(verse.s===1)chunks.push({items:words.splice(0),fixed:true,type:'basmala'});
      else if(verse.s!==9&&words.length>=4)chunks.push({items:words.splice(0,4),fixed:true,type:'basmala'});
      if(words.length)chunks.push({items:words});
    }else if(chunks.length&&!chunks.at(-1).fixed&&verses[chunks.at(-1).items[0].id].s===verse.s)chunks.at(-1).items.push(...words);
    else chunks.push({items:words});
  }
  const lineCount=page===1?7:page===2?8:15;
  const flexible=chunks.filter(chunk=>!chunk.fixed),available=Math.max(flexible.length,lineCount-chunks.length+flexible.length);
  const weight=chunk=>chunk.items.reduce((sum,item)=>sum+item.word.length+1,0),total=flexible.reduce((sum,chunk)=>sum+weight(chunk),0);
  for(const chunk of flexible){chunk.target=total?available*weight(chunk)/total:1;chunk.count=1}
  let remaining=available-flexible.length;
  while(remaining>0){
    const candidates=flexible.filter(chunk=>chunk.count<chunk.items.length).sort((a,b)=>(b.target-b.count)-(a.target-a.count));
    if(!candidates.length)break;
    candidates[0].count++;remaining--;
  }
  const lines=[];
  for(const chunk of chunks){
    const count=chunk.fixed?1:chunk.count,weightTotal=chunk.fixed?0:weight(chunk);let line=0,used=0;
    const parts=Array.from({length:count},()=>[]);
    for(const [index,item] of chunk.items.entries()){
      if(line<count-1&&parts[line].length&&(used>=(line+1)*weightTotal/count||chunk.items.length-index===count-line-1))line++;
      parts[line].push(item);used+=(item.word?.length||0)+1;
    }
    for(const items of parts)lines.push({number:lines.length+1,type:chunk.type,items:allowed?items.filter(item=>allowed.has(item.id)):items});
  }
  return lines.filter(line=>line.items.length);
}
function studyRoute(id){
  const lesson=curriculum.find(item=>item.start<=id&&item.end>=id);
  check(lesson,'درسی برای این آیه پیدا نشد.');
  const section=pageLesson(lesson.group).find(part=>part.key.startsWith('h')&&part.ids.includes(id));
  check(section,'بخش حفظ برای این آیه پیدا نشد.');
  return `learn/${lesson.group}/${section.key}/${id}`;
}
function pageFinder(mode,page){
  return `<form id="findPage" class="page-finder" data-mode="${mode}"><label>شمارهٔ صفحه <input name="page" inputmode="numeric" value="${page}" required aria-label="شمارهٔ صفحه از ۱ تا ۶۰۴"></label><button>برو</button></form>`;
}
function studyFinder(page){
  return `<details class="study-finder"><summary>🔎 رفتن به سوره، آیه یا صفحه</summary><div class="finder-content">${pageFinder('learn',page)}
    <form id="findLesson"><label>نشانی آیه<input name="address" required placeholder="مثلاً مرسلات ۵"></label><button>رفتن به آیه</button></form>
    <label>جست‌وجوی سوره<input id="filter" type="search" placeholder="نام یا شمارهٔ سوره"></label>
    <div class="surah-picker grid">${names.map((name,index)=>`<a class="card" data-sura="${index+1}" href="#${studyRoute(offsets[index]+1)}">${fa(index+1)}. ${name}</a>`).join('')}</div></div></details>`;
}
function linesView(page,ids,study=false){
  const positions=new Map(ids.map((id,index)=>[id,index]));
  return pageLines(page).map(line=>{
    const marker=(page<=2?{2:'حدود یک‌چهارم',4:'حدود نیمه',6:'حدود سه‌چهارم'}:{4:'حدود یک‌چهارم',8:'حدود نیمه',12:'حدود سه‌چهارم'})[line.number];
    if(line.type==='heading')return `<div class="mushaf-line surah-start" data-surah-start="${line.items[0].id}" tabindex="-1"><div class="mushaf-line-number">${fa(line.number)}</div><div class="mushaf-line-content">${marker?`<small class="page-marker">${marker} صفحه</small>`:''}<div class="surah-heading">سورهٔ ${esc(names[verses[line.items[0].id].s-1])}</div></div></div>`;
    const groups=[];
    for(const item of line.items){
      let group=groups.at(-1);
      if(!group||group.id!==item.id){group={id:item.id,words:[],end:false};groups.push(group)}
      group.words.push(item.word);group.end=item.last;
    }
    return `<div class="mushaf-line"><div class="mushaf-line-number" aria-label="سطر تقریبی ${fa(line.number)}">${fa(line.number)}</div><div class="mushaf-line-content">${marker?`<small class="page-marker">${marker} صفحه</small>`:''}<div class="mushaf-arabic ${line.type==='basmala'?'mushaf-basmala':''}" lang="ar">${groups.map(group=>{
      const inLesson=positions.has(group.id);
      const content=study&&inLesson?group.words.map(word=>`<button type="button" class="word" aria-pressed="false" data-act="hideWord">${esc(word)}</button>`).join(' '):esc(group.words.join(' '));
      const label=group.end?` <small class="verse-number">﴿${fa(verses[group.id].v)}﴾</small>`:'';
      if(study)return inLesson?`<span class="study-verse" data-study-index="${positions.get(group.id)}" tabindex="-1">${content}${label}</span>`:`<span class="verse-context">${content}${label}</span>`;
      return group.words.map((word,index)=>`<button type="button" class="verse verse-fragment" data-id="${group.id}" aria-pressed="false" aria-label="${esc(word)}، ${addr(group.id)}">${esc(word)}${index===group.words.length-1?label:''}</button>`).join(' ');
    }).join(' ')}</div><div class="translation line-translation">${groups.map(group=>`<span><b>${addr(group.id)}:</b> ${esc(verses[group.id].tr)}</span>`).join(' ')}</div></div></div>`;
  }).join('');
}
function library(){
  main.innerHTML=`<div class="page-heading"><span>📖 مصحف همراه تو</span><h1>قرائت قرآن</h1><p>سوره‌ای انتخاب کن یا در متن قرآن و ترجمه جست‌وجو کن.</p>${readingGoal(true)}</div>
    <label>جست‌وجوی نام یا شمارهٔ سوره<input type="search" id="filter" placeholder="مثلاً بقره یا ۲"></label>
    <label>جست‌وجوی کلمه در قرآن و ترجمه<input type="search" id="text-search" placeholder="کلمه یا عبارت را بنویسید"></label><div id="search-results" aria-live="polite"></div>
    <form id="findVerse" class="card"><label>نشانی آیه، مانند ۲:۲۵۵
      <input name="address" required></label><button>رفتن به آیه</button></form>
    <h2>فهرست سوره‌ها</h2><div class="grid">${names.map((n,i)=>
      `<a class="card" data-sura="${i+1}" href="#read/${i+1}/1">
       ${fa(i+1)}. ${n}<br><small>${fa(counts[i])} آیه</small></a>`).join('')}</div>`;
}
function reader(s,v){
  check(counts[s-1]&&v>=1&&v<=counts[s-1],'نشانی آیه معتبر نیست.');
  selection=offsets[s-1]+v;
  const selectedVerse=verses[selection],page=selectedVerse.page;
  const [first,last]=pageRange(page);
  const p=A.prefs;
  main.innerHTML=`<div class="reader-unified"><details class="panel reader-search"><summary>فهرست سوره‌ها و جست‌وجو در قرآن</summary>
    <label>جست‌وجوی نام یا شمارهٔ سوره<input type="search" id="filter" placeholder="مثلاً بقره یا ۲"></label>
    <label>جست‌وجوی کلمه در قرآن و ترجمه<input type="search" id="text-search" placeholder="کلمه یا عبارت را بنویسید"></label><div id="search-results" aria-live="polite"></div>
    <form id="findVerse"><label>نشانی آیه<input name="address" required placeholder="۲:۲۵۵"></label><button>رفتن به آیه</button></form>
    <div class="surah-picker grid">${names.map((name,index)=>`<a class="card" data-sura="${index+1}" href="#read/${index+1}/1">${fa(index+1)}. ${name} <small>${fa(counts[index])} آیه</small></a>`).join('')}</div></details>
    <div class="page-heading"><span>📖 مصحف</span><h1 id="reader-heading"></h1>${readingGoal(true)}</div>
    <p id="reader-location"></p>
    <div class="row page-navigation">${page>1?link(`read/${verses[first-1].s}/${verses[first-1].v}`,'صفحهٔ قبل'):''}
    ${pageFinder('read',page)}${page<604?link(`read/${verses[last+1].s}/${verses[last+1].v}`,'صفحهٔ بعد'):''}</div>
    <section class="card"><h2>تنظیمات همین سوره</h2><div class="row">
      <label>اندازهٔ خط<input type="range" id="size" min="20" max="46" value="${p.size}"></label>
      <label><span><input type="checkbox" id="tr" ${p.tr?'checked':''}> نمایش ترجمه</span></label>
    </div></section>
    <section class="card"><h2 id="selected"></h2><div class="row">
      ${btn('prev','آیهٔ قبل')}${btn('next','آیهٔ بعد')}
      ${btn('mark','🔖 نشانک')}</div>
      <div class="row"><label>قاری <select id="voice">${voices.map((name,index)=>`<option value="${index}" ${Number(p.voice||0)===index?'selected':''}>${name}</option>`).join('')}</select></label>${btn('play','▶️ پخش آیه')}${btn('stop','⏹ توقف')}</div>
      <small class="muted">صوت: <a href="https://quran.foundation/" target="_blank" rel="noopener noreferrer">Quran Foundation</a> · قاری: <span id="voice-credit">${esc(voices[Number(p.voice)===1?1:0])}</span></small></section>
    <section id="verses" class="mushaf-page" aria-label="آیات صفحه"><p class="muted">تقسیم سطرها تقریبی است؛ ترجمهٔ کامل آیه زیر هر سطر مربوط به آن تکرار می‌شود.</p>${linesView(page,ints(first,last))}</section><section class="card page-finish"><h2>📘 پایان صفحهٔ ${fa(page)}</h2>${btn('readDone','✅ این صفحه را خواندم',`class="primary" data-page="${page}"`)}</section></div>`;
  readerState();
  if(v===1&&selection!==first)requestAnimationFrame(()=>main.querySelector(`[data-surah-start="${selection}"]`)?.scrollIntoView({block:'start'}));
}
function readerState(){
  const a=verses[selection];
  if(!a||!$('#selected'))return;
  $('#selected').textContent=addr(a.id);
  $('#reader-heading').textContent=`صفحهٔ ${fa(a.page)} · سورهٔ ${names[a.s-1]}`;
  $('#reader-location').textContent=`جزء ${fa(a.juz)} · حزب ${fa(a.hizb)}`;
  main.querySelectorAll('#verses [aria-pressed="true"]').forEach(item=>item.setAttribute('aria-pressed','false'));
  main.querySelectorAll(`#verses [data-id="${a.id}"]`).forEach(item=>item.setAttribute('aria-pressed','true'));
  $('[data-act="prev"]').disabled=a.v===1;
  $('[data-act="next"]').disabled=a.v===counts[a.s-1];
  $('[data-act="mark"]').textContent=A.marks.includes(a.id)?'برداشتن نشانک':'نشان‌گذاری';
  const done=$('[data-act="readDone"]');
  done.disabled=Object.hasOwn(A.events,`read-page:${today()}:${a.page}`);
  if(done.disabled)done.textContent='✅ این صفحه امروز ثبت شد';
  const summary=$('#reading-progress');if(summary)summary.textContent=readingProgress();
}
async function selectVerse(id,keepQueue=false){
  const a=verses[id];
  if(!a)return;
  if(a.page!==verses[selection].page){
    history.replaceState(null,'',`#read/${a.s}/${a.v}`);
    reader(a.s,a.v);
    stop();await change(account=>{account.last=id});
    return;
  }
  selection=id;
  history.replaceState(null,'',`#read/${a.s}/${a.v}`);
  readerState();
  // نه تغییر route، نه focus، نه scrollIntoView، نه بازسازی متن سوره.
  stop();await change(account=>{account.last=id});
}

function plans(){
  main.innerHTML=`<h1>ختم‌ها</h1>${link('plans/new','+ ساخت ختم شخصی یا گروهی')}
    ${A.plans.map(p=>link(`plans/${p.id}`,`${esc(p.name)} · ${span(...p.range)}`)).join('')||
    '<p>هنوز ختمی ساخته نشده است.</p>'}`;
}
function planForm(){
  main.innerHTML=`<a href="#plans">بازگشت به ختم‌ها</a><h1>ختم جدید</h1>
    <form id="planForm" class="card">
    <label>نام ختم<input name="title" required maxlength="80"></label>
    <label>نوع ختم<select name="kind"><option value="solo">شخصی</option>
      <option value="group">گروهی؛ تقسیم آیات بین اعضا</option>
      <option value="together">گروهی؛ قرائت هم‌زمان</option></select></label>
    <label>محدودهٔ ختم<input name="range" required value="فاتحه ۱ تا ناس ۶"></label>
    <label id="memberBox" hidden>نام اعضا، هر نفر در یک خط
      <textarea name="members" maxlength="2000"></textarea></label>
    <div id="shares"></div><div class="row">
    <label>تاریخ آغاز<input type="date" required name="start" value="${iso(today())}"></label>
    <label>مدت زمان (روز)<input type="number" required name="duration" min="1" max="366" value="30"></label></div>
    <label>نوع تقسیم<select name="mode"><option value="auto">خودکار بر اساس صفحات</option>
      <option value="manual">ورود روزانهٔ محدوده</option></select></label>
    <div id="daily"></div><p id="planError" class="error" role="status"></p>
    <button class="primary">ثبت ختم</button></form>`;
  updatePlanForm();
}
function formData(f){
  const x=f.elements,[lo,hi]=parseRange(x.range.value);
  const members=x.kind.value!=='solo'?
    x.members.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean):[A.name];
  check(x.kind.value==='solo'||members.length>=2,'برای ختم گروهی حداقل دو نام بنویسید.');
  check(members.length<=30&&new Set(members.map(norm)).size===members.length,
    'نام اعضا باید متفاوت باشد؛ حداکثر ۳۰ عضو.');
  check(x.kind.value!=='group'||hi-lo+1>=members.length,'تعداد آیات برای تقسیم بین اعضا کافی نیست.');
  const start=x.start.valueAsNumber/86400000,n=Number(x.duration.value);
  check(Number.isInteger(start)&&Number.isInteger(n)&&n>=1&&n<=366,'تاریخ و مدت ختم معتبر نیست؛ مدت باید بین ۱ تا ۳۶۶ روز باشد.');
  return {range:[lo,hi],members,shares:x.kind.value==='together'?members.map(()=>[lo,hi]):divide(lo,hi,members.length),start,n,kind:x.kind.value};
}
function updatePlanForm(){
  const f=$('#planForm');if(!f)return;
  const x=f.elements,box=$('#daily');
  $('#memberBox').hidden=x.kind.value==='solo';
  try{
    const p=formData(f);
    $('#shares').innerHTML=p.members.map((m,i)=>
      `<p><b>${esc(m)}:</b> ${span(...p.shares[i])}</p>`).join('');
    box.textContent=x.mode.value==='auto'?'صفحات محدوده به ترتیب بین روزها تقسیم می‌شوند.':
      'پس از ساخت ختم، محدودهٔ هر روز را در همان روز وارد کنید.';
    $('#planError').textContent='';
  }catch(e){$('#shares').textContent='';$('#planError').textContent=e.message}
}
function buildPlan(f){
  const p=formData(f),x=f.elements;
  const name=x.title.value.trim();check(name,'نام ختم را وارد کنید.');
  let days;
  if(x.mode.value==='auto'){
    const first=verses[p.range[0]].page,last=verses[p.range[1]].page;
    days=divide(first,last,p.n).map(([a,b])=>a<=b?
      [Math.max(p.range[0],pageRange(a)[0]),Math.min(p.range[1],pageRange(b)[1])]:false);
  }else{
    days=Array(p.n).fill(null);
  }
  return {...p,name,days,mode:x.mode.value,id:crypto.randomUUID(),done:{}};
}
function overlap(a,b){
  if(!Array.isArray(a)||!Array.isArray(b))return null;
  const lo=Math.max(a[0],b[0]),hi=Math.min(a[1],b[1]);
  return lo<=hi?[lo,hi]:null;
}
function planView(id){
  const p=A.plans.find(x=>x.id===id);check(p,'ختم پیدا نشد.');
  main.innerHTML=`<a href="#plans">همهٔ ختم‌ها</a><h1>${esc(p.name)}</h1>
    <div class="row">${btn('deletePlan','حذف ختم',`data-plan="${esc(id)}"`)}</div>
    <section class="card"><h2>محدودهٔ هر عضو</h2>${p.members.map((m,i)=>
      `<p>${esc(m)}: ${span(...p.shares[i])}</p>`).join('')}</section>
    <h2>آیات هر روز</h2>${p.days.map((r,j)=>{
      const date=p.start+j;
      return `<details class="panel" ${date===today()?'open':''}><summary>
        ${dateLabel(date)} · ${r?span(...r):p.mode==='manual'&&r===null?'هنوز تعیین نشده':'استراحت'}</summary>
        ${p.mode==='manual'&&r===null&&date<=today()?`<form class="card daily-range" data-plan="${esc(id)}" data-day="${j}">
          <label>محدودهٔ این روز<input name="range" required placeholder="مثلاً بقره ۱ تا بقره ۲۰"></label>
          <button class="primary">ثبت محدودهٔ روز</button> <button type="submit" name="rest" formnovalidate>☕ ثبت روز استراحت</button></form>`:''}
        ${p.members.map((m,i)=>{
          const share=overlap(r,p.shares[i]);
          if(!share)return '';
          const done=p.done[`${j}:${i}`];
          return `<div class="card"><b>${esc(m)}</b> · ${span(...share)}
            ${btn('share',done?'ثبت شد ✓':'ثبت پایان سهم',
              `data-plan="${id}" data-j="${j}" data-i="${i}" ${done||date>today()?'disabled':''}`)}</div>`;
        }).join('')}</details>`;
    }).join('')}`;
}

function learn(){
  main.innerHTML=`<div class="page-heading"><span>مسیر یادگیری</span><h1>حفظ قرآن</h1>
    <p>از صفحهٔ اول تا آخر، قدم‌به‌قدم همراه با مرور و آزمون.</p>
    ${Object.entries(A.reviews||{}).filter(([group,item])=>lessonInfo(+group)&&item.due<=today()).map(([group])=>link(`learn/${group}/due`,`🔁 مرور سررسیدشدهٔ درس ${fa(lessonInfo(+group).number)}`)).join('')}
    <div class="row"><a class="quick-action" href="#learn/exam">🎯 آزمون حفظ</a>
    <a class="quick-action" href="#learn/contest">مسابقهٔ آفلاین</a>
    <a class="quick-action" href="#learn/ranking">رتبه‌بندی محلی</a></div></div>
    ${studyFinder(verses[A.last]?.page||1)}
    ${ints(1,30).map(juz=>`<details class="panel" ${juz===1?'open':''}><summary>جزء ${fa(juz)}</summary><div class="lesson-grid">${curriculum.filter(lesson=>lesson.juz===juz).map(({group,first,last,number})=>{
      const sections=pageLesson(group);
      const complete=sections.filter(section=>pos(A,group,section.key)>=section.ids.length).length;
      return `<a class="lesson-card" href="#learn/${group}">
        <span class="lesson-number">${fa(number)}</span><span><strong>درس ${fa(number)}</strong>
        <small>صفحهٔ ${fa(first)} تا ${fa(last)} · ${fa(complete)} از ${fa(sections.length)} فعالیت</small></span><b>←</b></a>`;
    }).join('')}</div></details>`).join('')}`;
}
function quizSetup(contest=false){
  quizSession=null;
  main.innerHTML=`<section class="page-heading"><span>${contest?'🏆 رقابت آفلاین':'🎯 سنجش حفظ'}</span><h1>${contest?'مسابقه با ربات':'آزمون حفظ'}</h1><p>قالب و محدوده را انتخاب کن؛ سؤال‌ها از همان محدوده ساخته می‌شوند.</p></section>
  <form id="quizSetup" class="card" data-contest="${Number(contest)}">
  <label>🎨 قالب<select name="format">${Object.entries(quizFormats).map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}</select></label>
  <label>📚 محدوده<select name="scope" id="quiz-scope"><option value="all">کل قرآن</option><option value="range">از آیه تا آیه</option><option value="lesson">درس</option><option value="section">بخش حفظ (صفحه)</option><option value="juz">جزء</option></select></label>
  <label id="scope-field" hidden><span id="scope-label"></span><input name="scopeNumber" type="number" min="1" value="1" required></label>
  <div id="quiz-range" hidden><label>از آیه<input name="rangeStart" placeholder="مثلاً انبیا ۵"></label><label>تا آیه<input name="rangeEnd" placeholder="مثلاً انبیا ۲۰"></label></div>
  <label>🔢 تعداد سؤال<select name="count">${[5,10,15,20,30].map(n=>`<option value="${n}">${fa(n)}</option>`).join('')}</select></label><button class="primary">🚀 شروع ${contest?'مسابقه':'آزمون'}</button></form>
  ${contest?'<div class="row"><button disabled>👥 بازی با دوست</button><button disabled>🌐 حریف تصادفی</button><small>هر دو طرف به سؤال‌های مشترک پاسخ می‌دهند؛ حریف آفلاین شبیه‌سازی شده است.</small></div>':''}
  <details class="panel"><summary>📊 تاریخچه</summary>${(A.quizAttempts||[]).filter(item=>!item.lesson&&item.contest===contest).slice(-20).reverse().map(item=>`<p>${dateLabel(item.day)} · ${fa(item.correct)} از ${fa(item.total)} · خطاها: ${(item.wrong||[]).filter(id=>verses[id]).map(id=>esc(addr(id))).join('، ')||'ندارد'}</p>`).join('')||'<p>هنوز نتیجه‌ای ثبت نشده است.</p>'}</details>`;
}
function startQuiz(ids,count,format,contest=false,lesson=null){
  const questions=makeQuestions(ids,count,format);
  check(questions.length,'در این محدوده برای این قالب سؤال مناسبی نیست.');
  if(questions.length<count)note(`در این محدوده ${fa(questions.length)} سؤال پیدا شد.`);
  const bot=contest?questions.map(q=>Math.random()<.62?(q.format==='boolean'?String(grade(q,'true')):q.answer):(q.format==='boolean'?String(!grade(q,'true')):q.options.find(value=>!grade(q,value))||'')):[];
  quizSession={id:crypto.randomUUID(),owner:A.id,questions,queue:questions.map((_,index)=>index),answers:[],retry:[],index:0,contest,bot,lesson};quizView();
}
function startLessonQuiz(group,key){
  const parts=pageLesson(group),scheduled=key==='due',item=A.reviews?.[group];
  const all=scheduled?parts.filter(part=>part.key.startsWith('h')).flatMap(part=>part.ids):parts.find(part=>part.key===key)?.ids;
  const weak=scheduled?all.filter(id=>item?.wrong?.includes(id)):[];
  const ids=weak.length?weak:all;
  check(ids?.length,'آیه‌ای برای تمرین پیدا نشد.');
  if(scheduled||key.startsWith('r')){
    stop();
    reviewSession={group,key,ids,index:0,wrong:new Set(),due:item?.due};
    reviewView();return;
  }
  startQuiz(ids,ids.length,'mixed',false,{group,key});
}
let reviewSession=null;
function reviewView(moveFocus=false){
  const run=reviewSession,back=`#learn/${run.group}`;
  if(run.finished){
    main.innerHTML=`<section class="card"><h1>✅ مرور تمام شد</h1><p>${run.reward?'⭐ '+fa(run.reward)+' امتیاز':'می‌توانی دوباره تمرین کنی.'}</p><div class="row">${btn('reviewAgain','🔁 مرور دوباره')}<a href="${back}">بازگشت به درس</a></div></section>`;
    return;
  }
  const id=run.ids[run.index],words=verses[id].ar.split(/\s+/);
  main.innerHTML=`<a href="${back}">↩️ مسیر درس</a><h1>🔁 مرور حفظ</h1>
    <p>آیهٔ ${fa(run.index+1)} از ${fa(run.ids.length)} · هر کلمه را برای دیدن آن لمس کن.</p>
    <section class="card study-verse active"><h2 id="review-ayah" tabindex="-1">${addr(id)}</h2>
    <p class="arabic words" lang="ar">${words.map((word,index)=>`<button type="button" class="word review-word masked" data-act="reviewWord" aria-label="نمایش کلمهٔ ${fa(index+1)}"><span aria-hidden="true">${esc(word)}</span></button>`).join(' ')}</p>
    <p>یادت بود؟</p><div class="row">${btn('reviewYes','✅ یادم بود','class="primary"')}${btn('reviewNo','↩️ یادم نبود')}</div></section>`;
  if(moveFocus)$('#review-ayah').focus();
}
async function reviewAnswer(remembered){
  const run=reviewSession;
  if(!run||run.saving||run.finished)return;
  if(!remembered){
    run.wrong.add(run.ids[run.index]);
    run.index=Math.max(0,run.index-1);reviewView(true);return;
  }
  if(run.index+1<run.ids.length){run.index++;reviewView(true);return}
  run.saving=true;
  let reward=0;
  try{
    await change(account=>{
      if(run.key!=='due'){reward=completeSection(account,run.group,run.key);return}
      const day=today(),item=account.reviews?.[run.group];
      if(!item||item.due!==run.due||item.due>day)return;
      const interval=run.wrong.size?1:Math.min(quizPolicy.maxReview,item.interval*2);
      const key=`review:${run.group}:${item.due}`;
      if(award(account,key,'review',5,day)){reward=5;account.events[key].group=run.group}
      account.reviews[run.group]={due:day+interval,interval,wrong:[...run.wrong]};
    });
  }finally{run.saving=false}
  if(reviewSession===run){run.finished=true;run.reward=reward;reviewView()}
}
function quizView(){
  const run=quizSession,title=run.lesson&&/^(r|due)/.test(run.lesson.key)?'🔁 مرور حفظ':run.contest?'🏆 مسابقه با ربات':'🎯 آزمون حفظ';
  const back=run.lesson?`learn/${run.lesson.group}`:'learn';
  if(run.result){
    const result=run.result;
    main.innerHTML=`<section class="page-heading"><span>${title}</span><h1>${fa(result.correct)} از ${fa(run.questions.length)} پاسخ درست در دور اول</h1><p>${result.pass?'✅ قبول شدی':'🌱 دوباره تمرین کن'} ${result.reward?' · ⭐ '+fa(result.reward)+' امتیاز':''}</p>
    ${run.contest?`<p>🤖 ربات: ${fa(result.bot)} · ${result.correct>result.bot?'بردی!':result.correct===result.bot?'مساوی':'ربات برنده شد'}</p>`:''}</section>
    <div class="row">${btn('retryQuiz','🔁 تمرین دوباره')}${link(back,'↩️ بازگشت به حفظ')}</div>
    <details class="panel"><summary>📋 پاسخ‌ها و تصحیح</summary>${run.questions.map((question,index)=>`<p>${result.flags[index]?'✅':'❌'} ${addr(question.id)} · پاسخ درست: ${esc(question.format==='boolean'?(grade(question,'true')?'صحیح':'غلط'):question.answer)}${run.retry[index]!==undefined?(grade(question,run.retry[index])?' · اصلاح شد':' · نیاز به تمرین'):''}</p>`).join('')}</details>`;return;
  }
  const question=run.questions[run.queue[run.index]];
  main.innerHTML=`<section class="page-heading"><span>${run.round?'🔁 دور جبران پاسخ‌های نادرست':title}</span><h1>سؤال ${fa(run.index+1)} از ${fa(run.queue.length)}</h1><progress aria-label="پیشرفت آزمون" value="${run.index}" max="${run.queue.length}"></progress></section>
    <form id="quizStep" class="card quiz-question"><h2>${esc(question.instruction)}</h2><p class="arabic">${esc(question.prompt)}</p>
    ${question.format==='boolean'?`<p>پاسخ پیشنهادی: ${esc(question.shown)}</p>`:''}
    ${['verse','word'].includes(question.format)?'<label>✍️ پاسخ (اعراب لازم نیست)<textarea name="answer" autocomplete="off" spellcheck="false" required></textarea></label>':
      question.format==='drag'?`<p>کلمه را بکش یا لمس کن.</p><div class="row">${question.options.map((value,index)=>`<button type="button" data-act="placeWord" data-option="${index}" draggable="true" class="drag-word">${esc(value)}</button>`).join('')}</div><label>جای خالی<select name="answer" class="drop-answer" required><option value="">انتخاب کلمه</option>${question.options.map(value=>`<option value="${esc(value)}">${esc(value)}</option>`).join('')}</select></label>`:
      question.options.map(value=>`<label class="quiz-option"><input type="radio" name="answer" value="${esc(value)}" required>${esc(question.format==='boolean'?(value==='true'?'✅ صحیح':'❌ غلط'):value)}</label>`).join('')}
    <div class="row"><button class="primary">➡️ ثبت و ادامه</button><button type="submit" name="skip" formnovalidate>رد کردن سؤال</button></div></form>`;
  const heading=main.querySelector('h1');heading.tabIndex=-1;heading.focus();
}
async function quizStep(form,skip){
  const run=quizSession;check(run?.owner===A.id&&!run.result,'آزمون فعال نیست.');
  (run.round?run.retry:run.answers)[run.queue[run.index]]=skip?'':form.elements.answer.value;
  if(run.index+1<run.queue.length){run.index++;quizView();return}
  const flags=run.questions.map((question,index)=>grade(question,run.answers[index]));
  if(!run.round&&run.lesson&&flags.includes(false)){run.round=1;run.queue=flags.flatMap((right,index)=>right?[]:[index]);run.index=0;quizView();return}
  const correct=flags.filter(Boolean).length,bot=run.bot.filter((value,index)=>grade(run.questions[index],value)).length,pass=correct/flags.length>=quizPolicy.pass;
  let reward=0;
  await change(account=>{
    const day=today(),lesson=run.lesson,type=lesson?(lesson.key==='due'?'reviewAttempt':'study'):run.contest?'contest':'exam';
    if(!award(account,`attempt:${run.id}`,type,0,day))return;
    const wrong=run.questions.flatMap((question,index)=>flags[index]?[]:[question.id]);
    (account.quizAttempts??=[]).push({id:run.id,contest:run.contest,lesson,correct,total:flags.length,day,time:Date.now(),wrong,answers:run.answers,retry:run.retry,bot:run.contest?bot:null});
    if(lesson?.key==='due'){
      const item=account.reviews?.[lesson.group];
      if(item&&item.due<=day&&lesson.due===item.due){
        const interval=pass?Math.min(quizPolicy.maxReview,item.interval*2):1,key=`review:${lesson.group}:${item.due}`;
        if(pass&&award(account,key,'review',5,day)){reward+=5;account.events[key].group=lesson.group;}
        account.reviews[lesson.group]={due:day+interval,interval,wrong};
      }
    }else if(lesson&&pass)reward+=completeSection(account,lesson.group,lesson.key);
    else if(!lesson&&pass&&award(account,`quiz-reward:${run.contest?'contest':'exam'}:${day}`,run.contest?'contestReward':'examReward',10,day))reward+=10;
    if(run.contest&&correct>bot)award(account,`contest-win:${run.id}`,'contestWin',0,day);
  });
  if(form.isConnected&&quizSession===run){run.result={correct,bot,flags,pass,reward};quizView()}
}
function completeSection(account,group,key){
  const sections=pageLesson(group),section=sections.find(item=>item.key===key);
  if(!section||pos(account,group,key)>=section.ids.length)return 0;
  ((account.pageLessons??={})[group]??={})[key]=section.ids.length;
  const value=key.startsWith('q')?10:5;
  let reward=award(account,`page-section:${group}:${key}`,'section',value)?value:0;
  if(reward){account.events[`page-section:${group}:${key}`].group=group;account.events[`page-section:${group}:${key}`].sectionKey=key}
  if(sections.every(item=>pos(account,group,item.key)>=item.ids.length)){
    if(award(account,`lesson:${group}`,'lesson',25))reward+=25;
    (account.reviews??={})[group]??={due:today()+quizPolicy.firstReview,interval:quizPolicy.firstReview,wrong:[]};
  }
  return reward;
}
async function ranking(ticket){
  const accounts=await tx('accounts','readwrite',(store,set,fail)=>{
    const request=store.getAll();
    request.onsuccess=()=>{
      try{
        const rows=request.result,previous=new Map(rows.map(account=>[account.id,account.league?.settled]));
        settleLeagues(rows);
        for(const account of rows)if(previous.get(account.id)!==account.league?.settled)store.put(account);
        set(rows);
      }catch(error){fail(error)}
    };
  });
  if(ticket!==renderVersion)return;
  const active=accounts.find(account=>account.id===A.id);if(active){A=active;updateHeader()}
  const now=new Date(),day=today(),start=rankPeriod==='week'?weekOf(day):rankPeriod==='month'?Date.UTC(now.getFullYear(),now.getMonth(),1)/86400000:-Infinity;
  const categories={total:'همهٔ فعالیت‌ها',read:'📖 قرائت',learn:'🧠 حفظ',plans:'🌙 ختم',mission:'🧭 مأموریت'};
  const category=event=>['read','readPage','goal'].includes(event.type)?'read':['share','lateShare'].includes(event.type)?'plans':event.type==='mission'?'mission':event.type==='bookmark'?null:'learn';
  const sorted=accounts.map(account=>{
    const selected=Object.values(account.events||{}).filter(event=>event.d>=start&&event.d<=day&&(rankCategory==='total'||category(event)===rankCategory));
    return {account,score:selected.reduce((sum,event)=>sum+(Number(event.x)||0),0)};
  }).sort((first,second)=>second.score-first.score||first.account.name.localeCompare(second.account.name,'fa'));
  let rank=0,previous=null;
  main.innerHTML=`<section class="page-heading"><span>🏆 لیگ همین دستگاه</span><h1>رتبه‌بندی محلی</h1><p>${leagues[A.league?.tier||0]} · رتبه‌ها بر اساس فعالیت واقعی حساب‌های این دستگاه‌اند.</p></section>
  <div class="row"><label>🗓 بازه<select id="rank-period">${Object.entries({all:'همهٔ زمان‌ها',week:'این هفته',month:'این ماه'}).map(([value,label])=>`<option value="${value}" ${value===rankPeriod?'selected':''}>${label}</option>`).join('')}</select></label>
  <label>📊 جدول<select id="rank-category">${Object.entries(categories).map(([value,label])=>`<option value="${value}" ${value===rankCategory?'selected':''}>${label}</option>`).join('')}</select></label></div>
  <div class="table-wrap"><table><thead><tr><th scope="col">رتبه</th><th scope="col">حساب</th><th scope="col">لیگ</th><th scope="col">امتیاز</th></tr></thead><tbody>${sorted.map(({account,score},index)=>{
    if(score!==previous){rank=index+1;previous=score}
    return `<tr><td>${fa(rank)}</td><th scope="row">${esc(account.avatar||'👤')} ${esc(account.name)}${account.id===A.id?' (تو)':''}</th><td>${leagues[account.league?.tier||0]}</td><td>⭐ ${fa(score)}</td></tr>`;
  }).join('')}</tbody></table></div>
  <details class="panel"><summary>📜 قانون لیگ</summary><p>از مبتدی تا الماسی: ${leagues.join('، ')}. هر هفتهٔ گذشته یک‌بار تسویه می‌شود؛ با دست‌کم سه حساب امتیازدار، نفر اولِ بدون تساوی یک پله بالا می‌رود و نفر آخرِ بدون تساوی یک پله پایین می‌آید.</p></details>`;
}
const pos=(a,l,k)=>a.pageLessons?.[l]?.[k]||0;
function lessonView(l,k){
  const sections=pageLesson(l),lesson=lessonInfo(l),base=`learn/${l}`;
  const done=b=>pos(A,l,b.key)>=b.ids.length;
  const b=sections.find(x=>x.key===k);
  if(!k){
    main.innerHTML=`<a href="#learn">همهٔ درس‌ها</a>
      <h1>🧠 درس ${fa(lesson.number)} · جزء ${fa(lesson.juz)}</h1>
      ${A.reviews?.[l]?`<section class="card"><p>🔁 مرور زمان‌دار · ${dateLabel(A.reviews[l].due)}</p>${btn('startLessonQuiz','شروع مرور',`data-group="${l}" data-key="due"`)}</section>`:''}
      <p>صفحهٔ ${fa(lesson.first)} تا ${fa(lesson.last)} · ${fa(sections.filter(done).length)} از ${fa(sections.length)} بخش</p>
      <div class="learning-path">${sections.map((s,i)=>{
        const label=`${fa(i+1)}. ${s.name} · ${fa(s.ids.length)} آیه`;
        return `<a class="path-node ${done(s)?'completed':''}" href="#${base}/${s.key}" aria-label="${label}"><span>${fa(i+1)}</span><strong>${s.name}</strong><small>${s.page?'صفحهٔ '+fa(s.page):fa(s.ids.length)+' آیه'} ${done(s)?'✓':''}</small></a>`;
      }).join('')}</div>`;return;
  }
check(b,'بخش در دسترس نیست.');
  const target=Number(path()[3]),requested=b.ids.indexOf(target);
  const startOfSurah=requested>=0&&verses[target].v===1;
  const completed=done(b),n=startOfSurah?0:requested>=0?requested:completed?0:(A.studyCursor?.[groupKey(l,k)]||0),v=b.ids[n]||b.ids[0];
  if(k[0]==='r'){startLessonQuiz(l,k);return}
  if(k[0]!=='h'){
    main.innerHTML=`<section class="page-heading"><a href="#${base}">↩️ مسیر درس</a><h1>${k[0]==='r'?'🔁':'🎯'} ${b.name}</h1><p>${fa(b.ids.length)} آیه · ${completed?'✅ تکمیل‌شده؛ تمرین بدون امتیاز دوباره':'پاسخ‌های نادرست در پایان دوباره پرسیده می‌شوند.'}</p></section>${btn('startLessonQuiz','🚀 شروع تمرین',`class="primary" data-group="${l}" data-key="${k}"`)}`;return;
  }
  main.innerHTML=`<div class="study-unified"><a href="#${base}">↩️ مسیر درس</a><h1>🧠 حفظ صفحهٔ ${fa(b.page)}</h1>
    ${studyFinder(b.page)}<div class="row page-navigation">${b.page>1?link(studyRoute(pageRange(b.page-1)[0]),'صفحهٔ قبل'):''}${b.page<604?link(studyRoute(pageRange(b.page+1)[0]),'صفحهٔ بعد'):''}</div>
    <p>${completed?'✅ تکمیل‌شده؛ ابزارهای تمرین همچنان فعال‌اند.':'با لمس کلمه، آن را پنهان یا آشکار کن.'}</p>
    <div class="row study-toolbar">${btn('studyPrev','آیهٔ قبل')}${btn('studyNext','آیهٔ بعد')}${btn('studyPlay','▶️ پخش آیه')}${btn('stop','⏹ توقف')}${btn('revealWords','👁 نمایش کلمات')}<label><span><input type="checkbox" id="tr" ${A.prefs.tr?'checked':''}> نمایش ترجمه</span></label></div>
    <p class="muted">صوت: <a href="https://quran.foundation/" target="_blank" rel="noopener noreferrer">Quran Foundation</a> · قاری: ${esc(voices[Number(A.prefs.voice)===1?1:0])}؛ انتخاب قاری در بخش قرائت.</p>
    <form id="practice" class="card"><p class="muted">سطرها تقریبی‌اند؛ ترجمهٔ کامل آیه زیر هر سطر مربوط به آن تکرار می‌شود.</p><div class="study-page mushaf-page">${linesView(b.page,b.ids,true)}</div>
    <button class="primary">${completed?'✅ ثبت تمرین دوباره':'✅ تکمیل حفظ این صفحه'}</button></form></div>`;
  focusStudy(b.ids[n]?n:0,requested>=0&&!startOfSurah);
  if(startOfSurah)main.querySelector('.study-page').scrollIntoView({block:'start'});
}
const groupKey=(group,key)=>group+':'+key;
function focusStudy(index,scroll=true){
  const items=[...main.querySelectorAll('[data-study-index]')],form=$('#practice');
  const [,raw,key]=path(),section=pageLesson(+raw).find(part=>part.key===key);
  if(!items.length||index<0||index>=section.ids.length)return;
  items.forEach(item=>item.classList.remove('active'));
  const selected=items.filter(item=>Number(item.dataset.studyIndex)===index),item=selected[0];
  if(!item)return;
  selected.forEach(part=>part.classList.add('active'));
  stop();form.dataset.cursor=String(index);
  $('[data-act="studyPlay"]').dataset.verse=String(section.ids[index]);
  $('[data-act="studyPrev"]').disabled=index===0;
  $('[data-act="studyNext"]').disabled=index===section.ids.length-1;
  if(scroll){
    change(account=>{(account.studyCursor??={})[groupKey(Number(raw),key)]=index}).catch(err);
    const heading=main.querySelector(`[data-surah-start="${section.ids[index]}"]`),target=heading||item;
    target.scrollIntoView({behavior:'smooth',block:heading?'start':'center'});target.focus({preventScroll:true});
  }
}
async function practice(form){
  const [,raw,key]=path(),group=Number(raw);
  await change(account=>{
    if(!completeSection(account,group,key)){
      const eventKey=`practice-again:${today()}:${group}:${key}`;
      if(award(account,eventKey,'practiceAgain',0)){account.events[eventKey].group=group;account.events[eventKey].sectionKey=key}
    }
  });
  if(form.isConnected){form.querySelector('button.primary').textContent='✅ تمرین ثبت شد';note('تمرین این صفحه ثبت شد.')}
}

async function missions(ticket){
  await change(account=>{missionsFor(account);missionsFor(account,'weekly');missionsFor(account,'special')});
  if(ticket!==renderVersion)return;
  const rows=period=>missionsFor(A,period).map(mission=>{
    const value=progress(A,mission),got=A.events[mission.key],ready=value>=mission.n,available=missionAvailable(A,mission);
    return `<section class="card mission-card"><h3>${esc(mission.label)}</h3><progress aria-label="پیشرفت مأموریت" value="${Math.min(value,mission.n)}" max="${mission.n}"></progress><p>${fa(Math.min(value,mission.n))} از ${fa(mission.n)} · ⭐ ${fa(mission.reward)} امتیاز</p>
      <div class="row">${available?`<a href="#${esc(mission.to)}">↗️ رفتن به فعالیت</a>`:''}
      ${btn('claim',got?'✅ پاداش دریافت شد':'🎁 دریافت پاداش',`data-mission="${esc(mission.key)}" data-period="${period}" ${got||!ready?'disabled':''}`)}</div></section>`;
  }).join('');
  main.innerHTML=`<section class="page-heading"><span>🧭 قدم‌های کوچک، پیشرفت واقعی</span><h1>مأموریت‌ها</h1><p>${dateLabel(today())}</p></section><h2>☀️ امروز</h2><div class="grid">${rows('daily')}</div><h2>🗓️ این هفته</h2><div class="grid">${rows('weekly')}</div>${missionsFor(A,'special').length?`<h2>💎 چالش ویژه</h2><div class="grid">${rows('special')}</div>`:''}`;
}
async function draw(){
  const ticket=++renderVersion;
  stop();selection=0;reviewSession=null;theme();
  const [r='home',a,b]=path(),page=r||'home';
  nav.hidden=!A;
  const mainNav=$('#main-nav');
  mainNav.hidden=false;
  if(['read','plans'].includes(page)||(page==='learn'&&a!=='ranking'))currentMode=page;
  const modes=[['read','قرائت'],['learn','حفظ'],['plans','ختم']];
  mainNav.innerHTML=`<details class="mode-menu"><summary>${modes.find(([key])=>key===currentMode)[1]} <span aria-hidden="true">▾</span></summary><div class="mode-options" role="navigation" aria-label="انتخاب بخش برنامه">${modes.map(([key,title])=>`<a href="#${key}" ${key===page&&!a?'aria-current="page"':''}>${title}</a>`).join('')}</div></details>`;
  mainNav.querySelector('.mode-options').addEventListener('click',event=>{
    if(event.target.closest('a'))mainNav.querySelector('details').open=false;
  });
  const bottom=[['home','خانه','🏠'],['missions','مأموریت','🧭'],['learn/ranking','رتبه‌بندی','🏆'],['account','حساب','👤']];
  if(currentMode==='learn')bottom.push(['learn/exam','آزمون','🎯'],['learn/contest','مسابقه','⚔️']);
  nav.innerHTML=A?bottom.map(([key,title,icon])=>`<a href="#${key}" ${[page,a,b].filter(Boolean).join('/')===key?'aria-current="page"':''}><span aria-hidden="true">${icon}</span><small>${title}</small></a>`).join(''):'';
  if(!A){await accountScreen(ticket);return}
  if(!A.privacyConsent){consentScreen();return}
  switch(page){
    case 'home':if(!A.missions[`daily:v2:${today()}`])await change(account=>missionsFor(account));if(ticket===renderVersion)home();break;
    case 'read':a?reader(Number(a),Number(b||1)):library();break;
    case 'plans':if(!a)plans();else if(a==='new')planForm();else planView(a);break;
    case 'learn':
      if(a===undefined)learn();
      else if(a==='exam')quizSetup(false);
      else if(a==='contest')quizSetup(true);
      else if(a==='ranking')await ranking(ticket);
      else if(!lessonInfo(Number(a))&&/^\d+$/.test(a)&&Number(a)<121){
        const start=pageRange(Number(a)*5+1)[0],lesson=curriculum.find(item=>item.start<=start&&start<=item.end);
        go(`learn/${lesson.group}`);
      }else if(b==='due'){
        check(A.reviews?.[Number(a)],'هنوز مروری برای این درس برنامه‌ریزی نشده است.');
        startLessonQuiz(Number(a),'due');
      }else lessonView(Number(a),b);
      break;
    case 'missions':await missions(ticket);break;
    case 'account':profile();break;
    default:main.innerHTML='<h1>صفحه پیدا نشد</h1><a href="#home">خانه</a>';
  }
}
async function enter(id){
  A=await get('accounts',id);check(A,'حساب پیدا نشد.');
  sessionStorage.setItem(currentKey,id);
  const [route]=path();
  if(!['read','learn','plans'].includes(route))history.replaceState(null,'','#home');
  await draw();
}
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.id==='filter'){
    const q=norm(el.value);
    for(const a of main.querySelectorAll('[data-sura]')){
      a.hidden=!!q&&!norm(names[+a.dataset.sura-1]).includes(q)&&a.dataset.sura!==q;
    }
  }
  if(el.id==='text-search'){
    const q=norm(el.value),box=$('#search-results');
    if(q.length<2){box.innerHTML='';return}
    const matches=verses.slice(1).filter(v=>norm(v.ar).includes(q)||norm(v.tr).includes(q));
    box.innerHTML=`<p>${fa(matches.length)} نتیجه${matches.length>30?'؛ ۳۰ نتیجهٔ اول نمایش داده می‌شود':''}</p>`+matches.slice(0,30).map(v=>link(`read/${v.s}/${v.v}`,`<strong>${addr(v.id)}</strong><span class="arabic">${esc(v.ar)}</span><span>${esc(v.tr)}</span>`)).join('');
  }
  if(el.closest('#planForm')){
    if(el.hasAttribute('data-day'))el.dataset.edited='1';
    else updatePlanForm();
  }
  if(el.id==='size')document.documentElement.style.setProperty('--arabic-size',`${el.value}px`);
});
document.addEventListener('dragstart',e=>{if(e.target.classList.contains('drag-word'))e.dataTransfer.setData('text/plain',e.target.textContent)});
document.addEventListener('dragover',e=>{if(e.target.classList.contains('drop-answer'))e.preventDefault()});
document.addEventListener('drop',e=>{if(e.target.classList.contains('drop-answer')){e.preventDefault();e.target.value=e.dataTransfer.getData('text/plain')}});
document.addEventListener('change',async e=>{
  const el=e.target,id=el.id;
  if(id==='quiz-scope'){const limit={juz:30,lesson:curriculum.length,section:604}[el.value];$('#scope-field').hidden=!limit;$('#quiz-range').hidden=el.value!=='range';$('#scope-label').textContent=el.value==='juz'?'شمارهٔ جزء':el.value==='lesson'?'شمارهٔ درس':'شمارهٔ صفحه';el.form.elements.scopeNumber.max=limit||604;el.form.elements.scopeNumber.value=1;return;}

  if(id==='rank-period'||id==='rank-category'){if(id==='rank-period')rankPeriod=el.value;else rankCategory=el.value;await draw();return;}
if(id==='palette'){try{await change(a=>{a.prefs.palette=el.value});theme()}catch(ex){err(ex)}return;}
  if(id==='voice'){try{stop();await change(a=>{a.prefs.voice=Number(el.value)});$('#voice-credit').textContent=voices[Number(el.value)]}catch(ex){err(ex)}return;}
  if(!['size','tr'].includes(id))return;
  const value=id==='tr'?el.checked:Number(el.value);
  try{
    await change(a=>{a.prefs[id]=value});
    theme();
  }catch(ex){err(ex)}
});
document.addEventListener('submit',async e=>{
  const f=e.target;
  e.preventDefault();
  if(f.dataset.busy==='1')return;
  f.dataset.busy='1';
  try{
    if(f.id==='privacyConsent'){
      check(f.elements.consent.checked,'برای ادامه رضایت خود را مشخص کنید.');
      await change(account=>{account.privacyConsent={version:1,at:Date.now()}});await draw();
    }else if(f.id==='createAccount'){
      const name=f.elements.name.value.trim();check(name,'نام حساب را وارد کنید.');
      const a=newAccount(name);await put('accounts',a);await enter(a.id);
}else if(f.id==='quizSetup'){
      const scope=f.elements.scope.value,number=Number(f.elements.scopeNumber.value),limit={juz:30,lesson:curriculum.length,section:604}[scope];
      if(limit)check(Number.isInteger(number)&&number>=1&&number<=limit,`شماره باید بین ۱ تا ${fa(limit)} باشد.`);
      let ids=scope==='section'?ints(...pageRange(number)):scope==='lesson'?ints(curriculum[number-1].start,curriculum[number-1].end):scope==='juz'?ints(...juzRange(number)):ints(1,verses.length-1);
      if(scope==='range'){
        const [start]=parseRange(f.elements.rangeStart.value),[end]=parseRange(f.elements.rangeEnd.value);
        check(start<=end,'آیهٔ پایان باید پس از آغاز باشد.');ids=ints(start,end);
      }
      startQuiz(ids,Number(f.elements.count.value),f.elements.format.value,f.dataset.contest==='1');
    }else if(f.id==='quizStep'){
      await quizStep(f,e.submitter?.name==='skip');
    }else if(f.id==='renameAccount'){
      const name=f.elements.name.value.trim();check(name,'نام حساب را وارد کنید.');
      const username=f.elements.username.value.trim(),avatar=f.elements.avatar.value;
      await change(account=>{account.name=name;account.username=username;account.avatar=avatar});await draw();
    }else if(f.id==='restoreBackup'){
      await restore(f.elements.backup.files[0]);
    }else if(f.id==='readingGoal'){
      const goal=Number(f.elements.goal.value);
      check(Number.isInteger(goal)&&goal>=1&&goal<=604,'هدف باید بین ۱ تا ۶۰۴ صفحه باشد.');
      await change(account=>{account.prefs.pageGoal=goal});const summary=$('#reading-progress');if(summary)summary.textContent=readingProgress();note('🎯 هدف روزانه ذخیره شد.');
    }else if(f.id==='findLesson'){
      const [id]=parseRange(f.elements.address.value),route=studyRoute(id);
      if(location.hash.slice(1)===route)await draw();else go(route);
    }else if(f.id==='findPage'){
      const page=Number(norm(f.elements.page.value));check(Number.isInteger(page)&&page>=1&&page<=604,'شمارهٔ صفحه باید بین ۱ تا ۶۰۴ باشد.');
      const id=pageRange(page)[0],verse=verses[id],route=f.dataset.mode==='learn'?studyRoute(id):`read/${verse.s}/${verse.v}`;
      if(location.hash.slice(1)===route)await draw();else go(route);
    }else if(f.id==='findVerse'){
      const [id]=parseRange(f.elements.address.value);
      const a=verses[id];go(`read/${a.s}/${a.v}`);
    }else if(f.classList.contains('daily-range')){
      const planId=f.dataset.plan,day=Number(f.dataset.day),range=e.submitter?.name==='rest'?false:parseRange(f.elements.range.value);
      await change(a=>{
        const plan=a.plans.find(item=>item.id===planId);
        check(plan&&plan.mode==='manual'&&plan.days[day]===null&&plan.start+day<=today(),'این روز قابل ثبت نیست.');
        if(range)check(range[0]>=plan.range[0]&&range[1]<=plan.range[1],'محدوده خارج از بازهٔ ختم است.');
        check(!plan.days.some(other=>overlap(range,other)),'این محدوده با روز دیگری هم‌پوشانی دارد.');
        plan.days[day]=range;
      });
      await draw();
    }else if(f.id==='planForm'){
      const p=buildPlan(f);await change(a=>a.plans.push(p));go(`plans/${p.id}`);
    }else if(f.id==='practice')await practice(f);
  }catch(ex){
    if(f.id==='planForm')$('#planError').textContent=ex.message;else err(ex);
  }finally{delete f.dataset.busy}
});
document.addEventListener('click',async e=>{
  const verse=e.target.closest('.verse');
  const b=e.target.closest('[data-act]');
  try{
    if(verse){await selectVerse(+verse.dataset.id);return}
    if(!b||b.disabled)return;
    const act=b.dataset.act,id=selection;
    switch(act){
      case 'enter':await enter(b.dataset.id);break;
      case 'exit':A=null;quizSession=null;sessionStorage.removeItem(currentKey);await draw();break;
      case 'backup':await backup();break;
      case 'deleteAccount':
        if(confirm('این حساب و تمام پیشرفت آن حذف شود؟ این عملیات بازگشت‌پذیر نیست.')){
          const accountId=A.id;
          const keys=await keysFor(accountId);
          await tx('accounts','readwrite',store=>store.delete(accountId));
          if(keys.length)await tx('audio','readwrite',store=>keys.forEach(key=>store.delete(key)));
          A=null;sessionStorage.removeItem(currentKey);await draw();
        }
        break;
      case 'deletePlan':
        if(confirm('این ختم و وضعیت سهم‌های آن حذف شود؟ امتیازهای ثبت‌شده باقی می‌مانند.')){
          await change(a=>{a.plans=a.plans.filter(plan=>plan.id!==b.dataset.plan)});
          go('plans');
        }
        break;
      case 'retryQuiz':if(quizSession?.lesson)startLessonQuiz(quizSession.lesson.group,quizSession.lesson.key);else quizSetup(quizSession?.contest===true);break;
      case 'placeWord':{const form=b.closest('form'),question=quizSession.questions[quizSession.queue[quizSession.index]];form.elements.answer.value=question.options[Number(b.dataset.option)];break}
      case 'startLessonQuiz':startLessonQuiz(Number(b.dataset.group),b.dataset.key);break;
      case 'reviewWord':
        b.classList.remove('masked');b.removeAttribute('aria-label');b.firstElementChild.removeAttribute('aria-hidden');break;
      case 'reviewYes':await reviewAnswer(true);break;
      case 'reviewNo':await reviewAnswer(false);break;
      case 'reviewAgain':startLessonQuiz(reviewSession.group,reviewSession.key);break;
      case 'theme':await change(a=>{a.prefs.dark=!a.prefs.dark});theme();break;
      case 'prev':await selectVerse(id-1);break;
      case 'next':await selectVerse(id+1);break;
      case 'play':await play(id);break;
      case 'studyPlay':await play(Number(b.dataset.verse));break;
      case 'studyPrev':focusStudy(Number($('#practice').dataset.cursor)-1);break;
      case 'studyNext':focusStudy(Number($('#practice').dataset.cursor)+1);break;
      case 'hideWord':
        b.classList.toggle('masked');
        b.setAttribute('aria-pressed',String(b.classList.contains('masked')));break;
      case 'revealWords':
        main.querySelectorAll('.word.masked').forEach(word=>{
          word.classList.remove('masked');word.setAttribute('aria-pressed','false');
        });break;
      case 'stop':stop();break;
      case 'mark':
        await change(a=>{
          if(a.marks.includes(id))a.marks=a.marks.filter(n=>n!==id);
          else{a.marks.push(id);award(a,`bookmark:${id}`,'bookmark',0)}
        });readerState();break;
case 'readDone':{
        const page=Number(b.dataset.page);
        await change(account=>{
          const day=today();account.last=id;award(account,`read-page:${day}:${page}`,'readPage',0,day);
          if(pagesToday(account,day)>=(account.prefs.pageGoal||1))award(account,`read-goal:${day}`,'goal',10,day);
        });
        readerState();note('✅ مطالعهٔ صفحه ثبت شد.');break;
      }
      case 'share':{
        const j=+b.dataset.j,i=+b.dataset.i,pid=b.dataset.plan;
        await change(a=>{
          const p=a.plans.find(x=>x.id===pid);
          check(p&&overlap(p.days[j],p.shares[i])&&p.start+j<=today(),'سهم قابل ثبت نیست.');
          const key=`${j}:${i}`;
          if(p.done[key])return;
          p.done[key]={member:p.members[i],recordedBy:a.id,due:p.start+j,recorded:Date.now(),range:overlap(p.days[j],p.shares[i])};
          // ثبت سهم عقب‌افتاده مجاز است، ولی مأموریت «امروز» را کامل نمی‌کند.
          if(award(a,`share:${pid}:${key}`,p.start+j===today()?'share':'lateShare',i===0?20:0))a.events[`share:${pid}:${key}`].planId=pid;
        });
        b.textContent='ثبت شد ✓';b.disabled=true;break;
      }
case 'claim':{
        const period=['weekly','special'].includes(b.dataset.period)?b.dataset.period:'daily';
        await change(account=>{
          const day=today(),mission=missionsFor(account,period,day).find(item=>item.key===b.dataset.mission);
          check(mission&&day>=mission.start&&day<mission.end,'مهلت این مأموریت تمام شده است.');
          check(progress(account,mission)>=mission.n,'مأموریت هنوز کامل نیست.');
          award(account,mission.key,'mission',mission.reward,day);
        });
        await draw();break;
      }
      case 'skipContent':e.preventDefault();main.focus();break;
    }
  }catch(ex){err(ex)}
});
function routeError(e){
  main.innerHTML=`<h1>نمایش این بخش ممکن نشد</h1><p class="error">${esc(e.message)}</p>
    <a href="#home">بازگشت به خانه</a>`;
}
async function boot(){
  await loadCorpus();await connection();
  await tx('audio','readwrite',store=>store.clear());
  const id=sessionStorage.getItem(currentKey);
  A=id?await get('accounts',id):null;
  window.addEventListener('hashchange',()=>draw().catch(routeError));
  await draw();
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
      const manifest=document.createElement('link');manifest.rel='manifest';manifest.href='./manifest.webmanifest';document.head.append(manifest);
    }).catch(()=>{
      note('ذخیرهٔ آفلاین برنامه فعال نشد. برنامه را با HTTPS یا localhost باز کنید.');
    });
  }
}
boot().catch(routeError);
