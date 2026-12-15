export const names = (
  'فاتحه|بقره|آل عمران|نساء|مائده|انعام|اعراف|انفال|توبه|یونس|' +
  'هود|یوسف|رعد|ابراهیم|حجر|نحل|اسراء|کهف|مریم|طه|' +
  'انبیاء|حج|مؤمنون|نور|فرقان|شعراء|نمل|قصص|عنکبوت|روم|' +
  'لقمان|سجده|احزاب|سبأ|فاطر|یس|صافات|ص|زمر|غافر|' +
  'فصلت|شوری|زخرف|دخان|جاثیه|احقاف|محمد|فتح|حجرات|ق|' +
  'ذاریات|طور|نجم|قمر|الرحمن|واقعه|حدید|مجادله|حشر|ممتحنه|' +
  'صف|جمعه|منافقون|تغابن|طلاق|تحریم|ملک|قلم|حاقه|معارج|' +
  'نوح|جن|مزمل|مدثر|قیامت|انسان|مرسلات|نبأ|نازعات|عبس|' +
  'تکویر|انفطار|مطففین|انشقاق|بروج|طارق|اعلی|غاشیه|فجر|بلد|' +
  'شمس|لیل|ضحی|شرح|تین|علق|قدر|بینه|زلزله|عادیات|' +
  'قارعه|تکاثر|عصر|همزه|فیل|قریش|ماعون|کوثر|کافرون|نصر|' +
  'مسد|اخلاص|فلق|ناس'
).split('|');

export const counts = [
  7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,
  112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,
  89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,
  12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,
  30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6
];

// شناسهٔ آغاز چهار درس هر جزء، بر اساس فرادادهٔ مصحف پروژه.
export const starts = [
  1,51,82,113,149,184,210,240,260,279,308,345,386,426,464,494,517,551,581,
  607,641,670,696,720,751,778,825,863,900,930,955,1001,1042,1096,1125,
  1161,1201,1236,1269,1295,1328,1357,1390,1435,1479,1514,1557,1603,1649,
  1697,1726,1760,1803,1902,1952,1991,2030,2079,2128,2172,2215,2272,2349,
  2431,2484,2534,2596,2633,2674,2748,2812,2844,2876,2933,3043,3160,3215,
  3264,3303,3341,3386,3440,3491,3534,3564,3593,3630,3675,3733,3810,3933,
  4022,4090,4134,4174,4227,4265,4299,4349,4431,4511,4555,4601,4626,4706,
  4810,4902,5054,5105,5137,5178,5218,5242,5324,5448,5552,5673,5830,5949,6091,
  6237
];

export const fa = n => Number(n).toLocaleString('fa-IR');
export function check(ok, message) {
  if (!ok) throw new Error(message);
}
export const ints = (a,b) =>
  Array.from({length:Math.max(0,b-a+1)}, (_,i)=>a+i);

export function norm(value) {
  return String(value).normalize('NFKD')
    .replace(/[\p{M}ـ]/gu,'').replace(/[ٱأإآ]/g,'ا')
    .replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/ة/g,'ه')
    .replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776))
    .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632))
    .replace(/\s+/g,' ').trim();
}

export const offsets = [];
let total=0;
for (const n of counts) { offsets.push(total); total+=n; }
const boundaries = {"page":[[1,1],[2,1],[2,6],[2,17],[2,25],[2,30],[2,38],[2,49],[2,58],[2,62],[2,70],[2,77],[2,84],[2,89],[2,94],[2,102],[2,106],[2,113],[2,120],[2,127],[2,135],[2,142],[2,146],[2,154],[2,164],[2,170],[2,177],[2,182],[2,187],[2,191],[2,197],[2,203],[2,211],[2,216],[2,220],[2,225],[2,231],[2,234],[2,238],[2,246],[2,249],[2,253],[2,257],[2,260],[2,265],[2,270],[2,275],[2,282],[2,283],[3,1],[3,10],[3,16],[3,23],[3,30],[3,38],[3,46],[3,53],[3,62],[3,71],[3,78],[3,84],[3,92],[3,101],[3,109],[3,116],[3,122],[3,133],[3,141],[3,149],[3,154],[3,158],[3,166],[3,174],[3,181],[3,187],[3,195],[4,1],[4,7],[4,12],[4,15],[4,20],[4,24],[4,27],[4,34],[4,38],[4,45],[4,52],[4,60],[4,66],[4,75],[4,80],[4,87],[4,92],[4,95],[4,102],[4,106],[4,114],[4,122],[4,128],[4,135],[4,141],[4,148],[4,155],[4,163],[4,171],[4,176],[5,3],[5,6],[5,10],[5,14],[5,18],[5,24],[5,32],[5,37],[5,42],[5,46],[5,51],[5,58],[5,65],[5,71],[5,77],[5,83],[5,90],[5,96],[5,104],[5,109],[5,114],[6,1],[6,9],[6,19],[6,28],[6,36],[6,45],[6,53],[6,60],[6,69],[6,74],[6,82],[6,91],[6,95],[6,102],[6,111],[6,119],[6,125],[6,132],[6,138],[6,143],[6,147],[6,152],[6,158],[7,1],[7,12],[7,23],[7,31],[7,38],[7,44],[7,52],[7,58],[7,68],[7,74],[7,82],[7,88],[7,96],[7,105],[7,121],[7,131],[7,138],[7,144],[7,150],[7,156],[7,160],[7,164],[7,171],[7,179],[7,188],[7,196],[8,1],[8,9],[8,17],[8,26],[8,34],[8,41],[8,46],[8,53],[8,62],[8,70],[9,1],[9,7],[9,14],[9,21],[9,27],[9,32],[9,37],[9,41],[9,48],[9,55],[9,62],[9,69],[9,73],[9,80],[9,87],[9,94],[9,100],[9,107],[9,112],[9,118],[9,123],[10,1],[10,7],[10,15],[10,21],[10,26],[10,34],[10,43],[10,54],[10,62],[10,71],[10,79],[10,89],[10,98],[10,107],[11,6],[11,13],[11,20],[11,29],[11,38],[11,46],[11,54],[11,63],[11,72],[11,82],[11,89],[11,98],[11,109],[11,118],[12,5],[12,15],[12,23],[12,31],[12,38],[12,44],[12,53],[12,64],[12,70],[12,79],[12,87],[12,96],[12,104],[13,1],[13,6],[13,14],[13,19],[13,29],[13,35],[13,43],[14,6],[14,11],[14,19],[14,25],[14,34],[14,43],[15,1],[15,16],[15,32],[15,52],[15,71],[15,91],[16,7],[16,15],[16,27],[16,35],[16,43],[16,55],[16,65],[16,73],[16,80],[16,88],[16,94],[16,103],[16,111],[16,119],[17,1],[17,8],[17,18],[17,28],[17,39],[17,50],[17,59],[17,67],[17,76],[17,87],[17,97],[17,105],[18,5],[18,16],[18,21],[18,28],[18,35],[18,46],[18,54],[18,62],[18,75],[18,84],[18,98],[19,1],[19,12],[19,26],[19,39],[19,52],[19,65],[19,77],[19,96],[20,13],[20,38],[20,52],[20,65],[20,77],[20,88],[20,99],[20,114],[20,126],[21,1],[21,11],[21,25],[21,36],[21,45],[21,58],[21,73],[21,82],[21,91],[21,102],[22,1],[22,6],[22,16],[22,24],[22,31],[22,39],[22,47],[22,56],[22,65],[22,73],[23,1],[23,18],[23,28],[23,43],[23,60],[23,75],[23,90],[23,105],[24,1],[24,11],[24,21],[24,28],[24,32],[24,37],[24,44],[24,54],[24,59],[24,62],[25,3],[25,12],[25,21],[25,33],[25,44],[25,56],[25,68],[26,1],[26,20],[26,40],[26,61],[26,84],[26,112],[26,137],[26,160],[26,184],[26,207],[27,1],[27,14],[27,23],[27,36],[27,45],[27,56],[27,64],[27,77],[27,89],[28,6],[28,14],[28,22],[28,29],[28,36],[28,44],[28,51],[28,60],[28,71],[28,78],[28,85],[29,7],[29,15],[29,24],[29,31],[29,39],[29,46],[29,53],[29,64],[30,6],[30,16],[30,25],[30,33],[30,42],[30,51],[31,1],[31,12],[31,20],[31,29],[32,1],[32,12],[32,21],[33,1],[33,7],[33,16],[33,23],[33,31],[33,36],[33,44],[33,51],[33,55],[33,63],[34,1],[34,8],[34,15],[34,23],[34,32],[34,40],[34,49],[35,4],[35,12],[35,19],[35,31],[35,39],[35,45],[36,13],[36,28],[36,41],[36,55],[36,71],[37,1],[37,25],[37,52],[37,77],[37,103],[37,127],[37,154],[38,1],[38,17],[38,27],[38,43],[38,62],[38,84],[39,6],[39,11],[39,22],[39,32],[39,41],[39,48],[39,57],[39,68],[39,75],[40,8],[40,17],[40,26],[40,34],[40,41],[40,50],[40,59],[40,67],[40,78],[41,1],[41,12],[41,21],[41,30],[41,39],[41,47],[42,1],[42,11],[42,16],[42,23],[42,32],[42,45],[42,52],[43,11],[43,23],[43,34],[43,48],[43,61],[43,74],[44,1],[44,19],[44,40],[45,1],[45,14],[45,23],[45,33],[46,6],[46,15],[46,21],[46,29],[47,1],[47,12],[47,20],[47,30],[48,1],[48,10],[48,16],[48,24],[48,29],[49,5],[49,12],[50,1],[50,16],[50,36],[51,7],[51,31],[51,52],[52,15],[52,32],[53,1],[53,27],[53,45],[54,7],[54,28],[54,50],[55,17],[55,41],[55,68],[56,17],[56,51],[56,77],[57,4],[57,12],[57,19],[57,25],[58,1],[58,7],[58,12],[58,22],[59,4],[59,10],[59,17],[60,1],[60,6],[60,12],[61,6],[62,1],[62,9],[63,5],[64,1],[64,10],[65,1],[65,6],[66,1],[66,8],[67,1],[67,13],[67,27],[68,16],[68,43],[69,9],[69,35],[70,11],[70,40],[71,11],[72,1],[72,14],[73,1],[73,20],[74,18],[74,48],[75,20],[76,6],[76,26],[77,20],[78,1],[78,31],[79,16],[80,1],[81,1],[82,1],[83,7],[83,35],[85,1],[86,1],[87,16],[89,1],[89,24],[91,1],[92,15],[95,1],[97,1],[98,8],[100,10],[103,1],[106,1],[109,1],[112,1]],"juz":[[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]],"quarter":[[1,1],[2,26],[2,44],[2,60],[2,75],[2,92],[2,106],[2,124],[2,142],[2,158],[2,177],[2,189],[2,203],[2,219],[2,233],[2,243],[2,253],[2,263],[2,272],[2,283],[3,15],[3,33],[3,52],[3,75],[3,93],[3,113],[3,133],[3,153],[3,171],[3,186],[4,1],[4,12],[4,24],[4,36],[4,58],[4,74],[4,88],[4,100],[4,114],[4,135],[4,148],[4,163],[5,1],[5,12],[5,27],[5,41],[5,51],[5,67],[5,82],[5,97],[5,109],[6,13],[6,36],[6,59],[6,74],[6,95],[6,111],[6,127],[6,141],[6,151],[7,1],[7,31],[7,47],[7,65],[7,88],[7,117],[7,142],[7,156],[7,171],[7,189],[8,1],[8,22],[8,41],[8,61],[9,1],[9,19],[9,34],[9,46],[9,60],[9,75],[9,93],[9,111],[9,122],[10,11],[10,26],[10,53],[10,71],[10,90],[11,6],[11,24],[11,41],[11,61],[11,84],[11,108],[12,7],[12,30],[12,53],[12,77],[12,101],[13,5],[13,19],[13,35],[14,10],[14,28],[15,1],[15,50],[16,1],[16,30],[16,51],[16,75],[16,90],[16,111],[17,1],[17,23],[17,50],[17,70],[17,99],[18,17],[18,32],[18,51],[18,75],[18,99],[19,22],[19,59],[20,1],[20,55],[20,83],[20,111],[21,1],[21,29],[21,51],[21,83],[22,1],[22,19],[22,38],[22,60],[23,1],[23,36],[23,75],[24,1],[24,21],[24,35],[24,53],[25,1],[25,21],[25,53],[26,1],[26,52],[26,111],[26,181],[27,1],[27,27],[27,56],[27,82],[28,12],[28,29],[28,51],[28,76],[29,1],[29,26],[29,46],[30,1],[30,31],[30,54],[31,22],[32,11],[33,1],[33,18],[33,31],[33,51],[33,60],[34,10],[34,24],[34,46],[35,15],[35,41],[36,28],[36,60],[37,22],[37,83],[37,145],[38,21],[38,52],[39,8],[39,32],[39,53],[40,1],[40,21],[40,41],[40,66],[41,9],[41,25],[41,47],[42,13],[42,27],[42,51],[43,24],[43,57],[44,17],[45,12],[46,1],[46,21],[47,10],[47,33],[48,18],[49,1],[49,14],[50,27],[51,31],[52,24],[53,26],[54,9],[55,1],[56,1],[56,75],[57,16],[58,1],[58,14],[59,11],[60,7],[62,1],[63,4],[65,1],[66,1],[67,1],[68,1],[69,1],[70,19],[72,1],[73,20],[75,1],[76,19],[78,1],[80,1],[82,1],[84,1],[87,1],[90,1],[94,1],[100,9]]};
const boundaryIds = Object.fromEntries(Object.entries(boundaries).map(([type, points]) =>
  [type, points.map(([surah, ayah]) => offsets[surah-1] + ayah)]));
export function locationOf(id) {
  check(Number.isInteger(id) && id >= 1 && id <= total, 'شناسهٔ آیه نامعتبر است.');
  const locate = list => {
    let low=0, high=list.length;
    while(low+1<high) {
      const mid=Math.floor((low+high)/2);
      if(list[mid]<=id) low=mid; else high=mid;
    }
    return low+1;
  };
  const quarter=locate(boundaryIds.quarter);
  return {page:locate(boundaryIds.page),juz:locate(boundaryIds.juz),
    quarter,hizb:Math.ceil(quarter/4)};
}
export function pageRange(page) {
  check(Number.isInteger(page) && page>=1 && page<=boundaryIds.page.length, 'صفحه نامعتبر است.');
  return [boundaryIds.page[page-1], (boundaryIds.page[page] || total+1)-1];
}
export function juzRange(juz) {
  check(Number.isInteger(juz) && juz>=1 && juz<=boundaryIds.juz.length, 'جزء نامعتبر است.');
  return [boundaryIds.juz[juz-1], (boundaryIds.juz[juz] || total+1)-1];
}
export const verses=[null];

async function readText(path) {
  const r=await fetch(path);
  check(r.ok,`فایل ${path} باز نشد.`);
  const records=new Map();
  let expected=1;
  for(const raw of (await r.text()).split(/\r?\n/)) {
    const line=raw.trim();
    if(!line || line.startsWith('#')) continue;
    const m=/^(\d+)\|(\d+)\|(.+)$/u.exec(line);
    check(m,`قالب یک خط در ${path} معتبر نیست.`);
    const s=+m[1], v=+m[2];
    check(s>=1 && s<=counts.length && v>=1 && v<=counts[s-1],
      `نشانی نامعتبر در ${path}`);
    const id=offsets[s-1]+v;
    check(!records.has(id) && m[3].trim(),`رکورد تکراری یا خالی در ${path}`);
    check(id===expected,`ترتیب یا آیهٔ مفقود در ${path}: سورهٔ ${s} آیهٔ ${v}`);
    records.set(id,m[3].trim());
    expected++;
  }
  check(records.size===total,`تعداد آیات ${path} کامل نیست.`);
  return records;
}

export async function loadCorpus() {
  const [ar,tr]=await Promise.all([
    readText('./quran-simple.txt'),readText('./fa.makarem.txt')
  ]);
  verses.length=1;
  counts.forEach((n,i)=>{
    for(let v=1;v<=n;v++){
      const id=offsets[i]+v;
      verses.push({id,s:i+1,v,ar:ar.get(id),tr:tr.get(id),...locationOf(id)});
    }
  });
}

export const addr=id=>{
  const a=verses[id];
  return `${names[a.s-1]} ${fa(a.v)}`;
};
export const span=(a,b)=>a===b?addr(a):`${addr(a)} تا ${addr(b)}`;
const key=s=>norm(s).replace(/^سوره\s+/,'').replace(/^ال/,'').replace(/[\sء]/g,'');
function address(s, fallback) {
  if(fallback && /^\d+$/.test(s)) s=`${fallback}:${s}`;
  const m=s.match(/^(.+?)\s*(?:[:،,]|\s)\s*(\d+)$/u);
  check(m,'نمونهٔ نشانی معتبر: بقره ۲۰۰ یا ۲:۲۰۰');
  const n=/^\d+$/.test(m[1])?+m[1]:names.findIndex(x=>key(x)===key(m[1]))+1;
  const v=+m[2];
  check(n>=1&&n<=114&&v>=1&&v<=counts[n-1],`نشانی «${s}» پیدا نشد.`);
  return offsets[n-1]+v;
}
export function parseRange(value) {
  const parts=norm(value).split(/\s+تا\s+|\s*[–—]\s*/u);
  check(parts.length<=2,'یک آغاز و یک پایان وارد کنید.');
  const a=address(parts[0]);
  const b=parts.length===1?a:address(parts[1],verses[a].s);
  check(a<=b,'پایان از آغاز کوچک‌تر است.');
  return [a,b];
}

export function divide(a,b,n) {
  const len=b-a+1, base=Math.floor(len/n), rest=len%n;
  let next=a;
  return Array.from({length:n},(_,i)=>{
    const lo=next;
    next+=base+Number(i<rest);
    return [lo,next-1];
  });
}

export function today(){
  const d=new Date();
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
}
export const iso=d=>new Date(d*86400000).toISOString().slice(0,10);
export const dateLabel=d=>new Intl.DateTimeFormat('fa-IR',{
  dateStyle:'medium',timeZone:'UTC'
}).format(d*86400000);

function random(seed){
  let state=2166136261;
  for(const c of seed) state=Math.imul(state^c.charCodeAt(0),16777619)>>>0;
  return ()=>{
    state=(state+0x6d2b79f5)>>>0;
    let t=Math.imul(state^(state>>>15),state|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function mix(list,r){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(r()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

export function lesson(owner,l){
  check(Number.isInteger(l)&&l>=0&&l<120,'درس نامعتبر است.');
  const r=random(`${owner}:${l}:v1`), lo=starts[l], hi=starts[l+1]-1;
  const blocks=divide(lo,hi,5).map(([a,b])=>ints(a,b));
  const pending=[];
  for(let i=0;i<5;i++){
    pending.push({key:`h${i}`,name:'حفظ',ids:blocks[i],needs:[]});
    pending.push({key:`r${i}`,name:'مرور',ids:mix(blocks[i],r),needs:[`h${i}`]});
  }
  // هر آزمون فقط به مرور بلوک‌های خودش وابسته است.
  const order=mix([0,1,2,3,4],r);
  [order.slice(0,3),order.slice(3)].forEach((group,i)=>{
    pending.push({key:`q${i}`,name:'آزمون',
      ids:mix(group.flatMap(j=>blocks[j]),r),needs:group.map(j=>`r${j}`)});
  });
  const out=[], seen=new Set();
  while(pending.length){
    const ready=pending.filter(x=>x.needs.every(k=>seen.has(k)));
    const x=ready[Math.floor(r()*ready.length)];
    out.push(x);seen.add(x.key);pending.splice(pending.indexOf(x),1);
  }
  return out;
}

export const curriculum=boundaryIds.juz.flatMap((_,index)=>{
  const juz=index+1,[from,to]=juzRange(juz),firstPage=locationOf(from).page,lastPage=locationOf(to).page;
  const lessons=[];
  for(let first=firstPage;first<=lastPage;first+=5){
    const last=Math.min(first+4,lastPage),pageStart=pageRange(first)[0],pageEnd=pageRange(last)[1];
    const start=Math.max(from,pageStart),end=Math.min(to,pageEnd);
    const unchanged=(first-1)%5===0&&last===Math.min(first+4,604)&&start===pageStart&&end===pageEnd;
    lessons.push({group:unchanged?(first-1)/5:1000+start,juz,first,last,start,end});
  }
  return lessons;
}).map((lesson,index)=>({...lesson,number:index+1}));
const lessonByGroup=new Map(curriculum.map(lesson=>[lesson.group,lesson]));
export const lessonInfo=group=>lessonByGroup.get(group);
export function pageLesson(group){
  const lesson=lessonInfo(group);
  check(lesson,'درس نامعتبر است.');
  const sections=[],pages=ints(lesson.first,lesson.last).map(page=>{
    const [start,end]=pageRange(page);
    return {page,ids:ints(Math.max(start,lesson.start),Math.min(end,lesson.end))};
  });
  const add=(key,name,ids,page)=>{
    sections.push({key,name,ids,page,needs:sections.length?[sections.at(-1).key]:[]});
  };
  for(let index=0;index<pages.length;index++){
    const {page,ids}=pages[index];
    add(`h${index}`,'حفظ',ids,page);
    add(`r${index}`,'مرور',ids,page);
    if(index===Math.min(2,pages.length-1)){
      add('q0','آزمون',pages.slice(0,index+1).flatMap(part=>part.ids),null);
    }
  }
  const remaining=pages.slice(3);
  if(remaining.length)add('q1','آزمون',remaining.flatMap(part=>part.ids),null);
  return sections;
}

export function newAccount(name){
  return {id:crypto.randomUUID(),name,created:Date.now(),prefs:{dark:false,tr:true,size:29,rate:1,voice:0,pageGoal:1},
    marks:[],last:1,plans:[],lessons:{},events:{},missions:{}};
}

export function award(a,key,type,x,d=today()){
  if(Object.hasOwn(a.events,key)) return false;
  a.events[key]={type,x,d,time:Date.now()};return true;
}

export function missionsFor(account,period='daily',day=today()){
  const weekly=period==='weekly',start=weekly?weekOf(day):day,end=start+(weekly?7:1),key=`${period}:v2:${start}`;
  if(account.missions[key]&&(period!=='special'||account.missions[key].length>=3))return account.missions[key];
  const pages=Math.min(account.prefs.pageGoal||1,weekly?5:3);
  if(period==='special'){
    const last=verses[account.last]||verses[1],page=last.page,lesson=curriculum.find(item=>item.start<=last.id&&item.end>=last.id)||curriculum[0];
    const choices=[
      {id:'page',type:'readPage',page,label:`💎 صفحهٔ ${fa(page)} مصحف را بخوان`,to:`read/${verses[pageRange(page)[0]].s}/${verses[pageRange(page)[0]].v}`},
      {id:'lesson',type:'section',group:lesson.group,sectionKey:pageLesson(lesson.group).find(part=>part.key.startsWith('h')&&part.ids.includes(last.id)).key,label:`💎 بخش حفظ صفحهٔ ${fa(page)} را تمرین کن`,to:`learn/${lesson.group}/${pageLesson(lesson.group).find(part=>part.key.startsWith('h')&&part.ids.includes(last.id)).key}`},
      {id:'exam',type:'exam',label:'💎 یک آزمون حفظ را به پایان برسان',to:'learn/exam'},
      {id:'contest',type:'contest',label:'💎 در یک مسابقهٔ حفظ شرکت کن',to:'learn/contest'}
    ];
    const existing=account.missions[key]||[],ordered=mix(choices,random(`${account.id}:special:${day}`));
    const selected=[...existing,...ordered.filter(choice=>!existing.some(item=>item.id===choice.id))].slice(0,3);
    return account.missions[key]=selected.map(item=>({...item,n:1,reward:15,start,end,key:`mission:${key}:${item.id}`}));
  }
  const recent=Object.values(account.events).filter(event=>event.type==='readPage'&&event.d>=day-7&&event.d<day).length;
  const result=[{id:'read',type:'readPage',n:weekly?Math.max(2,Math.min(25,recent||pages*3)):pages,label:'📖 قرائت صفحه‌های مصحف',to:'read',reward:weekly?15:5}];
  const review=Object.entries(account.reviews||{}).filter(([group,item])=>lessonInfo(+group)&&item.due<end).sort(([,first],[,second])=>first.due-second.due)[0];
  if(review)result.push({id:'review',type:'review',group:Number(review[0]),n:1,label:'🔁 مرور درس سررسیدشده',to:`learn/${review[0]}/due`,reward:weekly?15:10});
  const outstanding=account.plans.flatMap(plan=>plan.days.flatMap((range,index)=>Array.isArray(range)&&plan.start+index<end&&plan.shares.some((share,member)=>!plan.done[`${index}:${member}`]&&range[0]<=share[1]&&range[1]>=share[0])?[{id:plan.id,day:plan.start+index}]:[]));
  const share=outstanding.find(item=>item.day===day)||outstanding.find(item=>item.day<day)||outstanding[0];
  if(share)result.push({id:'share',type:share.day<day?'lateShare':'share',planId:share.id,n:1,label:share.day<day?'⏳ جبران سهم عقب‌افتاده':'🌙 انجام سهم ختم',to:`plans/${share.id}`,reward:weekly?15:10});
  if(result.length<3||weekly)result.push({id:'study',type:'section',n:weekly?3:1,label:'🧠 تکمیل فعالیت حفظ',to:'learn',reward:weekly?15:5});
  if(result.length<3||weekly)result.push({id:'exam',type:'exam',n:1,label:'🎯 شرکت در آزمون حفظ',to:'learn/exam',reward:weekly?10:5});
  return account.missions[key]=result.map(item=>({...item,start,end,key:`mission:${key}:${item.id}`}));
}
export const dailyMissions=account=>missionsFor(account);
export const progress=(account,mission)=>Object.entries(account.events).filter(([key,event])=>(event.type===mission.type||(mission.type==='section'&&event.type==='practiceAgain'))&&event.d>=mission.start&&event.d<mission.end&&(!mission.planId||event.planId===mission.planId)&&(mission.group===undefined||event.group===mission.group)&&(mission.page===undefined||key===`read-page:${event.d}:${mission.page}`)&&(!mission.sectionKey||event.sectionKey===mission.sectionKey)).length;
export const missionAvailable=(account,mission)=>!mission.planId||account.plans.some(plan=>plan.id===mission.planId);

export const quizFormats={choice:'🔢 چهارگزینه‌ای',boolean:'⚖️ صحیح یا غلط',drag:'🧩 جای خالی با کشیدن کلمه',word:'✍️ نوشتن کلمه',verse:'📝 نوشتن آیه'};
export const answerKey=value=>norm(value).replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
export const quizPolicy={pass:.8,firstReview:1,maxReview:32};
export function shuffle(list){
  const result=[...list];
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
export function makeQuestions(ids,count,format='mixed'){
  const pool=ids.map(id=>verses[id]).filter(Boolean),within=new Set(ids);
  const wordTokens=text=>text.split(/\s+/).map((value,index)=>({value,index})).filter(word=>answerKey(word.value));
  const dictionaries={
    word:pool.flatMap(item=>wordTokens(item.ar).map(word=>word.value)),
    next:pool.map(item=>item.ar),meaning:pool.map(item=>item.tr),
    surah:names,number:ints(1,286).map(String)
  };
  for(const key of Object.keys(dictionaries))dictionaries[key]=shuffle([...new Map(dictionaries[key].map(value=>[answerKey(value),value])).values()]);
  const position=new Map(pool.map((verse,index)=>[verse.id,index])),questions=[];
  for(const verse of shuffle(pool)){
    const words=wordTokens(verse.ar),word=words[Math.floor(Math.random()*words.length)];
    const mask=word?verse.ar.split(/\s+/).map((value,index)=>index===word.index?'〔 … 〕':value).join(' '):'';
    const at=addr(verse.id), next=within.has(verse.id+1)&&verses[verse.id+1]?.s===verse.s;
    const topics={
      ...(word?{word:['کلمهٔ جاافتاده را کامل کن.',mask,word.value]}:{}),
      ...(next?{next:['آیهٔ بعد را مشخص کن.',verse.ar,verses[verse.id+1].ar]}:{}),
      meaning:['ترجمهٔ درست این آیه چیست؟',verse.ar,verse.tr],
      surah:['این آیه در کدام سوره است؟',verse.ar,names[verse.s-1]],
      number:['شمارهٔ این آیه در سورهٔ '+names[verse.s-1]+' چند است؟',verse.ar,String(verse.v)],
      verse:['آیه را از حفظ بنویس.',at,verse.ar]
    };
    const actual=format==='mixed'?Object.keys(quizFormats)[position.get(verse.id)%5]:format;
    let keys=(actual==='word'||actual==='drag')?['word']:actual==='verse'?['verse']:shuffle(Object.keys(topics).filter(key=>key!=='verse'));
    if(format==='mixed'&&actual==='drag'&&dictionaries.word.length<4)keys=[];
    for(const key of keys){
      if(!topics[key])continue;
      const [instruction,prompt,answer]=topics[key];
      const wrong=(dictionaries[key]||[]).filter(value=>answerKey(value)!==answerKey(answer)).slice(0,8);
      if((actual==='choice'||actual==='drag')&&wrong.length<3)continue;
      if(actual==='boolean'&&!wrong.length)continue;
      const shown=actual==='boolean'?(Math.random()<.5?answer:wrong[0]):null;
      questions.push({id:verse.id,instruction,prompt,answer,format:actual,shown,options:actual==='boolean'?['true','false']:shuffle([answer,...wrong.slice(0,3)])});
      break;
    }
    if(format==='mixed'&&questions.at(-1)?.id!==verse.id)questions.push({id:verse.id,instruction:topics.verse[0],prompt:at,answer:verse.ar,format:'verse',options:[]});
    if(questions.length>=count)break;
  }
  return questions;
}
export function grade(question,value){
  if(!answerKey(value))return false;
  if(question.format==='boolean')return ['true','false'].includes(value)&&(value==='true')===(answerKey(question.shown)===answerKey(question.answer));
  return answerKey(value)===answerKey(question.answer);
}

export const weekOf=day=>day-((day+5)%7);
export const leagues=['🌱 مبتدی','🥉 برنزی','🥈 نقره‌ای','🥇 طلایی','💚 زمردی','💎 الماسی'];
export const eventXp=events=>events.reduce((sum,event)=>sum+(Number(event.x)||0),0);
export const isActivity=event=>['read','readPage','share','lateShare','study','section','exam','contest','review','reviewAttempt','practiceAgain'].includes(event.type);
export function stats(account,day=today()){
  const events=Object.values(account.events||{}),active=[...new Set(events.filter(isActivity).map(event=>event.d))].sort((a,b)=>a-b);
  let best=0,run=0,previous=null,current=0,cursor=active.includes(day)?day:day-1;
  for(const item of active){run=previous!==null&&item===previous+1?run+1:1;best=Math.max(best,run);previous=item}
  const days=new Set(active);while(days.has(cursor--))current++;
  const xp=eventXp(events),level=1+Math.floor(Math.sqrt(xp/40));
  return {xp,level,current,best,pages:events.filter(event=>event.type==='readPage').length,badges:[
    events.some(event=>event.type==='readPage')&&'📖 نخستین صفحه',
    events.some(event=>event.type==='lesson')&&'🧠 نخستین درس',
    (account.plans||[]).some(plan=>plan.days.every(day=>day!==null)&&plan.days.every((range,index)=>!Array.isArray(range)||plan.shares.every((share,member)=>range[1]<share[0]||range[0]>share[1]||plan.done[index+':'+member])))&&'🌙 ختم کامل',
    best>=7&&'🔥 هفت روز استمرار',
    events.filter(event=>event.type==='review').length>=5&&'🔁 پنج مرور',
    events.some(event=>event.type==='contestWin')&&'🏆 اولین برد'
  ].filter(Boolean)};
}
export function settleLeagues(accounts,day=today()){
  const week=weekOf(day)-7;
  const ratings=accounts.map(account=>({account,xp:eventXp(Object.values(account.events||{}).filter(event=>event.d>=week&&event.d<week+7))})).filter(row=>row.xp>0).sort((a,b)=>b.xp-a.xp);
  for(const account of accounts){
    if(account.league?.settled>=week)continue;
    const rank=ratings.findIndex(row=>row.account===account),top=ratings[0]?.xp,bottom=ratings.at(-1)?.xp;
    const up=ratings.length>=3&&rank===0&&top>ratings[1].xp;
    const down=ratings.length>=3&&rank===ratings.length-1&&bottom<ratings.at(-2).xp;
    account.league={tier:Math.max(0,Math.min(5,(account.league?.tier||0)+Number(up)-Number(down))),settled:week};
  }
}
