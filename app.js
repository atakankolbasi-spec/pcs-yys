/* PCS TRANSIT YYS - Supabase ortak veritabanlı araç operasyon panosu. */
(() => {
'use strict';
/* Başka bir sitenin içine (iframe) gömülürse uygulamayı hiç açma: tıklama tuzağına (clickjacking) karşı.
   GitHub Pages sunucu başlığı (X-Frame-Options) eklemeye izin vermediği için koruma burada yapılır. */
if(window.top!==window.self){document.documentElement.style.display='none';try{window.top.location.replace(window.location.href);}catch(_){}return;}
const STORE = 'pcs-transit-yys.v1';
const DAY = 86400000;
const DAYS = ['Pazartesi','Sal\u0131','\u00c7ar\u015famba','Per\u015fembe','Cuma','Cumartesi'];
const SHORT_DAYS = ['Pzt','Sal','\u00c7ar','Per','Cum','Cmt'];
const I = {
truck:'<path d="M3 6h11v12H3zM14 10h4l3 4v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
registry:'<path d="M4 5h16v14H4zM8 5V3m8 2V3M4 10h16"/><path d="M8 14h3m3 0h2"/>',
chart:'<path d="M4 4v16h17M8 16v-5m5 5V7m5 9v-8"/>',
shield:'<path d="M12 3l8 3v6c0 5-8 9-8 9S4 17 4 12V6z"/><path d="M8 12l3 3 5-6"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2"/>',
chevron:'<path d="M9 5l7 7-7 7"/>',left:'<path d="M15 5l-7 7 7 7"/>',down:'<path d="M6 9l6 6 6-6"/>',
plus:'<path d="M12 5v14M5 12h14"/>',download:'<path d="M12 3v12m-5-5l5 5 5-5M4 16v5h16v-5"/>',upload:'<path d="M12 16V4m-5 5l5-5 5 5M4 16v5h16v-5"/>',clip:'<path d="M20 11l-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/>',
check:'<path d="M5 12l4 4L19 6"/>',link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',scale:'<path d="M12 4v16M8 20h8M5 8h14"/><path d="M5 8l-3 6a3 3 0 006 0L5 8zM19 8l-3 6a3 3 0 006 0l-3-6z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',doc:'<path d="M14 3H5v18h14V8zM14 3v5h5M8 12h8m-8 4h6"/>',
search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/>',st_onsite:'<path d="M3 21V9.5L12 4l9 5.5V21"/><path d="M3 21h18"/><path d="M8 21v-6.5h8V21"/><path d="M8 17.5h8"/><path d="M10 10h4"/>',st_t1:'<path d="M13 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H11"/><path d="M13 3v5h5v3"/><path d="M8 12h6M8 16h3"/><path d="M19.2 13.8a1.6 1.6 0 0 1 2.3 2.3L16 21.6 13 22l.4-3z"/>',st_done:'<path d="M12 2.8 19.5 5.6v6c0 4.9-3.3 8.3-7.5 9.6-4.2-1.3-7.5-4.7-7.5-9.6v-6z"/><path d="m8.6 12.1 2.4 2.4 4.6-4.9"/>',wa:'<path d="M20.5 11.6a8.6 8.6 0 0 1-12.7 7.6L3.5 20.5l1.4-4.1a8.6 8.6 0 1 1 15.6-4.8z"/><path d="M9.2 8.4c.1 3.3 3 6.2 6.4 6.4l1-1.3-1.9-1.1-.9.8a4.1 4.1 0 0 1-2.4-2.4l.8-.9-1.1-1.9z"/>',edit:'<path d="M14 5l5 5M4 20l4-1L20 7a2.1 2.1 0 00-3-3L5 16z"/>',trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',close:'<path d="M6 6l12 12M6 18L18 6"/>',database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
palette:'<path d="M12 3a9 9 0 100 18c1.1 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H17a4 4 0 004-4c0-4.4-4-8.2-9-8.2z"/><circle cx="7.5" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="16.5" cy="11" r="1"/>',
settings:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',print:'<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7zM17 11h.1"/>',refresh:'<path d="M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3"/><path d="M18 4v4h-4M6 20v-4h4"/>',arrow:'<path d="M4 12h16m-6-6l6 6-6 6"/>',copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 012-2h9"/>',undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/>',bell:'<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 004 0"/>',moon:'<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',tablet:'<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M11 18h2"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 015.8 1c0 2-3 2-3 4m0 3h.1"/>',building:'<path d="M4 21V3h11v18m0-12h5v12M2 21h20M8 7h3m-3 4h3m-3 4h3"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',logout:'<path d="M10 4H5v16h5"/><path d="M15 8l4 4-4 4M19 12H9"/>'
};
const icon = (n,cls='') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n]||I.doc}</svg>`;
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Bulgar / Yunan belgesinden kopyalanan plakada harfler Kiril ya da Yunan olabilir ("Х 8123 КТ"): gözle Latin
   harflerle aynıdır ama bilgisayar için farklıdır; ülke bulunamaz, kayıtla eşleşmez. Bunlar Latin karşılığına
   çevrilir; görünmez karakterler (sıfır genişlikli boşluk vb.) silinir. */
const LOOKALIKE = {'А':'A','В':'B','Е':'E','К':'K','М':'M','Н':'H','О':'O','Р':'P','С':'C','Т':'T','У':'Y','Х':'X','І':'I','Ј':'J','Ѕ':'S','Α':'A','Β':'B','Ε':'E','Ζ':'Z','Η':'H','Ι':'I','Κ':'K','Μ':'M','Ν':'N','Ο':'O','Ρ':'P','Τ':'T','Υ':'Y','Χ':'X'};
const latinPlate = p => String(p??'').normalize('NFKC').replace(/[\u00AD\u200B-\u200D\u2060\uFEFF]/g,'').replace(/[\u0370-\u03FF\u0400-\u04FF]/g,c=>LOOKALIKE[c.toUpperCase()]||c);
const norm = p => latinPlate(p||'').toUpperCase().replace(/\u0130/g,'I').replace(/[\s.-]+/g,'');
const plateText = p => latinPlate(p||'').trim().toUpperCase().replace(/\s+/g,' ');
const uid = () => globalThis.crypto?.randomUUID?.() || ('id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const dateObj = s => new Date(s+'T12:00:00Z');
const iso = d => d.toISOString().slice(0,10);
const addDays = (s,n) => iso(new Date(dateObj(s).getTime()+n*DAY));
const validDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(dateObj(s)) && iso(dateObj(s))===s;
const weekday = s => dateObj(s).getUTCDay();
function localToday(at=new Date()){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(at));const x=t=>p.find(a=>a.type===t).value;return `${x('year')}-${x('month')}-${x('day')}`;}
const TODAY = localToday();
const WORK_TODAY = weekday(TODAY)===0?addDays(TODAY,-1):TODAY; /* Pazar günü raporlar son iş gününden açılır */
function weekInfo(s){let d=dateObj(s);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()+4-(d.getUTCDay()||7));const y=d.getUTCFullYear();return {year:y,week:Math.ceil((((d-new Date(Date.UTC(y,0,1)))/DAY)+1)/7)};}
function monday(y,w){const d=new Date(Date.UTC(y,0,4,12));d.setUTCDate(d.getUTCDate()-(d.getUTCDay()||7)+1+(w-1)*7);return iso(d);}
function lastWeeks(n){const thisMonday=monday(weekNow.year,weekNow.week);const out=[];for(let i=n-1;i>=0;i--){const mon=addDays(thisMonday,-7*i);const wi=weekInfo(mon);const ds=Array.from({length:6},(_,k)=>addDays(mon,k));const s=stats(state.visits.filter(v=>ds.includes(v.date)));out.push({year:wi.year,week:wi.week,total:s.total,done:s.done});}return out;}
const fmt = (s,opt={day:'numeric',month:'long'}) => new Intl.DateTimeFormat('tr-TR',{timeZone:'UTC',...opt}).format(dateObj(s));
const timeNow = () => new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());
const weekNow=weekInfo(TODAY);
let ui={page:'pano',year:weekNow.year,week:weekNow.week,day:(weekday(TODAY)>=1&&weekday(TODAY)<=6)?TODAY:'all',search:'',regSearch:'',collapsed:new Set(),demo:false};
let selectedIds=new Set();
let storageError='',toastTimer,realState, demoState=null, pendingVisit=null, confirmAction=null;
const emptyState = () => ({schemaVersion:1,revision:0,updatedAt:null,registry:[],visits:[]});
function cleanText(v,max=300){if(typeof v!=='string')throw new Error('Metin alanlar\u0131 ge\u00e7erli de\u011fil.');if(v.length>max)throw new Error('Bir metin alan\u0131 izin verilen uzunlu\u011fu a\u015f\u0131yor.');return v;}
function validateData(raw){
 if(!raw||raw.schemaVersion!==1||!Array.isArray(raw.registry)||!Array.isArray(raw.visits))throw new Error('Bu dosya ge\u00e7erli bir PCS yede\u011fi de\u011fil.');
 if(raw.registry.length>10000||raw.visits.length>100000)throw new Error('Yedekte desteklenen kay\u0131t s\u0131n\u0131r\u0131 a\u015f\u0131ld\u0131.');
 const seenP=new Set(),seenR=new Set(),seenV=new Set();
 const meta=r=>({plate:cleanText(r.plate,30),customer:cleanText(r.customer,150),declaration:cleanText(r.declaration||'',150),carrier:cleanText(r.carrier||'',150),registration:cleanText(r.registration||'',150)});
 const reg=raw.registry.map(r=>{const x={id:cleanText(r.id,100),...meta(r)};if(!x.id||!norm(x.plate)||!x.customer.trim()||seenR.has(x.id)||seenP.has(norm(x.plate)))throw new Error('Plaka kay\u0131tlar\u0131nda bo\u015f veya tekrarlanan kay\u0131t var.');seenR.add(x.id);seenP.add(norm(x.plate));return x;});
 const visits=raw.visits.map(r=>{const x={id:cleanText(r.id,100),...meta(r),date:cleanText(r.date,10),time:cleanText(r.time||'',5),note:cleanText(r.note||'',1000),onsite:r.onsite,t1:r.t1,done:r.done,createdAt:typeof r.createdAt==='string'?r.createdAt:'',...(feeAmt(r.fee_amount)!=null&&feeAmt(r.fee_amount)>=0&&feeAmt(r.fee_amount)<1e7?{fee_amount:Math.round(feeAmt(r.fee_amount)*100)/100,fee_currency:FEE_CUR.some(c=>c[0]===r.fee_currency)?r.fee_currency:'EUR'}:{}),...(Number.isInteger(r.kantar_kg)&&r.kantar_kg>0&&r.kantar_kg<1e6?{kantar_kg:r.kantar_kg}:{})};if(!x.id||seenV.has(x.id)||!norm(x.plate)||!x.customer.trim()||!validDate(x.date)||weekday(x.date)===0||[x.onsite,x.t1,x.done].some(b=>typeof b!=='boolean')||(x.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)))throw new Error('Geli\u015f kay\u0131tlar\u0131ndan biri ge\u00e7ersiz (tarih, durum veya kimlik).');seenV.add(x.id);return x;});
 return {schemaVersion:1,revision:Number.isSafeInteger(raw.revision)?raw.revision:0,updatedAt:typeof raw.updatedAt==='string'?raw.updatedAt:null,registry:reg,visits};
}
realState=emptyState();
let state=realState;
const weekStart = () => monday(ui.year,ui.week);
const dates = () => Array.from({length:6},(_,i)=>addDays(weekStart(),i));
const weekVisits = () => {const ds=dates();return state.visits.filter(v=>v.date>=ds[0]&&v.date<=ds[5]);};
const defaultDate = () => ui.day!=='all'?ui.day:(dates().includes(TODAY)?TODAY:weekStart());
const stats = a => ({total:a.length,onsite:a.filter(v=>v.onsite).length,t1:a.filter(v=>v.t1).length,done:a.filter(v=>v.done).length,pending:a.filter(v=>!v.done).length,percent:a.length?Math.round(a.filter(v=>v.done).length/a.length*100):0});
const matchPlate = p => state.registry.find(r=>norm(r.plate)===norm(p));
const searchMatch = (v,q) => !q || [v.plate,v.customer,v.carrier,v.declaration].some(x=>norm(x).includes(norm(q)));
function toast(text,error=false){clearTimeout(toastTimer);const el=document.getElementById('toast');el.textContent=text;el.className='show'+(error?' error':'');toastTimer=setTimeout(()=>el.className='',error?8500:3800);}
function button(action,label,ico='',cls=''){return `<button type="button" class="btn ${cls}" data-action="${action}">${ico?icon(ico):''}${label}</button>`;}
const sig2Icons={
 home:'<path d="M3 10l9-7 9 7M5 9v12h5v-6h4v6h5V9"/>',
 folder:'<path d="M3 7V5h7l2 3h9v12H3z"/><path d="M3 10h18l-2 10"/>',
 layers:'<path d="M3 7l9-5 9 5-9 5zM3 12l9 5 9-5M3 17l9 5 9-5"/>',
 cube:'<path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
 expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
 cog:'<path d="M9 3h6l1 3 3 1 2 5-2 5-3 1-1 3H9l-1-3-3-1-2-5 2-5 3-1z"/><circle cx="12" cy="12" r="3"/>',
 pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1116 0z"/><circle cx="12" cy="10" r="2.5"/>',
 people:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a6 6 0 0112 0v2M16 5a3 3 0 010 6M16 14a5 5 0 016 5"/>',
 warning:'<path d="M12 3 2.5 20h19z"/><path d="M12 9v5m0 3h.01"/>',
 circlecheck:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 pulse:'<path d="M2 13h5l3-8 4 14 3-6h5"/>'
};
function sig2Icon(n){return sig2Icons[n]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+sig2Icons[n]+'</svg>':icon(n);}
function sig2Nav(nav,pendingCount){
 const allowed=new Set(nav.map(x=>x[0])),overview=!kPanelHidden();
 const btn=(action,key,i,label,active=false,extra='')=>`<button type="button" class="nav-item${active?' active':''}" data-action="${action}" ${action==='nav'?'data-page':'data-v'}="${key}" title="${esc(label)}" ${active?'aria-current="page"':''}>${sig2Icon(i)}<span class="nav-text">${esc(label)}</span>${extra}</button>`;
 const route=(key,i,l)=>allowed.has(key)?btn('nav',key,i,l,ui.page===key,key==='pending'&&pendingCount?`<span class="nav-count">${pendingCount}</span>`:''):'';
 return btn('k-sig2-mode','pano','grid','Pano',ui.page==='pano'&&overview)+btn('k-sig2-mode','list','truck','Araçlar',ui.page==='pano'&&!overview)+route('shipping','doc','Nakliye')+route('registry','people','Plaka kayıtları')+route('reports','chart','Raporlar')+route('pending','layers','Operasyon')+(canEdit()&&!VIEW_TOKEN?btn('ncts-open','ncts','upload','NCTS'):'')+btn('saha-open','saha','pin','Araç takip')+route('data','database','Veri ve yedek')+route('settings','cog','Ayarlar');
}
function render(){
 if(!account){authScreen();return;}
 const focus=document.activeElement?.id;const sel=document.activeElement?.selectionStart;
 const pages={pano:['Pano','Ara\u00e7 operasyon panosu','Geli\u015fleri, evraklar\u0131 ve i\u015flem durumlar\u0131n\u0131 birlikte takip edin.'],pending:['Bekleyenler','Bekleyen araçlar','Tüm günlerden, henüz işlemleri bitmemiş araçlar; en uzun bekleyen en üstte.'],registry:['Plaka Kay\u0131tlar\u0131','Plaka kay\u0131tlar\u0131','Bir kez kaydedin; sonraki geli\u015flerde plaka ile bilgileri getirin.'],reports:['Raporlar','Operasyon raporlar\u0131','G\u00fcn\u00fcn ve haftan\u0131n operasyonunu say\u0131larla g\u00f6r\u00fcn.'],data:['Veri ve Yedek','Verileriniz, sizin kontrol\u00fcn\u00fczde','Ortak verileri ve yedek kopyalarını yönetin.'],settings:['Ayarlar','Ayarlar','Müşteri renklerini ve pano sıralamasını buradan yönetin.'],shipping:['Nakliye','Nakliye programı','Müşteri yüklerini araca atayın; Lade Liste ve CMR belgelerini hazırlayın.']};const p=pages[ui.page];const pendingCount=state.visits.filter(v=>!v.done).length;
 const nav=[['pano','grid','Pano'],['pending','clock','Bekleyenler'],['shipping','truck','Nakliye'],['registry','registry','Plaka Kay\u0131tlar\u0131'],['reports','chart','Raporlar'],['data','database','Veri ve Yedek'],['settings','settings','Ayarlar']].filter(([k])=>!VIEW_TOKEN||!['registry','data','settings','shipping'].includes(k)).filter(([k])=>k!=='shipping'||(role==='editor'&&window.PCSNK));if((VIEW_TOKEN&&['registry','data','settings'].includes(ui.page))||(ui.page==='shipping'&&!nav.some(n=>n[0]==='shipping')))ui.page='pano';
 const titleActions=ui.page==='pano'?button('export','Excel\u2019e aktar','download')+button('ruhsat-open','Ruhsattan ekle','doc')+(role==='editor'&&!VIEW_TOKEN?button('ncts-open','NCTS\u2019den al'+ncBadge(),'doc'):'')+button('add-visit','Ara\u00e7 ekle','plus','primary'):ui.page==='registry'?button('import-reg','Excel\u2019den al','upload')+button('add-reg','Yeni plaka kayd\u0131','plus','primary'):ui.page==='shipping'?window.PCSNK.actions():ui.page==='pending'||ui.page==='settings'?'':ui.page==='reports'?button('print','Yazd\u0131r','print')+button('export','Excel\u2019e aktar','download','primary'):button('backup','T\u00fcm verileri yedekle','download','primary');
 const K=isKule();
 document.getElementById('app').innerHTML=`<aside class="sidebar"><div class="brand">${K?(signatureV2On()?'<div class="brand-mark k-mark sig2-mark"><img src="signature-v2-assets/exact/pcs-logo-reference.webp" alt="PCS"></div>':signatureOn()?'<div class="brand-mark k-mark sig-mark"><img src="signature-assets/logo.webp" alt="PCS"></div>':'<div class="brand-mark k-mark" aria-hidden="true">PCS</div>'):'<div class="brand-mark"><img src="logo.svg" alt=""></div>'}<div class="brand-text"><div class="brand-name">PCS TRANS\u0130T</div><div class="brand-sub">YYS OPERASYON</div></div></div>${K?kPinButton():''}<div class="nav-label">\u00c7ALI\u015eMA ALANI</div><nav aria-label="Ana gezinme">${signatureV2On()?sig2Nav(nav,pendingCount):nav.map(([key,i,label])=>`<button type="button" title="${label}" data-action="nav" data-page="${key}" class="nav-item ${ui.page===key?'active':''}" ${ui.page===key?'aria-current="page"':''}>${icon(i)}<span class="nav-text">${label}</span>${key==='registry'?`<span class="nav-count">${state.registry.length}</span>`:key==='pending'&&pendingCount?`<span class="nav-count">${pendingCount}</span>`:''}</button>`).join('')}</nav><div class="sidebar-bottom"><div class="sidebar-user"><div class="avatar">OP</div><span>Operasyon masan\u0131z<small>Yetkili tesis y\u00f6netimi</small></span></div></div></aside><div class="shell"><header class="topbar"><div class="breadcrumb">${signatureV2On()?sig2Icon('home'):icon('building')}<span>Yetkili Tesis</span>${icon('chevron')}<strong>${signatureV2On()&&ui.page==='pano'?(kPanelHidden()?p[1]:'Pano'):p[0]}</strong></div>${K?kSearchButton():''}<div class="topbar-right"><span class="date-label">${fmt(TODAY,{day:'numeric',month:'long',year:'numeric'})}</span><span class="save-status"><i class="local-dot"></i>${ui.demo?'\u00d6rnek g\u00f6r\u00fcn\u00fcm':storageError?'Kay\u0131t uyar\u0131s\u0131':state.updatedAt?'Yerel kay\u0131t g\u00fcncel':'Yerel kay\u0131t'}</span><button type="button" class="demo-pill" data-action="toggle-demo">${ui.demo?'Ger\u00e7ek kay\u0131tlara d\u00f6n':'\u00d6rnek g\u00f6r\u00fcn\u00fcm'}</button></div></header><main id="main">${K?kHeading(p,titleActions):`<div class="heading"><div><div class="eyebrow">TES\u0130S OPERASYON Y\u00d6NET\u0130M\u0130</div><h1>${p[1]}</h1><p>${p[2]}</p></div><div class="actions">${titleActions}</div></div>`}${ui.demo?`<div class="demo-banner"><span><strong>\u00d6RNEK VER\u0130</strong>G\u00f6rd\u00fc\u011f\u00fcn\u00fcz m\u00fc\u015fteriler ve geli\u015fler kurgusald\u0131r. Ger\u00e7ek kay\u0131tlar\u0131n\u0131z etkilenmez.</span>${button('toggle-demo','\u00d6rnekten \u00e7\u0131k','','small')}</div>`:''}${storageError&&!ui.demo?`<div class="warning-banner">${esc(storageError)}</div>`:''}${!ui.demo?backupReminder():''}${ui.page==='pano'?panoView(titleActions):ui.page==='pending'?pendingView():ui.page==='registry'?registryView():ui.page==='reports'?reportsView():ui.page==='shipping'?window.PCSNK.view():ui.page==='settings'?settingsView():dataView()}${footer()}</main></div>`;
 onlineUI();sahaKonum();sahneBagla();plakaSigdir();
 if(focus && ['board-search','registry-search','wa-search','wa-tpl-single','wa-tpl-multi','quick-plate','set-q','sk-reg','sk-input'].includes(focus)){const input=document.getElementById(focus);input?.focus();if(sel!=null)input?.setSelectionRange(sel,sel);}
}
function periodPanel(){
 const ds=dates(),wv=weekVisits();const yearList=Array.from(new Set([...Array.from({length:16},(_,i)=>weekNow.year-10+i),ui.year,...state.visits.map(v=>weekInfo(v.date).year)])).sort((a,b)=>a-b);
 return `<section class="period-panel" aria-label="Hafta ve g\u00fcn se\u00e7imi"><div class="period-top"><div class="week-controls"><span class="calendar-icon">${icon('calendar')}</span><button type="button" class="icon-btn" data-action="prev-week" aria-label="\u00d6nceki hafta">${icon('left')}</button><select id="year-select" aria-label="Y\u0131l">${yearList.map(y=>`<option ${y===ui.year?'selected':''} value="${y}">${y}</option>`).join('')}</select><select id="week-select" class="week-select" aria-label="Hafta">${Array.from({length:weekInfo(`${ui.year}-12-28`).week},(_,i)=>`<option value="${i+1}" ${i+1===ui.week?'selected':''}>${i+1}. Hafta</option>`).join('')}</select><button type="button" class="icon-btn" data-action="next-week" aria-label="Sonraki hafta">${icon('chevron')}</button><span class="range-label">${fmt(ds[0])} \u2013 ${fmt(ds[5],{day:'numeric',month:'long',year:'numeric'})}</span></div><div class="period-tools">${button('this-week','Bu hafta','','text small')}<select id="day-select" aria-label="G\u00fcn se\u00e7"><option value="all">G\u00fcn se\u00e7: T\u00fcm hafta</option>${ds.map((d,i)=>`<option value="${d}" ${ui.day===d?'selected':''}>${DAYS[i]} \u00b7 ${fmt(d,{day:'2-digit',month:'2-digit'})}</option>`).join('')}</select></div></div><div class="day-tabs" role="group" aria-label="Se\u00e7ili haftan\u0131n g\u00fcnleri"><button type="button" data-action="day" data-date="all" class="day-tab ${ui.day==='all'?'active':''}" aria-pressed="${ui.day==='all'}"><div><strong>Haftan\u0131n tamam\u0131</strong><small>6 i\u015f g\u00fcn\u00fc</small></div><span class="tab-count">${wv.length}</span></button>${ds.map((d,i)=>`<button type="button" data-action="day" data-date="${d}" class="day-tab ${ui.day===d?'active':''}" aria-pressed="${ui.day===d}"><div><strong>${DAYS[i]}</strong><small>${fmt(d,{day:'2-digit',month:'short'})}</small></div><span class="tab-count">${wv.filter(v=>v.date===d).length}</span></button>`).join('')}</div></section>`;
}
function kpis(a,weekly=true){const s=stats(a);const items=[['Toplam ara\u00e7',s.total,'Kay\u0131tl\u0131 geli\u015f say\u0131s\u0131','truck','teal'],['Tesiste i\u015faretli',s.onsite,'TES\u0130STE kutusu i\u015faretli','building','amber'],['T1 yaz\u0131ld\u0131',s.t1,'T1 i\u015flemi i\u015faretli','doc','blue'],['\u0130\u015flemleri bitti',s.done,`%${s.percent} tamamlanma oran\u0131`,'check','green'],['Bekleyen i\u015flem',s.pending,'Hen\u00fcz tamamlanmayan','clock','']];return `<div class="section-label"><h2>${weekly?`${ui.week}. hafta toplamlar\u0131`:'Se\u00e7ili g\u00fcn\u00fcn toplamlar\u0131'}</h2><span>${weekly?'G\u00fcn ve arama filtresinden ba\u011f\u0131ms\u0131z':'Yaln\u0131zca se\u00e7ili tarihin geli\u015fleri'}</span></div><section class="kpi-grid" aria-label="${weekly?'Haftal\u0131k':'G\u00fcnl\u00fck'} \u00f6zet">${items.map(([label,n,note,i,color])=>`<div class="kpi ${color}"><div class="kpi-top"><span>${label}</span><span class="kpi-icon">${icon(i)}</span></div><div class="kpi-num">${n.toLocaleString('tr-TR')}</div><div class="kpi-note">${note}</div>${color==='green'?`<div class="kpi-progress"><span style="width:${s.percent}%"></span></div>`:''}</div>`).join('')}</section>`;}
/* Pano araç çubuğu tek satır: hızlı ekleme + eksik bilgiler + tablo/kart + arama. Gün başlığı (tarih, sayılar)
   hemen altında olduğu için ayrıca başlık, renk açıklaması ve günlük özet şeridi gösterilmez. Hızlı ekleme
   yetkisi olmayanlarda (görüntüleyici) başlık yerinde kalır.
   Kontrol Kulesi'nde genel bakış açıkken bu düğmeler (ve seçili günün düğmeleri) genel bakıştaki kontrol
   kartındadır: araç çubuğu ve tek gün görünümündeki gün başlığı gösterilmez (haftanın tamamında günler
   ayırt edilsin diye başlıklar kalır). Genel bakış gizlenirse araç çubuğu geri gelir. */
const missBtn=n=>`<button type="button" class="miss-btn${ui.missingOnly?' on':''}" data-action="missing-only" aria-pressed="${!!ui.missingOnly}" title="Beyannamesi, nakliyecisi veya ruhsatı eksik araçları göster">${icon('info')}Eksik bilgiler <b>${n}</b></button>`;
const viewSeg=()=>`<div class="view-seg" role="group" aria-label="Pano g\u00f6r\u00fcn\u00fcm\u00fc"><button type="button" data-action="view-mode" data-v="table" aria-pressed="${boardView()==='table'}">${icon('registry')}Tablo</button><button type="button" data-action="view-mode" data-v="cards" aria-pressed="${boardView()==='cards'}">${icon('grid')}Kartlar</button></div>`;
const boardSearch=()=>`<div class="search">${icon('search')}<input id="board-search" type="search" aria-label="Kay\u0131tlarda ara" placeholder="Plaka, m\u00fc\u015fteri veya nakliyeci ara... (t\u00fcm tarihlerde arar)" value="${esc(ui.search)}"></div>`;
function panoView(titleActions=''){const gq=ui.search.trim();if(gq)return (signatureV2On()?'<div class="sig2-actionbar"><div class="sig2-actions">'+titleActions+'</div></div>':'')+searchToolbar()+searchResultsSection(gq);const wv=weekVisits(),qa=quickAdd(),ctl=isKule()&&!kPanelHidden();const ds=ui.day==='all'?dates():[ui.day];const inDay=wv.filter(v=>(ui.day==='all'||v.date===ui.day)&&searchMatch(v,ui.search));const missCount=inDay.filter(isMissing).length;const lux=altinOn(),base=ui.missingOnly?inDay.filter(isMissing):inDay;const shown=lux&&ui.stFilter?base.filter(v=>stOf(v)===ui.stFilter):base;const pool=ds.flatMap(d=>sortRows(shown.filter(v=>v.date===d)));panelId=ui.selected&&state.visits.some(x=>x.id===ui.selected)?ui.selected:(pool.find(v=>v.date===TODAY)||pool[0])?.id||null;const sv=panelId?state.visits.find(x=>x.id===panelId):null,sahne=sahneAcik()&&!!sv;
 if(signatureV2On())return signatureV2Board({titleActions,wv,qa,ds,missCount,base,shown,pool,sv,sahne});
 return (isKule()?(kHeroOn()?'':kpis(wv))+kPanel(ctl?kControls(missCount):'')+(sahne?'':kSaha())+periodPanel()+(sahne?sahneHTML(sv,pool)+(signatureOn()?sonHareketler():''):sahneUygun()&&sv?`<button type="button" class="sahne-goster" data-action="sahne-goster">${icon('truck')}Sahneyi göster</button>`:''):periodPanel()+kpis(wv))+(!state.registry.length&&!state.visits.length?`<section class="empty-state"><div class="empty-icon">${icon('truck')}</div><h2>\u0130lk plaka kayd\u0131n\u0131zla ba\u015flay\u0131n</h2><p>M\u00fc\u015fteri, plaka, beyanname, nakliyeci ve ruhsat bilgilerini bir kez kaydedin. Panoda plaka se\u00e7ti\u011finizde bilgiler otomatik gelsin.</p><div class="actions">${button('add-reg','\u0130lk plakay\u0131 kaydet','plus','primary')}${button('import-reg','Excel\u2019den plaka al','upload')}</div></section>`:'')+`<div class="board-layout${sahne?' tek':''}"><div class="board-main">${ctl?'':`<div class="board-toolbar${qa?' has-qa':''}">${qa||`<div class="board-title"><h2>${ui.day==='all'?'Haftal\u0131k operasyon ak\u0131\u015f\u0131':`${DAYS[weekday(ui.day)-1]} operasyonu`}</h2><span class="badge">${ui.day==='all'?'6 G\u00dcN':'1 G\u00dcN'}</span></div>`}${missBtn(missCount)}${viewSeg()}${boardSearch()}<button type="button" class="icon-btn kb-btn" data-action="shortcuts" title="Klavye k\u0131sayollar\u0131 (?)" aria-label="Klavye k\u0131sayollar\u0131">${icon('help')}</button></div>`}${selectedIds.size?`<div class="bulk-bar"><strong>${selectedIds.size} araç seçili</strong>${button('bulk-onsite','Tesiste yap','','small')}${button('bulk-t1','T1 yazıldı yap','','small')}${button('bulk-done','İşlemler bitti yap','','small primary')}${button('bulk-next','Ertesi güne al','chevron','small carry-btn')}${button('bulk-clear','Seçimi temizle','','small text')}</div>`:''}${lux&&base.length?`<div class="lux-filtre">${stFilterBar(base)}${boardView()==='table'?custJump(shown):''}</div>`:''}${ds.map(d=>dayBlock(d,shown.filter(v=>v.date===d),wv.filter(v=>v.date===d),ctl&&ui.day!=='all')).join('')}</div>${sahne?'':sidePanel()}</div>`+(sahne?(signatureOn()?'':sonHareketler())+kSaha():'');
}
/* Signature V2: complete upper dashboard and the original compact list. Every action remains native.
   Overview, scene, hero and tools are separate device preferences; no shared setting is saved. */
function signatureV2Board({titleActions,wv,qa,ds,missCount,base,shown,pool,sv,sahne}){
 const tools=kGet(sig2Key('tools'))==='1',overview=!kPanelHidden(),heroActions=sig2HeroActions(),one=ui.day!=='all',dayLabel=one?fmt(ui.day,{weekday:'short',day:'numeric',month:'short'}):ui.week+'. hafta';
 const bulk=selectedIds.size?`<div class="bulk-bar"><strong>${selectedIds.size} araç seçili</strong>${button('bulk-onsite','Tesiste yap','','small')}${button('bulk-t1','T1 yazıldı','','small')}${button('bulk-done','İşlemler bitti yap','','small primary')}${button('bulk-next','Ertesi güne al','chevron','small carry-btn')}${button('bulk-clear','Seçimi temizle','','small text')}</div>`:'';
 const controls=`<div class="sig2-utility"><div class="sig2-tools-start"><button type="button" class="sig2-tool" data-action="k-sig2-tools" aria-expanded="${tools}" aria-controls="sig2-tools">${icon('calendar')}<span>${esc(dayLabel)}</span>${icon(tools?'up':'down')}</button><button type="button" class="sig2-tool" data-action="k-panel" aria-expanded="${!kPanelHidden()}">${icon('chart')} ${overview?'Genel bakışı gizle':'Genel bakış'}</button>${sahneUygun()&&sv&&!sahne?`<button type="button" class="sig2-tool" data-action="sahne-goster">${icon('truck')} Araç sahnesi</button>`:''}</div><div class="sig2-tools-end">${!heroActions&&boardView()==='table'?custJump(shown):''}</div></div>
 ${tools?`<section id="sig2-tools" class="sig2-tools-box" aria-label="Tarih ve pano araçları">${overview?'':periodPanel()}<div class="sig2-extra">${qa}${overview?'':kControls(missCount)}${one&&base.length?`<button type="button" class="btn small" data-action="copy-day" data-date="${esc(ui.day)}">${icon('copy')}Listeyi kopyala</button>`:''}<button type="button" class="icon-btn kb-btn" data-action="shortcuts" title="Klavye kısayolları" aria-label="Klavye kısayolları">${icon('help')}</button></div></section>`:''}`;
 const actionbar=`<div class="sig2-actionbar${heroActions?' sig2-filters-only':''}" aria-label="Operasyon işlemleri">${heroActions?'':'<div class="sig2-actions">'+(canEdit()&&!VIEW_TOKEN?button('k-sig2-save','Kaydet','check','sig2-save'):'')+titleActions+'</div>'}${base.length?stFilterBar(base):''}${heroActions&&boardView()==='table'?custJump(shown):''}</div>`;
 const compactDesktop=!overview&&innerWidth>=1100;
 const upper=overview?`<div class="sig2-upper">${kPanel(kControls(missCount))}<div class="sig2-period">${periodPanel()}</div>${sahne?sahneHTML(sv,pool):''}</div>${sonHareketler()}${actionbar}${controls}`:`${actionbar}${tools||!compactDesktop?controls:''}${sahne?sahneHTML(sv,pool):''}`;
 return `${upper}${!state.registry.length&&!state.visits.length?`<section class="empty-state"><div class="empty-icon">${icon('truck')}</div><h2>İlk plaka kaydınızla başlayın</h2><div class="actions">${button('add-reg','İlk plakayı kaydet','plus','primary')}${button('import-reg','Excel’den plaka al','upload')}</div></section>`:''}<div class="board-layout tek sig2-board"><div class="board-main">${bulk}${ds.map(d=>dayBlock(d,shown.filter(v=>v.date===d),wv.filter(v=>v.date===d),one)).join('')}</div></div>${!sahne&&sv&&ui.selected&&innerWidth<1100?sidePanel(false):''}${overview?'':sonHareketler()}${compactDesktop&&!tools?controls:''}${kSaha()}`;
}
function pendingView(){const all=state.visits.filter(v=>!v.done);
 if(!all.length)return `<div class="empty-state"><div class="empty-icon">${icon('check')}</div><h2>Bekleyen araç yok</h2><p>Tüm araçların işlemleri tamamlanmış görünüyor.</p></div>`;
 const age=d=>Math.max(0,Math.round((dateObj(TODAY)-dateObj(d))/DAY));const sinceMap=new Map();const since=v=>{if(sinceMap.has(v.id))return sinceMap.get(v.id);let c='';try{c=v.createdAt?new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul'}).format(new Date(v.createdAt)):'';}catch(_){}const r=validDate(c)&&c<v.date?c:v.date;sinceMap.set(v.id,r);return r;};const bucket=a=>a<=0?'b0':a<=2?'b1':a<=6?'b3':'b7';
 const B=[['','Tümü'],['b0','Bugün'],['b1','1–2 gün'],['b3','3–6 gün'],['b7','7+ gün']];const cnt={'':all.length};for(const v of all){const b=bucket(age(since(v)));cnt[b]=(cnt[b]||0)+1;}
 const f=ui.pendAge||'';const rows=all.filter(v=>!f||bucket(age(since(v)))===f);
 const map=new Map();for(const v of rows){const k=v.customer||'';if(!map.has(k))map.set(k,[]);map.get(k).push(v);}
 const groups=[...map.entries()].map(([k,l])=>[k,l.sort((a,b)=>since(a).localeCompare(since(b))||String(a.time||'').localeCompare(String(b.time||'')))]).sort((a,b)=>since(a[1][0]).localeCompare(since(b[1][0]))||custPriority(a[0])-custPriority(b[0])||a[0].localeCompare(b[0],'tr'));
 const closed=ui.pendClosed||(ui.pendClosed=new Set());const sev=a=>a>=7?'bad':a>=3?'warn':'ok';const ageTxt=a=>a<=0?'Bugün':a+' gün';
 const oldest=Math.max(...all.map(v=>age(since(v))));
 const chips=`<div class="pend-summary"><div class="reg-countries" role="group" aria-label="Bekleme süresine göre süz">${B.map(([k,l])=>`<button type="button" class="reg-cc pend-cc ${k||'all'}${f===k?' active':''}" data-action="pend-age" data-b="${k}" aria-pressed="${f===k}">${l} <b>${cnt[k]||0}</b></button>`).join('')}</div><span class="pend-note">${all.length} araç bekliyor · en eskisi <b>${ageTxt(oldest)}</b></span></div>`;
 const row=v=>{const a=age(since(v));return `<tr class="${v.t1?'row-t1':v.onsite?'row-onsite':''}${justChanged(v.id)?' just-changed':''}" data-row-id="${esc(v.id)}"><td class="pend-plate"><button type="button" class="plate-button" data-action="select-visit" data-id="${esc(v.id)}" title="Panoda göster">${plateHTML(v.plate,'sm',v.carrier)}</button></td><td class="pend-date">${fmt(since(v))}${v.time?`<small>${esc(v.time)}</small>`:''}</td><td><span class="age-badge ${sev(a)}">${ageTxt(a)}</span></td><td class="declaration">${v.declaration?esc(v.declaration):MISSING}</td><td class="pend-carrier" title="${esc(v.carrier)}">${esc(v.carrier)||DASH}</td><td class="pend-chips">${[['onsite','TESİSTE','Tesiste','amber'],['t1','T1 YAZILDI','T1','blue'],['done','İŞLEMLER BİTTİ','Bitti','green']].map(([k,l,short,color])=>{const cid=`chkp-${esc(v.id)}-${k}`;return `<input class="check-native" id="${cid}" type="checkbox" data-check="${k}" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} ${l}" ${v[k]?'checked':''}><label class="chk-toggle ${color}" for="${cid}">${stIcon(k)}${short}</label>`;}).join('')}</td><td class="actions-cell"><button type="button" class="icon-btn wa-btn" data-action="wa-send" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} bilgilerini WhatsApp ile gönder" title="WhatsApp ile gönder">${icon('wa')}</button><button type="button" class="icon-btn" data-action="edit-visit" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} gelişini düzenle">${icon('edit')}</button></td></tr>`;};
 const body=groups.map(([name,list])=>{const a=age(since(list[0]));return `<details class="reg-group pend-group" data-cust="${esc(name)}" ${closed.has(name)?'':'open'} style="--bc:${custColor(name)}"><summary><span class="reg-dot"></span><span class="reg-name">${esc(name||'MÜŞTERİSİZ')}</span><span class="reg-count">${list.length} araç</span><span class="age-badge ${sev(a)} pend-oldest">en eski ${ageTxt(a)}</span><span class="set-chev">${icon('down')}</span></summary><div class="reg-body"><table class="operations pend-table"><thead><tr><th>PLAKA</th><th>GELİŞ</th><th>BEKLEME</th><th>BEYANNAME</th><th>NAKLİYECİ</th><th>DURUM</th><th></th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div></details>`;}).join('');
 return chips+(rows.length?`<div class="reg-list">${body}</div>`:`<div class="empty-state"><div class="empty-icon">${icon('check')}</div><h2>Bu aralıkta bekleyen araç yok</h2><p>Başka bir bekleme süresi seçin.</p></div>`)+`<p class="help-note" style="margin-top:16px">İşlemi bitmemiş tüm araçlar, en uzun bekleyen müşteri en üstte olacak şekilde listelenir. "Bitti" işaretlenen araç listeden çıkar.</p>`;}
function backupReminder(){if(VIEW_TOKEN)return'';let last=null;try{last=localStorage.getItem(STORE+'.backupAt');}catch(e){}
 if(!state.visits.length&&!state.registry.length)return'';
 if(!last)return `<div class="warning-banner"><span><strong>YEDEK ALINMADI</strong>Bu cihazda hiç JSON yedeği indirilmemiş. Düzenli yedek almak verinizi güvence altına alır.</span>${button('backup','Şimdi yedekle','download','small')}</div>`;
 const days=Math.floor((Date.now()-new Date(last).getTime())/DAY);
 if(days>=14)return `<div class="warning-banner"><span><strong>YEDEK ESKİ</strong>Son yedek ${days} gün önce alındı.</span>${button('backup','Şimdi yedekle','download','small')}</div>`;
 return'';
}
function searchToolbar(){return `<div class="board-toolbar"><div class="board-title"><h2>${ui.search.trim()?'Arıyorsunuz':ui.day==='all'?'Haftalık operasyon akışı':`${DAYS[weekday(ui.day)-1]} operasyonu`}</h2>${ui.search.trim()?'':`<span class="badge">${ui.day==='all'?'6 GÜN':'1 GÜN'}</span>`}</div><div class="search">${icon('search')}<input id="board-search" type="search" aria-label="Kayıtlarda ara" placeholder="Plaka, müşteri veya nakliyeci ara... (tüm tarihlerde arar)" value="${esc(ui.search)}"></div><button type="button" class="icon-btn kb-btn" data-action="shortcuts" title="Klavye kısayolları (?)" aria-label="Klavye kısayolları">${icon('help')}</button></div>`;}
function searchResultsSection(q){const rows=state.visits.filter(v=>searchMatch(v,q)).slice().sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
 if(!rows.length)return `<div class="empty-state"><div class="empty-icon">${icon('search')}</div><h2>Sonuç bulunamadı</h2><p>“${esc(q)}” ile eşleşen bir kayıt yok.</p></div>`;
 return `<div class="notice">${icon('info')}<div>“${esc(q)}” için tüm tarihlerde <strong>${rows.length}</strong> sonuç bulundu, en yeni en üstte.</div></div><div class="table-scroll"><table class="operations pending-operations"><thead><tr><th>PLAKA</th><th>MÜŞTERİ</th><th>BEYANNAME</th><th>NAKLİYECİ</th><th>TARİH</th><th class="status-head">TESİSTE</th><th class="status-head">T1<br>YAZILDI</th><th class="status-head">İŞLEMLER<br>BİTTİ</th><th></th></tr></thead><tbody>${rows.map(v=>`<tr class="${v.done?'row-done':v.t1?'row-t1':v.onsite?'row-onsite':''}" data-row-id="${esc(v.id)}"><td class="info plate"><button type="button" class="plate-button" data-action="edit-visit" data-id="${esc(v.id)}" title="Gelişi düzenle">${plateHTML(v.plate,'sm',v.carrier)}</button></td><td class="info declaration"><button type="button" class="plate-button" data-action="customer-profile" data-name="${esc(v.customer)}" title="Müşteri geçmişini gör">${esc(v.customer)||DASH}</button></td><td class="info" title="${esc(v.declaration)}">${esc(v.declaration)||DASH}</td><td class="info" title="${esc(v.carrier)}">${esc(v.carrier)||DASH}</td><td class="info mono">${fmt(v.date)}</td>${[['onsite','TESİSTE','Tesiste','amber'],['t1','T1 YAZILDI','T1','blue'],['done','İŞLEMLER BİTTİ','Bitti','green']].map(([k,l,short,color])=>{const cid=`chks-${esc(v.id)}-${k}`;return `<td class="check-cell"><input class="check-native" id="${cid}" type="checkbox" data-check="${k}" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} ${l}" ${v[k]?'checked':''}><label class="chk-toggle ${color}" for="${cid}">${stIcon(k)}${short}</label></td>`;}).join('')}<td class="info actions-cell"><button type="button" class="icon-btn" data-action="edit-visit" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} gelişini düzenle">${icon('edit')}</button></td></tr>`).join('')}</tbody></table></div>`;}
function dayBlock(d,shown,all,bare){const st=stats(all),collapsed=!bare&&ui.collapsed.has(d);return `<section class="day-block${bare?' k-bare':''}" aria-label="${fmt(d,{weekday:'long',day:'numeric',month:'long'})}">${bare?`<div class="print-day">${DAYS[weekday(d)-1]} · ${fmt(d,{day:'numeric',month:'long',year:'numeric'})}</div>`:`<header class="day-header"><div class="day-name"><button type="button" class="icon-btn" data-action="collapse" data-date="${d}" aria-label="G\u00fcn blo\u011funu ${collapsed?'a\u00e7':'kapat'}" aria-expanded="${!collapsed}">${icon(collapsed?'chevron':'down')}</button><div class="day-date"><b>${d.slice(8)}</b><small>${fmt(d,{month:'short'})}</small></div><div><h3>${DAYS[weekday(d)-1]}${d===TODAY?' <span class="badge">BUG\u00dcN</span>':''}</h3><p>${fmt(d,{day:'numeric',month:'long',year:'numeric'})}</p></div></div><div class="day-header-right"><div class="day-stats"><span><b>${st.total}</b> ara\u00e7</span><span><b>${st.t1}</b> T1</span><span class="done-count"><b>${st.done}</b> tamamland\u0131</span></div>${orderReady()&&all.some(v=>v.sort_order!=null)?clearOrderBtn(d):''}${all.some(v=>!v.done)?carryBtn(d,all.filter(v=>!v.done).length):''}${all.length?`<button type="button" class="btn text small copy-day" data-action="copy-day" data-date="${d}" title="Günün listesini tablo olarak kopyalar; Excel'e veya maile yapıştırılabilir">${icon('copy')}Listeyi kopyala</button>`:''}<button type="button" class="btn text small" data-action="add-visit" data-date="${d}">${icon('plus')}Ara\u00e7 ekle</button></div></header>`}${collapsed?'':shown.length?(boardView()==='cards'?cardsView(shown):operationsTable(shown,all)):all.length&&ui.stFilter&&altinOn()?`<div class="empty-day st-empty">Bu durumda araç yok.<button type="button" data-action="st-filter" data-st="">Tümünü göster →</button></div>`:`<div class="empty-day">${all.length?'Araman\u0131za uygun kay\u0131t bulunamad\u0131.':'Bu g\u00fcn i\u00e7in hen\u00fcz ara\u00e7 kayd\u0131 yok.'}${!all.length?`<button type="button" data-action="add-visit" data-date="${d}">\u0130lk arac\u0131 ekle \u2192</button>`:''}</div>`}</section>`;}
I.up='<path d="m6 15 6-6 6 6"/>';
I.chat='<path d="M21 12a8.5 8.5 0 0 1-12.2 7.6L3.5 21l1.4-4.8A8.5 8.5 0 1 1 21 12Z"/><path d="M8.5 11h7M8.5 14.5h4"/>';
I.send='<path d="m21.5 2.5-19 8 7.5 3 3 7.5Z"/><path d="m10 13.5 6-6"/>';
const orderReady=()=>state.visits.length>0&&'sort_order' in state.visits[0];
/* Durum sıralaması: her müşterinin araçları içinde hangi durumun üstte duracağı. Ayar boşsa eski kural (biten, tesiste+T1, tesiste ya da T1, diğer);
   "done,onsite,t1" gibi bir liste varsa sırayla biten → tesiste → T1 işaretli → gelecek/diğer (listede olmayanlar sona eklenir). */
const ST_KEYS=['done','onsite','t1','waiting'],ST_TXT={done:'Biten',onsite:'Tesiste',t1:'T1 işaretli',waiting:'Gelecek / diğer'};
function statusOrder(v=appearance.statusOrder){const l=String(v||'').split(',').filter((k,i,a)=>ST_KEYS.includes(k)&&a.indexOf(k)===i);return l.length?[...l,...ST_KEYS.filter(k=>!l.includes(k))]:null;}
function statusTier(v){const o=statusOrder();if(!o)return v.done?0:(v.onsite&&v.t1)?1:(v.onsite||v.t1)?2:3;
 const has={done:!!v.done,onsite:!!v.onsite&&!v.done,t1:!!v.t1&&!v.done,waiting:true};for(let i=0;i<o.length;i++)if(has[o[i]])return i;return 3;}
let custPriorityList=[{match:'ETL LOJ - ERVİN',color:'#2dd4bf'},{match:'ETL LOJ - KAAN',color:'#a78bfa'},{match:'LİN LOJ',color:'#f472b6'},{match:'BULTRANS',color:'#818cf8'},{match:'PLASTNAK',color:'#22d3ee'},{match:'TORNADO',color:'#facc15'},{match:'BBL',color:'#fb7185'}];
function custPriority(name){const c=String(name||'').toLocaleUpperCase('tr-TR');const i=custPriorityList.findIndex(e=>e.match&&c.includes(String(e.match).toLocaleUpperCase('tr-TR')));return i<0?Infinity:i;}
/* Müşteri rengi: Ayarlar'da seçilen renk varsa o; yoksa her müşteriye kendiliğinden ayrı bir renk. Renk addan çıkar;
   aynı rengi alan olursa sıradaki boş renge kayar (ilk kaydı eski olan önce), yeni müşteri eskilerin rengini değiştirmez. */
const OTO_RENK=['#f97316','#ec4899','#84cc16','#d946ef','#06b6d4','#f59e0b','#6366f1','#14b8a6','#f43f5e','#c08457','#0ea5e9','#9333ea','#65a30d','#be185d','#fdba74','#0f766e','#f0abfc','#93c5fd','#86efac','#b45309','#fda4af','#64748b','#3b82f6','#22c55e','#ef4444','#eab308','#a855f7','#10b981'];
let otoHarita=null;
function renkSirasi(name){let h=0;for(let i=0;i<name.length;i++)h=(h*31+name.charCodeAt(i))>>>0;return h;}
function otoRenkler(){if(otoHarita)return otoHarita;
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),fark=(a,b)=>Math.hypot(...rgb(a).map((n,i)=>n-rgb(b)[i]));
 const secili=custPriorityList.filter(e=>e.match&&e.color).map(e=>e.color);
 // seçili renklerden ve birbirinden gözle ayrılanlar; çok renk seçilmişse ayrım gevşetilir
 let palet=[];for(const esik of [60,35,0]){palet=[];for(const c of OTO_RENK)if([...secili,...palet].every(x=>fark(c,x)>=esik))palet.push(c);if(palet.length>=8)break;}
 const ilk=new Map(),ekle=(k,t)=>{if(k&&custPriority(k)===Infinity&&(!ilk.has(k)||t<ilk.get(k)))ilk.set(k,t);};
 for(const v of state.visits)ekle(v.customer,String(v.createdAt||v.date||''));
 for(const r of state.registry)ekle(r.customer,'9999');
 const dolu=new Set(),m=new Map();
 for(const k of [...ilk.keys()].sort((a,b)=>ilk.get(a)<ilk.get(b)?-1:ilk.get(a)>ilk.get(b)?1:a.localeCompare(b,'tr'))){
  if(dolu.size===palet.length)dolu.clear();let i=renkSirasi(k)%palet.length;while(dolu.has(i))i=(i+1)%palet.length;dolu.add(i);m.set(k,palet[i]);}
 queueMicrotask(()=>{otoHarita=null;});   // aynı çizim içinde bir kez hesaplanır
 return otoHarita=m;}
function custColor(name){const i=custPriority(name);if(i!==Infinity)return custPriorityList[i].color||'#5eead4';return name?otoRenkler().get(name)||OTO_RENK[renkSirasi(name)%OTO_RENK.length]:'#5eead4';}
function sortRows(rows){
 const so=v=>v.sort_order==null?Infinity:v.sort_order;
 const block={};for(const v of rows){const k=v.customer||'',c=String(v.createdAt||'');if(!(k in block)||c<block[k])block[k]=c;}
 const auto=(a,b)=>{const ka=a.customer||'',kb=b.customer||'',ba=block[ka]||'',bb=block[kb]||'',pa=custPriority(ka),pb=custPriority(kb);
  return (!a.customer)-(!b.customer)||(pa-pb)||(ba<bb?-1:ba>bb?1:0)||(ka!==kb?ka.localeCompare(kb,'tr'):0)||statusTier(a)-statusTier(b)||(a.time||'99:99').localeCompare(b.time||'99:99')||a.createdAt.localeCompare(b.createdAt);};
 /* Elle sıra varken sırası olmayan (yeni eklenen) araç, müşterisinin elle sıralı araçlarının hemen arkasına girer; sona atılırsa
    aynı müşterinin başlığı tabloda ikinci kez açılırdı. Hiç elle sıralı aracı olmayan müşteri sona, kendi içinde otomatik sırayla gider. */
 const last={};for(const v of rows)if(v.sort_order!=null){const k=v.customer||'';if(!(k in last)||v.sort_order>last[k])last[k]=v.sort_order;}
 const key=v=>v.sort_order!=null?v.sort_order:(v.customer||'') in last?last[v.customer||'']+0.5:Infinity;
 return rows.slice().sort((a,b)=>key(a)===key(b)?auto(a,b):key(a)-key(b));
}
function moveButtons(v){return `<button type="button" class="icon-btn" data-action="move-up" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} yukar\u0131 ta\u015f\u0131" title="Yukar\u0131 ta\u015f\u0131">${icon('up')}</button><button type="button" class="icon-btn" data-action="move-down" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} a\u015fa\u011f\u0131 ta\u015f\u0131" title="A\u015fa\u011f\u0131 ta\u015f\u0131">${icon('down')}</button>`;}/* Siyah & Altın tablosu: duruma göre süzgeç, müşteri başlığında özet */
function stOf(v){return v.done?'done':v.t1?'t1':v.onsite?'onsite':'wait';}
function stFilterBar(list){const c={'':list.length},f=ui.stFilter||'';for(const v of list){const k=stOf(v);c[k]=(c[k]||0)+1;}
 return `<div class="st-filter" role="group" aria-label="Duruma göre süz">${[['','Tümü'],['wait','Gelecek'],['onsite','Tesiste'],['t1','T1 yazıldı'],['done','Bitti']].map(([k,l])=>`<button type="button" class="st-chip st-${k||'all'}" data-action="st-filter" data-st="${k}" aria-pressed="${f===k}"><i></i>${l}<b>${c[k]||0}</b></button>`).join('')}</div>`;}
function custSums(rows){const m={};for(const v of rows){const k=v.customer||'',g=m[k]||(m[k]={n:0,done:0,kg:0});g.n++;if(v.done)g.done++;const y=kantarCol&&yukOf(v);if(y&&y.yuk>0)g.kg+=y.yuk;}return m;}
function monogram(name){const w=String(name||'').split(/\s[-–]\s/).pop().trim().split(/\s+/).filter(Boolean);return ((w.length>1?w[0][0]+w[1][0]:(w[0]||'?').slice(0,2))).toLocaleUpperCase('tr-TR');}
function eksikAlan(v,ad){const warn=signatureV2On()?sig2Icon('warning'):'';return canEdit()&&!VIEW_TOKEN?`<button type="button" class="miss-fill" data-action="edit-visit" data-id="${esc(v.id)}" title="Yazmak için tıklayın">${warn}${ad} eksik</button>`:`<span class="miss-fill">${warn}${ad} eksik</span>`;}
function operationRow(v,i,lux){const bc=custColor(v.customer),ed=canEdit()&&!VIEW_TOKEN,weight=weightCell(v);
 const hucre=[['onsite','TESİSTE','Tesiste','amber'],['t1','T1 YAZILDI','T1','blue'],['done','İŞLEMLER BİTTİ','Bitti','green']].map(([k,l,short,color])=>{const cid=`chk-${esc(v.id)}-${k}`;return `<td class="check-cell"><input class="check-native" id="${cid}" type="checkbox" data-check="${k}" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} ${v.date} ${l}" ${v[k]?'checked':''}><label class="chk-toggle ${color}" for="${cid}">${stIcon(k)}${short}</label></td>`;}).join('');
 return `<tr class="${v.done?'row-done':v.t1?'row-t1':v.onsite?'row-onsite':''}${isLong(v)?' row-long':''}${v.id===panelId?' is-selected':''}${justChanged(v.id)?' just-changed':''}" style="--bc:${bc}" data-row-id="${esc(v.id)}"${orderReady()?' draggable="true"':''}><td class="num"><input type="checkbox" class="row-select" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} satırını seç" ${selectedIds.has(v.id)?'checked':''}><span>${String(i+1).padStart(2,'0')}</span></td>${hucre}<td class="info declaration" title="${esc(v.declaration)}">${v.declaration?esc(v.declaration):lux?eksikAlan(v,'Beyanname'):MISSING}</td><td class="info plate">${lux?'<div class="pl-wrap">':''}<button type="button" class="plate-button" data-action="select-visit" data-id="${esc(v.id)}" title="Araç bilgilerini göster">${plateHTML(v.plate,'sm',v.carrier)}</button>${exitBadge(v)}${waitBadge(v)}${lux?'</div>':''}</td><td class="info carrier" title="${esc(v.carrier)}">${!v.carrier&&lux?eksikAlan(v,'Nakliyeci'):missOr(v.carrier)}</td><td class="info${lux?' load-cell':''}" title="${esc(kgText(v.registration))}">${signatureV2On()&&kgNum(v.registration)?`<span class="sig2-weight">${icon('scale')}${weight}</span>`:weight}</td><td class="info actions-cell"><button type="button" class="icon-btn wa-btn" data-action="wa-send" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} bilgilerini WhatsApp ile gönder" title="WhatsApp ile müşteriye gönder">${icon('wa')}</button>${lux&&ed?`<button type="button" class="icon-btn edit-btn" data-action="edit-visit" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} gelişini düzenle" title="Düzenle">${icon('edit')}</button>`:''}<button type="button" class="icon-btn danger" data-action="delete-visit" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} gelişini sil">${icon('trash')}</button></td></tr>`;}
function musteriDugmeleri(k,date){return `${k&&canEdit()&&!VIEW_TOKEN?`<button type="button" class="wa-head clink-head" data-action="clink-open" data-name="${esc(k)}" title="Müşteriye özel giriş-çıkış linki" aria-label="${esc(k)} müşteri linki">${icon('link')}</button>`:''}${k?`<button type="button" class="wa-head" data-action="wa-customer" data-name="${esc(k)}" data-date="${esc(date)}" title="Bu müşterinin bu günkü tüm araçlarını WhatsApp ile gönder">${icon('wa')}WhatsApp</button>`:''}`;}
/* Siyah & Altın: her müşteri ayrı bir panelde (özet, küçük tır, linki, WhatsApp, araç ekleme, daraltma) */
function custPanel(g,hepsi,tablo){const k=g.k,bc=custColor(k),date=g.rows[0][0].date,mine=hepsi.filter(v=>(v.customer||'')===k),sum=custSums(mine)[k]||{n:0,done:0,kg:0};
 const say=f=>mine.filter(v=>!v.done&&f(v)).length,cipler=[['t1',say(v=>v.t1),'T1'],['onsite',say(v=>!v.t1&&v.onsite),'tesiste'],['wait',say(v=>!v.t1&&!v.onsite),'gelecek']].filter(c=>c[1]).map(([c,n,l])=>`<span class="cp-cip ${c}"><i></i>${n} ${l}</span>`).join('');
 const key=date+'|'+k,kapali=!!ui.custClosed?.has(key);
 const picture=signatureV2On()?sig2CustomerPhoto(k,bc):`<img class="cp-kamyon" data-kamyon data-renk="${bc}" data-ad="${esc(k)}" alt="">`;
 return `<section class="cust-panel${kapali?' kapali':''}" data-cust="${esc(k)}" style="--bc:${bc}"><div class="block-head-bar cp-head" style="--bc:${bc}"><span class="bh-mono" aria-hidden="true">${esc(monogram(k))}</span><span class="bh-title"><button type="button" class="block-head-name" data-action="customer-profile" data-name="${esc(k)}">${esc(k||'MÜŞTERİSİZ')}</button><span class="bh-sub"><span class="block-head-count">${sum.n} araç</span><span class="bh-stats">${sum.done} tamamlandı${sum.kg>0?` · ${(sum.kg/1000).toLocaleString('tr-TR',{maximumFractionDigits:1})} ton yük`:''}</span>${cipler}</span></span>${picture}<span class="bh-prog" aria-hidden="true"><b>${sum.done}/${sum.n}</b><i><u style="width:${Math.round(sum.done/(sum.n||1)*100)}%"></u></i></span>${musteriDugmeleri(k,date)}${canEdit()&&!VIEW_TOKEN?`<button type="button" class="cp-add" data-action="cust-add" data-name="${esc(k)}" data-date="${esc(date)}">${icon('plus')}Araç</button>`:''}<button type="button" class="icon-btn cp-toggle" data-action="cust-toggle" data-key="${esc(key)}" aria-expanded="${!kapali}" aria-label="${esc(k)} panelini ${kapali?'aç':'kapat'}">${icon(kapali?'chevron':'down')}</button></div>${tablo}</section>`;}
/* Three optimized local photographs. Colour selection follows the existing customer colour, never a hard-coded customer list. */
function sig2CustomerPhoto(name,color){
 const hex=/^#[0-9a-f]{6}$/i.test(color)?color:'#3867c6',r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
 const hue=d?((max===r?(g-b)/d:max===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:220;
 const variant=hue>=100&&hue<200?'teal':hue>=245&&hue<330?'violet':'blue';
 const label=String(name||'PCS').split(/\s[-–]\s/)[0].trim(),key=norm(name);
 const exact=/BULTRANS/.test(key)?'bultrans':/PLASTNAK/.test(key)?'plastnak':/ETLLOJ/.test(key)?'etl':'';
 return `<span class="sig2-photo ${variant}${exact?' exact-'+exact:''}" aria-hidden="true">${exact?'':`<span>${esc(label||'PCS')}</span>`}</span>`;
}
function operationsTable(rows,all){const lux=altinOn(),sorted=sortRows(rows);const headers=['#','TESİSTE','T1<br>YAZILDI','İŞLEMLER<br>BİTTİ','BEYANNAME','PLAKA','NAKLİYECİ',kantarCol?'RUHSAT / YÜK':'RUHSAT',''];
 const cols=lux?['no','st','st','st','bey','plate','car','load','act'].map(c=>`<col class="c-${c}">`).join(''):headers.map(()=>'<col>').join('');
 const thead=lux?`<th scope="col">#</th><th scope="colgroup" colspan="3" class="status-head">İşlem akışı</th><th scope="col">Beyanname</th><th scope="col">Plaka</th><th scope="col">Nakliyeci</th><th scope="col" class="load-cell">${headers[7]}</th><th scope="col" aria-label="İşlemler"></th>`:headers.map((h,i)=>`<th scope="col" class="${i>=1&&i<=3?'status-head':''}">${h}</th>`).join('');
 const tablo=body=>`<div class="table-scroll"><table class="operations${kantarCol?' has-kg':''}${lux?' premium':''}"><colgroup>${cols}</colgroup><thead><tr>${thead}</tr></thead><tbody>${body}</tbody></table></div>`;
 if(lux){const gruplar=[];sorted.forEach((v,i)=>{const k=v.customer||'';let g=gruplar[gruplar.length-1];if(!g||g.k!==k){g={k,rows:[]};gruplar.push(g);}g.rows.push([v,i]);});
  return gruplar.map(g=>custPanel(g,all||rows,tablo(g.rows.map(([v,i])=>operationRow(v,i,true)).join('')))).join('');}
 const counts={};sorted.forEach(v=>{const k=v.customer||'';counts[k]=(counts[k]||0)+1;});
 return tablo(sorted.map((v,i,arr)=>{const newBlock=i===0||(arr[i-1].customer||'')!==(v.customer||'');const bc=custColor(v.customer);
  const head=newBlock?`<tr class="block-head-row" aria-hidden="true"><td colspan="${headers.length}"><div class="block-head-bar" style="--bc:${bc}"><button type="button" class="block-head-name" data-action="customer-profile" data-name="${esc(v.customer)}">${esc(v.customer||'MÜŞTERİSİZ')}</button><span class="block-head-count">${counts[v.customer||'']} araç</span>${musteriDugmeleri(v.customer||'',v.date)}</div></td></tr>`:'';
  return head+operationRow(v,i,false);}).join(''));}
/* ---------- Siyah & Altın, geniş ekran: yan kartın yerine seçili araç sahnesi (3B tır sahne.js'te) ---------- */
function sahneUygun(){return altinOn()&&window.innerWidth>=1100;}
const sahneKey=()=>signatureV2On()?sig2Key('scene'):STORE+'.sahne';
function sahneAcik(){const v=kGet(sahneKey());return sahneUygun()&&(signatureV2On()?(v==null?innerWidth>=1440&&!kPanelHidden():v==='acik'):v!=='gizli');}
/* sahne ekranda tam görünmüyorsa oraya kaydırır */
function sahneyeGit(){const s=document.querySelector('.sahne');if(!s)return;const r=s.getBoundingClientRect();if(r.top>=60&&r.bottom<=window.innerHeight)return;s.scrollIntoView({block:'start',behavior:'smooth'});}
function kisaAd(n){return String(n||'Müşterisiz').split(/\s[-–]\s/).pop();}
function custJump(rows){const m=new Map();for(const v of sortRows(rows)){const k=v.customer||'';m.set(k,(m.get(k)||0)+1);}
 return m.size>1?`<div class="cust-jump" role="group" aria-label="Müşteriye git">${[...m].map(([k,n])=>`<button type="button" data-action="cust-jump" data-name="${esc(k)}" style="--bc:${custColor(k)}"><i></i>${esc(kisaAd(k))}<b>${n}</b></button>`).join('')}</div>`:'';}
/* T1 saati kayıtta tutulmaz; işlem geçmişinden okunur ve gelince sahnedeki adıma yazılır */
var t1Zamanlar=new Map();
function t1Zamani(v){if(!v.t1||VIEW_TOKEN||!account)return null;const key=actStamp(v);let c=t1Zamanlar.get(v.id);
 if(!c||c.key!==key){c={key,at:null};t1Zamanlar.set(v.id,c);
  (async()=>{try{const {data,error}=await client.rpc('visit_history',{p_visit_id:v.id});if(error||!Array.isArray(data)||t1Zamanlar.get(v.id)!==c)return;
   const l=data.filter(x=>x&&x.action==='t1_on').sort((a,b)=>new Date(b.at)-new Date(a.at))[0];if(!l)return;c.at=l.at;
   const el=panelId===v.id&&document.querySelector('.sahne-adim.t1 small');if(el)el.textContent=tsTime(l.at);}catch(_){}})();}
 return c.at;}
const sig2ModelOn=()=>kGet(sig2Key('model'))==='3d';
const SIG2_ANGLES=[['side','Yan görünüm','showroom-wide'],['rear','Arka görünüm','showroom-rear'],['front','Ön görünüm','showroom-front'],['road','Yol görünümü','road-pcs'],['interior','Kabin görünümü','showroom-interior']];
function sig2Gallery(v){
 const angle=SIG2_ANGLES.find(x=>x[0]===ui.sig2Angle)||SIG2_ANGLES[0],bul=/BULTRANS/.test(norm(v.customer)),active=angle[0],model=sig2ModelOn();
 const photo=active==='side'&&bul?'showroom-bultrans':active==='road'&&bul?'road-bultrans':active==='road'&&/PLASTNAK/.test(norm(v.customer))?'road-plastnak':active==='road'&&/ETLLOJ/.test(norm(v.customer))?'road-etl':angle[2];
 const exact=photo==='showroom-bultrans',neutral=active==='side'&&!bul;
 const src=n=>'signature-v2-assets/exact/'+n+'.webp';
 return `<div class="sig2-photo-stage${model?' is-model':''}"><div class="sig2-scene-frame${active==='side'?' wide-scene':''}${exact?' exact-scene':''}${neutral?' neutral-scene':''}"><img class="sig2-scene-photo" src="${src(photo)}" alt="${esc(v.customer||'PCS')} · Temsili ${esc(angle[1].toLocaleLowerCase('tr-TR'))}">${neutral?`<i class="sig2-trailer-tint" aria-hidden="true"></i><span class="sig2-trailer-name">${esc(v.customer||'PCS')}</span>`:''}</div></div>
 ${model?'<span class="sig2-3d-status" role="status">3B hazırlanıyor…</span>':''}<div class="sig2-gallery" role="group" aria-label="Araç görünümleri"><button type="button" class="sig2-gallery-arrow" data-action="k-sig2-angle-step" data-v="-1" aria-label="Önceki görünüm">${icon('left')}</button><div class="sig2-thumbs">${SIG2_ANGLES.map(([k,l,n])=>`<button type="button" data-action="k-sig2-angle" data-v="${k}" aria-pressed="${!model&&k===active}" aria-label="${l}" title="${l}"><img src="${src(k==='side'&&bul?'showroom-bultrans':n)}" alt=""></button>`).join('')}</div><button type="button" class="sig2-gallery-arrow" data-action="k-sig2-angle-step" data-v="1" aria-label="Sonraki görünüm">${icon('chevron')}</button><button type="button" class="sig2-model-toggle" data-action="k-sig2-model" aria-pressed="${model}" title="Canlı 3B araç modeline geç veya fotoğrafı göster">${sig2Icon('cube')}<span>3D görünüm</span><i></i></button><button type="button" class="sig2-gallery-arrow" data-action="k-sig2-fullscreen" aria-label="Tam ekran">${sig2Icon('expand')}</button></div>`;
}
function sahneHTML(v,pool){const ed=canEdit()&&!VIEW_TOKEN,bc=custColor(v.customer),i=pool.findIndex(x=>x.id===v.id),n=pool.length;
 const komsu=d=>n?pool[i<0?0:(i+d+n)%n].id:v.id;
 const adimlar=[['onsite','Tesiste',v.onsite_at],['t1','T1 yazıldı',t1Zamani(v)],['done','İşlemler bitti',v.done_at]];
 const sira=adimlar.find(([k])=>!v[k]);
 const akis=adimlar.map(([k,l,at])=>{const cid=`side-${esc(v.id)}-${k}`,on=!!v[k];return `<input class="check-native" id="${cid}" type="checkbox" data-check="${k}" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} ${l}" ${on?'checked':''}${ed?'':' disabled'}><label class="sahne-adim ${k}${signatureV2On()&&sira?.[0]===k?' next':''}" for="${cid}"><i>${stIcon(k,true)}</i><span><b>${l}</b><small>${on?(at?esc(tsTime(at)):'✓'):'bekliyor'}</small></span></label>`;}).join('')
  +`<div class="sahne-adim exit${v.exit_at?' on':''}"><i>${icon('left')}</i><span><b>Çıkış</b><small>${v.exit_at?esc(tsTime(v.exit_at)):'—'}</small></span></div>`;
 const cta=!ed?'':sira?`<label class="sahne-cta ${sira[0]}" for="side-${esc(v.id)}-${sira[0]}">${stIcon(sira[0],true)}${sira[0]==='onsite'?'Tesise geldi':sira[1]}</label>`:`<span class="sahne-cta bitti">${stIcon('done',true)}İşlemler tamamlandı</span>`;
 const durum=v.exit_at?`Çıktı · ${tsTime(v.exit_at)}`:v.done?'İşlemler bitti':v.onsite?(v.onsite_at?`Tesiste · ${waitText(waitHours(v))}`:'Tesiste'):'Henüz gelmedi';
 const bilgi=[['Beyanname',v.declaration?esc(v.declaration):MISSING],['Nakliyeci',esc(v.carrier)||DASH],['Geliş',`${fmt(v.date)}${v.time?' · '+esc(v.time):''}`]];
 if(v.mrn)bilgi.push(['MRN',esc(v.mrn)]);if(v.seal_no)bilgi.push(['Mühür',esc(v.seal_no)]);
 return `<section class="sahne${signatureV2On()?' sig2-scene'+(sig2ModelOn()?' sig2-live-model':' sig2-photo-mode'):''}" aria-label="Seçili araç sahnesi" style="--bc:${bc}">${signatureV2On()&&sig2ModelOn()?'<div class="sig2-showroom-brand" aria-hidden="true"><b>PCS</b><span>LOJİSTİK OPERASYON</span></div>':''}<div class="sahne-yer" id="sahne-yer" aria-hidden="true"></div>${signatureV2On()?sig2Gallery(v):''}
  <div class="sahne-sol"><div class="sahne-ust"><span>Seçili araç</span><em>${i<0?'—':i+1} / ${n}</em><button type="button" data-action="sahne-prev" data-id="${esc(komsu(-1))}" aria-label="Önceki araç">${icon('left')}</button><button type="button" data-action="sahne-next" data-id="${esc(komsu(1))}" aria-label="Sonraki araç">${icon('chevron')}</button></div>
  <button type="button" class="sahne-musteri" data-action="customer-profile" data-name="${esc(v.customer)}">${esc(v.customer)||'Müşterisiz'}</button><div class="sahne-plaka">${plateHTML(v.plate,'lg',v.carrier)}</div>
  <dl class="sahne-bilgi">${bilgi.map(([k,x])=>`${signatureV2On()?`<div class="sig2-fact">${sig2Icon(k==='Geliş'?'calendar':k==='Nakliyeci'?'truck':'doc')}<div><dt>${k}</dt><dd>${x}</dd></div></div>`:`<div><dt>${k}</dt><dd>${x}</dd></div>`}`).join('')}</dl>${kantarBlock(v)||`<div class="sahne-ruhsat"><span>Ruhsat</span><b>${esc(kgText(v.registration))||DASH}</b></div>`}</div>
  <aside class="sahne-sag"><h3>İşlem akışı</h3><div class="sahne-akis">${akis}</div>${cta}<div class="sahne-dugmeler"><button type="button" class="wa" data-action="wa-send" data-id="${esc(v.id)}">${icon('wa')}WhatsApp</button>${ed?`<button type="button" data-action="edit-visit" data-id="${esc(v.id)}">${icon('edit')}Düzenle</button>`:''}</div>
  <div class="sahne-diger"><button type="button" data-action="customer-profile" data-name="${esc(v.customer)}">Müşteri geçmişi</button><button type="button" data-action="copy-visit" data-id="${esc(v.id)}">Bilgileri kopyala</button>${v.mrn?`<button type="button" data-action="wa-mrn" data-id="${esc(v.id)}">MRN mesajı</button>`:''}</div></aside>
  <div class="sahne-durum${isLong(v)?' long':''}">${esc(durum)}</div><button type="button" class="sahne-gizle" data-action="sahne-gizle">Sahneyi gizle</button></section>`;}
function sonHareketler(){return state.visits.length?`<section class="side-card son-hareket" aria-label="Son hareketler"><h3>${signatureV2On()?sig2Icon('pulse'):''}Son hareketler</h3><div id="side-activity" class="activity-list">${activityHTML()}</div>${signatureV2On()?`<button type="button" class="sig2-activity-all" data-action="k-sig2-activity">Tüm hareketler ${icon('arrow')}</button>`:''}</section>`:'';}
/* render()'dan sonra: kalıcı 3B tuval sahnedeki yerine takılır, panellerdeki küçük tırlar doldurulur */
var sahneGenis=null;
function sahneBagla(){sahneGenis=sahneUygun();const S=window.PCSSahne;if(!S)return;const yer=document.getElementById('sahne-yer'),v=yer&&panelId?state.visits.find(x=>x.id===panelId):null;
 if(v&&(!signatureV2On()||sig2ModelOn()))S.goster(yer,{plate:v.plate,customer:v.customer||'',color:custColor(v.customer)},kGet(K_MOTION)!=='off');else S.dur();
 S.kucukler(document.querySelectorAll('img[data-kamyon]'));}
/* büyük plaka ayarında plaka sütunu en uzun plakaya göre genişler; bütün panellerde aynı genişlik kalır */
function plakaSigdir(){const kok=document.getElementById('app');kok.style.removeProperty('--pw');let gerek=0;
 for(const l of document.querySelectorAll('.cust-panel .pl-wrap .lp')){const td=l.closest('td');if(!td||!l.getClientRects().length)continue;
  let ek=0;for(const n of l.querySelectorAll('.lp-num'))ek+=Math.max(0,n.scrollWidth-n.clientWidth);
  const w=Math.ceil(l.getBoundingClientRect().width+ek)+18;if(w>td.getBoundingClientRect().width+.5)gerek=Math.max(gerek,w);}
 if(gerek)kok.style.setProperty('--pw',gerek+'px');}
addEventListener('resize',()=>{if(sahneGenis!==null&&sahneUygun()!==sahneGenis&&account)render();else plakaSigdir();},{passive:true});
document.fonts?.addEventListener('loadingdone',()=>plakaSigdir());
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="sahne-prev"],[data-action="sahne-next"],[data-action="sahne-gizle"],[data-action="sahne-goster"],[data-action="cust-toggle"],[data-action="cust-add"],[data-action="cust-jump"]');if(!b)return;const a=b.dataset.action;
 if(a==='sahne-prev'||a==='sahne-next'){ui.selected=b.dataset.id;render();}
 else if(a==='sahne-gizle'||a==='sahne-goster'){try{localStorage.setItem(sahneKey(),a==='sahne-gizle'?'gizli':'acik');}catch(_){}render();}
 else if(a==='cust-toggle'){const set=ui.custClosed||(ui.custClosed=new Set()),k=b.dataset.key;set.has(k)?set.delete(k):set.add(k);render();}
 else if(a==='cust-add'){if(canEdit())openVisitForm(null,b.dataset.date,{plate:'',customer:b.dataset.name});}
 else{const el=[...document.querySelectorAll('.cust-panel')].find(x=>x.dataset.cust===b.dataset.name);el?.scrollIntoView({block:'start',behavior:'smooth'});}});
function registryView(){const q=ui.regSearch||'',cf=ui.regCountry??'';const all=state.registry;const cc=r=>plateCountries(r.plate,r.carrier)[0]||'?';
 const counts={};for(const r of all){const c=cc(r);counts[c]=(counts[c]||0)+1;}
 const rows=all.filter(r=>searchMatch(r,q)&&(!cf||cc(r)===cf));
 const map=new Map();for(const r of rows){const k=r.customer||'';if(!map.has(k))map.set(k,[]);map.get(k).push(r);}
 const groups=[...map.entries()].sort((a,b)=>custPriority(a[0])-custPriority(b[0])||a[0].localeCompare(b[0],'tr'));
 const open=ui.regOpen||(ui.regOpen=new Set()),force=!!q||!!cf;
 const ccName=c=>PLATE_COUNTRY[c]?.[0]||'Tanınmayan';
 const chips=`<div class="reg-countries" role="group" aria-label="Ülkeye göre süz"><button type="button" class="reg-cc${!cf?' active':''}" data-action="reg-country" data-cc="" aria-pressed="${!cf}">Tümü <b>${all.length}</b></button>${Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<button type="button" class="reg-cc${cf===c?' active':''}" data-action="reg-country" data-cc="${esc(c)}" aria-pressed="${cf===c}"><span class="reg-code${c==='?'?' unk':''}">${esc(c)}</span>${esc(ccName(c))} <b>${n}</b></button>`).join('')}</div>`;
 const body=groups.map(([name,list])=>{const gc={};for(const r of list){const c=cc(r);gc[c]=(gc[c]||0)+1;}list.sort((a,b)=>a.plate.localeCompare(b.plate,'tr'));
  return `<details class="reg-group" data-cust="${esc(name)}" ${force||open.has(name)?'open':''} style="--bc:${custColor(name)}"><summary><span class="reg-dot"></span><span class="reg-name">${esc(name||'MÜŞTERİSİZ')}</span><span class="reg-count">${list.length} plaka</span><span class="reg-flags">${Object.entries(gc).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<span class="reg-code${c==='?'?' unk':''}" title="${esc(ccName(c))}">${esc(c)}${n>1?` ${n}`:''}</span>`).join('')}</span><span class="set-chev">${icon('down')}</span></summary><div class="reg-body"><table class="registry-table reg-table"><thead><tr><th>PLAKA</th><th>BEYANNAME</th><th>NAKLİYECİ</th><th>RUHSAT</th><th></th></tr></thead><tbody>${list.map(r=>`<tr><td>${plateHTML(r.plate,'sm',r.carrier)}</td><td title="${esc(r.declaration)}">${esc(r.declaration)||DASH}</td><td title="${esc(r.carrier)}">${esc(r.carrier)||DASH}</td><td>${esc(kgText(r.registration))||DASH}</td><td class="reg-act"><button type="button" class="icon-btn" data-action="edit-reg" data-id="${esc(r.id)}" aria-label="${esc(r.plate)} kaydını düzenle">${icon('edit')}</button><button type="button" class="icon-btn danger" data-action="delete-reg" data-id="${esc(r.id)}" aria-label="${esc(r.plate)} kaydını sil">${icon('trash')}</button></td></tr>`).join('')}</tbody></table></div></details>`;}).join('');
 return `<div class="board-toolbar reg-toolbar"><div class="board-title"><h2>Kayıtlı araçlar</h2><span class="badge">${all.length} PLAKA · ${new Set(all.map(r=>r.customer)).size} MÜŞTERİ</span></div><div class="actions">${button('reg-open-all','Tümünü aç','down','small text')}${button('reg-close-all','Tümünü kapat','up','small text')}${button('template','Excel şablonu','download','small')}${button('export-reg','Kayıtları aktar','download','small')}<div class="search">${icon('search')}<input id="registry-search" type="search" aria-label="Plaka kayıtlarında ara" placeholder="Plaka, müşteri, beyanname ara..." value="${esc(q)}"></div></div></div>${chips}${rows.length?`<div class="reg-list">${body}</div>`:`<div class="empty-state"><div class="empty-icon">${icon('registry')}</div><h2>${q||cf?'Eşleşen plaka bulunamadı':'Plaka kayıtlarınız burada yer alacak'}</h2><p>${q||cf?'Aramayı veya ülke seçimini değiştirin.':'Yeni plaka kaydı ekleyin ya da Excel şablonunu doldurup toplu olarak içeri alın.'}</p>${button('add-reg','Yeni plaka kaydı','plus','primary')}</div>`}<p class="help-note" style="margin-top:16px">Müşteri başlığına tıklayarak bloğu açıp kapatabilirsiniz. Arama yaptığınızda eşleşen bloklar kendiliğinden açılır. Aynı plaka ikinci kez kaydedilemez.</p>`;}
function reportsView(){const trend=lastWeeks(8),tmax=Math.max(1,...trend.map(w=>w.total));const wv=weekVisits(),rows=ui.day==='all'?wv:wv.filter(v=>v.date===ui.day);const st=stats(rows),ds=ui.day==='all'?dates():[ui.day],max=Math.max(1,...ds.map(d=>rows.filter(v=>v.date===d).length));const map=new Map();for(const v of rows){if(!map.has(v.customer))map.set(v.customer,[]);map.get(v.customer).push(v);}const groups=[...map.entries()].sort((a,b)=>b[1].length-a[1].length);
 return periodPanel()+kpis(rows,ui.day==='all')+`<div class="report-grid"><section class="card"><div class="card-header"><div><h2>${ui.day==='all'?'G\u00fcnlere g\u00f6re ara\u00e7 ak\u0131\u015f\u0131':'Se\u00e7ili g\u00fcn\u00fcn ara\u00e7 ak\u0131\u015f\u0131'}</h2><p>${ui.day==='all'?`${fmt(weekStart())} \u2013 ${fmt(dates()[5])}`:fmt(ui.day)}</p></div><span class="badge">${ui.day==='all'?'HAFTALIK':'G\u00dcNL\u00dcK'}</span></div><div class="bar-chart" role="img" aria-label="G\u00fcnl\u00fck toplam ve tamamlanan geli\u015f say\u0131lar\u0131">${ds.map(d=>{const s=stats(rows.filter(v=>v.date===d));return `<div class="bar-group" title="${DAYS[weekday(d)-1]}: ${s.total} ara\u00e7, ${s.done} tamamland\u0131"><div class="bar" style="height:${s.total/max*85}%"><span>${s.total}</span></div><div class="bar complete" style="height:${s.done/max*85}%"><span>${s.done}</span></div><span class="bar-label">${SHORT_DAYS[weekday(d)-1]} \u00b7 ${d.slice(8)}</span></div>`;}).join('')}</div><div class="legend" style="justify-content:center"><span><i style="background:var(--c-accent)"></i>Toplam ara\u00e7</span><span><i style="background:var(--c-done)"></i>Tamamlanan</span></div></section><section class="card"><div class="card-header"><div><h2>\u0130\u015flem tamamlanma oran\u0131</h2><p>${st.total} geli\u015fin ${st.done} tanesi tamamland\u0131</p></div></div><div class="progress-ring" style="--p:${st.percent}"><div class="ring-inner"><strong>%${st.percent}</strong><span>${st.total?'tamamland\u0131':'hen\u00fcz kay\u0131t yok'}</span></div></div><div class="ring-legend"><span>${st.done} tamamlanan</span><span>${st.pending} bekleyen</span></div></section></div>`+`<section class="card"><div class="card-header"><div><h2>Haftalık trend</h2><p>Son 8 hafta · araç sayısı ve tamamlanma</p></div></div><div class="bar-chart" role="img" aria-label="Haftalık araç sayısı ve tamamlanan trend">${trend.map(w=>`<div class="bar-group" title="${w.week}. hafta ${w.year}: ${w.total} araç, ${w.done} tamamlandı"><div class="bar" style="height:${w.total/tmax*85}%"><span>${w.total}</span></div><div class="bar complete" style="height:${w.done/tmax*85}%"><span>${w.done}</span></div><span class="bar-label">${w.week}.${w.year!==weekNow.year?`'${String(w.year).slice(2)}`:''}</span></div>`).join('')}</div><div class="legend" style="justify-content:center"><span><i style="background:var(--c-accent)"></i>Toplam araç</span><span><i style="background:var(--c-done)"></i>Tamamlanan</span></div></section>`+`<section class="card"><div class="card-header"><div><h2>M\u00fc\u015fteri bazl\u0131 \u00f6zet</h2><p>Her geli\u015f bir ara\u00e7 kayd\u0131 olarak say\u0131l\u0131r; ayn\u0131 plakan\u0131n farkl\u0131 geli\u015fleri ayr\u0131d\u0131r.</p></div></div><div class="table-scroll"><table class="report-table"><thead><tr><th>M\u00dc\u015eTER\u0130</th><th>ARA\u00c7</th><th>TES\u0130STE \u0130\u015eARETL\u0130</th><th>T1 YAZILDI</th><th>TAMAMLANAN</th><th>BEKLEYEN</th></tr></thead><tbody>${groups.length?groups.map(([name,a])=>{const s=stats(a);return `<tr><td><button type="button" class="plate-button rep-cust" style="--bc:${custColor(name)}" data-action="customer-profile" data-name="${esc(name)}">${esc(name)}</button></td><td>${s.total}</td><td>${s.onsite}</td><td>${s.t1}</td><td>${s.done}</td><td>${s.pending}</td></tr>`;}).join(''):'<tr><td colspan="6" class="muted">Bu d\u00f6nemde kay\u0131t bulunmuyor.</td></tr>'}</tbody><tfoot><tr><td>TOPLAM</td><td>${st.total}</td><td>${st.onsite}</td><td>${st.t1}</td><td>${st.done}</td><td>${st.pending}</td></tr></tfoot></table></div></section><p class="help-note" style="margin-top:15px">\u201cTesiste i\u015faretli\u201d bir i\u015flem kutusu say\u0131s\u0131d\u0131r; tesisten \u00e7\u0131k\u0131\u015f kayd\u0131 anlam\u0131na gelmez. Durum kutular\u0131 birbirinden ba\u011f\u0131ms\u0131zd\u0131r.</p>`+custReportCard();
}
/* Aylık müşteri raporu: ayın araç sayısı ve ücret toplamları (para birimleri ayrı toplanır) */
function custMonthData(month){const rows=state.visits.filter(v=>String(v.date||'').startsWith(month+'-')),map=new Map(),seen=new Set(),r2=n=>Math.round(n*100)/100;
 for(const v of rows){const k=v.customer||'';const g=map.get(k)||{name:k,count:0,paid:0,tot:{}};g.count++;const f=feeOf(v);if(f&&f.amount>0){g.paid++;g.tot[f.cur]=r2((g.tot[f.cur]||0)+f.amount);seen.add(f.cur);}map.set(k,g);}
 const list=[...map.values()].sort((a,b)=>b.count-a.count||(a.name||'~').localeCompare(b.name||'~','tr')),all={count:rows.length,paid:list.reduce((n,g)=>n+g.paid,0),tot:{}};
 for(const g of list)for(const [c,n] of Object.entries(g.tot))all.tot[c]=r2((all.tot[c]||0)+n);
 return {rows,list,all,curs:FEE_CUR.map(x=>x[0]).filter(c=>seen.has(c))};}
const feeTotals=(tot,curs)=>curs.filter(c=>tot[c]).map(c=>fmtMoney(tot[c],c)).join(' · ')||'—';
function custReportCard(){const cur=TODAY.slice(0,7),counts={};for(const v of state.visits){const m=String(v.date||'').slice(0,7);if(/^\d{4}-\d{2}$/.test(m))counts[m]=(counts[m]||0)+1;}
 const months=[...new Set([cur,...Object.keys(counts)])].sort().reverse(),month=months.includes(ui.crMonth)?ui.crMonth:cur,d=custMonthData(month);
 const legacy=d.rows.filter(v=>feeOf(v)?.legacy).length,free=d.all.count-d.all.paid;
 return `<section class="card custrep" id="cust-report"><div class="card-header"><div><h2>Aylık müşteri raporu</h2><p>Her müşterinin aydaki araç sayısı ve ücret toplamı. Para birimleri ayrı toplanır.</p></div><div class="actions"><select id="cr-month" aria-label="Rapor ayı">${months.map(m=>`<option value="${m}" ${m===month?'selected':''}>${MONTHS_TR[+m.slice(5)-1]} ${m.slice(0,4)} · ${counts[m]||0} araç</option>`).join('')}</select>${button('export-customers','Excel’e aktar','download','small')}</div></div>
 ${feeCol?'':`<div class="rs-note warn">Ücret alanı henüz kurulu değil: araç kaydında “Ücret” kutusu çıkması için <b>supabase/ucret-kurulumu.sql</b> dosyasını Supabase SQL Editor’de bir kez çalıştırın. O zamana kadar rapor yalnızca notun başındaki tutarları (örn. “90 EURO”) sayar.</div>`}
 <div class="table-scroll"><table class="report-table cust-table"><thead><tr><th>Müşteri</th><th>Araç</th><th>Ücretli</th><th>Ücretsiz</th><th>Toplam ücret</th></tr></thead><tbody>${d.list.length?d.list.map(g=>`<tr><td><button type="button" class="plate-button rep-cust" style="--bc:${custColor(g.name)}" data-action="customer-profile" data-name="${esc(g.name)}">${esc(g.name||'MÜŞTERİSİZ')}</button></td><td>${g.count}</td><td>${g.paid}</td><td>${g.count-g.paid}</td><td class="fee">${esc(feeTotals(g.tot,d.curs))}</td></tr>`).join(''):'<tr><td colspan="5" class="muted">Bu ayda araç kaydı yok.</td></tr>'}</tbody><tfoot><tr><td>TOPLAM</td><td>${d.all.count}</td><td>${d.all.paid}</td><td>${free}</td><td class="fee">${esc(feeTotals(d.all.tot,d.curs))}</td></tr></tfoot></table></div>
 ${free&&d.all.count?`<p class="help-note">${free} araçta ücret yazılmamış. Araç satırına tıklayıp “Ücret” kutusunu doldurabilirsiniz.</p>`:''}${legacy?`<p class="help-note">${legacy} araçta ücret, notun başındaki tutardan okundu (örn. “90 EURO”).</p>`:''}</section>`;}
function exportCustomers(monthArg){try{if(!window.PCSXLSX)throw new Error('Excel bileşeni yüklenemedi.');const month=monthArg||document.getElementById('cr-month')?.value||ui.crMonth||TODAY.slice(0,7),d=custMonthData(month);
 const details=d.rows.slice().sort((a,b)=>(a.customer||'~').localeCompare(b.customer||'~','tr')||a.date.localeCompare(b.date)||a.plate.localeCompare(b.plate)).map(v=>{const f=feeOf(v);return {customer:v.customer||'',date:v.date,plate:v.plate,declaration:v.declaration||'',amount:f?f.amount:null,cur:f?f.cur:'',note:v.note||''};});
 const out=PCSXLSX.makeWorkbook({month,monthLabel:`${MONTHS_TR[+month.slice(5)-1]} ${month.slice(0,4)}`,list:d.list,all:d.all,curs:d.curs,details,demo:ui.demo},'customers');downloadBlob(out.blob,out.name);toast('Müşteri raporu indirildi.');}
 catch(e){toast('Excel aktarımı tamamlanamadı: '+e.message,true);}}
document.addEventListener('change',e=>{if(e.target.id!=='cr-month')return;ui.crMonth=e.target.value;render();});
function modalHeader(title,subtitle=''){return `<div class="modal-header"><div><h2 id="modal-title">${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div><button type="button" class="icon-btn" data-action="close-modal" aria-label="Kapat">${icon('close')}</button></div>`;}
/* Parlak (premium) pencere başlığı: Ruhsattan ekle ve Araç ekle pencereleri kullanır. kind: 'ruhsat' | 'arac' */
function pmHead(kind,title,subtitle,eyebrow){return `<div class="modal-header pm-head" data-pm="${kind}"><span class="pm-ico" aria-hidden="true">${icon(kind==='ruhsat'?'doc':'truck')}</span><div class="pm-ttl"><span class="pm-eye">${eyebrow}</span><h2 id="modal-title">${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div><button type="button" class="icon-btn" data-action="close-modal" aria-label="Kapat">${icon('close')}</button></div>`;}
function openModal(html){const m=document.getElementById('modal');m.innerHTML=html;m.classList.remove('pm','pm-ruhsat','pm-arac');const pk=/data-pm="(\w+)"/.exec(html);if(pk)m.classList.add('pm','pm-'+pk[1]);const f=m.querySelector('form[data-id]');const row=f?.dataset.id?[...state.registry,...state.visits].find(r=>r.id===f.dataset.id):null;formVersion=row?{id:row.id,updated_at:row.updated_at}:null;if(!m.open)m.showModal();requestAnimationFrame(()=>{const a=document.activeElement;if(!(m.contains(a)&&a.matches('input,select,textarea')))m.querySelector('[autofocus]')?.focus();});} // kullanıcı bu arada bir alana geçtiyse odağı geri çekme
function closeModal(){formVersion=null;document.getElementById('modal').close();confirmAction=null;}
function field(name,label,value='',opts={}){return `<div class="field ${opts.full?'full':''}"><label for="f-${name}">${label}${opts.optional?' <span class="optional">(iste\u011fe ba\u011fl\u0131)</span>':''}</label><input id="f-${name}" name="${name}" type="${opts.type||'text'}" value="${esc(value)}" maxlength="${opts.max||150}" ${opts.required?'required':''} ${opts.autofocus?'autofocus':''} ${opts.extra||''}>${opts.hint?`<small>${opts.hint}</small>`:''}</div>`;}
function openRegistryForm(id=null,prefill=''){const r=id?state.registry.find(x=>x.id===id):{plate:prefill,customer:'',declaration:'',carrier:'',registration:''};if(!r)return;openModal(`${modalHeader(id?'Plaka kayd\u0131n\u0131 d\u00fczenle':'Yeni plaka kayd\u0131','Buradaki bilgiler yeni geli\u015flerde otomatik getirilir.')}<form id="registry-form" data-id="${id?esc(id):''}"><div class="modal-body"><div class="form-grid">${field('plate','Plaka',r.plate,{required:true,max:30,autofocus:true,extra:'class="plate-input" autocomplete="off"'})}${field('customer','M\u00fc\u015fteri',r.customer,{required:true})}${field('declaration','Beyanname / referans',r.declaration,{optional:true,hint:'Her geli\u015fte de\u011fi\u015febilir; panoda ayr\u0131ca d\u00fczenlenebilir.'})}${field('carrier','Nakliyeci',r.carrier,{optional:true})}${kgField(r.registration,true)}</div><p class="form-note">${id?'Bu de\u011fi\u015fiklik ge\u00e7mi\u015f geli\u015f kay\u0131tlar\u0131n\u0131 de\u011fi\u015ftirmez.':'Yeni kay\u0131t yaln\u0131zca Kaydet d\u00fc\u011fmesiyle olu\u015fturulur. Ayn\u0131 plaka ikinci kez eklenemez.'}</p><div id="form-error" hidden></div></div><div class="modal-footer">${button('close-modal','Vazge\u00e7')}<button class="btn primary" type="submit">${icon('check')}Plakay\u0131 kaydet</button></div></form>`);}
function openVisitForm(id=null,d=null,preset=null){let v=id?state.visits.find(x=>x.id===id):{plate:'',customer:'',declaration:'',carrier:'',registration:'',date:d||defaultDate(),time:timeNow(),note:'',onsite:false,t1:false,done:false};if(!v)return;if(preset){const m=matchPlate(preset.plate);v={...v,...preset,...(m?{plate:m.plate,customer:m.customer,carrier:m.carrier,registration:m.registration}:{})};}const original=id?norm(v.plate):'';openModal(`${pmHead('arac',id?'Ara\u00e7 geli\u015fini d\u00fczenle':'Ara\u00e7 ekle','Plakay\u0131 se\u00e7in, bu geli\u015fin bilgilerini kontrol edip kaydedin.',id?'Kay\u0131t d\u00fczenleme':'Yeni geli\u015f')}<form id="visit-form" data-id="${id?esc(id):''}" data-original="${esc(original)}" data-matched="${esc(norm(v.plate))}"><div class="modal-body"><div class="form-grid"><div class="field full"><label for="f-plate">Plaka <span class="optional">\u00b7 kay\u0131tl\u0131 ara\u00e7tan otomatik doldur</span></label><input id="f-plate" name="plate" list="plate-options" class="plate-input" value="${esc(v.plate)}" placeholder="\u00d6rn. MCA 335" maxlength="30" required autocomplete="off" autofocus><datalist id="plate-options">${state.registry.map(r=>`<option value="${esc(r.plate)}">${esc(r.customer)}</option>`).join('')}</datalist><div id="plate-preview" class="plate-preview">${v.plate?plateHTML(v.plate,'',v.carrier):''}</div><div id="plate-hint" class="match-hint">${id?'Bu geli\u015fin kaydedilmi\u015f bilgileri g\u00f6steriliyor.':v.plate?'Kay\u0131tl\u0131 plakadan m\u00fc\u015fteri, nakliyeci ve ruhsat getirildi; beyanname bo\u015f kal\u0131r.':'Plakay\u0131 yazd\u0131\u011f\u0131n\u0131zda t\u00fcm bilgiler otomatik gelir.'}</div></div><div class="pm-sec">Geli\u015f ve evrak bilgileri</div>${field('date','Geli\u015f tarihi',v.date,{required:true,type:'date',hint:'Pazartesi \u2014 Cumartesi. Pazar se\u00e7ilemez.'})}${field('time','Geli\u015f saati',v.time,{type:'time',optional:true})}${field('customer','M\u00fc\u015fteri',v.customer,{required:true})}${field('declaration','Beyanname \u00b7 bu geli\u015f',v.declaration,{optional:true,hint:'Plaka yaz\u0131nca bo\u015f kal\u0131r; her geli\u015f i\u00e7in kendiniz yaz\u0131n.'})}${field('carrier','Nakliyeci',v.carrier,{optional:true})}${kgField(v.registration,false)}${kantarFields(v)}${feeFields(v)}${nctsFields(v)}<div class="field full"><label for="f-note">Operasyon notu <span class="optional">(iste\u011fe ba\u011fl\u0131)</span></label><textarea id="f-note" name="note" maxlength="1000" placeholder="Evrak durumu, bekleme nedeni veya k\u0131sa not...">${esc(v.note)}</textarea></div></div><div class="pm-sec pm-sec-status">Durum</div><div class="form-status">${[['onsite','TES\u0130STE'],['t1','T1 YAZILDI'],['done','\u0130\u015eLEMLER B\u0130TT\u0130']].map(([k,l])=>`<label class="form-chip ${k}"><input type="checkbox" class="check ${k}" name="${k}" ${v[k]?'checked':''}><span>${icon('st_'+k)}${l}</span></label>`).join('')}</div><p class="form-note">Bu geli\u015fe \u00f6zel de\u011fi\u015fiklikler ana plaka kayd\u0131n\u0131 veya ge\u00e7mi\u015f haftalar\u0131 etkilemez. Durum kutular\u0131 birbirinden ba\u011f\u0131ms\u0131zd\u0131r.</p><div id="form-error" hidden></div></div><div class="modal-footer">${button('close-modal','Vazge\u00e7')}<button type="submit" class="btn primary">${icon('check')}Geli\u015fi kaydet</button></div></form>`);}
function feeFields(v){if(!feeCol)return '';const a=feeAmt(v.fee_amount);
 return `<div class="field"><label for="f-fee_amount">Ücret <span class="optional">(isteğe bağlı)</span></label><input id="f-fee_amount" name="fee_amount" inputmode="decimal" maxlength="12" value="${esc(a==null?'':String(a).replace('.',','))}" placeholder="Örn. 90" autocomplete="off"></div><div class="field"><label for="f-fee_currency">Para birimi</label><select id="f-fee_currency" name="fee_currency">${FEE_CUR.map(([c,l])=>`<option value="${c}" ${(v.fee_currency||'EUR')===c?'selected':''}>${esc(l)}</option>`).join('')}</select></div>`;}
function nctsFields(v){if(!ncCol)return '';
 return `<div class="field"><label for="f-mrn">MRN <span class="optional">(NCTS)</span></label><input id="f-mrn" name="mrn" maxlength="18" value="${esc(v.mrn||'')}" placeholder="Örn. 26TR…" autocomplete="off" autocapitalize="characters" spellcheck="false"></div><div class="field"><label for="f-seal_no">Mühür no <span class="optional">(birden fazlaysa virgülle)</span></label><input id="f-seal_no" name="seal_no" maxlength="120" value="${esc(v.seal_no||'')}" autocomplete="off" autocapitalize="characters" spellcheck="false"></div>`;}
function formError(s){const e=document.getElementById('form-error');e.className='form-error';e.textContent=s;e.hidden=false;}
function visitFields(form){const f=new FormData(form);return {plate:plateText(f.get('plate')),customer:String(f.get('customer')||'').trim(),declaration:String(f.get('declaration')||'').trim(),carrier:String(f.get('carrier')||'').trim(),registration:kgText(f.get('registration')),date:String(f.get('date')||''),time:String(f.get('time')||''),note:String(f.get('note')||'').trim(),onsite:f.has('onsite'),t1:f.has('t1'),done:f.has('done'),...(f.has('fee_amount')?(()=>{const a=parseAmount(f.get('fee_amount'));return Number.isFinite(a)&&a>0?{fee_amount:Math.round(a*100)/100,fee_currency:String(f.get('fee_currency')||'EUR')}:{fee_amount:null,fee_currency:''};})():{}),...(f.has('kantar_kg')?{kantar_kg:kgNum(f.get('kantar_kg'))||null}:{})};}
function handlePlate(){const form=document.getElementById('visit-form');if(!form)return;const p=form.elements.plate.value,r=matchPlate(p),hint=document.getElementById('plate-hint');if(r){if(form.dataset.matched!==norm(p)){for(const k of ['customer','carrier','registration'])form.elements[k].value=k==='registration'?regNum(r[k]):(r[k]||'');form.dataset.matched=norm(p);}hint.className='match-hint matched';hint.innerHTML=`${icon('check')} ${esc(r.customer)} \u00b7 Kay\u0131tl\u0131 plakadan m\u00fc\u015fteri, nakliyeci ve ruhsat getirildi; beyanname bo\u015f kal\u0131r.`;}else if(form.dataset.original===norm(p)&&norm(p)){hint.className='match-hint';hint.textContent='Bu geli\u015fin mevcut bilgileri kullan\u0131l\u0131yor; ana plaka kayd\u0131 silinmi\u015f olabilir.';}else{if(form.dataset.matched){for(const k of ['customer','carrier','registration'])form.elements[k].value='';form.dataset.matched='';}hint.className='match-hint unmatched';hint.innerHTML=p.trim()?`Yeni plaka. Kaydedince Plaka Kay\u0131tlar\u0131\u2019na otomatik eklenecek.`:'Plakay\u0131 yaz\u0131n veya kay\u0131tl\u0131 ara\u00e7lardan se\u00e7in.';}}
function customerProfile(name){if(!name)return;const rows=state.visits.filter(v=>(v.customer||'')===name);const s=stats(rows);
 const recent=rows.slice().sort((a,b)=>b.date.localeCompare(a.date)||String(b.createdAt||'').localeCompare(String(a.createdAt||''))).slice(0,15);
 const bc=custColor(name),lastDate=recent[0]?.date||'';const phone=customerContacts[name]||'';
 const mon0=monday(weekNow.year,weekNow.week),weeks=[];for(let i=7;i>=0;i--){const m=addDays(mon0,-7*i),e=addDays(m,6),w=rows.filter(v=>v.date>=m&&v.date<=e);weeks.push({label:weekInfo(m).week,total:w.length,done:w.filter(v=>v.done).length,cur:i===0});}
 const wmax=Math.max(1,...weeks.map(w=>w.total));
 const cc={};for(const v of rows){const c=plateCountries(v.plate,v.carrier)[0]||'?';cc[c]=(cc[c]||0)+1;}
 const st=v=>v.done?['done','Tamamlandı']:v.t1?['t1','T1 yazıldı']:v.onsite?['onsite','Tesiste']:['wait','Bekliyor'];
 const kp=[['Toplam araç',s.total],['Bekleyen',s.pending],['Tamamlanan',s.done],['Son geliş',lastDate?fmt(lastDate):'—']];
 openModal(`<div class="modal-header cp-head" style="--bc:${bc}"><div class="cp-title"><span class="cp-dot"></span><div><h2 id="modal-title">${esc(name)}</h2><p>${s.total} araç · tüm zamanlar${phone?` · ${icon('wa')} ${esc(phone)}`:''}</p></div></div><button type="button" class="icon-btn" data-action="close-modal" aria-label="Kapat">${icon('close')}</button></div>
 <div class="modal-body cp-body"><div class="cp-kpis">${kp.map(([l,n])=>`<div class="cp-kpi"><span>${l}</span><b>${n}</b></div>`).join('')}</div>
 <div class="cp-grid"><section class="cp-box"><h3>Son 8 hafta</h3><div class="cp-chart" role="img" aria-label="Son 8 haftalık araç sayısı">${weeks.map(w=>`<div class="cp-bar${w.cur?' cur':''}" title="${w.label}. hafta: ${w.total} araç, ${w.done} tamamlandı"><em>${w.total||''}</em><i style="height:${Math.round(w.total/wmax*100)}%"><u style="height:${w.total?Math.round(w.done/w.total*100):0}%"></u></i><span>${w.label}.</span></div>`).join('')}</div><small class="cp-legend"><i class="a"></i>Araç <i class="d"></i>Tamamlanan</small></section>
 <section class="cp-box"><h3>Plaka ülkeleri</h3><div class="cp-countries">${Object.entries(cc).sort((a,b)=>b[1]-a[1]).map(([c,n])=>`<div class="cp-country"><span class="reg-code${c==='?'?' unk':''}">${esc(c)}</span><span>${esc(PLATE_COUNTRY[c]?.[0]||'Tanınmayan')}</span><b>${n}</b></div>`).join('')||'<p class="help-note">Kayıt yok.</p>'}</div></section></div>
 <h3 class="cp-sub">Son araçlar</h3>${recent.length?`<div class="cp-list">${recent.map(v=>{const [k,l]=st(v);return `<div class="cp-row"><button type="button" class="plate-button" data-action="select-visit" data-id="${esc(v.id)}" title="Panoda göster">${plateHTML(v.plate,'sm',v.carrier)}</button><span class="cp-date">${fmt(v.date)}${v.time?' · '+esc(v.time):''}</span><span class="cp-decl">${v.declaration?esc(v.declaration):MISSING}</span><span class="cp-st ${k}">${k!=='wait'?stIcon(k,true):''}${l}</span></div>`;}).join('')}</div>`:'<p class="help-note">Bu müşteriye ait kayıt yok.</p>'}</div>
 <div class="modal-footer">${!VIEW_TOKEN&&canEdit()?`<button type="button" class="btn" data-action="clink-open" data-name="${esc(name)}">${icon('link')}Müşteri linki</button>`:''}${!VIEW_TOKEN&&lastDate?`<button type="button" class="btn cp-wa" data-action="wa-customer" data-name="${esc(name)}" data-date="${esc(lastDate)}">${icon('wa')}Son günün araçlarını WhatsApp'la gönder</button>`:''}${button('close-modal','Kapat')}</div>`);
 const m=document.getElementById('modal');m.classList.add('cp-modal');m.addEventListener('close',()=>m.classList.remove('cp-modal'),{once:true});}
function confirmDialog(title,text,action,label='Onayla',danger=false){confirmAction=action;openModal(`${modalHeader(title)}<div class="modal-body"><p class="confirm-text">${esc(text)}</p></div><div class="modal-footer">${button('close-modal','Vazge\u00e7')}${button('confirm',label,'',danger?'danger':'primary')}</div>`);}
function changeWeek(step){const target=weekInfo(addDays(weekStart(),step*7));ui.year=target.year;ui.week=target.week;ui.day='all';ui.collapsed.clear();render();}
function demoData(){const reg=[['MCA 335','Marmara D\u0131\u015f Ticaret','Atlas Lojistik'],['34 DEM 101','Ege Tekstil','Ekol Ta\u015f\u0131mac\u0131l\u0131k (\u00f6rnek)'],['06 DEM 202','Anadolu Makine','Kuzey Nakliyat'],['35 DEM 303','Akdeniz G\u0131da','Atlas Lojistik'],['16 DEM 404','Marmara D\u0131\u015f Ticaret','Bursa Ta\u015f\u0131mac\u0131l\u0131k'],['41 DEM 505','Nova Otomotiv','Kuzey Nakliyat'],['34 DEM 606','Ege Tekstil','Atlas Lojistik'],['22 DEM 707','Trakya Ambalaj','Trakya Lojistik'],['55 DEM 808','Anadolu Makine','Karadeniz Nakliyat'],['10 DEM 909','Nova Otomotiv','Bursa Ta\u015f\u0131mac\u0131l\u0131k'],['34 DEM 010','Akdeniz G\u0131da','Atlas Lojistik'],['07 DEM 111','Trakya Ambalaj','Trakya Lojistik']].map(([plate,customer,carrier],i)=>({id:'demo-reg-'+i,plate,customer,declaration:'\u00d6RNEK-BYN-'+String(i+1).padStart(3,'0'),carrier,registration:'\u00d6rnek ruhsat '+(i+1)}));const visits=[];const counts=[5,4,5,4,4,3];for(let d=0;d<6;d++)for(let j=0;j<counts[d];j++){const r=reg[(d*3+j)%reg.length];const stage=d<3?(j<3?3:j===3?2:1):d===3?(j<2?3:2):d===4?(j===0?3:j===1?2:1):(j===0?2:1);visits.push({...r,id:`demo-visit-${d}-${j}`,date:addDays(weekStart(),d),time:['08:30','09:15','10:40','11:20','14:10'][j],declaration:`\u00d6RNEK-BYN-${d+1}${j+1}`,note:stage===3?'\u0130\u015flemler tamamland\u0131':stage===2?'T1 kontrol\u00fc yap\u0131l\u0131yor':j%2?'Evrak bekleniyor':'Tesis giri\u015fi yap\u0131ld\u0131',onsite:true,t1:stage>=2,done:stage===3,createdAt:new Date().toISOString()});}return {...emptyState(),registry:reg,visits};}
function toggleDemo(){closeModal();if(ui.demo){ui.demo=false;state=realState;}else{ui.demo=true;if(!demoState)demoState=demoData();state=demoState;}ui.search='';ui.regSearch='';ui.collapsed.clear();render();toast(ui.demo?'\u00d6rnek g\u00f6r\u00fcn\u00fcm a\u00e7\u0131ld\u0131; ger\u00e7ek veriler ayr\u0131 tutuluyor.':'Ger\u00e7ek kay\u0131tlar\u0131n\u0131za d\u00f6n\u00fcld\u00fc.');}
function downloadBlob(blob,name){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
function backup(prefix='PCS_YEDEK',record=true){const payload={app:'PCS TRANSIT YYS',schemaVersion:1,mode:ui.demo?'demo':'real',exportedAt:new Date().toISOString(),data:state};downloadBlob(new Blob([JSON.stringify(payload,null,2)],{type:'application/json;charset=utf-8'}),`${ui.demo?'ORNEK_':''}${prefix}_${TODAY}_${timeNow().replace(':','-')}.json`);if(record&&!ui.demo){try{localStorage.setItem(STORE+'.backupAt',new Date().toISOString());}catch(e){}}if(record){toast('T\u00fcm kay\u0131tlar\u0131 i\u00e7eren JSON yede\u011fi indirildi.');if(ui.page==='data')render();}}
/* Aylık rapor: kayıtların olduğu aylar (en yeni üstte) ve bu ay; her ayın araç sayısıyla */
const MONTHS_TR=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
function monthExportCard(){const cur=TODAY.slice(0,7),counts={};for(const v of state.visits){const m=String(v.date||'').slice(0,7);if(/^\d{4}-\d{2}$/.test(m))counts[m]=(counts[m]||0)+1;}
 const list=[...new Set([cur,...Object.keys(counts)])].sort().reverse();
 return `<div class="card" style="padding:15px;margin-top:13px"><h3>Aylık rapor</h3><p class="help-note" style="margin:7px 0 13px">Seçilen ayın bütün araçları: tesis giriş, işlem bitti, tesis çıkış ve kalma süresiyle.</p><div class="actions"><select id="export-month" aria-label="Aktarılacak ay">${list.map(m=>`<option value="${m}" ${m===cur?'selected':''}>${MONTHS_TR[+m.slice(5)-1]} ${m.slice(0,4)} · ${counts[m]||0} araç</option>`).join('')}</select>${button('export-month','Ayı aktar','download')}</div></div>`;}
function openExport(){openModal(`${modalHeader('Excel\u2019e aktar','Excel dosyalar\u0131 rapor kopyas\u0131d\u0131r. Eksiksiz geri y\u00fckleme i\u00e7in JSON yede\u011fi kullan\u0131n.')}<div class="modal-body"><div class="card" style="padding:15px;margin-bottom:13px"><h3>${ui.week}. hafta \u00b7 ${ui.year}</h3><p class="help-note" style="margin:7px 0 13px">${fmt(weekStart())} \u2013 ${fmt(dates()[5])}. Haftan\u0131n ara\u00e7lar\u0131; durumlar, tesis giri\u015f, i\u015flem bitti, tesis \u00e7\u0131k\u0131\u015f ve kalma s\u00fcresiyle.</p>${button('export-week','Haftay\u0131 Excel\u2019e aktar','download','primary')}</div><div class="card" style="padding:15px"><h3>Tek g\u00fcn\u00fcn raporu</h3><div class="actions" style="margin-top:12px"><select id="export-day" aria-label="Aktar\u0131lacak g\u00fcn">${dates().map((d,i)=>`<option value="${d}" ${d===defaultDate()?'selected':''}>${DAYS[i]} \u00b7 ${fmt(d)}</option>`).join('')}</select>${button('export-day','G\u00fcn\u00fc aktar','download')}</div></div>${monthExportCard()}</div><div class="modal-footer">${button('export-reg','Plaka kay\u0131tlar\u0131n\u0131 aktar','registry')}${button('close-modal','Kapat')}</div>`);}
async function exportExcel(mode,opt={}){try{if(!window.PCSXLSX)throw new Error('Excel bile\u015feni y\u00fcklenemedi.');const selected=mode==='day'?(document.getElementById('export-day')?.value||defaultDate()):null,month=mode==='month'?(opt.month||document.getElementById('export-month')?.value||TODAY.slice(0,7)):'';const data={state:structuredClone(state),year:ui.year,week:ui.week,monday:weekStart(),selectedDate:selected,month,weekOf:d=>weekInfo(d).week,demo:ui.demo,customerPriority:custPriorityList};const out=PCSXLSX.makeWorkbook(data,mode);downloadBlob(out.blob,out.name);closeModal();toast('Excel dosyas\u0131 haz\u0131rland\u0131 ve indirildi.');}catch(e){toast('Excel aktar\u0131m\u0131 tamamlanamad\u0131: '+e.message,true);}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,id=b.dataset.id;
 if(a==='bulk-clear'){selectedIds.clear();render();return;}
 if(a==='bulk-onsite'||a==='bulk-t1'||a==='bulk-done'){
  const key=a.slice(5);const ids=[...selectedIds];if(!ids.length)return;
  if(signatureV2On()&&document.getElementById('modal')?.open)closeModal();
  busy=true;onlineUI();
  try{const {data,error}=await client.from('visits').update({[key]:true}).in('id',ids).select('*');if(error)throw error;
   applyLocal('visits',data);selectedIds.clear();busy=false;render();syncData();toast(`${ids.length} araç güncellendi.`);
  }catch(err){toast(friendly(err),true);}
  finally{busy=false;onlineUI();}
  return;
 }
 if(a==='nav'){ui.page=b.dataset.page;render();return;}
 if(a==='select-visit'){if(signatureV2On()&&sahneUygun()){kSet(sahneKey(),'acik');}if(window.innerWidth<1440&&canEdit()&&!sahneAcik()){pendingVisit=null;return openVisitForm(id);}ui.selected=id;{const md=document.getElementById('modal');if(md.open)closeModal();}if(ui.page!=='pano')ui.page='pano';render();if(sahneAcik())sahneyeGit();return;}
 if(a==='prev-week')return changeWeek(-1);if(a==='next-week')return changeWeek(1);
 if(a==='this-week'){ui.year=weekNow.year;ui.week=weekNow.week;ui.day='all';ui.collapsed.clear();return render();}
 if(a==='day'){ui.day=b.dataset.date;return render();}
 if(a==='collapse'){ui.collapsed.has(b.dataset.date)?ui.collapsed.delete(b.dataset.date):ui.collapsed.add(b.dataset.date);return render();}
 if(a==='add-visit'){pendingVisit=null;return openVisitForm(null,b.dataset.date||defaultDate());}
 if(a==='edit-visit'){pendingVisit=null;return openVisitForm(id);}
 if(a==='add-reg'){pendingVisit=null;return openRegistryForm();}
 if(a==='edit-reg'){pendingVisit=null;return openRegistryForm(id);}
 if(a==='customer-profile'){customerProfile(b.dataset.name);return;}
 if(a==='prio-up'||a==='prio-down'){const i=Number(b.dataset.i),j=a==='prio-up'?i-1:i+1;if(j<0||j>=custPriorityList.length)return;[custPriorityList[i],custPriorityList[j]]=[custPriorityList[j],custPriorityList[i]];render();return;}
 if(a==='prio-del'){custPriorityList.splice(Number(b.dataset.i),1);render();return;}
 if(a==='prio-add'){custPriorityList.push({match:'',color:'#2dd4bf'});render();return;}
 if(a==='prio-save'){
  if(!canEdit())return;
  const clean=custPriorityList.map(e=>({match:String(e.match||'').trim(),color:e.color||'#2dd4bf'})).filter(e=>e.match);
  busy=true;onlineUI();
  try{let {error}=await client.rpc('save_app_setting',{p_key:'customer_priority',p_value:clean});if(error&&error.code==='PGRST202')({error}=await client.from('app_settings').update({value:clean,updated_at:new Date().toISOString()}).eq('key','customer_priority').select());if(error)throw error;custPriorityList=clean;generation++;prioDirty=false;busy=false;render();syncData();toast('Öncelik listesi kaydedildi.');}
  catch(err){toast(err.code==='PGRST116'||/relation .app_settings. does not exist/i.test(err.message||'')?'Önce siralama-kurulumu SQL dosyasını çalıştırın (musteri-onceligi-kurulumu.sql).':friendly(err),true);}
  finally{busy=false;onlineUI();}
  return;
 }
 if(a==='register-current'){const form=document.getElementById('visit-form');pendingVisit={...visitFields(form),editingId:form.dataset.id||null};return openRegistryForm(null,pendingVisit.plate);}
 if(a==='delete-visit'){const v=state.visits.find(x=>x.id===id);if(v)confirmDialog('Ara\u00e7 geli\u015fini sil',`${v.plate} plakas\u0131n\u0131n ${fmt(v.date)} tarihli geli\u015fi silinecek. Ana plaka kayd\u0131 ve di\u011fer geli\u015fler korunur.`,async()=>{formVersion={id:v.id,updated_at:v.updated_at};if(await mutate(s=>s.visits=s.visits.filter(x=>x.id!==id))){closeModal();toast('Geli\u015f kayd\u0131 silindi.');}},'Geli\u015fi sil',true);return;}
 if(a==='delete-reg'){const r=state.registry.find(x=>x.id===id);if(r)confirmDialog('Ana plaka kayd\u0131n\u0131 sil',`${r.plate} plakas\u0131 ana kay\u0131tlardan silinecek. Ge\u00e7mi\u015f geli\u015fler korunur. Bu plaka sonraki yeni geli\u015flerde otomatik bulunamaz.`,async()=>{formVersion={id:r.id,updated_at:r.updated_at};if(await mutate(s=>s.registry=s.registry.filter(x=>x.id!==id))){closeModal();toast('Ana plaka kayd\u0131 silindi.');}},'Plakay\u0131 sil',true);return;}
 if(a==='close-modal'){pendingVisit=null;return closeModal();}
 if(a==='confirm'){const fn=confirmAction;if(fn){confirmAction=null;fn();}return;}
 if(a==='toggle-demo')return toggleDemo();if(a==='export')return openExport();
 if(a==='export-week')return exportExcel('week');if(a==='export-day')return exportExcel('day');if(a==='export-month')return exportExcel('month');if(a==='export-customers')return exportCustomers();if(a==='export-reg')return exportExcel('registry');if(a==='template')return exportExcel('template');
 if(a==='import-reg'){document.getElementById('registry-file').click();return;}
 if(a==='backup')return backup();
 if(a==='print'){const prior=new Set(ui.collapsed);ui.collapsed.clear();render();window.print();ui.collapsed=prior;render();return;}
});
document.addEventListener('change',async e=>{const t=e.target;if(t.classList.contains('prio-color')||t.classList.contains('prio-match')){const i=Number(t.dataset.i);if(!custPriorityList[i])return;if(t.classList.contains('prio-color'))custPriorityList[i].color=t.value;else custPriorityList[i].match=t.value;return;}if(t.classList.contains('row-select')){if(t.checked)selectedIds.add(t.dataset.id);else selectedIds.delete(t.dataset.id);render();return;}if(t.dataset.check){const key=t.dataset.check,id=t.dataset.id,value=t.checked;if(!await mutate(s=>{const v=s.visits.find(x=>x.id===id);if(v)v[key]=value;}))render();return;}if(t.id==='year-select'){ui.year=Number(t.value);ui.week=Math.min(ui.week,weekInfo(`${ui.year}-12-28`).week);ui.day='all';ui.collapsed.clear();render();}if(t.id==='week-select'){ui.week=Number(t.value);ui.day='all';ui.collapsed.clear();render();}if(t.id==='day-select'){ui.day=t.value;render();}if(t.id==='registry-file')readRegistryFile(t.files[0]);});
document.addEventListener('input',e=>{if(e.target.id==='board-search'){ui.search=e.target.value;render();}if(e.target.id==='registry-search'){ui.regSearch=e.target.value;render();}if(e.target.id==='f-plate'&&document.getElementById('visit-form'))handlePlate();});
document.addEventListener('submit',async e=>{
 if(e.target.id==='registry-form'){e.preventDefault();const f=e.target,fd=new FormData(f),id=f.dataset.id;const r={id:id||uid(),plate:plateText(fd.get('plate')),customer:String(fd.get('customer')||'').trim(),declaration:String(fd.get('declaration')||'').trim(),carrier:String(fd.get('carrier')||'').trim(),registration:kgText(fd.get('registration'))};if(!norm(r.plate)||!r.customer)return formError('Plaka ve m\u00fc\u015fteri zorunludur.');if(state.registry.some(x=>x.id!==id&&norm(x.plate)===norm(r.plate)))return formError('Bu plaka zaten kay\u0131tl\u0131. Mevcut kayd\u0131 d\u00fczenleyin.');if(!id&&state.registry.length>=10000)return formError('10.000 plaka s\u0131n\u0131r\u0131na ula\u015f\u0131ld\u0131.');if(await mutate(s=>{if(id)s.registry=s.registry.map(x=>x.id===id?r:x);else s.registry.push(r);})){const pending=pendingVisit;pendingVisit=null;closeModal();toast('Plaka kayd\u0131 kaydedildi.');if(pending)openVisitForm(pending.editingId||null,pending.date,{...pending,plate:r.plate});}return;}
 if(e.target.id==='visit-form'){e.preventDefault();const f=e.target,id=f.dataset.id,v=visitFields(f);const source=matchPlate(v.plate);if(source)v.plate=source.plate;if(f.elements.fee_amount&&f.elements.fee_amount.value.trim()&&!Number.isFinite(parseAmount(f.elements.fee_amount.value)))return formError('Ücret yalnızca sayı olmalı (örneğin 90 ya da 90,50).');if(!validDate(v.date))return formError('Ge\u00e7erli bir geli\u015f tarihi se\u00e7in.');if(weekday(v.date)===0)return formError('Pazar g\u00fcn\u00fc kay\u0131t al\u0131nmaz. Pazartesi\u2013Cumartesi aras\u0131nda bir g\u00fcn se\u00e7in.');const reg=matchPlate(v.plate);const skipReg=!reg&&id&&f.dataset.original===norm(v.plate);if(!v.customer)return formError('M\u00fc\u015fteri ad\u0131 zorunludur.');if(state.visits.some(x=>x.id!==id&&x.date===v.date&&norm(x.plate)===norm(v.plate))&&!window.confirm('Bu plaka i\u00e7in ayn\u0131 g\u00fcnde ba\u015fka bir geli\u015f kayd\u0131 var. Ayr\u0131 bir geli\u015f olarak kaydetmek istiyor musunuz?'))return;let regNote='';if(!skipReg){if(!reg)v.plate=plateText(v.plate);const ch=registryChange(reg,v);if(ch){if(!await writeRegistry(ch))return;regNote=ch.insert?'Ara\u00e7 geli\u015fi kaydedildi ve plaka kay\u0131tlar\u0131na eklendi.':'Ara\u00e7 geli\u015fi kaydedildi; plaka kayd\u0131ndaki bo\u015f bilgiler tamamland\u0131.';}}const prev=id?state.visits.find(x=>x.id===id):null;if(prev&&!('fee_amount' in v)){v.fee_amount=prev.fee_amount;v.fee_currency=prev.fee_currency;}v.id=id||uid();v.createdAt=prev?.createdAt||new Date().toISOString();if(await mutate(s=>{if(id)s.visits=s.visits.map(x=>x.id===id?v:x);else s.visits.push(v);})){const w=weekInfo(v.date);if(w.year!==ui.year||w.week!==ui.week){ui.year=w.year;ui.week=w.week;ui.day=v.date;}else if(ui.day!=='all')ui.day=v.date;ui.collapsed.delete(v.date);closeModal();render();toast(regNote||'Ara\u00e7 geli\u015fi kaydedildi.');ruhsatAfterSave();}return;}
});
window.PCS_TEST={parseFee,parseAmount,feeOf,norm,plateCountry,plateCountries,fmtCompactPlate,weekInfo,monday,addDays,validDate,weekday,stats,validateData,ruhsatPlates,ruhsatKinds,ruhsatResolve,ruhsatRank,ruhsatWeights,ruhsatPickWeights,getState:()=>structuredClone(state),getUI:()=>({...ui,collapsed:[...ui.collapsed]}),today:TODAY};
const client = window.createPCSClient('https://ollrccfqiqilbflanuik.supabase.co','sb_publishable_BV4TQSJ5lCNyTdRZV-Ouvg_bDOzBNQk');
let account=null, role='viewer', busy=false, loading=false, resync=false, generation=0, formVersion=null, lastSync='';
const writeActions=new Set(['cust-add','move-up','move-down','clear-order','bulk-onsite','bulk-t1','bulk-done','bulk-clear','prio-up','prio-down','prio-del','prio-add','prio-save','add-visit','edit-visit','delete-visit','add-reg','edit-reg','delete-reg','register-current','app-save','app-reset','app-preset','link-show','link-rotate','glink-show','glink-rotate','gvlink-show','gvlink-rotate','gacc-add','gacc-on','gacc-off','gacc-del','rep-save','rep-rotate','bkp-save','carry-next','bulk-next','wa-contacts-save','import-reg','import-confirm','clink-open','clink-rotate','ruhsat-open','msg-read','msg-apply','msg-all','msg-form','msg-addnew','msg-skip','msg-dismiss','msg-reread','ruhsat-add','ruhsat-form','ruhsat-clear','ruhsat-clip','ruhsat-dismiss','ruhsat-kg','ruhsat-kg-ok','ruhsat-reread']);
const disabledActions=new Set(['toggle-demo']);
const canEdit=()=>!!account&&role==='editor'&&!busy&&navigator.onLine!==false;
if(window.PCSNK)window.PCSNK.init({client,icon,toast,openModal,closeModal,today:()=>TODAY,wa:waLaunch,panoCustomers:()=>ui.demo?[]:[...state.registry,...state.visits].map(r=>r.customer)});
function authScreen(message=''){
 document.getElementById('app').innerHTML=`<div class="auth-wrap"><section class="auth-hero"><div class="auth-brand"><i class="auth-logo"><img src="logo.svg" alt=""></i>PCS TRANSİT YYS</div><div><h2>Araç geliş ve gümrük işlemlerini tek panelden takip edin.</h2><p>Plaka, müşteri, beyanname ve T1 durumları ekip üyeleri arasında anlık ve düzenli biçimde paylaşılır.</p><ul class="auth-points"><li><span class="dot">${icon('grid')}</span><div><b>Haftalık operasyon panosu</b>Pazartesi–Cumartesi günlerine göre gelen araçlar.</div></li><li><span class="dot">${icon('st_done')}</span><div><b>Tesiste, T1 yazıldı, işlemler bitti</b>Her aracın durumu ayrı ayrı işaretlenir.</div></li><li><span class="dot">${icon('chart')}</span><div><b>Raporlar ve Excel çıktısı</b>Günlük ve haftalık özetler, müşteri bazlı toplamlar.</div></li></ul><div class="auth-demo" aria-hidden="true"><div class="auth-demo-row">${plateHTML('PB 5126 PE - PB 2244 EC')}<span class="auth-chip on onsite">${icon('st_onsite')}Tesiste</span><span class="auth-chip on t1">${icon('st_t1')}T1</span><span class="auth-chip">${icon('st_done')}Bitti</span></div><div class="auth-demo-row">${plateHTML('34 ETK 42')}<span class="auth-chip on onsite">${icon('st_onsite')}Tesiste</span><span class="auth-chip on t1">${icon('st_t1')}T1</span><span class="auth-chip on done">${icon('st_done')}Bitti</span></div></div></div><small>PCS TRANSİT YYS · Ortak Çalışma</small></section><section class="auth-panel"><div class="card auth-card"><img class="auth-card-logo" src="logo.svg" alt=""><div class="eyebrow">ORTAK ÇALIŞMA</div><h1>Hoş geldiniz</h1><p class="lead">Araç operasyon panosuna kendi hesabınızla giriş yapın.</p><form id="auth-form"><div class="field"><label for="email">E-posta</label><input id="email" name="email" type="email" required autocomplete="username" placeholder="ad@sirket.com"></div><div class="field"><label for="password">Parola</label><input id="password" name="password" type="password" minlength="8" required autocomplete="current-password" placeholder="En az 8 karakter"></div><div class="auth-forgot"><button class="btn text small" type="button" data-action="reset-password">Parolamı unuttum</button></div><button class="btn primary" type="submit">Giriş yap</button><p id="auth-message" class="auth-msg" role="status">${esc(message)}</p></form><div class="auth-note">Hesaplar yönetici tarafından açılır. Erişim için yöneticinize başvurun.</div></div></section></div>`;
}
function onlineUI(){if(GUARD_ACCT)return;document.documentElement.classList.toggle('is-editor',role==='editor');
 for(const b of document.querySelectorAll('[data-action]')){
  if(disabledActions.has(b.dataset.action)){b.hidden=true;b.style.display='none';}
  if(writeActions.has(b.dataset.action)){b.disabled=!canEdit();if(role!=='editor'&&!b.classList.contains('plate-button'))b.style.display='none';}
 }
 document.querySelectorAll('[data-check]').forEach(x=>x.disabled=!canEdit());
 document.querySelectorAll('.row-select').forEach(x=>x.disabled=!canEdit());
 document.querySelectorAll('.prio-color,.prio-match,.app-set,.k-shared').forEach(x=>x.disabled=!canEdit());
 document.querySelectorAll('.wa-phone,.wa-mail,.wa-comes,#wa-fac,.wa-tpl').forEach(x=>x.disabled=!canEdit());
 if(VIEW_TOKEN)document.querySelectorAll('[data-action^="wa-"]').forEach(x=>x.style.display='none');
 if(VIEW_TOKEN){const user=document.querySelector('.sidebar-user');if(user)user.innerHTML=`<span><span class="acct-name">Sadece görüntüleme</span><small>Otomatik güncellenir · ${esc(lastSync)}</small></span>`;const status=document.querySelector('.save-status');if(status)status.textContent=storageError?'Bağlantı kesildi':`Güncel · ${lastSync}`;return;}
 const status=document.querySelector('.save-status');if(status)status.textContent=storageError?'Bağlantı kesildi · yeniden deneyin':busy?'Kaydediliyor…':`Güncel · ${lastSync}`;
 const card=document.querySelector('.local-card');if(card)card.innerHTML=`<strong>Ortak çalışma alanı</strong><p>Değişiklikler 15 saniyede bir yenilenir.</p>${button('refresh','Şimdi yenile','','small')}`;
 const user=document.querySelector('.sidebar-user');if(user)user.innerHTML=`<span style="overflow-wrap:anywhere"><span class="acct-name">${esc(displayName(account?.email))}</span><small>${role==='editor'?'Düzenleyici':'Görüntüleyici'}</small>${button('signout','Çıkış yap','','small')}</span>`;
 const top=document.querySelector('.topbar-right');if(top&&!top.querySelector('[data-action="signout"]'))top.insertAdjacentHTML('beforeend',button('signout','Çıkış','','small'));
 waBadge();
}
function mapRow(r,table){return {...r,...(table==='visits'?{date:r.visit_date,time:(r.visit_time||'').slice(0,5),createdAt:r.created_at}:{}),customer:r.customer||'',declaration:r.declaration||'',carrier:r.carrier||'',registration:r.registration||'',note:r.note||''};}
/* Tam indirme: satır sayısı (parmak izinden) biliniyorsa 1000'lik sayfalar sırayla değil aynı anda istenir;
   kayıt arttıkça bekleme süresi uzamaz. Bu arada eklenen satır varsa kalan sayfalar sırayla alınır. */
async function fetchAll(table,count){const page=start=>client.from(table).select('*').order('id').range(start,start+999).then(({data,error})=>{if(error)throw error;return data;});
 const n=Math.max(1,Math.ceil((count||0)/1000)),pages=await Promise.all(Array.from({length:n},(_,i)=>page(i*1000)));
 while(pages[pages.length-1].length===1000)pages.push(await page(pages.length*1000));
 return pages.flat().map(r=>mapRow(r,table));}
/* Hafif senkron: 15 sn'lik yoklamada önce tabloların satır sayısı + son updated_at değerine bakılır (parmak izi);
   değişiklik yoksa hiçbir şey indirilmez. Değişiklik varsa ya da anlık bildirim gelirse tablonun tamamı değil, yalnızca
   son değişen satırlar (en yeni kaydın 2 dk öncesinden bu yana güncellenenler) indirilip listeye işlenir; satır sayısı
   tutmazsa (silinen kayıt) yalnızca id listesi çekilir. Aynı anda kaydedilen işlemlerin sırası karışabildiği için 2 dk
   geriye bakılır. Güvenlik için en geç 10 dakikada bir tüm tablolar baştan indirilir. Böylece Supabase'in aylık veri
   aktarımı, kayıt sayısı arttıkça büyümez. */
let syncPrint=null,syncUid='',fullSyncAt=0;const FULL_SYNC_MS=600000,SYNC_LOOKBACK_MS=120000;
async function tablePrint(t){const {data,count,error}=await client.from(t).select('updated_at',{count:'exact'}).order('updated_at',{ascending:false,nullsFirst:false}).limit(1);if(error)throw error;return {count,max:data?.[0]?.updated_at||''};}
async function remotePrint(){const [registry,visits,app_settings]=await Promise.all([tablePrint('registry'),tablePrint('visits'),tablePrint('app_settings').catch(()=>null)]);return {registry,visits,app_settings};}
const printPart=(p,t)=>p?.[t]?`${p[t].count}:${p[t].max}`:'-';
const tsMs=v=>{const n=Date.parse(v||'');return isNaN(n)?0:n;};
const byId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0; // Postgres'in uuid sırası (fetchAll ile aynı)
async function fetchChanged(table,cur,remote){let since=0;for(const r of cur){const n=tsMs(r.updated_at);if(n>since)since=n;}
 if(!since)return fetchAll(table,remote?.count);
 const got=[];for(let start=0;;start+=1000){const {data,error}=await client.from(table).select('*').gte('updated_at',new Date(since-SYNC_LOOKBACK_MS).toISOString()).order('id').range(start,start+999);if(error)throw error;got.push(...data.map(r=>mapRow(r,table)));if(data.length<1000)break;}
 const m=new Map(cur.map(r=>[r.id,r]));for(const r of got)m.set(r.id,r);let rows=[...m.values()];
 if(remote&&rows.length!==remote.count){const ids=new Set();for(let start=0;;start+=1000){const {data,error}=await client.from(table).select('id').order('id').range(start,start+999);if(error)throw error;data.forEach(r=>ids.add(r.id));if(data.length<1000)break;}
  rows=rows.filter(r=>ids.has(r.id));if(rows.length!==ids.size)return fetchAll(table,ids.size);}
 return rows.sort(byId);}
/* Çevrimdışı okuma: son başarılı senkronun kopyası bu cihazda saklanır (son 60 gün + bitmemiş araçlar).
   İnternet yokken uygulama açılırsa bu kopya gösterilir; değişiklik yapılamaz. Çıkış yapınca silinir. */
const CACHE_KEY=STORE+'.cache';let lastSettings=null;
function isNetErr(e){return navigator.onLine===false||/Failed to fetch|NetworkError|Load failed|network request failed/i.test(String(e?.message||''));}
function saveCache(){if(!account?.id)return;try{const from=addDays(TODAY,-60);localStorage.setItem(CACHE_KEY,JSON.stringify({uid:account.id,at:new Date().toISOString(),role,registry:state.registry,visits:state.visits.filter(v=>!v.done||v.date>=from),settings:lastSettings}));}catch(_){try{localStorage.removeItem(CACHE_KEY);}catch(__){}}}
function loadCache(){try{const c=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');if(!c||c.uid!==account?.id||!Array.isArray(c.visits)||!Array.isArray(c.registry))return false;
 role=c.role==='editor'?'editor':'viewer';state=realState={...emptyState(),registry:c.registry,visits:c.visits,updatedAt:c.at};if(c.settings)applySettings(c.settings);
 storageError=`İnternet bağlantısı yok. ${tsText(c.at)} itibarıyla bu cihazda saklanan kayıtlar gösteriliyor; bağlantı gelince otomatik güncellenir.`;return true;}catch(_){return false;}}
function clearCache(){try{localStorage.removeItem(CACHE_KEY);}catch(_){}}
/* Bir istek takılırsa (bilgisayar uykudan çıkınca, ağ değişince) senkron sonsuza kadar "sürüyor" kalmasın:
   25 sn'den uzun süren senkron bırakılır, yenisi başlar; eskisinin sonucu (generation farkı) yok sayılır.
   (15 sn'lik yoklamanın katı olmasın diye 25 sn: ikinci yoklamada kesin devreye girer.) */
let syncRun=0,syncStarted=0;const SYNC_STUCK_MS=25000;
/* Anlık güncelleme: başka biri kayıt değiştirince Supabase Realtime haber verir, 15 sn'lik yoklama beklenmez.
   Tablolar Supabase'de "supabase_realtime" yayınına eklenmemişse bildirim gelmez; 15 sn'lik yoklama yine çalışır. */
let rtChannel=null,rtTimer=null;
function startRealtime(){if(VIEW_TOKEN||rtChannel||typeof client.channel!=='function')return;
 const ping=()=>{clearTimeout(rtTimer);rtTimer=setTimeout(()=>{if(!document.hidden)syncData({remote:true,poll:true,changed:true});},400);};
 try{rtChannel=client.channel('pcs-degisiklikler');for(const table of ['visits','registry','app_settings'])rtChannel.on('postgres_changes',{event:'*',schema:'public',table},ping);rtChannel.subscribe();}catch(_){rtChannel=null;}}
function stopRealtime(){clearTimeout(rtTimer);if(rtChannel){try{client.removeChannel(rtChannel);}catch(_){}rtChannel=null;}waStop();}
async function syncData(opts={}){
 if(!account||busy||GUARD_ACCT)return;if(loading){if(Date.now()-syncStarted<SYNC_STUCK_MS){resync=true;return;}generation++;}
 loading=true;const run=++syncRun;syncStarted=Date.now();const stamp=generation;const prevVisits=opts.remote&&(realState?.visits||[]).length?realState.visits:null;
 try{if(VIEW_TOKEN){const {data,error}=await client.rpc('public_board',{p_token:VIEW_TOKEN});if(error)throw error;if(stamp!==generation)return;
 role='viewer';state=realState={...emptyState(),registry:[],visits:(data?.visits||[]).map(r=>mapRow(r,'visits')),updatedAt:new Date().toISOString()};storageError='';lastSync=timeNow();applySettings(data?.settings||{});
 }else{if(!guardChecked){const g=await guardAccountCheck();if(stamp!==generation)return;if(g){enterGuardAccount(g);return;}}
 let fp=null;try{fp=await remotePrint();}catch(_){fp=null;}
 const same=t=>printPart(fp,t)===printPart(syncPrint,t);
 const full=!!opts.full||!fp||!syncPrint||syncUid!==account.id||!!storageError||Date.now()-fullSyncAt>=FULL_SYNC_MS;
 if(!full&&opts.poll&&!opts.changed&&same('registry')&&same('visits')&&same('app_settings')){lastSync=timeNow();const sd=document.querySelector('.saha-date small');if(sd)sd.textContent='Güncel · '+lastSync;return;}
 let registry,visits;const getSettings=full||!same('app_settings');
 if(full){let nextRole,error;[{data:nextRole,error},registry,visits]=await Promise.all([client.rpc('current_app_role'),fetchAll('registry',fp?.registry?.count),fetchAll('visits',fp?.visits?.count)]);if(error)throw error;if(stamp!==generation)return;
  role=nextRole==='editor'?'editor':'viewer';fullSyncAt=Date.now();syncUid=account.id;}
 else{const every=!opts.poll||!!opts.changed,cur=realState;
  [registry,visits]=await Promise.all([every||!same('registry')?fetchChanged('registry',cur.registry,fp.registry):cur.registry,every||!same('visits')?fetchChanged('visits',cur.visits,fp.visits):cur.visits]);if(stamp!==generation)return;}
 state=realState={...emptyState(),registry,visits,updatedAt:new Date().toISOString()};storageError='';lastSync=timeNow();syncPrint=fp;
 if(!feeProbed&&visits.length){feeProbed=true;feeCol=Object.prototype.hasOwnProperty.call(visits[0],'fee_amount');}
 if(!kantarProbed&&visits.length){kantarProbed=true;kantarCol=Object.prototype.hasOwnProperty.call(visits[0],'kantar_kg');}
 if(!ncProbed&&visits.length){ncProbed=true;ncCol=Object.prototype.hasOwnProperty.call(visits[0],'mrn');}   /* MRN / mühür sütunları var mı (guvenlik-kurulumu.sql) */   /* ücret sütunu var mı: gelen satırlardan anlaşılır; satır yoksa feeProbe sorar */
 if(getSettings)try{const {data:sRows,error:sErr}=await client.from('app_settings').select('*');if(!sErr&&Array.isArray(sRows)){lastSettings=Object.fromEntries(sRows.map(s=>[s.key,s.value]));applySettings(lastSettings);}else if(sErr)console.warn('Ayarlar okunamadı (ayar-okuma-duzeltmesi.sql çalıştırılmalı):',sErr.message);}catch(e){}}
 if(prevVisits)try{liveDiff(prevVisits,state.visits);}catch(_){}
 if(!VIEW_TOKEN)saveCache();
 render();
 }catch(e){syncPrint=null;if(stamp===generation){if(!VIEW_TOKEN&&isNetErr(e)&&!realState.visits.length&&!realState.registry.length&&loadCache()){render();return;}storageError=VIEW_TOKEN&&(e.code==='42501'||e.code==='PGRST202')?'Bu görüntüleme linki geçersiz ya da kapatılmış. Yeni linki yöneticiden isteyin.':'Veriler yenilenemedi. Son görülen kayıtlar gösteriliyor. '+friendly(e);render();}}
 finally{if(run!==syncRun)return;loading=false;if(account)onlineUI();if(resync){resync=false;syncData();}else if(account&&role==='editor'){maybeCarry();waTick();feeProbe();ncProbe();ncwInit();}}
}
/* Supabase giriş hataları: İngilizce ham mesaj yerine ne yapılacağını söyleyen Türkçe metin */
function authMsg(e){const c=e?.code||'',m=String(e?.message||'');
 if(c==='invalid_credentials'||/invalid login credentials/i.test(m))return 'E-posta ya da şifre hatalı. Şifrede büyük/küçük harfe dikkat edin; hesap Supabase’de açılmadıysa ofise haber verin.';
 if(c==='email_not_confirmed'||/email not confirmed/i.test(m))return 'Bu hesap onaylanmamış. Ofis, Supabase’de kullanıcıyı “Auto Confirm User” işaretli açmalı.';
 if(c==='user_banned'||/banned/i.test(m))return 'Bu hesap Supabase’de engellenmiş (ban). Ofis, Authentication → Users’ta engeli kaldırmalı.';
 if(c==='over_request_rate_limit'||/rate limit|too many/i.test(m))return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar deneyin.';
 return friendly(e);}
function friendly(e){if(isNetErr(e))return 'İnternet bağlantısı yok. Bağlantı gelince tekrar deneyin.';if(e.code==='23505')return 'Bu plaka zaten kayıtlı.';if(e.code==='42501')return 'Bu işlem için düzenleyici yetkisi gerekli.';if(e.code==='23514')return 'Plaka, müşteri ve Pazartesi–Cumartesi tarihini kontrol edin.';return e.message||'Bağlantıyı kontrol edip yeniden deneyin.';}
/* Kaydet beklemez: yazılan satır sunucunun döndürdüğü haliyle (yeni updated_at dahil) hemen listeye işlenir,
   yenileme arkada sürer. Önceden her kayıttan sonra yenileme bitene kadar beklenirdi; 10 dakikada bir sıra tam
   indirmeye gelince "Kaydet" uzun süre takılı kalıyordu. Yazmadan önce başlamış bir yenilemenin sonucu
   (generation farkı) yok sayılır, böylece eski liste yeni kaydın üstüne yazılmaz. */
function applyLocal(table,rows,gone){const m=new Map(realState[table].map(r=>[r.id,r]));if(gone)m.delete(gone);for(const r of rows)m.set(r.id,mapRow(r,table));
 state=realState={...realState,[table]:[...m.values()].sort(byId),updatedAt:new Date().toISOString()};generation++;saveCache();}
function payload(r,table){const fields=['plate','customer','declaration','carrier','registration'];const p=Object.fromEntries(fields.map(k=>[k,r[k]||'']));if(table==='visits') Object.assign(p,{visit_date:r.date,visit_time:r.time||null,onsite:r.onsite,t1:r.t1,done:r.done,note:r.note||''},feeCol?{fee_amount:feeAmt(r.fee_amount),fee_currency:feeAmt(r.fee_amount)==null?'':(r.fee_currency||'EUR')}:{});return p;}
/* Ücret (aylık müşteri raporu): her gelişte ayrı alan, fee_amount + fee_currency (kurulum: supabase/ucret-kurulumu.sql).
   Sütun yoksa (SQL çalıştırılmamış) hiçbir yazma isteğine eklenmez; ücret eskisi gibi notta kalır. Eski kayıtlarda notun
   başındaki tutar ("90 EURO · ...") rapora yine sayılır. */
let feeCol=false,feeProbed=false,ncCol=false,ncProbed=false,kantarCol=false,kantarProbed=false;
async function ncProbe(){if(ncProbed||VIEW_TOKEN||!client)return;ncProbed=true;try{const {error}=await client.from('visits').select('mrn').limit(1);ncCol=!error;}catch(_){ncCol=false;}if(ncCol)render();}
const feeAmt=v=>v==null||v===''||!Number.isFinite(Number(v))?null:Number(v);
async function feeProbe(){if(feeProbed||VIEW_TOKEN||!client)return;feeProbed=true;try{const {error}=await client.from('visits').select('fee_amount').limit(1);feeCol=!error;}catch(_){feeCol=false;}if(feeCol)render();}
const FEE_CUR=[['EUR','EUR · Euro'],['USD','USD · Dolar'],['TRY','TRY · Türk lirası'],['GBP','GBP · Sterlin']];
const FEE_WORDS={'EURO':'EUR','EUR':'EUR','€':'EUR','USD':'USD','DOLAR':'USD','DOLLAR':'USD','$':'USD','TL':'TRY','TRY':'TRY','₺':'TRY','LİRA':'TRY','LIRA':'TRY','GBP':'GBP','£':'GBP','STERLİN':'GBP','STERLIN':'GBP'};
/* "90", "90,5", "1.250,50", "1,250.50" → sayı (okunamazsa NaN) */
function parseAmount(s){s=String(s??'').trim().replace(/\s/g,'');if(!/^\d[\d.,]*$/.test(s))return NaN;
 const d=s.lastIndexOf('.'),c=s.lastIndexOf(',');let dec=-1;
 if(d>=0&&c>=0)dec=Math.max(d,c);else if(c>=0&&s.indexOf(',')===c&&s.length-c-1<=2)dec=c;else if(d>=0&&s.indexOf('.')===d&&s.length-d-1!==3)dec=d;
 const n=dec<0?s.replace(/[.,]/g,''):s.slice(0,dec).replace(/[.,]/g,'')+'.'+s.slice(dec+1);const v=Number(n);return Number.isFinite(v)?v:NaN;}
const FEE_RE='(\\d[\\d.,]*)\\s*(€|\\$|£|₺|[A-Za-zÇĞİÖŞÜçğıöşü]+)',FEE_SYM='(€|\\$|£|₺)\\s*(\\d[\\d.,]*)';
/* "90 EURO", "90 EUR (KDV hariç)", "€ 75", "$100" → {amount, cur} ya da null. Yalnızca tanınan para birimleri. */
function parseFee(text){text=String(text||'');const ok=(w,n)=>{const cur=FEE_WORDS[String(w).toLocaleUpperCase('tr-TR')],amount=parseAmount(n);return cur&&amount>=0&&amount<1e7?{amount:Math.round(amount*100)/100,cur}:null;};
 for(const m of text.matchAll(new RegExp(FEE_RE,'g'))){const r=ok(m[2],m[1]);if(r)return r;}
 for(const m of text.matchAll(new RegExp(FEE_SYM,'g'))){const r=ok(m[1],m[2]);if(r)return r;}
 return null;}
const feeFromNote=note=>{note=String(note||'');const m=new RegExp('^\\s*(?:'+FEE_RE+'|'+FEE_SYM+')').exec(note);return m?parseFee(m[0]):null;};
/* bir gelişin ücreti: ücret alanı, yoksa notun başındaki tutar (legacy) */
function feeOf(v){const a=feeAmt(v.fee_amount);if(a!=null)return {amount:a,cur:v.fee_currency||'EUR',legacy:false};const l=feeFromNote(v.note);return l?{...l,legacy:true}:null;}
const fmtMoney=(n,c='')=>new Intl.NumberFormat('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:2}).format(n)+(c?' '+c:'');
async function mutate(fn){
 if(!canEdit()){toast(navigator.onLine===false?'İnternet bağlantısı yok; değişiklik kaydedilemez. Bağlantı gelince tekrar deneyin.':'Düzenleyici yetkisi gerekli veya kayıt işlemi sürüyor.',true);return false;}
 const before=structuredClone(state),next=structuredClone(state);fn(next);const changes=[];
 for(const table of ['registry','visits']){const old=new Map(before[table].map(r=>[r.id,r]));for(const r of next[table]){const prior=old.get(r.id);old.delete(r.id);if(!prior||JSON.stringify(payload(prior,table))!==JSON.stringify(payload(r,table)))changes.push({table,r,prior});}for(const prior of old.values())changes.push({table,prior});}
 if(changes.length!==1){toast('Her seferinde tek kayıt değiştirin.',true);return false;}
 busy=true;onlineUI();const c=changes[0];
 try{let q;if(!c.prior)q=client.from(c.table).insert({id:c.r.id,...payload(c.r,c.table)});else{q=c.r?client.from(c.table).update(payload(c.r,c.table)):client.from(c.table).delete();q=q.eq('id',c.prior.id).eq('updated_at',formVersion?.id===c.prior.id?formVersion.updated_at:c.prior.updated_at);}
 const {data,error}=await q.select('*');if(error)throw error;if(data.length!==1)throw new Error('Kayıt başka bir kullanıcı tarafından değiştirildi veya silindi. Formu kapatıp güncel kaydı yeniden açın.');
 applyLocal(c.table,c.r?data:[],c.r?null:c.prior.id);busy=false;render();syncData();return true;
 }catch(e){toast(friendly(e),true);return false;}finally{busy=false;onlineUI();}
}
function dataView(){return `<section class="card"><h2>Ortak veriler</h2><p style="margin:15px 0">${state.registry.length} plaka · ${state.visits.length} geliş. Veriler Supabase üzerinde ortak saklanır. Günlük ve haftalık Excel dosyalarını Raporlar bölümünden indirebilirsiniz.</p>${button('backup','JSON kopyası indir','download','primary')}<p class="help-note">Bu dosya tüm geçmişin kopyasıdır. Toplu geri yükleme yönetici tarafından yapılır.</p></section>`;}
var VIEW_TOKEN=(new URLSearchParams(location.search).get('izle')||'').trim();
/* güvenlik linki (?guvenlik=ANAHTAR): giriş yapmadan yalnızca GİRİŞ / ÇIKIŞ ekranı.
   İzleme linki (?guvenlik-izle=ANAHTAR): aynı ekran, yalnızca görüntüleme (GİRİŞ / ÇIKIŞ yapamaz). */
var GUARD_Q=new URLSearchParams(location.search),GUARD_MARK_TOKEN=(GUARD_Q.get('guvenlik')||'').trim();
var GUARD_TOKEN=GUARD_MARK_TOKEN||(GUARD_Q.get('guvenlik-izle')||'').trim(),GUARD_VIEW=!!GUARD_TOKEN&&!GUARD_MARK_TOKEN;
/* güvenlik hesabı: kendi e-posta ve şifresiyle giren görevli yalnızca güvenlik ekranını görür ({name, active}) */
var GUARD_ACCT=null,guardChecked=false;
function inGuard(){return !!GUARD_TOKEN||!!GUARD_ACCT;}
var prioDirty=false,appearanceDirty=false,publicLink='',guardLink='',guardViewLink='';
const APP_FONTS={varsayilan:['Varsayılan · tasarımın yazısı (Kontrol Kulesi: Inter, Klasik: Roboto)','"PCS Roboto",Roboto,"Segoe UI",Arial,sans-serif'],eski:['Eski varsayılan (Inter / Segoe UI)','Inter,"Segoe UI",Arial,sans-serif'],segoe:['Segoe UI','"Segoe UI",Arial,sans-serif'],segoevar:['Segoe UI Variable','"Segoe UI Variable Text","Segoe UI",sans-serif'],arial:['Arial','Arial,Helvetica,sans-serif'],arialnarrow:['Arial Narrow (dar)','"Arial Narrow",Arial,sans-serif'],verdana:['Verdana','Verdana,Geneva,sans-serif'],tahoma:['Tahoma','Tahoma,Verdana,sans-serif'],trebuchet:['Trebuchet MS','"Trebuchet MS",Arial,sans-serif'],calibri:['Calibri','Calibri,Carlito,Arial,sans-serif'],candara:['Candara','Candara,Calibri,sans-serif'],corbel:['Corbel','Corbel,Calibri,sans-serif'],bahnschrift:['Bahnschrift','Bahnschrift,"Segoe UI",sans-serif'],franklin:['Franklin Gothic','"Franklin Gothic Medium","Franklin Gothic",Arial,sans-serif'],century:['Century Gothic','"Century Gothic",Futura,Arial,sans-serif'],lucida:['Lucida Sans','"Lucida Sans Unicode","Lucida Grande",sans-serif'],gill:['Gill Sans','"Gill Sans MT","Gill Sans",Calibri,sans-serif'],georgia:['Georgia','Georgia,"Times New Roman",serif'],cambria:['Cambria','Cambria,Georgia,serif'],constantia:['Constantia','Constantia,Georgia,serif'],palatino:['Palatino','"Palatino Linotype",Palatino,Georgia,serif'],consolas:['Consolas (eş aralıklı)','Consolas,"Courier New",monospace'],courier:['Courier New (daktilo)','"Courier New",Courier,monospace']};
const APP_PLATE_FONTS={ayni:['Genel yazı tipiyle aynı',''],...APP_FONTS,arialblack:['Arial Black (çok kalın)','"Arial Black",Arial,sans-serif']};
const APP_WEIGHTS={ince:'İnce',normal:'Normal',bold:'Kalın',extra:'Çok kalın',black:'En kalın'};
const APP_SIZES={cokkucuk:['Çok küçük',0.85],kucuk:['Küçük',0.92],normal:['Normal',1],buyuk:['Büyük',1.08],cokbuyuk:['Çok büyük',1.16],devasa:['En büyük',1.25]};
const APP_SPACING={dar:['Dar','-0.01em'],normal:['Normal','0'],genis:['Geniş','0.03em'],cokgenis:['Çok geniş','0.06em']};
const APP_PLATE={normal:['Normal','15px'],buyuk:['Büyük','17px'],cokbuyuk:['Çok büyük','19px'],devasa:['En büyük','22px']};
const APP_DENSITY={sikisik:['Sıkışık','7px'],normal:['Normal','16px'],genis:['Geniş','22px']};
const APP_TINT={yok:['Renksiz','0%'],hafif:['Hafif','8%'],normal:['Normal','15%'],guclu:['Güçlü','26%'],cokguclu:['Çok güçlü','40%']};
const APP_BG={gri:['Açık gri','#f5f7fa'],beyaz:['Beyaz','#ffffff'],sicak:['Sıcak (krem)','#faf8f3'],mavi:['Açık mavi','#f1f5fc'],yesil:['Açık yeşil','#f3f8f5']};
const APP_HALIGN={center:'Ortada',left:'Solda'};
const APP_BOARDVIEW={table:'Tablo',cards:'Kartlar'};
const APP_CHIPSTYLE={soft:'Yumuşak (sadece Bitti dolu renk)',solid:'Dolu renk'};
const APP_HEADSTYLE={minimal:'Sade (beyaz başlık, ince renkli çizgi)',band:'Renkli şerit'};
const APP_ROWSTYLE={minimal:'Sade (sadece bitenler hafif yeşil)',full:'Renkli (duruma göre tüm satır)'};
const APP_ONOFF={on:'Açık',off:'Kapalı'};
const APP_HSTR={hafif:['Hafif','12%'],normal:['Normal','24%'],koyu:['Koyu','45%'],cokkoyu:['Çok koyu','65%']};
const APP_DEFAULT={font:'varsayilan',plateFont:'ayni',weight:'normal',size:'normal',spacing:'normal',plateSize:'normal',density:'normal',tint:'normal',bg:'gri',headAlign:'center',headStrength:'normal',headStyle:'minimal',headLook:'isiltili',frameLook:'gecis',statusOrder:'',waitHours:'48',rowStyle:'minimal',chipStyle:'soft',liveNotify:'on',boardView:'table',plateBand:'on',statusIcons:'on',design:'kule',radius:'yumusak',colors:{onsite:'#f59e0b',t1:'#2f5fd0',done:'#15803d',brand:'#16233a',accent:'#3453d1'}};
const APP_PRESETS={klasik:['Kurumsal (önerilen)',{}],canli:['Canlı',{headStyle:'band',rowStyle:'full',chipStyle:'solid',weight:'bold',tint:'guclu',headStrength:'koyu',colors:{onsite:'#f97316',t1:'#2563eb',done:'#16a34a',brand:'#1e3a8a',accent:'#2563eb'}}],sade:['Sade',{tint:'hafif',headStrength:'hafif',bg:'beyaz',colors:{onsite:'#d97706',t1:'#3b82f6',done:'#059669',brand:'#334155',accent:'#475569'}}],kontrast:['Yüksek kontrast',{weight:'extra',size:'buyuk',plateSize:'buyuk',tint:'cokguclu',headStrength:'koyu',bg:'beyaz',colors:{onsite:'#b45309',t1:'#1e40af',done:'#166534',brand:'#000000',accent:'#1e40af'}}]};
const APP_COLOR_LABELS=[['onsite','TESİSTE işaretli'],['t1','T1 işaretli'],['done','BİTTİ işaretli'],['brand','Ana renk (düğmeler, seçili gün)'],['accent','Vurgu rengi (menü, seçili satır)']];
let appearance=structuredClone(APP_DEFAULT);
function textOn(hex){const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return '#fff';const n=parseInt(m[1],16),ch=[n>>16&255,n>>8&255,n&255].map(c=>{c/=255;return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);});const L=0.2126*ch[0]+0.7152*ch[1]+0.0722*ch[2];return L>0.179?'#1b1300':'#ffffff';}
function applyAppearance(){const r=document.documentElement,a=appearance,pick=(obj,k,d)=>(obj[k]||obj[d]),set=(n,v)=>r.style.setProperty(n,v);
 const font=pick(APP_FONTS,a.font,'varsayilan')[1];set('--ui-font',font);const pf=pick(APP_PLATE_FONTS,a.plateFont,'ayni')[1];set('--plate-font',pf||font);
 set('--ui-scale',String(pick(APP_SIZES,a.size,'normal')[1]));r.dataset.weight=APP_WEIGHTS[a.weight]?a.weight:'normal';
 const sp=pick(APP_SPACING,a.spacing,'normal')[1];set('--ui-spacing',sp);if(sp==='0')delete r.dataset.spacing;else r.dataset.spacing='1';
 set('--plate-size',pick(APP_PLATE,a.plateSize,'normal')[1]);set('--row-pad',pick(APP_DENSITY,a.density,'normal')[1]);set('--tint',pick(APP_TINT,a.tint,'normal')[1]);
 set('--bg',pick(APP_BG,a.bg,'gri')[1]);r.dataset.headAlign=APP_HALIGN[a.headAlign]?a.headAlign:'center';r.dataset.stIcons=a.statusIcons==='off'?'off':'on';r.dataset.headStyle=a.headStyle==='band'?'band':'minimal';r.dataset.headLook=a.headLook==='eski'?'eski':'isiltili';r.dataset.chipStyle=a.chipStyle==='solid'?'solid':'soft';r.dataset.rowStyle=a.rowStyle==='full'?'full':'minimal';set('--head-mix',pick(APP_HSTR,a.headStrength,'normal')[1]);
 for(const [k] of APP_COLOR_LABELS){const c=/^#[0-9a-f]{6}$/i.test(a.colors?.[k]||'')?a.colors[k]:APP_DEFAULT.colors[k];set('--c-'+k,c);set('--c-'+k+'-fg',textOn(c));}updateSaveBar();}
var customerContacts={},customerEmails={},customerComes={},facilityCodes=['Z34089'],contactsDirty=false;
const FAC_DEFAULT=['Z34089'];
const WA_DEFAULT={single:'Merhaba\n{PLAKA}\nPlakalı aracınız tesisimize varış yapmıştır.\nTalimat ve beyanname maillerinizi bekliyoruz.',multi:'Merhaba\n{PLAKALAR}\nPlakalı araçlarınız tesisimize varış yapmıştır.\nTalimat ve beyanname maillerinizi bekliyoruz.'};
var waTemplates={...WA_DEFAULT};
function applySettings(s){const dn=s.display_names;if(dn&&typeof dn==='object'&&!Array.isArray(dn))displayNames=Object.fromEntries(Object.entries(dn).map(([k,v])=>[String(k).toLowerCase(),String(v||'')]));const cc=s.customer_contacts;if(!contactsDirty&&cc&&typeof cc==='object'&&!Array.isArray(cc)){if(cc.numbers&&typeof cc.numbers==='object'){customerContacts=cc.numbers;customerEmails=cc.emails&&typeof cc.emails==='object'&&!Array.isArray(cc.emails)?cc.emails:{};customerComes=cc.comes&&typeof cc.comes==='object'&&!Array.isArray(cc.comes)?cc.comes:{};facilityCodes=Array.isArray(cc.facility_codes)&&cc.facility_codes.map(x=>String(x||'').trim()).filter(Boolean).length?cc.facility_codes.map(x=>String(x||'').trim().toUpperCase()).filter(Boolean):FAC_DEFAULT;waTemplates={...WA_DEFAULT,...(cc.templates&&typeof cc.templates==='object'?cc.templates:{})};}else{customerContacts=cc;customerEmails={};customerComes={};facilityCodes=FAC_DEFAULT;}}if(!prioDirty&&Array.isArray(s.customer_priority)&&s.customer_priority.length)custPriorityList=s.customer_priority;if(!appearanceDirty){const a=s.appearance&&typeof s.appearance==='object'?s.appearance:{};appearance={...APP_DEFAULT,...a,colors:{...APP_DEFAULT.colors,...(a.colors||{})}};applyAppearance();}}
function appSel(key,label,obj,lab=v=>v[0],hint=''){const a=appearance;return `<div class="field"><label for="app-${key}">${label}</label><select id="app-${key}" class="app-set" data-k="${key}">${Object.entries(obj).map(([k,v])=>`<option value="${k}" ${k===a[key]?'selected':''}>${esc(lab(v))}</option>`).join('')}</select>${hint?`<small>${hint}</small>`:''}</div>`;}
function appPreview(){const pc=custPriorityList[0]||{match:'ÖRNEK MÜŞTERİ',color:'#0f766e'};
 const chip=(k,l,on)=>`<input class="check-native" type="checkbox" tabindex="-1" aria-hidden="true" ${on?'checked':''}><span class="chk-toggle ${k==='onsite'?'amber':k==='t1'?'blue':'green'}">${stIcon(k)}${l}</span>`;
 const row=(n,cls,st,decl,plate,car)=>`<tr class="${cls}" style="--bc:${esc(pc.color||'#0f766e')}"><td class="num"><span>${n}</span></td><td class="check-cell">${chip('onsite','TESİSTE',st[0])}</td><td class="check-cell">${chip('t1','T1',st[1])}</td><td class="check-cell">${chip('done','BİTTİ',st[2])}</td><td class="info declaration">${decl}</td><td class="info plate"><span class="plate-button">${plateHTML(plate,'sm')}</span></td><td class="info">${car}</td></tr>`;
 return `<div class="set-preview"><span class="set-preview-label">Önizleme</span><div class="table-scroll app-preview"><table class="operations preview-ops"><tbody><tr class="block-head-row"><td colspan="7"><div class="block-head-bar" style="--bc:${esc(pc.color||'#0f766e')}"><span class="block-head-name">${esc(pc.match||'ÖRNEK MÜŞTERİ')}</span><span class="block-head-count">3 araç</span></div></td></tr>${row('01','row-onsite',[1,0,0],'ÖRNEK GIDA','34 ABC 101','ÖRNEK NAKLİYAT')}${row('02','row-t1',[1,1,0],MISSING,'CA 4821 KM - CA 1190 EK','ÖRNEK TRANS SRL')}${row('03','row-done',[1,1,1],'ÖRNEK METAL','X 5530 BM','ÖRNEK LOJİSTİK')}</tbody></table></div></div>`;}
function setPanel(id,ic,title,desc,body){if(!body)return '';const open=(ui.openPanels||(ui.openPanels=new Set())).has(id);return `<details class="set-panel" data-panel="${id}" ${open?'open':''}><summary><span class="set-ic">${icon(ic)}</span><span class="set-t"><b>${title}</b><small>${desc}</small></span><span class="set-chev">${icon('down')}</span></summary><div class="set-body">${body}</div></details>`;}
function settingsView(){return isKule()?kSettingsView():settingsViewClassic();}
function settingsViewClassic(){const a=appearance;const lbl=(o,k,d)=>{const v=o[k]||o[d];return Array.isArray(v)?v[0]:v;};
 const names=VIEW_TOKEN?[]:customerNames(),filled=names.filter(n=>customerContacts[n]).length;
 const dots=APP_COLOR_LABELS.map(([k])=>`<i class="set-dot" style="background:var(--c-${k})"></i>`).join('');
 const design=`<h3 class="set-sub">Tasarım</h3><div class="k-designs" role="group" aria-label="Tasarım">${DESIGNS.map(([k,l,d])=>`<button type="button" class="k-design ${k}${myDesign()===k?' on':''}" data-action="app-design" data-v="${k}" aria-pressed="${myDesign()===k}"><i aria-hidden="true"></i><b>${l}</b><small>${d}</small></button>`).join('')}</div><h3 class="set-sub">Renk temaları</h3>`;
 const theme=design+`<div class="app-presets">${Object.entries(APP_PRESETS).map(([k,[l]])=>`<button type="button" class="btn app-preset-btn" data-action="app-preset" data-p="${k}">${l}</button>`).join('')}</div><small class="app-hint">Bir temaya tıklayınca bütün görünüm ayarları ona göre dolar; sonra istediğiniz ayarı diğer bölümlerden tek tek değiştirebilirsiniz.</small><div class="actions" style="margin-top:14px">${button('app-reset','Varsayılana dön','refresh')}</div>`;
 const font=`<div class="app-grid">${appSel('font','Yazı tipi',APP_FONTS)}${appSel('weight','Yazı kalınlığı',APP_WEIGHTS,v=>v)}${appSel('size','Yazı boyutu',APP_SIZES,v=>v[0],'Tüm sayfayı büyütür veya küçültür.')}${appSel('spacing','Harf aralığı',APP_SPACING)}${appSel('plateFont','Plaka yazı tipi',APP_PLATE_FONTS)}${appSel('plateSize','Plaka yazı boyutu',APP_PLATE)}</div><small class="app-hint">Yazılar her zaman BÜYÜK HARF gösterilir.</small>`;
 const board=`<h3 class="set-sub">Pano</h3><div class="app-grid">${appSel('boardView','Açılış görünümü',APP_BOARDVIEW,v=>v,'Panodaki Tablo / Kartlar düğmesiyle her cihaz kendi tercihini de seçebilir.')}${appSel('rowStyle','Satır renklendirme',APP_ROWSTYLE,v=>v)}${appSel('density','Satır yüksekliği',APP_DENSITY)}${appSel('tint','Renkli satırlarda ton',APP_TINT,v=>v[0],'Sadece "Renkli" satır renklendirmede kullanılır.')}${appSel('bg','Sayfa arka planı',APP_BG)}</div>
 <h3 class="set-sub">Müşteri başlıkları</h3><div class="app-grid">${appSel('headStyle','Başlık stili',APP_HEADSTYLE,v=>v)}${appSel('headAlign','Başlık hizası',APP_HALIGN,v=>v)}${appSel('headStrength','Renkli şeritte ton',APP_HSTR,v=>v[0],'Sadece "Renkli şerit" başlık stilinde kullanılır.')}</div>
 <h3 class="set-sub">Durum düğmeleri ve plaka</h3><div class="app-grid">${appSel('chipStyle','İşaretli düğme stili',APP_CHIPSTYLE,v=>v)}${appSel('statusIcons','Düğmelerde simge',APP_ONOFF,v=>v)}${appSel('plateBand','Plakada ülke şeridi',APP_ONOFF,v=>v,'Ülke plakanın yazılışından tanınır (TR, BG, RO, GR, HU, CZ, AL, UA, MD).')}${appSel('liveNotify','Canlı değişiklik bildirimi',APP_ONOFF,v=>v,'Başka biri bir aracı değiştirdiğinde sağ altta kısa bildirim çıkar ve satır parlar.')}</div>${appPreview()}`;
 const colors=`<div class="app-colors">${APP_COLOR_LABELS.map(([k,l])=>`<div class="app-color-item"><input type="color" class="app-set" data-k="color-${k}" value="${esc(a.colors[k])}" aria-label="${l}"><div class="app-color-text"><span>${l}</span><input type="text" class="app-set app-hex" data-k="color-${k}" value="${esc(a.colors[k])}" maxlength="7" spellcheck="false" aria-label="${l} kodu"></div><span class="chip-prev ${k}">${['onsite','t1','done'].includes(k)?stIcon(k)+(k==='onsite'?'TESİSTE':k==='t1'?'T1':'BİTTİ'):'Örnek'}</span></div>`).join('')}</div><small class="app-hint">Renk kodunu (örneğin #0f766e) yazı kutusuna yapıştırabilirsiniz. Müşteri renkleri "Müşteri renkleri ve sıralama" bölümündedir.</small>${appPreview()}`;
 return `<div class="set-list">
 ${setPanel('theme','settings','Tasarım ve hazır temalar',`${(a.design||'kule')==='klasik'?'Klasik':'Kontrol Kulesi'} tasarım · Kurumsal, Canlı, Sade veya Yüksek kontrast`,theme)}
 ${setPanel('font','doc','Yazı',`${esc(a.font==='varsayilan'||!APP_FONTS[a.font]?(isKule()?'Inter':'Roboto'):(s=>(s.includes('·')?s.split('·')[1]:s).split('(')[0].trim())(lbl(APP_FONTS,a.font,'varsayilan')))} · ${esc(lbl(APP_WEIGHTS,a.weight,'normal'))} · ${esc(lbl(APP_SIZES,a.size,'normal'))} boyut`,font)}
 ${setPanel('board','grid','Pano ve tablo',`${esc(lbl(APP_BOARDVIEW,a.boardView,'table'))} görünüm · ${a.rowStyle==='full'?'renkli satırlar':'sade satırlar'} · ${a.headStyle==='band'?'renkli başlıklar':'sade başlıklar'}`,board)}
 ${setPanel('colors','chart','Renkler',`<span class="set-dots">${dots}</span> Durum, ana ve vurgu renkleri`,colors)}
 ${setPanel('customers','registry','Müşteri renkleri ve sıralama',`${custPriorityList.length} öncelikli müşteri · panodaki blok sırası ve renkleri`,priorityEditor())}
 ${setPanel('whatsapp','wa','WhatsApp',`${filled}/${names.length} müşterinin numarası kayıtlı · mail adresleri · mesaj şablonu`,contactsEditor())}
 ${setPanel('report','bell','Otomatik günlük rapor','Her iş günü yaklaşık 23:00’te e-postayla · özet ve günlük Excel',reportEditor())}
 ${setPanel('link','search','Görüntüleme linki','Giriş gerektirmeyen, sadece izleme linki',linkEditor())}
 ${setPanel('guardacct','user','Güvenlik hesapları','Görevli kendi e-posta ve şifresiyle girer · yalnızca güvenlik ekranı',guardAccountsEditor())}
 ${setPanel('guard','tablet','Güvenlik linki','Kapıdaki güvenlik için yalnızca GİRİŞ / ÇIKIŞ ekranı',guardLinkEditor())}
 ${setPanel('guardview','search','Güvenlik ekranı izleme linki','Güvenlik ekranını yalnızca görüntüleme · GİRİŞ / ÇIKIŞ yapılamaz',guardViewLinkEditor())}
 </div>
 <div class="save-bar${appearanceDirty?' show':''}" id="save-bar" role="status"><span>${icon('info')}Görünüm ayarlarında kaydedilmemiş değişiklik var.</span>${button('app-cancel','Vazgeç')}${button('app-save','Kaydet','check','primary')}</div>`;}
function updateSaveBar(){const b=document.getElementById('save-bar');if(b)b.classList.toggle('show',!!appearanceDirty);}
document.addEventListener('toggle',e=>{const d=e.target;if(!d?.classList?.contains('set-panel'))return;const s=ui.openPanels||(ui.openPanels=new Set());if(d.open)s.add(d.dataset.panel);else s.delete(d.dataset.panel);},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="app-cancel"]');if(!b)return;appearanceDirty=false;generation++;syncData();toast('Kaydedilmemiş görünüm değişiklikleri geri alındı.');});
function linkEditor(){if(role!=='editor'||VIEW_TOKEN)return '';return `<section class="card" style="margin-top:16px"><div class="card-header"><div><h2>Sadece görüntüleme linki</h2><p>Bu linki açan kişi giriş yapmadan panoyu, bekleyenleri ve raporları görür; hiçbir şeyi değiştiremez. Link kalıcıdır ve 15 saniyede bir kendiliğinden güncellenir.</p></div></div><div class="link-row"><input id="public-link" type="text" readonly value="${esc(publicLink)}" placeholder="Linki görmek için “Linki göster”e basın" aria-label="Görüntüleme linki">${publicLink?button('link-copy','Kopyala','doc'):button('link-show','Linki göster','search','primary')}</div><p class="help-note" style="margin-top:10px">Linki alan herkes kayıtları görebilir; yalnızca güvendiğiniz kişilerle paylaşın. Link yanlış ellere geçerse “Yeni link oluştur” deyin, eski link o an çalışmaz olur.</p><div class="actions" style="margin-top:12px">${button('link-rotate','Yeni link oluştur','refresh','danger')}</div></section>`;}
function customerNames(){const set=new Set();for(const v of state.visits)if(v.customer)set.add(v.customer);for(const r of state.registry)if(r.customer)set.add(r.customer);for(const n of Object.keys(customerContacts))set.add(n);return [...set].sort((a,b)=>custPriority(a)-custPriority(b)||a.localeCompare(b,'tr'));}
function contactsEditor(){if(VIEW_TOKEN)return '';const names=customerNames(),q=(ui.waSearch||'').toLocaleUpperCase('tr-TR'),list=names.filter(n=>!q||n.toLocaleUpperCase('tr-TR').includes(q));const filled=names.filter(n=>customerContacts[n]).length;
 return `<section class="card" style="margin-top:16px"><div class="card-header"><div><h2>WhatsApp numaraları ve mail adresleri</h2><p>Numara, araç bilgisini WhatsApp ile gönderirken hangi numaranın açılacağını belirler. Mail adresi ya da alan adı, gelen maillerin hangi müşteriye ait olduğunu bulur. ${filled}/${names.length} müşterinin numarası kayıtlı. Numaralar ve adresler görüntüleme linkinde gösterilmez.</p></div></div><div class="wa-fac"><label for="wa-fac"><b>Tesis kodları</b> · beyannamenin 30. kutusunda (Eşyanın bulunduğu yer) bu kodlardan biri yazan araç tesise gelecek sayılır, diğerleri "Tesise gelmeyecek" bölümüne düşer.</label><input type="text" id="wa-fac" value="${esc(ui.facText??facilityCodes.join(', '))}" placeholder="Z34089" autocomplete="off" spellcheck="false"></div><div class="search wa-search">${icon('search')}<input id="wa-search" type="search" placeholder="Müşteri ara" value="${esc(ui.waSearch||'')}" aria-label="Müşteri ara"></div><div class="wa-list">${list.map(n=>`<label class="wa-row"><span class="wa-dot" style="--bc:${custColor(n)}"></span><span class="wa-name">${esc(n)}</span><input type="tel" class="wa-phone" data-name="${esc(n)}" value="${esc(customerContacts[n]||'')}" placeholder="Örn. 0532 123 45 67 veya +359 88 123 4567" inputmode="tel" aria-label="${esc(n)} WhatsApp numarası"><input type="text" class="wa-mail" data-name="${esc(n)}" value="${esc(customerEmails[n]||'')}" placeholder="Mail: ad@firma.com, @firma.com" inputmode="email" autocomplete="off" spellcheck="false" aria-label="${esc(n)} mail adresi ya da alan adı"><span class="wa-comes-l" title="Mailde beyanname okunamazsa araç tesise gelecek sayılır"><input type="checkbox" class="wa-comes" data-name="${esc(n)}" ${customerComes[n]===false?'':'checked'}> Genelde tesise gelir</span></label>`).join('')||'<p class="help-note">Eşleşen müşteri yok.</p>'}</div><p class="help-note" style="margin-top:10px">Türkiye numaraları 0 ile yazılabilir (0532…); yabancı numaraları ülke koduyla yazın (+359…, +40…). Numarası olmayan müşteride WhatsApp kişi seçme ekranıyla açılır. Mail alanına birden çok adresi virgülle yazabilirsiniz; <b>@firma.com</b> yazarsanız o alan adından gelen tüm mailler bu müşteriye eşlenir (tam adres alan adından önceliklidir).</p>
 <div class="wa-tpl-wrap"><h3>Gönderilecek mesaj</h3><p class="help-note">Süslü parantez içindeki alanlar gönderirken aracın bilgisiyle değişir. Alana tıklayınca yazının içine eklenir.</p><div class="wa-tags">${WA_TAGS.map(([t,d])=>`<button type="button" class="wa-tag" data-tag="${t}" title="${esc(d)}">${t}</button>`).join('')}</div>
 <div class="wa-tpl-grid">${[['single','Tek araç (satırdaki ve paneldeki WhatsApp düğmesi)'],['multi','Toplu (müşteri başlığındaki WhatsApp düğmesi)']].map(([k,l])=>`<div class="wa-tpl-col"><label for="wa-tpl-${k}">${l}</label><textarea id="wa-tpl-${k}" class="wa-tpl" data-k="${k}" rows="7" spellcheck="false">${esc(waTemplates[k])}</textarea><span class="wa-prev-label">Önizleme</span><pre class="wa-preview" id="wa-prev-${k}">${esc(waMessage(waSample(k==='multi')))}</pre></div>`).join('')}</div>
 <div class="actions" style="margin-top:12px">${button('wa-tpl-reset','Varsayılan mesaja dön','refresh')}</div></div>
 <div class="actions" style="margin-top:14px">${button('wa-contacts-save','WhatsApp ayarlarını kaydet','check','primary')}</div></section>`;}
const WA_TAGS=[['{PLAKA}','Aracın plakası (çekici - dorse)'],['{PLAKALAR}','Toplu mesajda tüm plakalar, alt alta'],['{MÜŞTERİ}','Müşteri adı'],['{BEYANNAME}','Beyanname'],['{NAKLİYECİ}','Nakliyeci'],['{RUHSAT}','Ruhsat / kilo'],['{TARİH}','Geliş tarihi'],['{SAAT}','Geliş saati'],['{DURUM}','Tesiste / T1 / Bitti durumu'],['{ADET}','Toplu mesajda araç sayısı']];
function waSample(multi){const d=state.visits.filter(v=>v.customer);if(multi){const c=d[0]?.customer;const same=d.filter(v=>v.customer===c&&v.date===d[0].date);if(same.length>1)return same.slice(0,3);return [{plate:'CT 80 BWT - CT 70 BWT',customer:'ÖRNEK MÜŞTERİ',date:TODAY,time:'09:30',onsite:true,t1:false,done:false,declaration:'ÖRNEK',carrier:'ÖRNEK NAKLİYAT',registration:'15551'},{plate:'CT 40 BWT - CT 41 BWT',customer:'ÖRNEK MÜŞTERİ',date:TODAY,time:'10:10',onsite:true,t1:true,done:false,declaration:'ÖRNEK',carrier:'ÖRNEK NAKLİYAT',registration:'16329'}];}return [d[0]||{plate:'CT 80 BWT - CT 70 BWT',customer:'ÖRNEK MÜŞTERİ',date:TODAY,time:'09:30',onsite:true,t1:false,done:false,declaration:'ÖRNEK',carrier:'ÖRNEK NAKLİYAT',registration:'15551'}];}
function waNumber(name){const raw=customerContacts[name]||Object.entries(customerContacts).find(([k])=>k.toLocaleUpperCase('tr-TR')===String(name||'').toLocaleUpperCase('tr-TR'))?.[1]||'';let d=String(raw).replace(/[^\d+]/g,'');if(!d)return '';if(d.startsWith('+'))return d.slice(1).replace(/\D/g,'');d=d.replace(/\D/g,'');if(d.startsWith('00'))return d.slice(2);if(d.startsWith('0'))return '90'+d.slice(1);if(d.length===10&&d.startsWith('5'))return '90'+d;return d;}
function waKey(k){return String(k).toLocaleUpperCase('tr-TR').replace(/İ/g,'I').replace(/Ü/g,'U').replace(/Ş/g,'S').replace(/Ç/g,'C').replace(/Ğ/g,'G').replace(/Ö/g,'O').replace(/I/g,'I');}
function waMessage(list){if(!list.length)return '';const v=list[0],multi=list.length>1;const mark=b=>b?'✅':'⬜';const durum=x=>`${mark(x.onsite)} Tesiste  ${mark(x.t1)} T1 yazıldı  ${mark(x.done)} İşlemler bitti`;
 const plates=list.map(x=>x.plate).join('\n');const join=f=>[...new Set(list.map(f).filter(Boolean))].join(', ');
 const vals={PLAKA:multi?plates:v.plate,PLAKALAR:plates,MUSTERI:v.customer||'',BEYANNAME:multi?join(x=>x.declaration):(v.declaration||''),NAKLIYECI:multi?join(x=>x.carrier):(v.carrier||''),RUHSAT:multi?join(x=>kgText(x.registration)):kgText(v.registration),TARIH:fmt(v.date),SAAT:multi?join(x=>x.time):(v.time||''),DURUM:multi?list.map(x=>`${x.plate}: ${durum(x)}`).join('\n'):durum(v),ADET:String(list.length)};
 const tpl=(multi?waTemplates.multi:waTemplates.single)||(multi?WA_DEFAULT.multi:WA_DEFAULT.single);
 return tpl.replace(/\{([^{}\n]{2,20})\}/g,(m,k)=>{const key=waKey(k.trim());return key in vals?vals[key]:m;}).replace(/\n{3,}/g,'\n\n').trim();}
function waRefreshPreview(){for(const k of ['single','multi']){const el=document.getElementById('wa-prev-'+k);if(el)el.textContent=waMessage(waSample(k==='multi'));}}
function waLaunch(num,text){const q=(num?'phone='+num+'&':'')+'text='+encodeURIComponent(text);location.href='whatsapp://send?'+q;}
function openWhatsApp(list){if(!list.length)return;const num=waNumber(list[0].customer);waLaunch(num,waMessage(list));if(!num)toast(`${list[0].customer||'Bu müşteri'} için numara kayıtlı değil; WhatsApp'ta kişiyi seçin. Numarayı Ayarlar > WhatsApp numaraları bölümüne ekleyebilirsiniz.`);}
var displayNames={};
function displayName(email){const e=String(email||'').trim().toLowerCase();return displayNames[e]||(e.includes('@')?e.split('@')[0]:String(email).trim());}
/* işlem geçmişinde kimin yaptığı; güvenlik ekranından yapılanlar "Güvenlik" yazılır */
const actorName=l=>l.actor_email?displayName(l.actor_email):'Sistem';
function priorityEditor(){return `<section class="card" style="margin-top:16px"><div class="card-header"><div><h2>Öncelikli müşteri sıralaması</h2><p>Panoda blok sırasını ve rengini belirler. Listede olmayan müşteriler sona eklenir ve her biri kendiliğinden ayrı bir renk alır.</p></div></div><div id="prio-list">${custPriorityList.map((e,i)=>`<div class="prio-row"><input type="color" class="prio-color" data-i="${i}" value="${esc(e.color||'#2dd4bf')}" aria-label="${i+1}. sıra rengi"><input type="text" class="prio-match" data-i="${i}" value="${esc(e.match||'')}" placeholder="Müşteri adında geçen kelime, örn. BULTRANS" aria-label="${i+1}. sıra eşleşme metni"><button type="button" class="icon-btn" data-action="prio-up" data-i="${i}" aria-label="Yukarı taşı" ${i===0?'disabled':''}>${icon('up')}</button><button type="button" class="icon-btn" data-action="prio-down" data-i="${i}" aria-label="Aşağı taşı" ${i===custPriorityList.length-1?'disabled':''}>${icon('down')}</button><button type="button" class="icon-btn danger" data-action="prio-del" data-i="${i}" aria-label="Kaldır">${icon('trash')}</button></div>`).join('')||'<p class="help-note">Henüz öncelikli müşteri eklenmedi.</p>'}</div><div class="actions" style="margin-top:14px">${button('prio-add','Müşteri ekle','plus')}${button('prio-save','Kaydet','check','primary')}</div><p class="help-note" style="margin-top:10px">Eşleşme kelimesi, müşteri adının içinde geçen herhangi bir parçadır (büyük/küçük harf önemli değil). Aynı adı iki farklı şoför/şube için ayırmak istersen daha uzun bir parça yazın, örn. "ETL LOJ - ERVİN".</p></section>`;}
var panelId=null;
var DASH='<span class="dash">—</span>',MISSING='<span class="missing-tag" title="Beyanname girilmemiş">Eksik</span>';
var justChangedMap=new Map();
function justChanged(id){return Date.now()-(justChangedMap.get(id)||0)<2500;}
document.addEventListener('change',e=>{const t=e.target;if(t?.dataset?.check&&t.dataset.id){justChangedMap.set(t.dataset.id,Date.now());}},true);
/* ruhsat: sadece sayı yazılırsa sonuna KG ekle */
function kgText(s){s=String(s??'').trim();if(!s)return '';const m=s.match(/^(\d[\d.,\s]*?)\s*(kg|kgs|kilo|kilogram)?\.?$/i);return m?m[1].replace(/\s+/g,'')+' KG':s;}

/* Kantar ve yük: kantar = aracın kantarda tartılan toplam ağırlığı; yük = kantar − ruhsat kilosu (boş ağırlık).
   Kantar kaydı visits.kantar_kg sütununda tutulur (kurulum: supabase/musteri-linki-kantar-kurulumu.sql); sütun yoksa alanlar çıkmaz. */
const kgNum=s=>String(s??'').split('+').map(x=>x.replace(/\D/g,'')).filter(Boolean).map(Number).reduce((a,b)=>a+b,0);
const fmtKg=n=>Number(n).toLocaleString('tr-TR')+' KG';
function yukOf(v){const k=kgNum(v.kantar_kg);if(!k)return null;const r=kgNum(v.registration);return {kantar:k,reg:r,yuk:r?k-r:null};}
function kantarCalcHTML(reg,kantar){const r=kgNum(reg),k=kgNum(kantar);
 if(!k)return `<span>${icon('scale')}Kantar toplamını yazın; içindeki yük, ruhsat kilosu düşülerek hesaplanır.</span>`;
 if(!r)return `<span class="warn">${icon('info')}Ruhsat kilosu yazılı değil; yük hesaplanamıyor.</span>`;
 const y=k-r;return y<0?`<span class="warn">${icon('info')}Kantar (${esc(fmtKg(k))}) ruhsat kilosundan (${esc(fmtKg(r))}) küçük; kontrol edin.</span>`
  :`<span>${icon('scale')}İçindeki yük: <b>${esc(fmtKg(y))}</b> <small>= kantar ${esc(fmtKg(k))} − ruhsat ${esc(fmtKg(r))}</small></span>`;}
function kantarFields(v){if(!kantarCol)return '';
 return `<div class="field"><label for="f-kantar_kg">Kantar (toplam) <span class="optional">(isteğe bağlı)</span></label><div class="input-suffix"><input id="f-kantar_kg" name="kantar_kg" type="text" inputmode="numeric" value="${esc(v.kantar_kg||'')}" maxlength="7" placeholder="Örn. 38200" autocomplete="off"><span aria-hidden="true">KG</span></div></div><div class="field full"><div id="kantar-calc" class="kantar-calc" aria-live="polite">${kantarCalcHTML(v.registration,v.kantar_kg)}</div></div>`;}
function kantarInfo(v){const y=yukOf(v);return y?`<div><span>Kantar</span><b>${esc(fmtKg(y.kantar))}</b></div><div><span>Yük</span><b class="yuk-b${y.yuk!=null&&y.yuk<0?' neg':''}">${y.yuk==null?DASH:esc(fmtKg(y.yuk))}</b></div>`:'';}
function weightCell(v){const y=yukOf(v);
 if(!y&&altinOn()){const r=kgNum(v.registration);if(r)return `<span class="wt nil"><b>${esc(fmtKg(r))}</b><small class="wt-sub">boş ağırlık</small></span>`;}
 if(!y||y.yuk==null)return `${missOr(kgText(v.registration))}${y?`<small class="wt-sub">kantar ${esc(y.kantar.toLocaleString('tr-TR'))}</small>`:''}`;
 return `<span class="wt${y.yuk<0?' neg':''}" title="Yük = kantar − ruhsat"><b>${esc(fmtKg(y.yuk))}</b>${altinOn()?`<i class="wt-bar" aria-hidden="true"><u style="width:${Math.max(0,Math.min(100,Math.round(y.yuk/260)))}%"></u></i>`:''}<small class="wt-sub">${esc(y.kantar.toLocaleString('tr-TR'))} − ${esc(y.reg.toLocaleString('tr-TR'))}</small></span>`;}
/* Seçili araç kartındaki "Ağırlık" kutusu: ruhsat (boş ağırlık) ve toplam (kantar) birlikte yazılır. Kaydedilmemiş değerler
   ekran yenilense de silinmesin diye skDraft'ta tutulur. */
let skDraft=null;
function sideCalcHTML(reg,kantar){const r=kgNum(reg),k=kgNum(kantar),y=r&&k?k-r:null;
 const sub=y==null?(!r&&k?'Ruhsat kilosunu yazın':'Toplam kantarı yazın'):y<0?'Toplam, ruhsat kilosundan küçük; kontrol edin':`= ${esc(k.toLocaleString('tr-TR'))} − ${esc(r.toLocaleString('tr-TR'))}`;
 return `<small>İçindeki yük</small><b class="${y==null?'dim':y<0?'neg':''}">${y==null?'—':esc(fmtKg(y))}</b><em>${sub}</em>`;}
function kantarBlock(v){if(!kantarCol||!canEdit()||VIEW_TOKEN)return '';
 const d=skDraft&&skDraft.id===v.id?skDraft:null,reg=d?d.reg:regNum(v.registration),kan=d?d.kantar:(v.kantar_kg||'');
 const inp=(id,name,val,ph,aria)=>`<div class="input-suffix"><input id="${id}" name="${name}" type="text" inputmode="numeric" maxlength="12" value="${esc(val)}" placeholder="${ph}" aria-label="${aria}" autocomplete="off"><span aria-hidden="true">KG</span></div>`;
 return `<form id="kantar-form" class="side-kantar" data-id="${esc(v.id)}"><h3>${icon('scale')}Ağırlık</h3><label for="sk-reg">Ruhsat (boş ağırlık)</label>${inp('sk-reg','reg',reg,'Örn. 15400','Ruhsat boş ağırlık (kg)')}<label for="sk-input">Toplam (kantar)</label>${inp('sk-input','kantar',kan,'Örn. 38200','Kantar toplamı (kg)')}<div id="sk-calc" class="sk-res" aria-live="polite">${sideCalcHTML(reg,kan)}</div><button type="submit" class="btn primary">${icon('check')}Kaydet</button></form>`;}
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='f-kantar_kg'||t.id==='f-registration'){const c=document.getElementById('kantar-calc');if(c)c.innerHTML=kantarCalcHTML(document.getElementById('f-registration')?.value,document.getElementById('f-kantar_kg')?.value);}
 if(t.id==='sk-input'||t.id==='sk-reg'){const f=t.closest('form'),c=document.getElementById('sk-calc');if(!f)return;skDraft={id:f.dataset.id,reg:f.querySelector('#sk-reg').value,kantar:f.querySelector('#sk-input').value};if(c)c.innerHTML=sideCalcHTML(skDraft.reg,skDraft.kantar);}});
document.addEventListener('submit',async e=>{if(e.target.id!=='kantar-form')return;e.preventDefault();
 const f=e.target,id=f.dataset.id,fd=new FormData(f),rawK=String(fd.get('kantar')||'').trim(),rawR=String(fd.get('reg')||'').trim(),nk=kgNum(rawK),nr=kgNum(rawR);
 if(rawK&&(!nk||nk>200000)){toast('Toplam için geçerli bir kilo yazın (örn. 38200).',true);return;}
 const cur=state.visits.find(y=>y.id===id);if(!cur)return;
 const regChanged=rawR!==regNum(cur.registration);
 if(regChanged&&rawR&&(!nr||nr>200000)){toast('Ruhsat için geçerli bir kilo yazın (örn. 15400).',true);return;}
 const reg=rawR?kgText(String(nr)):'',kantarChanged=(nk||null)!==(kgNum(cur.kantar_kg)||null);
 if(await mutate(s=>{const x=s.visits.find(y=>y.id===id);if(!x)return;x.kantar_kg=nk||null;
  if(regChanged){x.registration=reg;const r=s.registry.find(y=>norm(y.plate)===norm(x.plate));if(r&&reg&&!String(r.registration||'').trim())r.registration=reg;}})){
  skDraft=null;justChangedMap.set(id,Date.now());render();toast(!kantarChanged&&regChanged?'Ruhsat kaydedildi.':nk?'Kantar kaydedildi.':'Kantar silindi.');}});
/* satırın boş yerine tıklayınca da o araç seçilir (geniş ekranda, yani yan kart varken; dar ekranda plakaya basmak kaydı açar) */
document.addEventListener('click',e=>{const tr=e.target.closest?.('table.operations tr[data-row-id]');if(!tr||(window.innerWidth<1440&&!sahneAcik())||e.defaultPrevented)return;
 const hit=e.target.closest('button,a,input,label,select,textarea,summary,[data-action]');if(hit&&tr.contains(hit))return;
 if(String(window.getSelection?.()||'').trim())return;
 const id=tr.dataset.rowId,same=panelId===id;ui.selected=id;if(!same)render();if(sahneAcik())sahneyeGit();});
function regNum(s){const k=kgText(s);return /^\d[\d.,]* KG$/.test(k)?k.slice(0,-3):String(s??'');}
function kgField(val,full){return `<div class="field${full?' full':''}"><label for="f-registration">Ruhsat (kilo) <span class="optional">(isteğe bağlı)</span></label><div class="input-suffix"><input id="f-registration" name="registration" type="text" inputmode="decimal" value="${esc(regNum(val))}" maxlength="150" placeholder="Örn. 15400" autocomplete="off"><span aria-hidden="true">KG</span></div><small>Sadece sayıyı yazın; kaydederken sonuna KG eklenir.</small></div>`;}
document.addEventListener('input',e=>{if(e.target.id==='f-plate'||e.target.id==='f-carrier'){const p=document.getElementById('plate-preview'),v=document.getElementById('f-plate')?.value.trim()||'';if(p)p.innerHTML=v?plateHTML(v.toLocaleUpperCase('tr-TR'),'',document.getElementById('f-carrier')?.value):'';}});
/* plaka ülkesi, simgeler, kart görünümü */
var PLATE_COUNTRY={TR:['Türkiye',0],BG:['Bulgaristan',1],RO:['Romanya',1],GR:['Yunanistan',1],HU:['Macaristan',1],AL:['Arnavutluk',0],UA:['Ukrayna',0],MD:['Moldova',0],CZ:['Çekya',1],PL:['Polonya',1],SK:['Slovakya',1],SI:['Slovenya',1],HR:['Hırvatistan',1],RS:['Sırbistan',0],BA:['Bosna Hersek',0],MK:['Kuzey Makedonya',0],LT:['Litvanya',1],LV:['Letonya',1],EE:['Estonya',1],DE:['Almanya',1],AT:['Avusturya',1],IT:['İtalya',1],NL:['Hollanda',1]};
var BG_RE=/^(A|B|BH|BP|BT|E|EB|EH|K|KH|M|H|OB|P|PA|PB|PK|PP|C|CA|CB|CC|CH|CM|CO|CT|T|TX|X|Y)\d{4}[A-Z]{1,2}$/;
var RO_RE=/^(B\d{2,3}|(AB|AR|AG|BC|BH|BN|BT|BV|BR|BZ|CS|CL|CJ|CT|CV|DB|DJ|GL|GR|GJ|HR|HD|IL|IS|IF|MM|MH|MS|NT|OT|PH|SM|SJ|SB|SV|TR|TM|TL|VS|VL|VN)\d{2,3})[A-Z]{3}$/;
/* Macaristan: 2022'den beri 4 harf + 3 rakam (AA BC-123). Eski Macar plakası (ABC-123) Moldova plakasıyla aynı biçimde;
   çiftin öbür plakası Macarsa ya da nakliyeci Macar firmasıysa (Kft., Zrt., "Hungary") Macar sayılır. */
var HU_CARRIER=/\b(KFT|ZRT|NYRT)\b|HUNGAR|MAGYAR/i;
function plateCountry(p,hu){const c=latinPlate(p||'').toLocaleUpperCase('tr-TR').replace(/İ/g,'I').replace(/[\s.\-]/g,'');
 if(/^\d{2}[A-Z]{1,3}\d{2,5}$/.test(c))return 'TR';if(BG_RE.test(c))return 'BG';/* Çekya: 1 rakam + bölge harfi + 1 harf/rakam + 4 rakam (3BT 6494, 1A2 3456) */if(/^[1-9][ABCEHJKLMPSTUZ][A-Z0-9]\d{4}$/.test(c))return 'CZ';if(RO_RE.test(c))return 'RO';if(/^[A-Z]{3}\d{4}$/.test(c))return 'GR';if(/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(c))return 'AL';if(/^[A-Z]{2}\d{4}[A-Z]{2}$/.test(c))return 'UA';if(/^[A-Z]{4}\d{3}$/.test(c))return 'HU';if(/^[A-Z]{3}\d{3}$/.test(c))return hu?'HU':'MD';return '';}
/* Biçimden tanınmayan ya da birkaç ülkede ortak olan (GR, MD, AL, UA biçimli) plakada nakliyecinin adı / şirket eki yol gösterir.
   Yalnızca gösterim içindir; ruhsat okumanın kullandığı plateCountry sıkı kalır. Sıra önemli: AT, DE'den önce. */
var ULKE_IPUCU=[['PL',/SP\.?\s*Z\s*\.?\s*O\.?\s*O|SPZOO|\bSP\.\s*J\b|POLSKA|POLAND|SPÓŁKA/],['MK',/DOOEL|SKOPJE|MACEDONIA|MAKEDON/],['RS',/SRBIJA|SERBIA|BEOGRAD|NOVI SAD/],['BA',/BOSNIA|BOSNA|SARAJEVO|BANJA LUKA/],
 ['HR',/CROATIA|HRVATSKA|ZAGREB/],['SI',/SLOVENIA|SLOVENIJA|LJUBLJANA/],['SK',/SLOVAK|SLOVENSKO|BRATISLAVA/],['CZ',/CZECH|PRAHA/],['LT',/\bUAB\b|LITHUAN|LIETUV/],['LV',/\bSIA\b|LATVI/],['EE',/\bOÜ(?![A-Z])|ESTONI/],
 ['AT',/AUSTRIA|\bWIEN\b/],['DE',/GMBH|DEUTSCHLAND|GERMANY/],['IT',/ITALIA|ITALY|TRASPORT|\bS\.P\.A\b/],['NL',/NEDERLAND|HOLLAND|\bB\.V\b/],['BG',/\bE?OOD\b|BULGARIA|ЕООД|ООД/],['RO',/ROMANIA|ROMÂNIA/],['GR',/HELLAS|GREECE/],['UA',/UKRAIN/],['MD',/MOLDOVA|CHISINAU/],['AL',/\bSH\.?P\.?K\b|ALBANIA/]];
function plateShown(p,hu,carrier){const cc=plateCountry(p,hu);if(cc&&!['GR','MD','AL','UA'].includes(cc))return cc;
 const c=latinPlate(p||'').toLocaleUpperCase('tr-TR').replace(/İ/g,'I').replace(/[\s.\-]/g,'');if(c.length<5||!/\d/.test(c)||!/[A-Z]/.test(c))return cc;
 const k=String(carrier||'').toUpperCase().replace(/İ/g,'I'),ipucu=ULKE_IPUCU.find(([,re])=>re.test(k))?.[0]||(/\bS\.?\s*R\.?\s*O\b/.test(k)?(/^[A-Z]{2}\d{3}[A-Z]{2}$/.test(c)?'SK':'CZ'):'');
 if(ipucu)return ipucu;
 /* nakliyeci yol göstermiyorsa: Lehistan biçimi (il harfiyle başlar, 4 rakam + 1 harf) */
 return !cc&&/^[BCDEFGKLNOPRSTWZ][A-Z]{1,2}\d{4}[A-Z]$/.test(c)?'PL':cc;}
/* [çekici ülkesi, dorse ülkesi, çekici, dorse] */
function plateCountries(p,carrier){const [tr,dr]=splitPlate(p);const hu=HU_CARRIER.test(carrier||'')||plateCountry(tr)==='HU'||plateCountry(dr)==='HU';return [tr?plateShown(tr,hu,carrier):'',dr?plateShown(dr,hu,carrier):'',tr,dr];}
function splitPlate(p){const s=String(p||'').trim();let parts=s.split(/\s*[–—\/]\s*|\s+-\s*|\s*-\s+/).filter(Boolean);if(parts.length===1)parts=s.split(/(?<=[A-ZÇĞİÖŞÜ])-(?=[A-ZÇĞİÖŞÜ])/i).filter(Boolean);return parts.slice(0,2).map(x=>x.trim().replace(/\s+/g,' '));}
var EU_STARS=(()=>{let d='';for(let i=0;i<12;i++){const a=i*Math.PI/6;d+=`<circle cx="${(12+8*Math.cos(a)).toFixed(2)}" cy="${(12+8*Math.sin(a)).toFixed(2)}" r="1.3" fill="#ffd33d"/>`;}return `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;})();
function plateHTML(p,size='',carrier=''){if(appearance?.plateBand==='off')return `<span class="lp-plain">${esc(p)}</span>`;const [c1,c2,tr,dr]=plateCountries(p,carrier);if(!tr)return '—';const i1=PLATE_COUNTRY[c1];
 const tip=`Çekici: ${i1?i1[0]:'ülke tanınamadı'}${dr?` · Dorse: ${PLATE_COUNTRY[c2]?.[0]||'ülke tanınamadı'}`:''}`;
 return `<span class="lp${size?' lp-'+size:''}${c1?'':' lp-unknown'}" title="${tip}"><span class="lp-band">${i1&&i1[1]?EU_STARS:''}<b>${c1||'?'}</b></span><span class="lp-num">${esc(tr)}${dr?`<i class="lp-sep"></i>${c2&&c2!==c1?`<em class="lp-cc2">${c2}</em>`:''}${esc(dr)}`:''}</span></span>`;}
function stIcon(k,force){if(!force&&appearance?.statusIcons==='off')return '';return signatureV2On()&&!force?sig2Icon(k==='done'?'circlecheck':k==='t1'?'doc':'home'):icon('st_'+k);}
const boardViewKey=()=>signatureV2On()?sig2Key('view'):STORE+'.view';
function boardView(){let v='';try{v=localStorage.getItem(boardViewKey())||'';}catch(e){}return v==='cards'||v==='table'?v:(window.innerWidth<760?'cards':(appearance?.boardView==='cards'?'cards':'table'));}
var ST_LABEL={onsite:'Tesiste',t1:'T1 yazıldı',done:'Bitti'};
const openCards=new Set();
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="card-more"]');if(!b)return;const id=b.dataset.id,on=!openCards.has(id);if(on)openCards.add(id);else openCards.delete(id);
 b.closest('.vcard')?.classList.toggle('open',on);b.setAttribute('aria-expanded',String(on));});
function vehicleCard(v){const nx=['onsite','t1','done'].find(k=>!v[k]),open=openCards.has(v.id),y=yukOf(v);
 const mini=[v.declaration||'Beyanname eksik',y&&y.yuk!=null?fmtKg(y.yuk):kgText(v.registration)].filter(Boolean).join(' · ');
 return `<article class="vcard${open?' open':''}${v.done?' done':''}${isLong(v)?' long':''}${v.id===panelId?' is-selected':''}${justChanged(v.id)?' just-changed':''}" style="--bc:${custColor(v.customer)}" data-card-id="${esc(v.id)}">
 <div class="vc-head"><input type="checkbox" class="row-select" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} kartını seç" ${selectedIds.has(v.id)?'checked':''}><button type="button" class="plate-button vc-plate" data-action="select-visit" data-id="${esc(v.id)}" title="Araç bilgilerini göster">${plateHTML(v.plate,'',v.carrier)}</button>${waitBadge(v)}</div>
 <button type="button" class="vc-more" data-action="card-more" data-id="${esc(v.id)}" aria-expanded="${open}"><span>${esc(mini)}</span>${icon('chevron')}</button>
 <div class="vc-info"><div><span>Beyanname</span><b title="${esc(v.declaration)}">${v.declaration?esc(v.declaration):MISSING}</b></div><div><span>Nakliyeci</span><b title="${esc(v.carrier)}">${esc(v.carrier)||DASH}</b></div><div><span>Ruhsat</span><b>${esc(kgText(v.registration))||DASH}</b></div>${kantarInfo(v)}<div><span>Geliş</span><b>${fmt(v.date)}${v.time?' · '+esc(v.time):''}</b></div></div>
 <div class="vc-steps">${[['onsite','amber'],['t1','blue'],['done','green']].map(([k,color])=>{const cid=`card-${esc(v.id)}-${k}`;return `<input class="check-native" id="${cid}" type="checkbox" data-check="${k}" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} ${ST_LABEL[k]}" ${v[k]?'checked':''}><label class="vc-step ${k}" for="${cid}">${stIcon(k,true)}<span>${ST_LABEL[k]}</span></label>`;}).join('')}</div>
 <div class="vc-foot">${nx?`<label class="vc-next" for="card-${esc(v.id)}-${nx}">${icon('chevron')}${ST_LABEL[nx]} yap</label>`:`<span class="vc-next finished">${stIcon('done',true)}İşlemler tamamlandı</span>`}<button type="button" class="icon-btn wa-btn" data-action="wa-send" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} bilgilerini WhatsApp ile gönder" title="WhatsApp ile müşteriye gönder">${icon('wa')}</button><button type="button" class="icon-btn danger" data-action="delete-visit" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} gelişini sil">${icon('trash')}</button></div>
 </article>`;}
function cardsView(rows){const groups=[];for(const v of sortRows(rows)){const k=v.customer||'';let g=groups[groups.length-1];if(!g||g.k!==k){g={k,rows:[]};groups.push(g);}g.rows.push(v);}
 return `<div class="card-board">${groups.map(g=>{const bc=custColor(g.k);return `<section class="card-group" style="--bc:${bc}"><div class="block-head-bar card-head" style="--bc:${bc}"><button type="button" class="block-head-name" data-action="customer-profile" data-name="${esc(g.k)}">${esc(g.k||'MÜŞTERİSİZ')}</button><span class="block-head-count">${g.rows.length} araç</span>${g.k?`<button type="button" class="wa-head" data-action="wa-customer" data-name="${esc(g.k)}" data-date="${esc(g.rows[0].date)}" title="Bu müşterinin bu günkü tüm araçlarını WhatsApp ile gönder">${icon('wa')}WhatsApp</button>`:''}</div><div class="vcards">${g.rows.map(vehicleCard).join('')}</div></section>`;}).join('')}</div>`;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="view-mode"]');if(!b)return;try{localStorage.setItem(boardViewKey(),b.dataset.v);}catch(_){}render();});
function ago(ts){const m=Math.max(0,Math.round((Date.now()-new Date(ts).getTime())/60000));if(!ts||isNaN(m))return '';return m<1?'az önce':m<60?m+' dk önce':m<1440?Math.round(m/60)+' sa önce':Math.round(m/1440)+' gün önce';}
/* son hareketler: kimin yaptığı işlem geçmişinden (visit_history) okunur. Araç değişmedikçe yeniden sorulmaz;
   geçmiş okunamazsa satır kişisiz, aracın o anki durumuyla gösterilir. */
var lastActs=new Map();
const ACT_TEXT={insert:'Araç gelişi eklendi',onsite_on:'Tesiste',t1_on:'T1 yazıldı',done_on:'İşlemler tamamlandı',exit_on:'Tesisten çıktı',edit:'Bilgiler düzenlendi'};
const ACT_COLOR={insert:'#8a96a8',onsite_on:'var(--c-onsite)',onsite_time:'var(--c-onsite)',t1_on:'var(--c-t1)',done_on:'var(--c-done)',done_time:'var(--c-done)',exit_on:'#1d4ed8',exit_time:'#1d4ed8'};
const actStamp=x=>String(x.updated_at||x.createdAt||'');
function lastAct(v){if(VIEW_TOKEN||!account)return null;const key=actStamp(v);let c=lastActs.get(v.id);
 if(!c||c.key!==key){c={key,log:null};lastActs.set(v.id,c);
  (async()=>{try{const {data,error}=await client.rpc('visit_history',{p_visit_id:v.id});if(error||!Array.isArray(data)||lastActs.get(v.id)!==c)return;
   c.log=data.reduce((a,l)=>l&&l.action&&(!a||new Date(l.at)>new Date(a.at))?l:a,null);if(c.log)activityRefresh();}catch(_){}})();}
 return c.log;}
function activityHTML(limit=4){const recent=state.visits.slice().sort((a,b)=>actStamp(b).localeCompare(actStamp(a))).slice(0,limit);
 for(const id of lastActs.keys())if(!recent.some(x=>x.id===id))lastActs.delete(id);
 const sText=x=>x.done?'İşlemler tamamlandı':x.t1?'T1 yazıldı':x.onsite?'Tesiste':'Araç gelişi eklendi';const sColor=x=>x.done?'var(--c-done)':x.t1?'var(--c-t1)':x.onsite?'var(--c-onsite)':'#8a96a8';
 return recent.map(x=>{const l=lastAct(x),t=l?ACT_TEXT[l.action]||LOG_TEXT[l.action]||l.action:sText(x),c=l?ACT_COLOR[l.action]||'#8a96a8':sColor(x),when=ago(l?l.at:actStamp(x));
  return `<button type="button" class="activity" data-action="select-visit" data-id="${esc(x.id)}"><i style="background:${c}"></i><span><b>${esc(t)}</b><small>${esc(x.plate)}${when?' · '+when:''}</small>${l?`<em class="activity-who">${icon('user')}${esc(actorName(l))}</em>`:''}</span></button>`;}).join('');}
function activityRefresh(){const el=document.getElementById('side-activity');if(el)el.innerHTML=activityHTML();}
function sidePanel(withActivity=true){const v=panelId?state.visits.find(x=>x.id===panelId):null;
 const card=v?`<section class="side-card" aria-label="Seçili araç"><div class="side-top"><span class="side-eyebrow">Seçili araç</span><button type="button" class="side-cust" data-action="customer-profile" data-name="${esc(v.customer)}" style="--bc:${custColor(v.customer)}">${esc(v.customer)||'Müşterisiz'}</button></div><div class="side-plate">${plateHTML(v.plate,'lg',v.carrier)}</div><div class="side-info"><div><span>Beyanname</span><b>${v.declaration?esc(v.declaration):MISSING}</b></div><div><span>Nakliyeci</span><b>${esc(v.carrier)||DASH}</b></div><div><span>Ruhsat</span><b>${esc(kgText(v.registration))||DASH}</b></div><div><span>Geliş</span><b>${fmt(v.date)}${v.time?' · '+esc(v.time):''}</b></div>${v.mrn?`<div class="full"><span>MRN</span><b>${esc(v.mrn)}</b></div>`:''}${v.seal_no?`<div><span>Mühür</span><b>${esc(v.seal_no)}</b></div>`:''}</div>${kantarBlock(v)}<div class="side-flow"><h3>İşlem akışı</h3>${[['onsite','Tesiste','Sahada'],['t1','T1 yazıldı','Evrak'],['done','İşlemler bitti','Kapanış']].map(([k,l,h],i)=>{const cid=`side-${esc(v.id)}-${k}`;return `<input class="check-native" id="${cid}" type="checkbox" data-check="${k}" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} ${l}" ${v[k]?'checked':''}><label class="flow-step" for="${cid}"><i>${stIcon(k,true)}</i><span>${l}</span><small>${h}</small></label>`;}).join('')}</div><div class="side-actions"><button type="button" class="btn" data-action="edit-visit" data-id="${esc(v.id)}">Kaydı düzenle</button><button type="button" class="btn" data-action="customer-profile" data-name="${esc(v.customer)}">Müşteri geçmişi</button><button type="button" class="btn copy-btn" data-action="copy-visit" data-id="${esc(v.id)}" title="Bilgileri panoya kopyala (C)">${icon('copy')}Bilgileri kopyala</button><button type="button" class="btn wa-full" data-action="wa-send" data-id="${esc(v.id)}">${icon('wa')}WhatsApp ile gönder</button>${v.mrn?`<button type="button" class="btn wa-full" data-action="wa-mrn" data-id="${esc(v.id)}" title="Plaka, MRN ve mühür numarasını WhatsApp mesajı olarak hazırla">${icon('wa')}MRN · mühür mesajı</button>`:''}</div></section>`:`<section class="side-card"><span class="side-eyebrow">Seçili araç</span><p class="side-empty">Listeden bir plakaya tıklayın; aracın bilgileri burada açılır.</p></section>`;
 return `<aside class="side-panel">${card}${withActivity&&state.visits.length?`<section class="side-card" aria-label="Son hareketler"><h3>Son hareketler</h3><div id="side-activity" class="activity-list">${activityHTML()}</div></section>`:''}</aside>`;}
function footer(){return `<footer class="footnote"><span>Supabase ortak veri tabanı · ${role==='editor'?'Düzenleyici':'Salt görüntüleme'}</span><span>Pazartesi — Cumartesi</span></footer>`;}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;
 if(disabledActions.has(action)||(writeActions.has(action)&&!canEdit())||(!account&&!GUARD_TOKEN&&action!=='reset-password')){e.preventDefault();e.stopImmediatePropagation();return;}
 if(action==='refresh'){e.stopImmediatePropagation();await syncData({full:true});}
 if(action==='signout'){e.stopImmediatePropagation();const {error}=await client.auth.signOut();if(error)toast(friendly(error),true);}
 if(action==='reset-password'){
  e.stopImmediatePropagation();const form=document.getElementById('auth-form');const msg=document.getElementById('auth-message');if(!form.elements.email.reportValidity())return;b.disabled=true;
  try{const email=form.elements.email.value.trim(),redirect=location.origin+location.pathname;const result=await client.auth.resetPasswordForEmail(email,{redirectTo:redirect});if(result.error)throw result.error;msg.textContent='E-postanıza gelen bağlantıyı açın. Posta gelmezse yöneticiye bildirin.';}catch(err){msg.textContent=friendly(err);}finally{b.disabled=false;}
 }
},true);
document.addEventListener('submit',async e=>{
 if(e.target.id==='auth-form'){e.preventDefault();e.stopImmediatePropagation();const form=e.target,b=form.querySelector('[type=submit]');b.disabled=true;try{const {error}=await client.auth.signInWithPassword({email:form.elements.email.value.trim(),password:form.elements.password.value});if(error)throw error;}catch(err){document.getElementById('auth-message').textContent=authMsg(err);}finally{b.disabled=false;}}
 else if(e.target.id==='recovery-form'){e.preventDefault();e.stopImmediatePropagation();const {error}=await client.auth.updateUser({password:e.target.elements.password.value});if(error)toast(friendly(error),true);else{closeModal();toast('Parola güncellendi.');}}
 else if(!canEdit()){e.preventDefault();e.stopImmediatePropagation();}
},true);
client.auth.onAuthStateChange((event,session)=>{
 if(VIEW_TOKEN||GUARD_TOKEN)return;
 setTimeout(async()=>{const userChanged=(session?.user?.id||null)!==(account?.id||null);if(GUARD_ACCT){if(userChanged)location.reload();return;}if(userChanged){generation++;role='viewer';guardChecked=false;}account=session?.user||null;if(!account){stopRealtime();state=realState=emptyState();clearCache();selectedIds.clear();closeModal();authScreen();return;}if(userChanged)stopRealtime();startRealtime();await syncData();if(event==='PASSWORD_RECOVERY')openModal(`${modalHeader('Yeni parola')}<form id="recovery-form"><div class="modal-body"><label>Yeni parola <input name="password" type="password" minlength="8" required autocomplete="new-password"></label></div><div class="modal-footer"><button class="btn primary">Parolayı kaydet</button></div></form>`);},0);
});
function registryChange(reg,v){
 const keys=['customer','declaration','carrier','registration'];
 if(!reg)return {insert:{id:uid(),plate:plateText(v.plate),customer:v.customer||'',declaration:v.declaration||'',carrier:v.carrier||'',registration:v.registration||''}};
 const fill={};for(const k of keys)if(!reg[k]&&v[k])fill[k]=v[k];
 return Object.keys(fill).length?{update:reg,fill}:null;
}
async function writeRegistry(ch){
 busy=true;onlineUI();
 try{const q=ch.insert?client.from('registry').insert(ch.insert):client.from('registry').update(ch.fill).eq('id',ch.update.id).eq('updated_at',ch.update.updated_at);
  const {data,error}=await q.select('*');if(error)throw error;
  if(data.length!==1)throw new Error('Plaka kayd\u0131 ba\u015fka bir kullan\u0131c\u0131 taraf\u0131ndan de\u011fi\u015ftirildi. Formu kapat\u0131p yeniden deneyin.');
  applyLocal('registry',data);return true;
 }catch(e){toast(friendly(e),true);return false;}
 finally{busy=false;onlineUI();}
}let carriedFor='';
async function maybeCarry(){
 const wd=weekday(TODAY);if(wd<1||wd>6||carriedFor===TODAY||busy||!canEdit())return;carriedFor=TODAY;
 const from=addDays(TODAY,-7);
 const ids=state.visits.filter(v=>!v.done&&v.date>=from&&v.date<TODAY).map(v=>v.id);
 if(!ids.length)return;
 busy=true;onlineUI();
 try{const patch={visit_date:TODAY};if(orderReady())patch.sort_order=null;
  const {data,error}=await client.from('visits').update(patch).in('id',ids).eq('done',false).select('*');
  if(error)throw error;applyLocal('visits',data);busy=false;render();syncData();
  toast(`${data.length} tamamlanmam\u0131\u015f ara\u00e7 bug\u00fcne aktar\u0131ld\u0131.`);
 }catch(e){toast('Tamamlanmam\u0131\u015f ara\u00e7lar aktar\u0131lamad\u0131: '+friendly(e),true);}
 finally{busy=false;onlineUI();}
}let dragId=null;
async function saveOrder(ids){
 busy=true;onlineUI();
 try{const {error}=await client.rpc('set_visit_order',{p_ids:ids});if(error)throw error;busy=false;await syncData();}
 catch(err){toast(err.code==='PGRST202'?'S\u0131ralama i\u00e7in veritaban\u0131 kurulumu gerekli (siralama-kurulumu.sql).':friendly(err),true);}
 finally{busy=false;onlineUI();}
}
const dropClear=()=>document.querySelectorAll('.drop-before,.drop-after,.dragging').forEach(x=>x.classList.remove('drop-before','drop-after','dragging'));
const rowOf=e=>e.target.closest?e.target.closest('tr[data-row-id]'):null;
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action="move-up"],[data-action="move-down"]');if(!b||!canEdit())return;
 const v=state.visits.find(x=>x.id===b.dataset.id);if(!v)return;
 const day=sortRows(state.visits.filter(x=>x.date===v.date));const i=day.findIndex(x=>x.id===v.id),j=i+(b.dataset.action==='move-up'?-1:1);
 if(j<0||j>=day.length){toast(j<0?'Bu ara\u00e7 g\u00fcn\u00fcn ilk s\u0131ras\u0131nda.':'Bu ara\u00e7 g\u00fcn\u00fcn son s\u0131ras\u0131nda.');return;}
 [day[i],day[j]]=[day[j],day[i]];await saveOrder(day.map(x=>x.id));
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action="clear-order"]');if(!b||!canEdit())return;
 if(!window.confirm('Bu gün için elle ayarlanmış sıra kaldırılsın mı? Durumlara göre otomatik sıralamaya dönülecek.'))return;
 busy=true;onlineUI();
 try{const {data,error}=await client.from('visits').update({sort_order:null}).eq('visit_date',b.dataset.date).select('*');if(error)throw error;applyLocal('visits',data);busy=false;render();syncData();toast('Bu günün sıralaması otomatiğe döndürüldü.');}
 catch(err){toast(friendly(err),true);}
 finally{busy=false;onlineUI();}
});
document.addEventListener('dragstart',e=>{const tr=rowOf(e);if(!tr)return;if(!canEdit()||!orderReady()){e.preventDefault();return;}dragId=tr.dataset.rowId;tr.classList.add('dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragId);});
document.addEventListener('dragover',e=>{if(!dragId)return;const tr=rowOf(e);if(!tr)return;const a=state.visits.find(x=>x.id===dragId),b=state.visits.find(x=>x.id===tr.dataset.rowId);if(!a||!b||a.id===b.id||a.date!==b.date)return;e.preventDefault();e.dataTransfer.dropEffect='move';const q=tr.getBoundingClientRect(),before=e.clientY<q.top+q.height/2;document.querySelectorAll('.drop-before,.drop-after').forEach(x=>x.classList.remove('drop-before','drop-after'));tr.classList.add(before?'drop-before':'drop-after');});
document.addEventListener('drop',async e=>{
 if(!dragId)return;const id=dragId;dragId=null;const tr=rowOf(e);if(!tr){dropClear();return;}
 e.preventDefault();const q=tr.getBoundingClientRect(),before=tr.classList.contains('drop-before')||(!tr.classList.contains('drop-after')&&e.clientY<q.top+q.height/2);dropClear();
 const a=state.visits.find(x=>x.id===id),b=state.visits.find(x=>x.id===tr.dataset.rowId);if(!a||!b||a.id===b.id||a.date!==b.date||!canEdit())return;
 const day=sortRows(state.visits.filter(x=>x.date===a.date)).filter(x=>x.id!==id);const k=day.findIndex(x=>x.id===b.id);day.splice(before?k:k+1,0,a);
 await saveOrder(day.map(x=>x.id));
});
document.addEventListener('dragend',()=>{dragId=null;dropClear();});setInterval(()=>{if(!document.hidden&&!dragId)syncData({remote:true,poll:true});},15000);
window.addEventListener('online',()=>syncData({remote:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncData({remote:true});});

function setAppColor(t){const k=t.dataset.k;let v=String(t.value||'').trim();if(t.classList.contains('app-hex')){if(!/^#?[0-9a-f]{6}$/i.test(v))return;v=(v[0]==='#'?v:'#'+v).toLowerCase();const p=document.querySelector(`input[type=color][data-k="${k}"]`);if(p)p.value=v;}else{const h=document.querySelector(`.app-hex[data-k="${k}"]`);if(h)h.value=v;}appearance.colors[k.slice(6)]=v;appearanceDirty=true;applyAppearance();}
document.addEventListener('input',e=>{const t=e.target;if(t.classList?.contains('app-set')&&t.dataset.k?.startsWith('color-'))setAppColor(t);});
document.addEventListener('change',e=>{const t=e.target;if(t.classList?.contains('prio-color')||t.classList?.contains('prio-match')){prioDirty=true;return;}if(!t.classList?.contains('app-set'))return;const k=t.dataset.k;if(k.startsWith('color-')){setAppColor(t);if(t.classList.contains('app-hex')&&!/^#?[0-9a-f]{6}$/i.test(t.value.trim())){t.value=appearance.colors[k.slice(6)];toast('Renk kodu #RRGGBB biçiminde olmalı, örneğin #0f766e.',true);}return;}appearance[k]=t.value;appearanceDirty=true;applyAppearance();if(['boardView','plateBand','statusIcons'].includes(k)){if(k==='boardView'){try{localStorage.removeItem(STORE+'.view');}catch(_){}}render();}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
 if(['prio-up','prio-down','prio-del','prio-add'].includes(a)){prioDirty=true;return;}
 if(a==='app-design'){if(myDesign()!==b.dataset.v)setDesign(b.dataset.v);return;}
 if(a==='app-preset'){const p=APP_PRESETS[b.dataset.p];if(!p)return;const d=structuredClone(APP_DEFAULT);appearance={...d,...p[1],design:appearance.design,frameLook:appearance.frameLook,statusOrder:appearance.statusOrder,waitHours:appearance.waitHours,colors:{...d.colors,...(p[1].colors||{})}};appearanceDirty=true;applyAppearance();render();toast(`“${p[0]}” teması uygulandı. Kalıcı olması için Kaydet’e basın.`);return;}
 if(a==='app-reset'){appearance=structuredClone(APP_DEFAULT);appearanceDirty=true;applyAppearance();render();toast('Varsayılan görünüm yüklendi. Kalıcı olması için Kaydet’e basın.');return;}
 if(a==='app-save'){if(!canEdit())return;busy=true;onlineUI();try{let {error}=await client.rpc('save_app_setting',{p_key:'appearance',p_value:appearance});if(error&&error.code==='PGRST202'){const r=await client.from('app_settings').update({value:appearance,updated_at:new Date().toISOString()}).eq('key','appearance').select('key');error=r.error;if(!error&&!r.data?.length)error={code:'SETUP'};}if(error)throw error;generation++;appearanceDirty=false;busy=false;render();syncData();toast('Görünüm ayarları kaydedildi.');}catch(err){toast(err.code==='SETUP'||err.code==='42501'?'Görünüm kaydedilemedi: önce ayar-kaydetme-kurulumu.sql dosyasını Supabase’de çalıştırın.':friendly(err),true);}finally{busy=false;onlineUI();}return;}
 if(a==='link-show'||a==='link-rotate'){if(!canEdit())return;if(a==='link-rotate'&&!window.confirm('Yeni link oluşturulsun mu? Eski link hemen çalışmaz olur; yeni linki tekrar paylaşmanız gerekir.'))return;busy=true;onlineUI();try{const {data,error}=await client.rpc(a==='link-show'?'get_public_link':'rotate_public_link');if(error)throw error;if(!data)throw new Error('Aktif link bulunamadı. “Yeni link oluştur” ile oluşturun.');publicLink=location.origin+location.pathname+'?izle='+encodeURIComponent(data);busy=false;render();if(a==='link-rotate')toast('Yeni link oluşturuldu; eski link artık çalışmıyor.');}catch(err){toast(err.code==='PGRST202'?'Önce gorunum-linki-kurulumu.sql dosyasını Supabase’de çalıştırın.':friendly(err),true);}finally{busy=false;onlineUI();}return;}
 if(a==='link-copy'){try{await navigator.clipboard.writeText(publicLink);toast('Link kopyalandı.');}catch(err){const i=document.getElementById('public-link');i?.select();toast('Kopyalanamadı; linki seçip Ctrl+C ile kopyalayın.',true);}return;}
});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action^="wa-"]');if(!b||VIEW_TOKEN)return;const a=b.dataset.action;
 if(a==='wa-send'){const v=state.visits.find(x=>x.id===b.dataset.id);if(v)openWhatsApp([v]);return;}
 if(a==='wa-customer'){openWhatsApp(sortRows(state.visits.filter(v=>v.customer===b.dataset.name&&v.date===b.dataset.date)));return;}
 if(a==='wa-contacts-save'){if(!canEdit())return;const clean=Object.fromEntries(Object.entries(customerContacts).map(([k,v])=>[k,String(v||'').trim()]).filter(([,v])=>v)),cleanMail=Object.fromEntries(Object.entries(customerEmails).map(([k,v])=>[k,String(v||'').trim()]).filter(([,v])=>v));const facList=[...new Set(String(ui.facText??facilityCodes.join(', ')).split(/[\s,;]+/).map(x=>x.trim().toUpperCase()).filter(Boolean))],facSave=facList.length?facList:FAC_DEFAULT,comesSave=Object.fromEntries(Object.entries(customerComes).filter(([,v])=>v===false));busy=true;onlineUI();try{const {error}=await client.rpc('save_app_setting',{p_key:'customer_contacts',p_value:{numbers:clean,templates:{single:waTemplates.single,multi:waTemplates.multi},emails:cleanMail,facility_codes:facSave,comes:comesSave}});if(error)throw error;customerContacts=clean;customerEmails=cleanMail;facilityCodes=facSave;customerComes=comesSave;ui.facText=undefined;generation++;contactsDirty=false;busy=false;render();syncData();toast('WhatsApp numaraları, mail adresleri ve mesaj şablonu kaydedildi.');}catch(err){toast(err.code==='22023'||err.code==='PGRST202'?'Önce whatsapp-kurulumu.sql dosyasını Supabase’de çalıştırın.':friendly(err),true);}finally{busy=false;onlineUI();}return;}
});
var waLastTpl='single';
document.addEventListener('focusin',e=>{if(e.target.classList?.contains('wa-tpl'))waLastTpl=e.target.dataset.k;});
document.addEventListener('click',e=>{const b=e.target.closest('.wa-tag,[data-action="wa-tpl-reset"]');if(!b||!canEdit())return;
 if(b.dataset.action==='wa-tpl-reset'){waTemplates={...WA_DEFAULT};contactsDirty=true;for(const k of ['single','multi']){const t=document.getElementById('wa-tpl-'+k);if(t)t.value=waTemplates[k];}waRefreshPreview();toast('Varsayılan mesaj yüklendi. Kalıcı olması için "WhatsApp ayarlarını kaydet"e basın.');return;}
 const ta=document.getElementById('wa-tpl-'+waLastTpl);if(!ta)return;const s=ta.selectionStart??ta.value.length,en=ta.selectionEnd??s;ta.value=ta.value.slice(0,s)+b.dataset.tag+ta.value.slice(en);const p=s+b.dataset.tag.length;ta.focus();ta.setSelectionRange(p,p);waTemplates[waLastTpl]=ta.value;contactsDirty=true;waRefreshPreview();});
document.addEventListener('toggle',e=>{const d=e.target;if(d?.classList?.contains('msg-nocome')){(wmsg.noOpen||(wmsg.noOpen=new Set()));d.open?wmsg.noOpen.add(d.dataset.row):wmsg.noOpen.delete(d.dataset.row);}},true);
document.addEventListener('input',e=>{const t=e.target;if(t.classList?.contains('wa-tpl')){waTemplates[t.dataset.k]=t.value;contactsDirty=true;waRefreshPreview();return;}if(t.classList?.contains('wa-phone')){customerContacts[t.dataset.name]=t.value;contactsDirty=true;}if(t.classList?.contains('wa-mail')){customerEmails[t.dataset.name]=t.value;contactsDirty=true;}if(t.classList?.contains('wa-comes')){customerComes[t.dataset.name]=t.checked;contactsDirty=true;}if(t.id==='wa-fac'){ui.facText=t.value;contactsDirty=true;}if(t.id==='wa-search'){ui.waSearch=t.value;const pos=t.selectionStart;render();const i=document.getElementById('wa-search');if(i){i.focus();try{i.setSelectionRange(pos,pos);}catch(_){}}}});
function nextWorkday(d){let n=addDays(d,1);if(weekday(n)===0)n=addDays(n,1);return n;}
const dayLabel=d=>fmt(d,{weekday:'long',day:'numeric',month:'long'});
async function carryToNext(ids){const groups=new Map();for(const id of ids){const v=state.visits.find(x=>x.id===id);if(!v||v.done)continue;if(!groups.has(v.date))groups.set(v.date,[]);groups.get(v.date).push(v.id);}
 if(!groups.size){toast('Taşınacak, işlemi bitmemiş araç yok.');return false;}
 busy=true;onlineUI();let moved=0;
 const rows=[];
 try{for(const [d,list] of groups){const patch={visit_date:nextWorkday(d)};if(orderReady())patch.sort_order=null;const {data,error}=await client.from('visits').update(patch).in('id',list).eq('done',false).select('*');if(error)throw error;moved+=data.length;rows.push(...data);}
  applyLocal('visits',rows);busy=false;syncData();return moved;
 }catch(err){toast('Araçlar taşınamadı: '+friendly(err),true);return false;}finally{busy=false;onlineUI();}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action="carry-next"],[data-action="bulk-next"]');if(!b||!canEdit())return;
 let ids,text;
 if(b.dataset.action==='carry-next'){const d=b.dataset.date;ids=state.visits.filter(v=>v.date===d&&!v.done).map(v=>v.id);text=`${dayLabel(d)} gününün işlemi bitmemiş ${ids.length} aracı ${dayLabel(nextWorkday(d))} gününe taşınacak. TESİSTE ve T1 işaretleri korunur.`;}
 else{ids=[...selectedIds].filter(id=>{const v=state.visits.find(x=>x.id===id);return v&&!v.done;});const skipped=selectedIds.size-ids.length;text=`Seçili ${ids.length} araç, her biri kendi gününün bir sonraki iş gününe taşınacak. TESİSTE ve T1 işaretleri korunur.${skipped?` İşlemi bitmiş ${skipped} araç taşınmaz.`:''}`;}
 if(!ids.length){toast('Taşınacak, işlemi bitmemiş araç yok.');return;}
 confirmDialog('Ertesi güne al',text,async()=>{closeModal();const n=await carryToNext(ids);if(n!==false){if(b.dataset.action==='bulk-next')selectedIds.clear();render();toast(`${n} araç bir sonraki iş gününe taşındı.`);}},'Ertesi güne al');
});
/* canlı değişiklik bildirimi */
function liveDiff(prev,next){if(appearance?.liveNotify==='off')return;const pm=new Map(prev.map(v=>[v.id,v]));const items=[];const now=Date.now();
 const ON={onsite:'Tesiste işaretlendi',t1:'T1 yazıldı',done:'İşlemler tamamlandı'},OFF={onsite:'Tesiste işareti kaldırıldı',t1:'T1 işareti kaldırıldı',done:'Tamamlandı işareti kaldırıldı'};
 for(const v of next){const p=pm.get(v.id);pm.delete(v.id);
  if(!p){items.push({id:v.id,plate:v.plate,text:'Yeni araç gelişi eklendi',k:'new'});justChangedMap.set(v.id,now);continue;}
  let hit=false;for(const k of ['done','t1','onsite']){if(!!p[k]!==!!v[k]){items.push({id:v.id,plate:v.plate,text:v[k]?ON[k]:OFF[k],k:v[k]?k:'off'});hit=true;break;}}
  if(!hit&&p.date!==v.date){items.push({id:v.id,plate:v.plate,text:`${fmt(v.date)} gününe taşındı`,k:'move'});hit=true;}
  if(!hit&&['plate','customer','declaration','carrier','registration'].some(f=>(p[f]||'')!==(v[f]||''))){items.push({id:v.id,plate:v.plate,text:'Bilgileri güncellendi',k:'edit'});hit=true;}
  if(hit)justChangedMap.set(v.id,now);}
 for(const p of pm.values())items.push({id:null,plate:p.plate,text:'Araç gelişi silindi',k:'del'});
 if(!items.length)return;
 if(items.length>4)liveToast([{id:null,plate:'',text:`${items.length} araçta değişiklik oldu`,k:'edit'}]);else liveToast(items);}
function liveToast(items){let box=document.getElementById('live-feed');if(!box){box=document.createElement('div');box.id='live-feed';box.setAttribute('aria-live','polite');document.body.appendChild(box);}
 for(const it of items){const el=document.createElement(it.id?'button':'div');if(it.id){el.type='button';el.title='Aracı göster';el.addEventListener('click',()=>{ui.selected=it.id;if(ui.page!=='pano')ui.page='pano';render();el.remove();});}
  el.className='live-item k-'+it.k;el.innerHTML=`<i class="live-dot"></i><span><b>${esc(it.text)}</b>${it.plate?`<small>${esc(it.plate)} · şimdi</small>`:'<small>şimdi</small>'}</span>`;
  box.prepend(el);while(box.children.length>4)box.lastElementChild.remove();setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),400);},7000);}}
/* plaka kayıtları: blok aç/kapa, ülke süzgeci */
document.addEventListener('toggle',e=>{const d=e.target;if(!d?.classList?.contains('reg-group')||ui.regSearch||ui.regCountry)return;const s=ui.regOpen||(ui.regOpen=new Set());if(d.open)s.add(d.dataset.cust);else s.delete(d.dataset.cust);},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="reg-country"],[data-action="reg-open-all"],[data-action="reg-close-all"]');if(!b)return;const a=b.dataset.action;
 if(a==='reg-country'){ui.regCountry=b.dataset.cc||'';render();return;}
 const s=ui.regOpen||(ui.regOpen=new Set());if(a==='reg-open-all'){for(const r of state.registry)s.add(r.customer||'');}else s.clear();
 if(a==='reg-close-all'){ui.regSearch='';ui.regCountry='';}render();});
/* eksik bilgi + hızlı ekleme + bekleyenler */
function isMissing(v){return !v.declaration||!v.carrier||!kgText(v.registration);}
function missOr(val){return val?esc(val):(ui.missingOnly?MISSING:DASH);}
function quickAdd(){if(VIEW_TOKEN||role!=='editor')return '';const d=defaultDate();return `<form id="quick-add" class="quick-add" autocomplete="off"><span class="qa-ic">${icon('plus')}</span><input id="quick-plate" list="quick-plates" placeholder="Hızlı ekle: plaka yazıp Enter" aria-label="Hızlı araç ekleme, plaka" maxlength="30"><datalist id="quick-plates">${state.registry.map(r=>`<option value="${esc(r.plate)}">${esc(r.customer)}</option>`).join('')}</datalist><span id="quick-hint" class="qa-hint">${esc(fmt(d,{weekday:'long',day:'numeric',month:'long'}))} gününe eklenir</span><button type="submit" class="btn primary small">Ekle</button></form>`;}
document.addEventListener('input',e=>{if(e.target.id!=='quick-plate')return;const val=e.target.value.trim(),h=document.getElementById('quick-hint');if(!h)return;const m=val?matchPlate(val):null;h.className='qa-hint'+(m?' ok':val?' new':'');h.innerHTML=!val?esc(fmt(defaultDate(),{weekday:'long',day:'numeric',month:'long'}))+' gününe eklenir':m?`${plateHTML(m.plate,'sm',m.carrier)}<b>${esc(m.customer)}</b>`:'Kayıtlı değil · Enter ile form açılır';});
document.addEventListener('submit',async e=>{if(e.target.id!=='quick-add')return;e.preventDefault();if(!canEdit())return;const inp=document.getElementById('quick-plate');const raw=(inp?.value||'').trim();if(!raw)return;const d=defaultDate();const m=matchPlate(raw);
 if(!m||!m.customer){pendingVisit=null;openVisitForm(null,d,{plate:plateText(m?.plate||raw)});return;}
 if(state.visits.some(x=>x.date===d&&norm(x.plate)===norm(m.plate))&&!window.confirm(`${m.plate} için ${fmt(d)} gününde zaten bir geliş var. Yine de eklensin mi?`))return;
 const v={id:uid(),plate:m.plate,customer:m.customer||'',declaration:'',carrier:m.carrier||'',registration:kgText(m.registration),date:d,time:timeNow(),note:'',onsite:false,t1:false,done:false,createdAt:new Date().toISOString()};
 if(await mutate(s=>{s.visits.push(v);})){justChangedMap.set(v.id,Date.now());ui.selected=v.id;render();const i=document.getElementById('quick-plate');if(i){i.value='';i.focus();}toast(`${v.plate} · ${v.customer}, ${fmt(d)} gününe eklendi.`);}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="missing-only"],[data-action="pend-age"],[data-action="st-filter"]');if(!b)return;const a=b.dataset.action;if(a==='missing-only')ui.missingOnly=!ui.missingOnly;else if(a==='st-filter')ui.stFilter=b.dataset.st||'';else ui.pendAge=b.dataset.b||'';render();});
document.addEventListener('toggle',e=>{const d=e.target;if(!d?.classList?.contains('pend-group'))return;const s=ui.pendClosed||(ui.pendClosed=new Set());if(d.open)s.delete(d.dataset.cust);else s.add(d.dataset.cust);},true);
/* geri al */
const ST_NAME={onsite:'TESİSTE',t1:'T1 YAZILDI',done:'İŞLEMLER BİTTİ'};
const UNDO_FIELDS={visits:['plate','customer','declaration','carrier','registration','date','time','note','onsite','t1','done','fee_amount','fee_currency'],registry:['plate','customer','declaration','carrier','registration']};
let undoEntry=null,undoTimer=null,undoing=false;
const mutateBase=mutate;
mutate=async function(fn){const before=undoing?null:structuredClone(state);const ok=await mutateBase(fn);if(ok&&before){try{const c=diffOne(before,state);if(c)offerUndo(c);}catch(_){}}return ok;};
function diffOne(a,b){const out=[];for(const t of ['registry','visits']){const old=new Map(a[t].map(r=>[r.id,r]));for(const r of b[t]){const p=old.get(r.id);old.delete(r.id);if(!p||JSON.stringify(payload(p,t))!==JSON.stringify(payload(r,t)))out.push({t,p,r});}for(const p of old.values())out.push({t,p,r:null});}return out.length===1?out[0]:null;}
function offerUndo({t,p,r}){const plate=(r||p).plate,what=t==='visits'?'':' plaka kaydı';let label,fn;
 if(!p){label=`${plate}${what} eklendi`;fn=s=>{s[t]=s[t].filter(x=>x.id!==r.id);};}
 else if(!r){label=`${plate}${what} silindi`;fn=s=>{s[t].push(structuredClone(p));};}
 else{const k=t==='visits'?['done','t1','onsite'].find(k=>!!p[k]!==!!r[k]):null;
  label=k?`${plate} · ${ST_NAME[k]} ${r[k]?'işaretlendi':'kaldırıldı'}`:t==='visits'&&p.date!==r.date?`${plate} · ${fmt(r.date)} gününe taşındı`:`${plate}${what} güncellendi`;
  fn=s=>{const x=s[t].find(y=>y.id===p.id);if(x)for(const f of UNDO_FIELDS[t])x[f]=p[f];};}
 undoEntry={label,fn};let bar=document.getElementById('undo-bar');if(!bar){bar=document.createElement('div');bar.id='undo-bar';bar.setAttribute('role','status');document.body.appendChild(bar);}
 bar.innerHTML=`<span>${esc(label)}</span><button type="button" data-action="undo">${icon('undo')}Geri al</button><kbd>Ctrl+Z</kbd>`;bar.className='show';document.body.classList.add('has-undo');
 clearTimeout(undoTimer);undoTimer=setTimeout(hideUndo,10000);}
function hideUndo(){undoEntry=null;const bar=document.getElementById('undo-bar');if(bar)bar.className='';document.body.classList.remove('has-undo');}
async function doUndo(){if(!undoEntry||!canEdit())return;const e=undoEntry;hideUndo();undoing=true;formVersion=null;let ok=false;try{ok=await mutate(e.fn);}finally{undoing=false;}if(ok){render();toast('Geri alındı: '+e.label);}}

/* kopyala */
function stText(v){return v.done?'İŞLEMLER BİTTİ':v.t1?'T1 YAZILDI':v.onsite?'TESİSTE':'BEKLİYOR';}
function vehicleText(v){return [['PLAKA',v.plate],['MÜŞTERİ',v.customer],['BEYANNAME',v.declaration],['NAKLİYECİ',v.carrier],['RUHSAT',kgText(v.registration)],...(yukOf(v)?[['KANTAR',fmtKg(yukOf(v).kantar)],['YÜK',yukOf(v).yuk==null?'':fmtKg(yukOf(v).yuk)]]:[]),['GELİŞ',fmt(v.date)+(v.time?' '+v.time:'')],['DURUM',stText(v)]].map(([k,x])=>`${k}: ${x||'-'}`).join('\n');}
function copyLegacy(text,html){const host=document.querySelector('dialog[open]')||document.body;let el;if(html){el=document.createElement('div');el.innerHTML=html;el.setAttribute('contenteditable','true');}else{el=document.createElement('textarea');el.value=text;el.setAttribute('readonly','');}el.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';host.appendChild(el);
 const sel=getSelection();sel.removeAllRanges();if(html){const r=document.createRange();r.selectNodeContents(el);sel.addRange(r);}else{el.focus();el.select();}let ok=false;try{ok=document.execCommand('copy');}catch(_){}sel.removeAllRanges();el.remove();return ok;}
function copyFeedback(btn){if(!btn||btn.tagName!=='BUTTON'||btn.dataset.copied)return;const old=btn.innerHTML;btn.dataset.copied='1';btn.classList.add('is-copied');btn.innerHTML=`${icon('check')}Kopyalandı`;setTimeout(()=>{if(!btn.isConnected)return;btn.innerHTML=old;btn.classList.remove('is-copied');delete btn.dataset.copied;},1800);}
async function copyOut(text,html,msg){const btn=document.activeElement;
 try{if(navigator.clipboard&&window.isSecureContext){if(html&&window.ClipboardItem&&navigator.clipboard.write)await navigator.clipboard.write([new ClipboardItem({'text/plain':new Blob([text],{type:'text/plain'}),'text/html':new Blob([html],{type:'text/html'})})]);else await navigator.clipboard.writeText(text);copyFeedback(btn);toast(msg);return;}}catch(_){}
 if(copyLegacy(text,html)){copyFeedback(btn);toast(msg);return;}
 toast('Kopyalanamadı, tarayıcı izin vermedi.',true);}
function copyVisit(id){const v=state.visits.find(x=>x.id===id);if(v)copyOut(vehicleText(v),'',`${v.plate} bilgileri kopyalandı.`);}
function copyDay(d){const rows=sortRows(state.visits.filter(v=>v.date===d));if(!rows.length)return;const H=['SIRA','PLAKA','MÜŞTERİ','BEYANNAME','NAKLİYECİ','RUHSAT','SAAT','DURUM'];
 const data=rows.map((v,i)=>[i+1,v.plate,v.customer,v.declaration,v.carrier,kgText(v.registration),v.time,stText(v)].map(x=>String(x??'')));
 const text=[H,...data].map(r=>r.join('\t')).join('\n');const td='border:1px solid #cfd6e2;padding:5px 9px;font:13px Arial,sans-serif';
 const html=`<table style="border-collapse:collapse"><tr>${H.map(h=>`<th style="${td};background:#1f2a44;color:#fff;text-align:left">${h}</th>`).join('')}</tr>${data.map(r=>`<tr>${r.map(c=>`<td style="${td}">${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
 copyOut(text,html,`${fmt(d)} listesi kopyalandı (${rows.length} araç). Excel'e veya maile yapıştırabilirsiniz.`);}

/* açık araç uyarısı */
function openElsewhere(plate,date){const n=norm(plate);if(!n)return [];return state.visits.filter(x=>!x.done&&x.date!==date&&norm(x.plate)===n).sort((a,b)=>a.date.localeCompare(b.date));}
function openWarnText(list){return list.length?`Dikkat: bu araç ${fmt(list[0].date)} tarihinden beri açık bekliyor${list.length>1?` (${list.length} açık geliş)`:''}.`:'';}
document.addEventListener('input',e=>{if(e.target.id!=='quick-plate')return;const h=document.getElementById('quick-hint');const m=matchPlate(e.target.value.trim());if(!h||!m)return;const w=openElsewhere(m.plate,defaultDate());if(w.length)h.insertAdjacentHTML('beforeend',`<span class="qa-warn">${icon('info')}${fmt(w[0].date)}'den beri açık</span>`);});
document.addEventListener('submit',e=>{if(e.target.id!=='quick-add')return;const raw=(document.getElementById('quick-plate')?.value||'').trim();const m=raw?matchPlate(raw):null;if(!m)return;const w=openElsewhere(m.plate,defaultDate());if(w.length&&!window.confirm(`${openWarnText(w)}\n\nYine de ${fmt(defaultDate())} için yeni geliş eklensin mi?`)){e.preventDefault();e.stopImmediatePropagation();}},true);
function visitWarn(){const form=document.getElementById('visit-form');if(!form)return;const hint=document.getElementById('plate-hint');if(!hint)return;let w=document.getElementById('open-warn');if(!w){w=document.createElement('div');w.id='open-warn';w.className='open-warn';hint.after(w);}
 const list=openElsewhere(form.elements.plate.value,form.elements.date?.value||'').filter(x=>x.id!==form.dataset.id);
 const t=openWarnText(list);w.hidden=!t;w.innerHTML=t?`${icon('info')}<span>${esc(t)}</span>`:'';}
document.addEventListener('input',e=>{if(e.target.closest?.('#visit-form')&&['plate','date'].includes(e.target.name))visitWarn();});
document.addEventListener('change',e=>{if(e.target.closest?.('#visit-form')&&e.target.name==='date')visitWarn();});
new MutationObserver(()=>{const f=document.getElementById('visit-form');if(f&&!f.dataset.warnInit){f.dataset.warnInit='1';visitWarn();}}).observe(document.body,{childList:true,subtree:true});

/* klavye kısayolları */
const SHORTCUTS=[['/','Aramaya git'],['N','Hızlı eklemeye git (yoksa yeni araç formu)'],['← →','Önceki / sonraki gün'],['B','Bugüne dön'],['1 · 2 · 3','Seçili araç: Tesiste · T1 · Bitti'],['C','Seçili aracın bilgilerini kopyala'],['Ctrl+Z','Son işlemi geri al'],['?','Bu listeyi aç']];
function shortcutsHelp(){openModal(modalHeader('Klavye kısayolları','Yazı kutusunda değilken çalışır')+`<div class="modal-body"><div class="kb-list">${SHORTCUTS.map(([k,l])=>`<div class="kb-row"><span>${k.split(' · ').map(x=>`<kbd>${esc(x)}</kbd>`).join(' ')}</span><b>${esc(l)}</b></div>`).join('')}</div></div><div class="modal-footer">${button('close-modal','Kapat')}</div>`);}
function weekDays(){const m=weekStart();return [0,1,2,3,4,5].map(i=>addDays(m,i));}
function stepDay(step){if(ui.page!=='pano'||ui.search.trim())return;let days=weekDays();if(ui.day==='all'){ui.day=step>0?days[0]:days[5];return render();}let i=days.indexOf(ui.day)+step;
 if(i<0||i>5){const t=weekInfo(addDays(days[0],step*7));ui.year=t.year;ui.week=t.week;ui.collapsed.clear();days=weekDays();i=i<0?5:0;}ui.day=days[i];render();}
function goToday(){const t=weekInfo(TODAY);ui.page='pano';ui.year=t.year;ui.week=t.week;ui.day=weekday(TODAY)>=1&&weekday(TODAY)<=6?TODAY:'all';ui.search='';render();}
document.addEventListener('keydown',async e=>{const el=e.target,typing=el.closest?.('input,textarea,select,[contenteditable="true"]');const md=document.getElementById('modal');
 if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'&&!typing&&undoEntry){e.preventDefault();doUndo();return;}
 if(ui.page==='saha'||typing||e.ctrlKey||e.metaKey||e.altKey||md?.open||!account)return;const k=e.key;
 if(k==='?'){e.preventDefault();shortcutsHelp();return;}
 if(k==='/'){e.preventDefault();if(ui.page!=='pano'){ui.page='pano';render();}document.getElementById('board-search')?.focus();return;}
 if(k==='n'||k==='N'){const q=document.getElementById('quick-plate');if(!q&&ui.page!=='pano'){ui.page='pano';render();}const q2=document.getElementById('quick-plate');if(q2){e.preventDefault();q2.focus();}else if(canEdit()){e.preventDefault();openVisitForm(null,defaultDate());}return;}
 if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();stepDay(k==='ArrowLeft'?-1:1);return;}
 if(k==='b'||k==='B'){e.preventDefault();goToday();return;}
 const sid=ui.selected&&state.visits.some(x=>x.id===ui.selected)?ui.selected:document.querySelector('.side-card input[data-check]')?.dataset.id;if(ui.page!=='pano'||!sid)return;
 if(k==='c'||k==='C'){e.preventDefault();copyVisit(sid);return;}
 const key={'1':'onsite','2':'t1','3':'done'}[k];if(key&&canEdit()){e.preventDefault();const id=sid;justChangedMap.set(id,Date.now());if(!await mutate(s=>{const v=s.visits.find(x=>x.id===id);if(v)v[key]=!v[key];}))render();}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="undo"],[data-action="copy-visit"],[data-action="copy-day"],[data-action="shortcuts"]');if(!b)return;const a=b.dataset.action;
 if(a==='undo')doUndo();else if(a==='copy-visit')copyVisit(b.dataset.id);else if(a==='copy-day')copyDay(b.dataset.date);else shortcutsHelp();});

/* gece modu */
const THEME_KEY=STORE+'.theme';
function themePref(){try{const v=localStorage.getItem(THEME_KEY);return v==='dark'||v==='auto'?v:'light';}catch(_){return 'light';}}
function getTheme(){const v=themePref();return v==='dark'||(v==='auto'&&!!window.matchMedia?.('(prefers-color-scheme: dark)').matches)?'dark':'light';}
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(themePref()==='auto'){applyAppearance();render();}});
function liftColor(hex,minL){const n=parseInt(hex.slice(1),16);let r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;
 if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}if(l>=minL)return hex;l=minL;
 const k=x=>(x+h/30)%12,a=s*Math.min(l,1-l),f=x=>Math.round((l-a*Math.max(-1,Math.min(k(x)-3,Math.min(9-k(x),1))))*255);return '#'+[f(0),f(8),f(4)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function applyTheme(){const r=document.documentElement,alt=altinOn(),dark=alt||getTheme()==='dark';if(dark)r.dataset.theme='dark';else delete r.dataset.theme;
 if(dark){r.style.setProperty('--bg',alt?'#09090b':'#0e1218');for(const k of ['brand','accent']){const c=/^#[0-9a-f]{6}$/i.test(appearance.colors?.[k]||'')?appearance.colors[k]:APP_DEFAULT.colors[k];const d=liftColor(c,k==='brand'?0.4:0.6);r.style.setProperty('--c-'+k,d);r.style.setProperty('--c-'+k+'-fg',textOn(d));}}
 if(alt){const set=(k,c)=>{r.style.setProperty('--c-'+k,c);r.style.setProperty('--c-'+k+'-fg',textOn(c));};set('brand','#e5bd45');set('accent','#e5bd45');
  for(const [k,c] of [['onsite','#ffb000'],['t1','#2f86ff'],['done','#00d68f']])if((appearance.colors?.[k]||APP_DEFAULT.colors[k])===APP_DEFAULT.colors[k])set(k,c);}
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',alt?'#09090b':dark?'#0e1218':'#ffffff');}
const applyAppearanceBase=applyAppearance;
applyAppearance=function(){applyAppearanceBase();applyTheme();kVars();};
function toggleTheme(){try{localStorage.setItem(THEME_KEY,getTheme()==='dark'?'light':'dark');}catch(_){}applyAppearance();render();}

/* bildirimler: yedek uyarısı şerit yerine başlıkta */
backupReminder=function(){return '';};
function notices(){const list=[];
 if(!VIEW_TOKEN&&(state.visits.length||state.registry.length)){let last=null;try{last=localStorage.getItem(STORE+'.backupAt');}catch(_){}
  const days=last?Math.floor((Date.now()-new Date(last).getTime())/DAY):0;
  if(!last)list.push({lvl:'bad',t:'Yedek alınmadı',d:'Bu cihazda hiç JSON yedeği indirilmemiş.',act:'backup',btn:'Şimdi yedekle'});
  else if(days>=14)list.push({lvl:'bad',t:'Yedek eski',d:`Son yedek ${days} gün önce alındı.`,act:'backup',btn:'Şimdi yedekle'});}
 const miss=state.visits.filter(v=>v.date===TODAY&&isMissing(v)).length;
 if(miss)list.push({lvl:'warn',t:'Eksik bilgi',d:`Bugün ${miss} araçta beyanname, nakliyeci veya ruhsat eksik.`,act:'notif-missing',btn:'Göster'});
 const old=state.visits.filter(isLong).length;
 if(old)list.push({lvl:'bad',t:'Uzun bekleyen',d:`${old} araç ${waitText(waitLimit())} süreyi aştı: tesise girdi, işlemleri bitmedi.`,act:'notif-pending',btn:'Bekleyenler'});
 return list;}
function headerTools(){const n=notices(),lvl=n.some(x=>x.lvl==='bad')?'bad':n.length?'warn':'ok',dark=getTheme()==='dark';
 return `<div class="hdr-tools"><button type="button" class="hdr-btn" data-action="saha-open" title="Kapı ve rampa için büyük düğmeli ekran">${icon('tablet')}<span>Saha modu</span></button><div class="design-pick"><button type="button" class="hdr-btn icon" data-action="design-menu" aria-expanded="${!!ui.designOpen}" title="Tasarım seç" aria-label="Tasarım seç">${signatureV2On()?sig2Icon('cog'):icon('palette')}</button>${ui.designOpen?`<div class="design-pop" role="group" aria-label="Tasarım">${DESIGNS.map(([k,l])=>`<button type="button" class="${myDesign()===k?'on':''}" data-action="design-pick" data-v="${k}" aria-pressed="${myDesign()===k}"><i class="sw-${k}" aria-hidden="true"></i>${l}</button>`).join('')}<small>Seçim yalnızca bu cihazda geçerli.</small></div>`:''}</div>${altinOn()?'':`<button type="button" class="hdr-btn icon" data-action="theme-toggle" title="${dark?'Gündüz moduna geç':'Gece moduna geç'}" aria-label="${dark?'Gündüz moduna geç':'Gece moduna geç'}">${icon(dark?'sun':'moon')}</button>`}<div class="notif"><button type="button" class="hdr-btn icon notif-btn ${lvl}" data-action="notif-toggle" aria-expanded="${!!ui.notifOpen}" aria-label="Bildirimler, ${n.length} uyarı" title="Bildirimler">${icon('bell')}${n.length?`<b class="notif-count">${n.length}</b>`:'<i class="notif-ok"></i>'}</button>${ui.notifOpen?`<div class="notif-panel" role="dialog" aria-label="Bildirimler"><div class="notif-head"><b>Bildirimler</b><span class="notif-state ${lvl}">${lvl==='ok'?'Her şey yolunda':n.length+' uyarı'}</span></div>${n.length?n.map(x=>`<div class="notif-item ${x.lvl}"><i></i><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div><button type="button" class="btn small" data-action="${x.act}">${esc(x.btn)}</button></div>`).join(''):`<p class="notif-empty">${icon('check')}Yedek güncel, bekleyen uyarı yok.</p>`}</div>`:''}</div></div>`;}

/* saha / tablet modu */
const SAHA_KEY=STORE+'.saha';let wakeLock=null;
function sahaDay(){return weekday(TODAY)>=1&&weekday(TODAY)<=6?TODAY:defaultDate();}
function sahaEditor(){return !VIEW_TOKEN&&role==='editor';}
function sahaCard(v,ed){const steps=[['onsite','Tesiste'],['t1','T1 yazıldı'],['done','Bitti']];
 return `<article class="saha-card${v.done?' is-done':''}${justChanged(v.id)?' just-changed':''}" style="--bc:${custColor(v.customer)}"><div class="saha-card-top">${plateHTML(v.plate,'lg',v.carrier)}${v.time?`<span class="saha-time">${icon('clock')}${esc(v.time)}</span>`:''}</div><div class="saha-cust"><i></i>${esc(v.customer||'Müşterisiz')}</div><div class="saha-meta"><span><small>Beyanname</small>${v.declaration?esc(v.declaration):MISSING}</span><span><small>Nakliyeci</small>${esc(v.carrier)||DASH}</span></div><div class="saha-steps">${steps.map(([k,l])=>`<button type="button" class="saha-step ${k}${v[k]?' on':''}" data-action="saha-st" data-id="${esc(v.id)}" data-k="${k}" aria-pressed="${!!v[k]}" ${ed?'':'disabled'}>${stIcon(k,true)}<span>${l}</span></button>`).join('')}</div></article>`;}
function renderSaha(){const d=sahaDay(),ed=sahaEditor();const all=sortRows(state.visits.filter(v=>v.date===d));const q=norm(ui.sahaQ||'');
 const tabs=[['wait','Bekleyen',v=>!v.done],['onsite','Tesiste',v=>v.onsite&&!v.done],['done','Tamamlanan',v=>v.done],['all','Tümü',()=>true]];
 const tab=tabs.find(t=>t[0]===(ui.sahaTab||'wait'))||tabs[0];
 const list=all.filter(tab[2]).filter(v=>!q||norm(v.plate).includes(q)||norm(v.customer).includes(q));
 const focus=document.activeElement?.id,sel=document.activeElement?.selectionStart;
 document.getElementById('app').innerHTML=`<div class="saha"><header class="saha-top"><div class="saha-brand"><img src="logo.svg" alt=""><div><b>PCS TRANSİT</b><small>Saha modu</small></div></div><div class="saha-date"><b>${fmt(d,{day:'numeric',month:'long'})} ${DAYS[weekday(d)-1]||''}</b><small>${storageError?'Bağlantı kesildi':'Güncel · '+esc(lastSync||'')}</small></div><div class="saha-top-btns"><button type="button" class="saha-icon" data-action="theme-toggle" aria-label="${getTheme()==='dark'?'Gündüz moduna geç':'Gece moduna geç'}">${icon(getTheme()==='dark'?'sun':'moon')}</button><button type="button" class="saha-exit" data-action="saha-exit">${icon('left')}<span>Panoya dön</span></button></div></header>
 <form id="saha-add" class="saha-add" autocomplete="off"><label class="saha-input">${icon('search')}<input id="saha-plate" list="saha-plates" placeholder="${ed?'Plaka yazın: arayın veya giriş yapın':'Plaka veya müşteri arayın'}" value="${esc(ui.sahaQ||'')}" aria-label="Plaka" autocapitalize="characters" enterkeyhint="go"></label>${ed?`<button type="submit" class="saha-go">${icon('plus')}Giriş yap</button>`:''}<datalist id="saha-plates">${state.registry.map(r=>`<option value="${esc(r.plate)}">${esc(r.customer)}</option>`).join('')}</datalist></form>
 <div class="saha-tabs" role="group" aria-label="Liste">${tabs.map(([k,l,f])=>`<button type="button" class="saha-tab${tab[0]===k?' active':''}" data-action="saha-tab" data-k="${k}" aria-pressed="${tab[0]===k}">${l}<b>${all.filter(f).length}</b></button>`).join('')}</div>
 ${list.length?`<div class="saha-grid">${list.map(v=>sahaCard(v,ed)).join('')}</div>`:`<div class="saha-empty">${icon('check')}<b>${q?'Eşleşen araç yok':tab[0]==='wait'?'Bekleyen araç yok':'Bu listede araç yok'}</b>${q&&ed?'<small>“Giriş yap” ile bu plakayı bugüne ekleyebilirsiniz.</small>':''}</div>`}</div>`;
 if(focus==='saha-plate'){const i=document.getElementById('saha-plate');i?.focus();if(sel!=null)i?.setSelectionRange(sel,sel);}}
async function keepAwake(on){try{if(on&&!wakeLock&&navigator.wakeLock)wakeLock=await navigator.wakeLock.request('screen');if(!on&&wakeLock){await wakeLock.release();wakeLock=null;}}catch(_){wakeLock=null;}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&ui.page==='saha'){wakeLock=null;keepAwake(true);}});
function setSaha(on){ui.page=on?'saha':'pano';ui.notifOpen=false;try{on?localStorage.setItem(SAHA_KEY,'1'):localStorage.removeItem(SAHA_KEY);}catch(_){}keepAwake(on);render();window.scrollTo(0,0);}
async function sahaSubmit(){if(!canEdit())return;const raw=(document.getElementById('saha-plate')?.value||'').trim();if(!raw)return;const d=sahaDay();const m=matchPlate(raw);
 const today=state.visits.find(x=>x.date===d&&norm(x.plate)===norm(m?.plate||raw));
 if(today){if(today.onsite){toast(`${today.plate} zaten tesiste.`);ui.sahaQ=today.plate;renderSaha();return;}
  const id=today.id;justChangedMap.set(id,Date.now());if(await mutate(s=>{const v=s.visits.find(x=>x.id===id);if(v)v.onsite=true;})){ui.sahaQ='';toast(`${today.plate} tesiste olarak işaretlendi.`);render();}return;}
 if(!m||!m.customer){openVisitForm(null,d,{plate:plateText(raw),onsite:true});return;}
 const w=openElsewhere(m.plate,d);if(w.length&&!window.confirm(`${openWarnText(w)}\n\nYine de bugün için yeni giriş yapılsın mı?`))return;
 const v={id:uid(),plate:m.plate,customer:m.customer||'',declaration:'',carrier:m.carrier||'',registration:kgText(m.registration),date:d,time:timeNow(),note:'',onsite:true,t1:false,done:false,createdAt:new Date().toISOString()};
 if(await mutate(s=>{s.visits.push(v);})){justChangedMap.set(v.id,Date.now());ui.sahaQ='';ui.sahaTab='wait';render();toast(`${v.plate} · ${v.customer} giriş yaptı, tesiste.`);}}

/* "Kontrol Kulesi" tasarımı (kule.css). Yüzen koyu yan menü (üzerine gelince açılır, sabitlenebilir), cam üst çubuk
   ve hızlı arama (Ctrl+K), panoda karşılama bandı ve genel bakış kartları. Ayarlar > Hazır temalar'dan "Klasik"
   seçilirse önceki görünüm gelir. Yalnızca ofis ekranlarını değiştirir: veriler, ayarlar, güvenlik ve saha ekranı aynıdır.
   Görünüm ayarlarındaki renkler, yazı tipi ve boyutları bu tasarımda da geçerlidir. */
const K_NAVWIDE=STORE+'.navWide',K_PANEL=STORE+'.panelHidden';
const K_FONT='"PCS Inter",Inter,"Segoe UI",Arial,sans-serif',K_HEAD='"PCS Jakarta","PCS Inter",Inter,"Segoe UI",Arial,sans-serif';
/* Tasarım kişiye özeldir: her cihaz kendi seçimini saklar; seçilmemişse ortak ayardaki (Kontrol Kulesi / Klasik) kullanılır */
const K_DESIGN=STORE+'.design';
const DESIGNS=[['signature-v2','PCS Signature V2','Geniş sinematik tır bannerları, kompakt operasyon masası'],['signature','PCS Signature','Sinematik gece tesisi, premium araç sahnesi ve müşteri panelleri'],['altin','Siyah & Altın','Siyah zemin, altın vurgular, hareketli ışıklar'],['kule','Kontrol Kulesi','Koyu yan menü, özet kartları ve hızlı arama'],['klasik','Klasik','Önceki görünüm']];
function myDesign(){let v='';try{v=localStorage.getItem(K_DESIGN)||'';}catch(_){}return DESIGNS.some(d=>d[0]===v)?v:(appearance?.design==='klasik'?'klasik':'kule');}
function isKule(){return myDesign()!=='klasik';}
const altinOn=()=>document.documentElement.classList.contains('altin');
const signatureOn=()=>document.documentElement.classList.contains('signature');
const signatureV2On=()=>document.documentElement.classList.contains('signature-v2');
const sig2Key=k=>STORE+'.signatureV2.'+k;
function setDesign(v){const d=DESIGNS.find(x=>x[0]===v);if(!d)return;ui.designOpen=false;try{localStorage.setItem(K_DESIGN,v);}catch(_){}
 applyAppearance();const y=window.scrollY;render();window.scrollTo(0,y);toast(`${d[1]} görünümü açıldı. Bu seçim yalnızca bu cihazda geçerli.`);}
const kGet=k=>{try{return localStorage.getItem(k);}catch(_){return null;}};
const kSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v);}catch(_){}};
const kWide=()=>kGet(K_NAVWIDE)==='1';
const K_MOTION=STORE+'.motion',K_HERO=STORE+'.hero',K_HEROMINI=STORE+'.heroMini',K_SAHA=STORE+'.sahaHidden';
/* karşılama bandı varsayılan olarak kısa (ince çubuk); kullanıcı açarsa açık kalır */
const heroMiniKey=()=>signatureV2On()?sig2Key('heroMini'):K_HEROMINI;
const heroKey=()=>signatureV2On()?sig2Key('hero'):K_HERO;
const panelKey=()=>signatureV2On()?sig2Key('panelHidden'):K_PANEL;
const kHeroMini=()=>{const v=kGet(heroMiniKey());return v==null?!(signatureOn()||signatureV2On()):v!=='0';};
const kHeroOn=()=>kGet(heroKey())!=='off';
const kPanelHidden=()=>{const v=kGet(panelKey());return v==='1'||(v==null&&(myDesign()==='altin'||signatureV2On()&&innerWidth<1100));};
const sig2HeroActions=()=>signatureV2On()&&!kPanelHidden()&&!kHeroMini()&&kHeroOn()&&!ui.search.trim();
function kVars(){const r=document.documentElement,a=appearance,def=a.font==='varsayilan'||!APP_FONTS[a.font];
 const f=def?K_FONT:APP_FONTS[a.font][1],pf=(APP_PLATE_FONTS[a.plateFont]||[])[1];
 r.style.setProperty('--sig2-font',def?'"PCS Roboto",Arial,sans-serif':f);r.style.setProperty('--k-font',f);r.style.setProperty('--k-head',def?K_HEAD:f);r.style.setProperty('--k-plate-font',pf||f);
 r.style.setProperty('--k-bg',a.bg==='gri'||!APP_BG[a.bg]?'#eef2f9':APP_BG[a.bg][1]);
 r.style.setProperty('--k-brand',/^#[0-9a-f]{6}$/i.test(a.colors?.brand||'')?a.colors.brand:APP_DEFAULT.colors.brand);
 r.dataset.radius=['keskin','yuvarlak'].includes(a.radius)?a.radius:'yumusak';r.dataset.frameLook=a.frameLook==='sade'?'sade':'gecis';r.classList.toggle('k-nomotion',kGet(K_MOTION)==='off');}
function kGreet(){const h=+new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',hour12:false}).format(new Date());return h<5?'İyi geceler':h<12?'Günaydın':h<18?'İyi günler':'İyi akşamlar';}
function kPinButton(){const w=kWide();return `<button type="button" class="k-pin" data-action="k-navwide" aria-pressed="${w}" title="${w?'Menüyü daralt':'Menüyü açık tut'}" aria-label="${w?'Menüyü daralt':'Menüyü açık tut'}">${icon(w?'left':'chevron')}</button>`;}
function kSearchButton(){return `<button type="button" class="k-search" data-action="k-search" aria-label="Hızlı ara (Ctrl+K)">${icon('search')}<span>${signatureV2On()?'Hızlı Ara (Plaka, Beyanname, Nakliyeci…)':'Hızlı ara'}</span><kbd>Ctrl + K</kbd></button>`;}
/* yoldaki kamyon: her çizimde baştan başlamasın diye animasyon gecikmesi saate göre ayarlanır */
function kRoute(){return `<div class="k-route" aria-hidden="true"><svg viewBox="0 0 360 90"><path d="M10 70 C 80 10, 160 90, 230 40 S 330 20, 350 30"/><circle cx="10" cy="70" r="5"/><circle class="end" cx="350" cy="30" r="5"/></svg><span class="k-truck" style="animation-delay:-${(Date.now()%9000)/1000}s">🚚</span></div>`;}
function kHeading(p,actions){
 if(signatureV2On()&&ui.page==='pano')return signatureV2Heading(p,actions);
 if(ui.page==='settings')actions=`<label class="k-ssearch">${icon('search')}<input id="set-q" type="text" placeholder="Ayar ara…" value="${esc(ui.setQ||'')}" autocomplete="off" aria-label="Ayarlarda ara"></label>`;
 if(ui.page!=='pano'||!kHeroOn())return `<div class="heading k-pagehead"><div><div class="eyebrow">${ui.page==='settings'?'Tercihler':'Tesis operasyon yönetimi'}</div><h1>${p[1]}</h1><p>${ui.page==='settings'?'Görünüm, yerleşim, müşteriler, WhatsApp, rapor ve güvenlik':p[2]}</p></div><div class="actions">${actions}</div></div>`;
 const today=`${fmt(TODAY,{day:'numeric',month:'long',year:'numeric'})} ${DAYS[weekday(TODAY)-1]||'Pazar'}`;
 /* bugünün sayıları: gelecek + tesiste (işlemi süren) + tamamlanan = toplam */
 const tv=state.visits.filter(v=>v.date===TODAY);
 const tiles=[[tv.length,'Toplam araç','all'],[tv.filter(v=>v.onsite&&!v.done).length,'Tesiste','onsite'],[tv.filter(v=>!v.onsite&&!v.done).length,'Gelecek','coming'],[tv.filter(v=>v.done).length,'Tamamlanan','done']];
 const pinInner=`<div class="k-pin-t"><b>${p[1]}</b><small>Bugün · ${esc(fmt(TODAY,{day:'numeric',month:'long'}))}</small></div><div class="k-pin-stats">${tiles.map(([n,l,c],i)=>`<div class="k-pstat ${c}" title="${esc(l)}"><i></i><b>${n.toLocaleString('tr-TR')}</b><span>${l}</span><span class="k-short">${['Toplam','Tesiste','Gelecek','Tamamlanan'][i]}</span></div>`).join('')}</div><div class="actions">${actions}</div>`;
 if(kHeroMini())return `<div class="k-pinwrap k-mini"><div class="k-pinbar" role="region" aria-label="Pano özeti">${pinInner}<button type="button" class="k-hero-tog" data-action="k-hero-mini" aria-expanded="false" title="Karşılama bandını aç" aria-label="Karşılama bandını aç">${icon('down')}</button></div></div>`;
 return `<div class="heading k-hero"><button type="button" class="k-hero-tog up" data-action="k-hero-mini" aria-expanded="true" title="Karşılama bandını daralt" aria-label="Karşılama bandını daralt">${icon('down')}</button><div class="k-hero-txt"><div class="k-hi">${kGreet()} <span aria-hidden="true">👋</span></div><h1>${p[1]}</h1><div class="k-date">${esc(today)}</div></div>${signatureOn()?'':kRoute()}<div class="k-stats" role="group" aria-label="Bugünün özeti"><span class="k-stats-label">Bugün</span>${tiles.map(([n,l,c],i)=>`<div class="k-stat ${c}"><b>${n.toLocaleString('tr-TR')}</b><i>${signatureOn()?icon(['truck','building','calendar','check'][i]):''}</i><span>${l}</span></div>`).join('')}</div><div class="actions">${actions}</div></div>`+
 /* aşağı inilince bandın kısa hali üstte sabit kalır (üst çubuktaki hızlı aramanın yerine) */
 `<div class="k-pinwrap"><div class="k-pinbar" role="region" aria-label="Pano özeti">${pinInner}</div></div>`;}
/* One panoramic title and live daily totals: no sticky overlay to obscure theme/action menus. */
function signatureV2Heading(p,actions){
 const tv=state.visits.filter(v=>v.date===TODAY),mini=kHeroMini()||!kHeroOn(),full=sig2HeroActions();
 const tiles=[[tv.length,'Toplam araç','all','truck'],[tv.filter(v=>v.onsite&&!v.done).length,'Tesiste','onsite','building'],[tv.filter(v=>!v.onsite&&!v.done).length,'Gelecek','coming','calendar'],[tv.filter(v=>v.done).length,'Tamamlanan','done','check']];
 return `<section class="sig2-banner${mini?' mini':''}${full?' sig2-full-banner':''}" aria-label="Günlük operasyon özeti"><div class="sig2-hero-picture" aria-hidden="true"><span>PCS</span></div><div class="sig2-title">${full?'<div class="sig2-greeting">'+esc(kGreet())+'</div>':''}<h1>${esc(p[1])}</h1>${full?'<div class="sig2-date">':'<button type="button" class="sig2-date sig2-date-launch" data-action="k-sig2-date" title="Tarih ve pano araçları" aria-label="Tarih ve pano araçları">'}${icon('calendar')} ${full?esc(fmt(TODAY,{weekday:'long',day:'numeric',month:'long',year:'numeric'})):'Bugün · '+esc(fmt(TODAY,{day:'numeric',month:'long',year:'numeric'}))}${full?'</div>':'</button>'}</div><div class="sig2-metrics" role="group" aria-label="Bugünün özeti">${tiles.map(([n,l,c,i])=>`<div class="sig2-metric ${c}"><div>${sig2Icon(c==='onsite'?'home':c==='done'?'circlecheck':i)}<b>${n.toLocaleString('tr-TR')}</b></div><span>${l}</span></div>`).join('')}</div>${full?`<div class="sig2-actions sig2-hero-actions" aria-label="Operasyon işlemleri">${actions}${canEdit()&&!VIEW_TOKEN?`<button type="button" class="btn sig2-bulk-menu" data-action="k-sig2-bulk" title="Toplu işlemler">${sig2Icon('layers')}Toplu işlem ${icon('down')}</button>`:''}</div>`:''}${kHeroOn()?`<button type="button" class="sig2-mini-toggle" data-action="k-hero-mini" aria-expanded="${!mini}" aria-label="${mini?'Karşılama bandını aç':'Karşılama bandını daralt'}">${icon(mini?'down':'up')}</button>`:''}</section>`;
}
/* sabit özet çubuğu: bant ekrandan çıkınca (çubuğun yeri üste yapışınca) görünür */
let kPinTop=NaN,kPinW=null;
function kPinCheck(init){const w=document.querySelector('.k-pinwrap');if(w!==kPinW||init||!(kPinTop>=0)){kPinW=w;kPinTop=w?parseFloat(getComputedStyle(w).top):NaN;}const top=kPinTop;
 document.body.classList.toggle('k-hpin',!!w);document.documentElement.classList.toggle('k-pinned',!!w&&w.getBoundingClientRect().top<=top+1);
 if(init&&w)for(const b of w.querySelectorAll('.btn'))b.title=b.textContent.trim();}
let kPinRaf=0;const kPinLater=()=>{if(!kPinRaf)kPinRaf=requestAnimationFrame(()=>{kPinRaf=0;kPinCheck();});};
addEventListener('scroll',kPinLater,{passive:true});addEventListener('resize',()=>{kPinTop=NaN;kPinLater();},{passive:true});
/* PCS Signature: gerçek haftalık kayıtlar; 6 iş günü, tamamlanan/ toplam araç sayısı.
   Başka tasarımlarda bu kart çizilmez ve ek veri isteği yapılmaz. */
function signatureWeekCard(wv){
 const days=dates().map((d,i)=>{const a=wv.filter(v=>v.date===d);const g=weekday(d)-1;return {day:['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'][g]||DAYS[i].slice(0,3),tam:DAYS[g]||DAYS[i],date:d,total:a.length,done:a.filter(v=>v.done).length};});
 const max=Math.max(1,...days.map(x=>x.total));
 return `<article class="k-card sig-trend" aria-label="Haftalık operasyon akışı"><div class="k-card-h"><span>Haftalık operasyon akışı</span></div><div class="sig-bars" role="list">${days.map(x=>`<div class="sig-bar${x.date===TODAY?' today':''}" role="listitem" aria-label="${esc(x.tam)}: ${x.total} araç, ${x.done} tamamlanan" title="${esc(x.tam)} · ${x.done}/${x.total} tamamlanan"><b>${x.total}</b><div class="sig-bar-track"><i style="--height:${Math.round(x.total/max*100)}%"><u style="height:${x.total?Math.round(x.done/x.total*100):0}%"></u></i></div><small>${esc(x.day)}</small></div>`).join('')}</div><div class="sig-legend"><span><i></i>Toplam</span><span><i></i>Tamamlanan</span></div></article>`;
}
/* panodaki genel bakış kartları: NCTS WhatsApp mesajı, haftanın durum dağılımı, en uzun bekleyenler, bugün */
function kPanel(ctl=''){const hidden=kPanelHidden();
 const head=`<div class="k-panel-head"><span>Genel bakış</span><button type="button" class="k-link" data-action="k-panel" aria-expanded="${!hidden}">${hidden?'Göster':'Gizle'}</button></div>`;
 if(hidden)return `<section class="k-panel is-hidden" aria-label="Genel bakış">${head}</section>`;
 const wv=weekVisits(),st={wait:0,onsite:0,t1:0,done:0};for(const v of wv){if(v.done)st.done++;else if(v.t1)st.t1++;else if(v.onsite)st.onsite++;else st.wait++;}
 const seg=[['wait','Gelmedi','var(--k-wait)'],['onsite','Tesiste','var(--c-onsite)'],['t1','T1 yazıldı','var(--c-t1)'],['done','Bitti','var(--c-done)']];
 let acc=0;const stops=wv.length?seg.map(([k,,c])=>{const a=acc;acc+=st[k]/wv.length*100;return `${c} ${a}% ${acc}%`;}).join(','):'var(--k-line) 0 100%';
 const age=d=>Math.max(0,Math.round((dateObj(TODAY)-dateObj(d))/DAY));
 const old=state.visits.filter(v=>!v.done&&v.date<=TODAY).sort((a,b)=>a.date.localeCompare(b.date)||String(a.time||'').localeCompare(String(b.time||''))).slice(0,4);
 return `<section class="k-panel${signatureV2On()?' sig2-overview':''}" aria-label="Genel bakış">${head}<div class="k-cards${canEdit()&&!VIEW_TOKEN?'':' k-cards-3'}">
 ${kWaCard()}
 <article class="k-card${signatureV2On()?' sig2-week-status':''}"><div class="k-card-h"><span>${ui.week}. hafta durum</span></div><div class="k-donut-wrap"><div class="k-donut" style="background:conic-gradient(${stops})"><div><b>${wv.length}</b><small>araç</small></div></div><ul class="k-legend">${seg.map(([k,l,c])=>`<li><i style="background:${c}"></i>${l}<b>${st[k]}</b>${signatureV2On()?`<small class="sig2-share">% ${(wv.length?st[k]/wv.length*100:0).toLocaleString('tr-TR',{maximumFractionDigits:1})}</small>`:''}</li>`).join('')}</ul></div></article>
 ${signatureOn()||signatureV2On()?signatureWeekCard(wv):''}
 <article class="k-card${signatureV2On()?' sig2-wait-card':''}"><div class="k-card-h"><span>En uzun bekleyenler</span>${old.length?`<button type="button" class="k-link" data-action="nav" data-page="pending">Tümü</button>`:''}</div>${old.length?`<ul class="k-waits">${old.map(v=>{const a=age(v.date);return `<li><button type="button" data-action="k-go" data-id="${esc(v.id)}">${signatureV2On()?icon('clock'):''}<b>${esc(v.plate)}</b><small>${esc(v.customer||'Müşterisiz')}</small><span class="age-badge ${a>=7?'bad':a>=3?'warn':'ok'}">${a?a+' gün':'Bugün'}</span></button></li>`;}).join('')}</ul>`:`<p class="k-empty">${icon('check')}Bekleyen araç yok</p>`}</article>
 ${ctl}
 </div></section>`;}
/* ---------- Canlı saha (3B): saha.html?gomulu çerçevesi ----------
   render() bütün sayfayı yeniden çizdiği için çerçeve #app'in dışında tek bir kez oluşturulur ve bölümdeki
   yer tutucunun üstüne konumlanır (yeniden yüklenmez). Bugünün kayıtları ve müşteri renkleri çerçeveye
   postMessage ile gider; çerçevede bir tıra tıklanınca araç panoda seçilir. */
/* telefonda ve otomasyon tarayıcısında (testler) varsayılan kapalı; açıkça açılırsa açılır */
const sahaKey=()=>signatureV2On()?sig2Key('sahaHidden'):K_SAHA;
const kSahaGizli=()=>{const v=kGet(sahaKey());return v==='1'||(v==null&&(signatureV2On()||innerWidth<700||!!navigator.webdriver));};
function kSaha(){const hidden=kSahaGizli();
 const leg=[['Yolda','var(--k-wait)'],['Tesiste','var(--c-onsite)'],['T1 yazıldı','var(--c-t1)'],['Bitti → çıkış','var(--c-done)'],['6 sa+','#e11d48']];
 const head=`<div class="k-panel-head"><span>Canlı saha · Muratbey</span>${hidden?'':`<span class="k-saha-leg">${leg.map(([l,c])=>`<i style="background:${c}"></i>${l}`).join('')}</span>`}<span class="k-saha-btns">${hidden?'':`<a class="k-link" href="saha.html" target="_blank" rel="noopener">Tam ekran</a>`}<button type="button" class="k-link" data-action="k-saha" aria-expanded="${!hidden}">${hidden?'Göster':'Gizle'}</button></span></div>`;
 return `<section class="k-panel k-saha${hidden?' is-hidden':''}" aria-label="Canlı saha">${head}${hidden?'':'<div class="k-saha-yer" id="k-saha-yer"><p>Saha yükleniyor…</p></div>'}</section>`;}
var sahaFrame=null,sahaHazir=false;
/* 3B çizim yalnızca görünürken ve sayfa kaydırılmıyorken çalışır: aksi hâlde ekran dışındaki sahanın her karesi (gölge, 3B) sayfanın
   kaydırılmasıyla yarışır ve liste takılır. Durum birleştirilir: bölüm gizli ya da sayfa şu an kayıyor = dur. */
const sahaDurum={gizli:false,kayiyor:false};let sahaDurSon=null,sahaKayT=0;
function sahaDurUygula(){const d=sahaDurum.gizli||sahaDurum.kayiyor||!!sahaDurum.disarida;if(d===sahaDurSon||!sahaFrame)return;sahaDurSon=d;try{sahaFrame.contentWindow.postMessage({tip:'pcs-saha-dur',dur:d},location.origin);}catch(e){}}
addEventListener('scroll',()=>{if(!sahaFrame||sahaDurum.gizli)return;sahaDurum.kayiyor=true;sahaDurUygula();clearTimeout(sahaKayT);sahaKayT=setTimeout(()=>{sahaDurum.kayiyor=false;sahaDurUygula();},180);},{passive:true});
function sahaVeri(){const t=TODAY;const z=state.visits.filter(v=>v.date===t||(v.onsite&&!v.done&&v.date<t)).map(v=>({id:v.id,plate:v.plate,customer:v.customer,declaration:v.declaration,carrier:v.carrier,registration:v.registration,visit_date:v.date,visit_time:v.time||'',onsite:!!v.onsite,t1:!!v.t1,done:!!v.done,onsite_at:v.onsite_at||null,t1_at:v.t1_at||null,done_at:v.done_at||null,exit_at:v.exit_at||null,created_at:v.created_at||v.createdAt||null}));
 const renkler={};for(const v of z)if(v.customer&&!renkler[v.customer])renkler[v.customer]=custColor(v.customer);return {tip:'pcs-saha',ziyaretler:z,renkler,secili:ui.selected||null,tema:altinOn()?'altin':'',hareket:kGet(K_MOTION)!=='off',yetki:role==='editor'&&!VIEW_TOKEN};}
function sahaGonder(){if(sahaFrame&&sahaHazir)try{sahaFrame.contentWindow.postMessage(sahaVeri(),location.origin);}catch(e){}}
function sahaKonum(){const yer=document.getElementById('k-saha-yer');
 if(!yer){if(sahaFrame&&sahaFrame.style.visibility!=='hidden'){sahaFrame.style.visibility='hidden';sahaDurum.gizli=true;sahaDurUygula();}return;}
 if(!sahaFrame){sahaFrame=document.createElement('iframe');sahaFrame.className='k-saha-frame';sahaFrame.title='Canlı saha (3B)';sahaFrame.src='saha.html?gomulu';sahaFrame.setAttribute('loading','eager');document.body.appendChild(sahaFrame);}
 const r=yer.getBoundingClientRect();Object.assign(sahaFrame.style,{top:(r.top+scrollY)+'px',left:(r.left+scrollX)+'px',width:r.width+'px',height:r.height+'px'});
 if(sahaFrame.style.visibility==='hidden'){sahaFrame.style.visibility='';sahaDurum.gizli=false;sahaDurUygula();}
 if(sahaGozcu){sahaGozcu.disconnect();sahaGozcu.observe(yer);}
 sahaGonder();}
var sahaGozcu=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(l=>{sahaDurum.disarida=!l[l.length-1].isIntersecting;sahaDurUygula();}):null;
addEventListener('message',e=>{if(e.origin!==location.origin||!sahaFrame||e.source!==sahaFrame.contentWindow||!e.data)return;
 if(e.data.tip==='pcs-saha-hazir'){sahaHazir=true;sahaDurSon=null;sahaDurUygula();sahaGonder();}
 else if(e.data.tip==='pcs-saha-sec'){const id=e.data.id;if(id&&!state.visits.some(v=>v.id===id))return;ui.selected=id||null;render();}
 else if(e.data.tip==='pcs-saha-islem')sahaIslem(e.data.id,e.data.islem);});
/* sahadaki araç kartından: durum kutusu (Tesiste / T1 / Bitti) ya da WhatsApp; panodaki düğmelerle aynı kurallar geçerli */
async function sahaIslem(id,k){const v=state.visits.find(x=>x.id===id);if(!v||role!=='editor'||VIEW_TOKEN)return;
 if(k==='wa'){openWhatsApp([v]);return;}
 if(!['onsite','t1','done'].includes(k))return;
 if(!await mutate(s=>{const x=s.visits.find(y=>y.id===id);if(x)x[k]=!x[k];}))render();}
addEventListener('resize',()=>{if(sahaFrame)sahaKonum();},{passive:true});
if(typeof ResizeObserver!=='undefined'){let ro=0;new ResizeObserver(()=>{if(!ro)ro=requestAnimationFrame(()=>{ro=0;if(sahaFrame)sahaKonum();});}).observe(document.documentElement);}
/* genel bakıştaki kontrol kartı: arama, tablo/kart, eksik bilgiler ve seçili günün düğmeleri */
function kControls(miss){const d=ui.day,one=d!=='all',all=one?state.visits.filter(v=>v.date===d):[],open=all.filter(v=>!v.done).length;
 const head=one?`${DAYS[weekday(d)-1]||'Pazar'} · ${fmt(d,{day:'numeric',month:'long'})}`:`${ui.week}. hafta · tüm günler`;
 return `<section class="k-card k-ctl" aria-label="Pano araçları"><div class="k-card-h"><span>${esc(head)}</span>${one&&d===TODAY?'<b>Bugün</b>':''}</div>
 ${boardSearch()}<div class="k-ctl-row">${viewSeg()}${missBtn(miss)}</div>
 ${one?`<div class="k-ctl-row">${!VIEW_TOKEN&&all.length?gateDayBtn(d):''}${open?carryBtn(d,open):''}${orderReady()&&all.some(v=>v.sort_order!=null)?clearOrderBtn(d):''}</div>`:''}</section>`;}
/* bir gelişi panoda göster: haftasına ve gününe gider, satırı seçer */
function kGoVisit(id){const v=state.visits.find(x=>x.id===id);if(!v)return;const t=weekInfo(v.date);
 Object.assign(ui,{page:'pano',year:t.year,week:t.week,day:v.date,search:'',missingOnly:false,selected:v.id});ui.collapsed?.clear?.();render();
 requestAnimationFrame(()=>document.querySelector(`[data-row-id="${CSS.escape(v.id)}"]`)?.scrollIntoView({block:'center',behavior:'smooth'}));}
/* hızlı arama (Ctrl+K): sayfalar, işlemler, gelişler ve plaka kayıtları */
const kq={items:[],sel:0};
function kAct(action,data={}){const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.action=action;Object.assign(b.dataset,data);document.body.appendChild(b);b.click();b.remove();}
function kSearchItems(q){const n=norm(q),out=[],has=t=>!n||norm(t).includes(n);
 const pages=[['pano','grid','Pano'],['pending','clock','Bekleyenler'],['registry','registry','Plaka kayıtları'],['reports','chart','Raporlar'],['data','database','Veri ve yedek'],['settings','settings','Ayarlar']].concat(role==='editor'&&window.PCSNK?[['shipping','truck','Nakliye']]:[]).filter(([k])=>!VIEW_TOKEN||!['registry','data','settings','shipping'].includes(k));
 for(const [k,i,l] of pages)if(has(l))out.push({g:'Sayfalar',i,l,sub:'Sayfaya git',run:()=>{ui.page=k;render();}});
 const acts=[['add-visit','plus','Araç ekle'],['ruhsat-open','doc','Ruhsattan ekle'],['export','download','Excel’e aktar'],['saha-open','tablet','Saha modu'],['theme-toggle',getTheme()==='dark'?'sun':'moon',getTheme()==='dark'?'Gündüz modu':'Gece modu'],['shortcuts','help','Klavye kısayolları']].filter(([a])=>canEdit()||!writeActions.has(a));
 for(const [a,i,l] of acts)if(has(l))out.push({g:'İşlemler',i,l,sub:'Çalıştır',run:()=>kAct(a)});
 if(n.length>=2){
  const vs=state.visits.filter(v=>[v.plate,v.customer,v.declaration,v.carrier].some(t=>norm(t||'').includes(n))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8);
  for(const v of vs)out.push({g:'Gelişler',i:v.done?'check':v.onsite?'building':'truck',l:v.plate,sub:`${v.customer||'Müşterisiz'} · ${fmt(v.date,{day:'numeric',month:'long',year:'numeric'})}${v.done?' · bitti':v.t1?' · T1 yazıldı':v.onsite?' · tesiste':''}`,run:()=>kGoVisit(v.id)});
  if(!VIEW_TOKEN){const rs=state.registry.filter(r=>[r.plate,r.customer,r.carrier,r.declaration].some(t=>norm(t||'').includes(n))).slice(0,6);
   for(const r of rs)out.push({g:'Plaka kayıtları',i:'registry',l:r.plate,sub:r.customer||'Müşterisiz',run:()=>{ui.page='registry';ui.regSearch=r.plate;render();}});}}
 return out;}
function kSearchList(){const box=document.getElementById('k-qs-list');if(!box)return;const it=kq.items;
 if(!it.length){box.innerHTML=`<p class="k-qs-empty">Sonuç yok. Plaka, müşteri, beyanname ya da nakliyeci yazın.</p>`;return;}
 let g='';box.innerHTML=it.map((x,i)=>{const h=x.g!==g?`<div class="k-qs-g">${esc(g=x.g)}</div>`:'';return h+`<button type="button" class="k-qs-item${i===kq.sel?' on':''}" role="option" aria-selected="${i===kq.sel}" data-i="${i}">${icon(x.i)}<span><b>${esc(x.l)}</b><small>${esc(x.sub)}</small></span>${i===kq.sel?'<kbd>Enter</kbd>':''}</button>`;}).join('');
 box.querySelector('.k-qs-item.on')?.scrollIntoView({block:'nearest'});}
function kSearchOpen(){if(!account||inGuard()||ui.page==='saha')return;let d=document.getElementById('k-qs');
 if(!d){d=document.createElement('dialog');d.id='k-qs';d.className='k-qs';d.setAttribute('aria-label','Hızlı ara');
  d.innerHTML=`<div class="k-qs-box"><label class="k-qs-in">${icon('search')}<input id="k-qs-input" type="text" placeholder="Plaka, müşteri, beyanname ya da sayfa ara…" autocomplete="off" spellcheck="false" aria-controls="k-qs-list"></label><div id="k-qs-list" class="k-qs-list" role="listbox" aria-label="Sonuçlar"></div><div class="k-qs-foot"><span><kbd>↑</kbd><kbd>↓</kbd> seç</span><span><kbd>Enter</kbd> aç</span><span><kbd>Esc</kbd> kapat</span></div></div>`;
  document.body.appendChild(d);
  d.addEventListener('click',e=>{if(e.target===d)return d.close();const b=e.target.closest('.k-qs-item');if(b){kq.sel=+b.dataset.i;kSearchRun();}});
  d.querySelector('input').addEventListener('input',e=>{kq.items=kSearchItems(e.target.value);kq.sel=0;kSearchList();});
  d.querySelector('input').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=kq.items.length;if(!n)return;kq.sel=(kq.sel+(e.key==='ArrowDown'?1:-1)+n)%n;kSearchList();}else if(e.key==='Enter'){e.preventDefault();kSearchRun();}else if(e.key==='Escape'){e.preventDefault();d.close();}});}
 const inp=d.querySelector('input');inp.value='';kq.items=kSearchItems('');kq.sel=0;kSearchList();if(!d.open)d.showModal();inp.focus();}
function kSearchRun(){const x=kq.items[kq.sel];if(!x)return;document.getElementById('k-qs')?.close();x.run();}
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='k'&&account&&!inGuard()&&ui.page!=='saha'&&!document.getElementById('modal')?.open){e.preventDefault();kSearchOpen();}});
/* menüden sayfa seçilince menü hemen daralır (açık kalıp sayfayı örtmesin); fare menüden çıkınca eski haline döner */
document.addEventListener('click',e=>{if(e.target.closest?.('.sidebar .nav-item')&&document.documentElement.classList.contains('kule'))document.body.classList.add('k-navpick');},true);
document.addEventListener('mousemove',e=>{if(document.body.classList.contains('k-navpick')&&!e.target.closest?.('.sidebar'))document.body.classList.remove('k-navpick');},{passive:true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-action^="k-"]');if(!b||b.closest('#k-qs'))return;const a=b.dataset.action;
 if(a==='k-search')return kSearchOpen();
 if(a==='k-navwide'){kSet(K_NAVWIDE,kWide()?null:'1');return render();}
 if(signatureV2On()){
  if(a==='k-sig2-mode'){if(document.getElementById('modal')?.open)closeModal();ui.page='pano';ui.search='';ui.stFilter='';const show=b.dataset.v==='pano';kSet(panelKey(),show?'0':'1');if(show&&sahneUygun())kSet(sahneKey(),'acik');if(!show)kSet(sahneKey(),'gizli');render();window.scrollTo(0,0);return;}
  if(a==='k-sig2-model'){if(!sig2ModelOn())ui.sig2Angle='side';kSet(sig2Key('model'),sig2ModelOn()?'photo':'3d');return render();}
  if(a==='k-sig2-angle'||a==='k-sig2-angle-step'){const i=Math.max(0,SIG2_ANGLES.findIndex(x=>x[0]===ui.sig2Angle));ui.sig2Angle=a==='k-sig2-angle'?b.dataset.v:SIG2_ANGLES[(i+Number(b.dataset.v)+SIG2_ANGLES.length)%SIG2_ANGLES.length][0];kSet(sig2Key('model'),'photo');return render();}
  if(a==='k-sig2-fullscreen'){const scene=document.querySelector('.sig2-scene');if(document.fullscreenElement)document.exitFullscreen?.();else if(scene?.requestFullscreen)scene.requestFullscreen().catch(()=>toast('Tam ekran açılamadı.',true));else toast('Bu tarayıcı tam ekranı desteklemiyor.',true);return;}
  if(a==='k-sig2-activity'){openModal(`${modalHeader('Son hareketler','En son güncellenen araçlar')}<div class="modal-body sig2-history"><div class="activity-list">${activityHTML(20)}</div></div>`);return;}
  if(a==='k-sig2-bulk'){if(!canEdit())return;const n=selectedIds.size;openModal(`${modalHeader('Toplu işlem',n?n+' araç seçili':'Önce Araçlar listesinden işlem yapılacak araçları seçin.')}<div class="modal-body"><div class="actions">${n?button('bulk-onsite','Tesiste yap')+button('bulk-t1','T1 yazıldı')+button('bulk-done','İşlemler bitti','','primary')+button('bulk-next','Ertesi güne al'):button('k-sig2-mode','Araç listesi','truck')}</div></div>`);document.querySelector('#modal [data-action="k-sig2-mode"]')?.setAttribute('data-v','list');return;}
  if(a==='k-sig2-save'){if(!canEdit()||busy)return;syncData({full:true}).then(()=>toast(storageError?'Bağlantıyı kontrol edin.':'Kayıtlar otomatik kaydedildi · güncel',!!storageError));return;}
 }
 if(a==='k-panel'){kSet(panelKey(),kPanelHidden()?'0':'1');return render();}
 if((a==='k-sig2-tools'||a==='k-sig2-date')&&signatureV2On()){const key=sig2Key('tools');kSet(key,kGet(key)==='1'?'0':'1');render();if(kPanelHidden()&&innerWidth>=1100)window.scrollTo(0,0);return;}
 if(a==='k-hero-mini'){kSet(heroMiniKey(),kHeroMini()?'0':signatureOn()||signatureV2On()?'1':null);return render();}
 if(a==='k-saha'){kSet(sahaKey(),kSahaGizli()?'0':'1');return render();}
 if(a==='k-go')return kGoVisit(b.dataset.id);
});

/* ---------- Ayarlar sayfası (Kontrol Kulesi): solda bölümler, sağda satır satır ayarlar ----------
   "Herkes için" ayarlar (görünüm) ortak kaydedilir: değiştirince alttaki Kaydet çubuğu çıkar.
   "Bu cihaz" ayarları (tema, menü, karşılama bandı, animasyonlar) yalnızca bu tarayıcıda, hemen geçerli. */
const K_ACCENTS=[['#3453d1','Mavi'],['#0f9d8a','Turkuaz'],['#f26a1b','Turuncu'],['#7c3aed','Mor'],['#e11d48','Gül']];
function kSections(){const ed=role==='editor'&&!VIEW_TOKEN;return [
 {id:'look',ic:'🎨',t:'Görünüm',d:'Tasarım, tema, renk ve genel çalışma hissi'},
 {id:'layout',ic:'🧭',t:'Yerleşim',d:'Menü, pano ve tablo düzeni'},
 {id:'font',ic:'🔤',t:'Yazı',d:'Yazı tipi, harf aralığı ve plaka yazısı'},
 {id:'alerts',ic:'⏱️',t:'Uyarılar',d:'Uzun bekleyen araç uyarısı'},
 {id:'colors',ic:'🖍️',t:'Renkler',d:'Durum, ana ve vurgu renkleri · hazır temalar',html:()=>kColorsHTML()},
 {id:'customers',ic:'🏢',t:'Müşteriler',d:'Müşteri renkleri ve pano sırası',html:()=>priorityEditor()},
 !VIEW_TOKEN&&{id:'whatsapp',ic:'💬',t:'WhatsApp',d:'Müşteri numaraları, mail adresleri ve mesaj şablonu',html:()=>contactsEditor()},
 ed&&{id:'report',ic:'📧',t:'Rapor ve yedek',d:'Günlük rapor maili ve gece yedeği (e-posta)',html:()=>`<div data-panel="report">${reportEditor()}</div><div data-panel="backup">${backupEditor()}</div>`},
 ed&&{id:'link',ic:'🔗',t:'Görüntüleme linki',d:'Giriş gerektirmeyen izleme linki',html:()=>`<div data-panel="link">${linkEditor()}</div>`},
 ed&&{id:'guard',ic:'🛡️',t:'Güvenlik',d:'Kapı görevlisi hesapları ve linkleri',html:()=>`<div data-panel="guardacct"><div class="card-header"><div><h2>Güvenlik hesapları</h2><p>Görevli kendi e-posta ve şifresiyle girer; yalnızca güvenlik ekranını görür.</p></div></div>${guardAccountsEditor()}</div><div data-panel="guard">${guardLinkEditor()}</div><div data-panel="guardview">${guardViewLinkEditor()}</div>`},
 {id:'keys',ic:'⌨️',t:'Kısayollar',d:'Klavye ile hızlı çalış',html:()=>kKeysHTML()},
 {id:'about',ic:'ℹ️',t:'Hakkında',d:'Sistem ve hesap bilgileri',html:()=>kAboutHTML()}].filter(Boolean);}
function kRows(id){const a=appearance,dev=false,sh=true,on=k=>a[k]!=='off';
 if(id==='look')return [
  {t:'seg',k:'design',l:'Tasarım',h:'Herkes kendi cihazında dilediğini seçer',o:DESIGNS.map(([k,l])=>[k,l]),v:myDesign(),sh:dev},
  ...(['altin','signature','signature-v2'].includes(myDesign())?[]:[{t:'seg',k:'theme',l:'Tema',h:'Aydınlık, karanlık ya da cihazın ayarını izle',o:[['light','Aydınlık'],['dark','Karanlık'],['auto','Otomatik']],v:themePref(),sh:dev}]),
  {t:'acc',k:'accent',l:'Vurgu rengi',h:'Düğmeler, menüde seçili sayfa ve vurgular',sh},
  {t:'seg',k:'density',l:'Yoğunluk',h:'Pano tablosunda satırların yüksekliği',o:[['sikisik','Sıkı'],['normal','Normal'],['genis','Ferah']],v:a.density,sh},
  {t:'seg',k:'size',l:'Yazı boyutu',h:'Tüm sayfayı büyütür veya küçültür',o:Object.entries(APP_SIZES).map(([k,x])=>[k,'%'+Math.round(x[1]*100)]),v:a.size,sh},
  {t:'seg',k:'frameLook',l:'Kart çerçeveleri',h:'Renkli geçişli: çerçeveler mavi-mor-turuncu geçişli · Sade: ince düz çizgi',o:[['gecis','Renkli geçişli'],['sade','Sade']],v:a.frameLook==='sade'?'sade':'gecis',sh},
  {t:'seg',k:'radius',l:'Köşe yuvarlaklığı',h:'Kartların ve düğmelerin köşe biçimi',o:[['keskin','Keskin'],['yumusak','Yumuşak'],['yuvarlak','Yuvarlak']],v:a.radius||'yumusak',sh},
  {t:'seg',k:'weight',l:'Yazı kalınlığı',h:'Metinlerin genel kalınlığı',o:Object.entries(APP_WEIGHTS),v:a.weight,sh},
  {t:'sw',k:'motion',l:'Animasyonlar',h:'Geçişler, yoldaki kamyon ve efektler',v:kGet(K_MOTION)!=='off',sh:dev},
  {t:'sw',k:'liveNotify',l:'Canlı değişiklik bildirimi',h:'Başka biri bir aracı değiştirince sağ altta kısa bildirim çıkar, satır parlar',v:on('liveNotify'),sh}];
 if(id==='layout')return [
  {t:'seg',k:'nav',l:'Sol menü',h:'Menü dar (yalnızca simgeler) mı geniş mi dursun',o:[['narrow','Dar (simge)'],['wide','Geniş']],v:kWide()?'wide':'narrow',sh:dev},
  {t:'sw',k:'hero',l:'Karşılama bandı',h:'Panonun üstündeki büyük renkli bölüm; kapalıyken haftalık sayılar kart olarak görünür',v:kHeroOn(),sh:dev},
  {t:'sw',k:'panel',l:'Genel bakış kartları',h:'Panodaki grafik, durum dağılımı, bekleyenler ve bugün kartları',v:!kPanelHidden(),sh:dev},
  {t:'seg',k:'boardView',l:'Pano açılış görünümü',h:'Panodaki Tablo / Kartlar düğmesiyle her cihaz kendi tercihini de seçebilir',o:Object.entries(APP_BOARDVIEW),v:a.boardView,sh},
  {t:'seg',k:'rowStyle',l:'Satır renklendirme',h:'Sade: yalnızca bitenler hafif yeşil · Renkli: duruma göre tüm satır',o:[['minimal','Sade'],['full','Renkli']],v:a.rowStyle,sh},
  {t:'seg',k:'statusOrder',l:'Durum sıralaması',h:'Her müşterinin araçları bu sırayla dizilir. Başka bir sıra için sohbete yazın: “sıralamayı biten, tesiste, T1 işaretli olarak düzenle”',o:[['','Varsayılan'],['done,onsite,t1','Biten → Tesiste → T1'],...(a.statusOrder&&a.statusOrder!=='done,onsite,t1'&&statusOrder(a.statusOrder)?[[a.statusOrder,'Özel: '+a.statusOrder.split(',').filter(k=>ST_TXT[k]).map(k=>ST_TXT[k]).join(' → ')]]:[])],v:a.statusOrder||'',sh},
  {t:'seg',k:'tint',l:'Renkli satırlarda ton',h:'Yalnızca “Renkli” satır renklendirmede kullanılır',o:Object.entries(APP_TINT).map(([k,x])=>[k,x[0]]),v:a.tint,sh},
  {t:'seg',k:'bg',l:'Sayfa arka planı',h:'Kartların arkasındaki zemin',o:[['gri','Gri'],['beyaz','Beyaz'],['sicak','Krem'],['mavi','Mavi'],['yesil','Yeşil']],v:a.bg,sh},
  {t:'seg',k:'headLook',l:'Müşteri başlık görünümü',h:'Işıltılı koyu: koyu şerit ve müşterinin renginde çerçeve · Önceki stil: Sade / Renkli şerit seçenekleri',o:[['isiltili','Işıltılı koyu'],['eski','Önceki stil']],v:a.headLook,sh},
  ...(a.headLook==='eski'?[
  {t:'seg',k:'headStyle',l:'Müşteri başlıkları',h:'Panoda her müşteri bloğunun başlığı',o:[['minimal','Sade'],['band','Renkli şerit']],v:a.headStyle,sh},
  {t:'seg',k:'headAlign',l:'Başlık hizası',h:'Müşteri adı ortada mı solda mı',o:Object.entries(APP_HALIGN),v:a.headAlign,sh},
  {t:'seg',k:'headStrength',l:'Renkli şeritte ton',h:'Yalnızca “Renkli şerit” başlıkta kullanılır',o:Object.entries(APP_HSTR).map(([k,x])=>[k,x[0]]),v:a.headStrength,sh}]:[]),
  {t:'seg',k:'chipStyle',l:'İşaretli düğme stili',h:'TESİSTE / T1 / BİTTİ düğmeleri işaretliyken',o:[['soft','Yumuşak'],['solid','Dolu renk']],v:a.chipStyle,sh},
  {t:'sw',k:'statusIcons',l:'Düğmelerde simge',h:'Durum düğmelerinde küçük simgeler',v:on('statusIcons'),sh},
  {t:'sw',k:'plateBand',l:'Plakada ülke şeridi',h:'Ülke plakanın yazılışından tanınır (TR, BG, RO, GR, HU, CZ, AL, UA, MD)',v:on('plateBand'),sh},
  {t:'html',html:appPreview()}];
 if(id==='alerts')return [
  {t:'seg',k:'waitHours',l:'Uzun bekleyen araç uyarısı',h:'Tesise giren ama işlemleri bitmeyen araç, girişinden beri bu süreyi aşınca panoda kırmızı görünür, bildirimlerde ve günlük raporda listelenir',o:WAIT_CHOICES,v:String(a.waitHours??'48'),sh},
  {t:'html',html:`<p class="k-note">Günlük rapordaki “Uzun bekleyen araçlar” bölümü için <b>gunluk-rapor-kurulumu.sql</b> dosyasının son halinin çalıştırılmış olması gerekir (ayrıntı: supabase/README.md).</p>`}];
 if(id==='font')return [
  {t:'sel',k:'font',l:'Yazı tipi',h:'Varsayılan: Kontrol Kulesi’nde Inter, Klasik’te Roboto',o:APP_FONTS,v:a.font,sh},
  {t:'seg',k:'spacing',l:'Harf aralığı',h:'Harfler arasındaki boşluk',o:Object.entries(APP_SPACING).map(([k,x])=>[k,x[0]]),v:a.spacing,sh},
  {t:'sel',k:'plateFont',l:'Plaka yazı tipi',h:'Plakalar için ayrı yazı tipi seçilebilir',o:APP_PLATE_FONTS,v:a.plateFont,sh},
  {t:'seg',k:'plateSize',l:'Plaka yazı boyutu',h:'Tablodaki plakaların büyüklüğü',o:Object.entries(APP_PLATE).map(([k,x])=>[k,x[0]]),v:a.plateSize,sh},
  {t:'html',html:`<p class="k-note">Yazılar her zaman BÜYÜK HARF gösterilir.</p>`}];
 return [];}
function kControl(r){const cls=r.sh?'k-shared':'';
 if(r.t==='seg')return `<div class="k-seg" data-sk="${r.k}" role="group" aria-label="${esc(r.l)}">${r.o.map(([v,l])=>{const on=String(r.v)===String(v);return `<button type="button" class="${cls}${on?' on':''}" data-v="${esc(v)}" aria-pressed="${on}">${esc(l)}</button>`;}).join('')}</div>`;
 if(r.t==='sw')return `<label class="k-swt"><input type="checkbox" class="${cls}" data-sw="${r.k}" ${r.v?'checked':''} aria-label="${esc(r.l)}"><i></i></label>`;
 if(r.t==='sel')return `<select class="app-set" data-k="${r.k}" aria-label="${esc(r.l)}">${Object.entries(r.o).map(([k,v])=>`<option value="${k}" ${k===r.v?'selected':''}>${esc(v[0])}</option>`).join('')}</select>`;
 if(r.t==='acc'){const cur=String(appearance.colors?.accent||'').toLowerCase(),known=K_ACCENTS.some(([c])=>c===cur);
  return `<div class="k-accs" role="group" aria-label="Vurgu rengi">${K_ACCENTS.map(([c,n])=>`<button type="button" class="k-shared${c===cur?' on':''}" data-acc="${c}" style="--c:${c}" aria-pressed="${c===cur}" title="${n}"><i></i><span>${n}</span></button>`).join('')}${known?'':`<button type="button" class="on" data-stab="colors" style="--c:${esc(cur)}" title="Özel renk: Renkler bölümünden değiştirin"><i></i><span>Özel</span></button>`}</div>`;}
 return '';}
function kRow(r,tag=''){if(r.t==='html')return r.html;
 return `<div class="k-srow"><div class="k-sl">${tag}<b>${esc(r.l)}${r.sh?'':'<em class="k-scope">Bu cihaz</em>'}</b><small>${esc(r.h||'')}</small></div><div class="k-sc">${kControl(r)}</div></div>`;}
function kColorsHTML(){const a=appearance;
 return `<div class="k-srow k-col"><div class="k-sl"><b>Hazır temalar</b><small>Bir temaya tıklayınca bütün görünüm ayarları ona göre dolar; sonra istediğinizi tek tek değiştirebilirsiniz</small></div><div class="k-sc"><div class="app-presets">${Object.entries(APP_PRESETS).map(([k,[l]])=>`<button type="button" class="btn app-preset-btn" data-action="app-preset" data-p="${k}">${l}</button>`).join('')}${button('app-reset','Varsayılana dön','refresh','text')}</div></div></div>
 <div class="k-srow k-col"><div class="k-sl"><b>Renkler</b><small>Renk kodunu (örneğin #0f766e) yazı kutusuna yapıştırabilirsiniz. Ana renk menüyü ve karşılama bandını, vurgu rengi düğmeleri boyar</small></div><div class="k-sc"><div class="app-colors">${APP_COLOR_LABELS.map(([k,l])=>`<div class="app-color-item"><input type="color" class="app-set" data-k="color-${k}" value="${esc(a.colors[k])}" aria-label="${l}"><div class="app-color-text"><span>${l}</span><input type="text" class="app-set app-hex" data-k="color-${k}" value="${esc(a.colors[k])}" maxlength="7" spellcheck="false" aria-label="${l} kodu"></div><span class="chip-prev ${k}">${['onsite','t1','done'].includes(k)?stIcon(k)+(k==='onsite'?'TESİSTE':k==='t1'?'T1':'BİTTİ'):'Örnek'}</span></div>`).join('')}</div></div></div>${appPreview()}`;}
function kKeysHTML(){const list=[['Ctrl · K','Hızlı ara'],...SHORTCUTS];
 return `<ul class="k-keys">${list.map(([k,l])=>`<li><span>${k.split(' · ').map(x=>`<kbd>${esc(x)}</kbd>`).join('')}</span><b>${esc(l)}</b></li>`).join('')}</ul>`;}
function kAboutHTML(){return `<div class="k-about"><div class="k-about-logo">PCS</div><div><b>PCS TRANSİT YYS · Araç operasyon panosu</b><p>Gelişler, plaka kayıtları, ruhsatlar ve ayarlar Supabase’de ortak saklanır; değişiklikler bütün ekranlara anında yansır. Her gece sunucuda otomatik yedek alınır.</p><small>${esc(displayName(account?.email)||'')}${account?.email?' · ':''}${role==='editor'?'Düzenleyici':'Görüntüleyici'} · Son güncelleme ${esc(lastSync||'—')}</small></div></div>`;}
function kSettingsView(){const secs=kSections(),q=norm(ui.setQ||'');let body;
 if(!secs.some(x=>x.id===ui.setTab))ui.setTab='look';
 if(q){const hits=[];for(const sec of secs){for(const r of kRows(sec.id))if(r.l&&norm(r.l+' '+(r.h||'')+' '+sec.t).includes(q))hits.push(kRow(r,`<span class="k-hit">${esc(sec.t)}</span>`));
   if(sec.html&&norm(sec.t+' '+sec.d).includes(q))hits.push(`<div class="k-srow"><div class="k-sl"><span class="k-hit">${esc(sec.t)}</span><b>${esc(sec.t)}</b><small>${esc(sec.d)}</small></div><div class="k-sc"><button type="button" class="btn small" data-stab="${sec.id}">Bölüme git</button></div></div>`);}
  body=`<div class="k-scard"><div class="k-shead"><span>🔎</span><div><h2>Arama sonuçları</h2><p>${hits.length} ayar bulundu</p></div></div>${hits.join('')||'<p class="k-note">Eşleşen ayar yok.</p>'}</div>`;}
 else{const sec=secs.find(x=>x.id===ui.setTab),rows=kRows(sec.id),resettable=rows.some(r=>r.k);
  body=`<div class="k-scard" data-sec="${sec.id}"><div class="k-shead"><span>${sec.ic}</span><div><h2>${esc(sec.t)}</h2><p>${esc(sec.d)}</p></div>${resettable?`<button type="button" class="k-link" data-sreset="${sec.id}">Bu bölümü sıfırla</button>`:''}</div>${rows.map(r=>kRow(r)).join('')}${sec.html?`<div class="k-shtml">${sec.html()}</div>`:''}</div>`;}
 const nav=secs.map(x=>`<button type="button" class="k-stab${x.id===ui.setTab&&!q?' on':''}" data-stab="${x.id}" aria-current="${x.id===ui.setTab&&!q?'page':'false'}"><span>${x.ic}</span><div><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div></button>`).join('');
 return `<div class="k-set"><nav class="k-snav" aria-label="Ayar bölümleri">${nav}</nav><div class="k-sbody">${body}</div></div>
 <div class="save-bar${appearanceDirty?' show':''}" id="save-bar" role="status"><span>${icon('info')}Görünüm ayarlarında kaydedilmemiş değişiklik var. Kaydet’e basınca herkes için geçerli olur.</span>${button('app-cancel','Vazgeç')}${button('app-save','Kaydet','check','primary')}</div>`;}
function kApply(k,v){const a=appearance;let shared=true;
 if(k==='design'){if(myDesign()!==v)setDesign(v);return;}
 if(k==='theme'){shared=false;kSet(THEME_KEY,v==='dark'||v==='auto'?v:'light');}
 else if(k==='motion'){shared=false;kSet(K_MOTION,v==='off'?'off':null);}
 else if(k==='nav'){shared=false;kSet(K_NAVWIDE,v==='wide'?'1':null);}
 else if(k==='hero'){shared=false;kSet(heroKey(),v==='off'?'off':null);}
 else if(k==='panel'){shared=false;kSet(panelKey(),v==='off'?'1':'0');}
 else if(k==='accent'){if(!/^#[0-9a-f]{6}$/i.test(v))return;a.colors={...a.colors,accent:v.toLowerCase()};}
 else if(['statusIcons','plateBand','liveNotify'].includes(k))a[k]=v==='off'?'off':'on';
 else a[k]=v;
 if(shared){if(!canEdit())return;appearanceDirty=true;if(k==='boardView')kSet(boardViewKey(),null);}
 applyAppearance();const y=window.scrollY;render();window.scrollTo(0,y);}
function kReset(id){const keys=kRows(id).filter(r=>r.k).map(r=>r.k);let shared=false;
 for(const k of keys){if(['theme','motion','nav','hero','panel','design'].includes(k)){kSet({theme:THEME_KEY,motion:K_MOTION,nav:K_NAVWIDE,hero:heroKey(),panel:panelKey(),design:K_DESIGN}[k],null);continue;}
  if(!canEdit())continue;shared=true;if(k==='accent')appearance.colors={...appearance.colors,accent:APP_DEFAULT.colors.accent};else appearance[k]=APP_DEFAULT[k];}
 if(shared)appearanceDirty=true;applyAppearance();render();toast(`“${kSections().find(x=>x.id===id)?.t||''}” ayarları varsayılana döndü.${shared?' Herkes için kalıcı olması için Kaydet’e basın.':''}`);}
document.addEventListener('click',e=>{const t=e.target.closest('[data-stab]');if(t){ui.setTab=t.dataset.stab;ui.setQ='';if(ui.page!=='settings')ui.page='settings';render();window.scrollTo(0,0);return;}
 const sg=e.target.closest('[data-sk] button[data-v]');if(sg&&!sg.disabled){kApply(sg.parentElement.dataset.sk,sg.dataset.v);return;}
 const ac=e.target.closest('[data-acc]');if(ac&&!ac.disabled){kApply('accent',ac.dataset.acc);return;}
 const rs=e.target.closest('[data-sreset]');if(rs)kReset(rs.dataset.sreset);});
document.addEventListener('change',e=>{const t=e.target.closest?.('[data-sw]');if(t&&!t.disabled)kApply(t.dataset.sw,t.checked?'on':'off');});
document.addEventListener('input',e=>{if(e.target.id!=='set-q')return;ui.setQ=e.target.value;render();});

/* ekrana bağlama */
const renderBase=render;
render=function(){const K=!!account&&isKule()&&!inGuard()&&ui.page!=='saha';document.documentElement.classList.toggle('kule',K);
 const S=K&&myDesign()==='signature',V2=K&&myDesign()==='signature-v2';document.documentElement.classList.toggle('signature',S);document.documentElement.classList.toggle('signature-v2',V2);
 const A=K&&(myDesign()==='altin'||S||V2);if(A!==altinOn()){document.documentElement.classList.toggle('altin',A);applyAppearance();}document.body.classList.toggle('k-wide',K&&kWide());if(inGuard())renderGuard();else if(account&&ui.page==='saha')renderSaha();else{renderBase();const tr=document.querySelector('.topbar-right');if(tr&&account)tr.insertAdjacentHTML('afterbegin',headerTools());}kPinCheck(true);chatSync();};
document.addEventListener('input',e=>{if(e.target.id!=='saha-plate')return;ui.sahaQ=e.target.value;renderSaha();});
document.addEventListener('submit',e=>{if(e.target.id!=='saha-add')return;e.preventDefault();sahaSubmit();});
document.addEventListener('click',async e=>{
 if(ui.notifOpen&&!e.target.closest('.notif')){ui.notifOpen=false;document.querySelector('.notif-panel')?.remove();document.querySelector('.notif-btn')?.setAttribute('aria-expanded','false');}
 if(ui.designOpen&&!e.target.closest('.design-pick')){ui.designOpen=false;document.querySelector('.design-pop')?.remove();document.querySelector('[data-action="design-menu"]')?.setAttribute('aria-expanded','false');}
 const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
 if(a==='design-menu'){ui.designOpen=!ui.designOpen;return render();}
 if(a==='design-pick'){if(myDesign()===b.dataset.v){ui.designOpen=false;return render();}return setDesign(b.dataset.v);}
 if(a==='theme-toggle')return toggleTheme();
 if(a==='notif-toggle'){ui.notifOpen=!ui.notifOpen;return render();}
 if(a==='backup'&&b.closest('.notif-panel')){ui.notifOpen=false;setTimeout(render,400);return;}
 if(a==='notif-missing'){const t=weekInfo(TODAY);Object.assign(ui,{page:'pano',year:t.year,week:t.week,day:weekday(TODAY)>=1&&weekday(TODAY)<=6?TODAY:'all',search:'',missingOnly:true,notifOpen:false});return render();}
 if(a==='notif-pending'){Object.assign(ui,{page:'pending',pendAge:'',notifOpen:false});return render();}
 if(a==='saha-open')return setSaha(true);
 if(a==='saha-exit')return setSaha(false);
 if(a==='saha-tab'){ui.sahaTab=b.dataset.k;return renderSaha();}
 if(a==='saha-st'){if(!canEdit())return;const id=b.dataset.id,k=b.dataset.k;justChangedMap.set(id,Date.now());b.classList.toggle('on');if(!await mutate(s=>{const v=s.visits.find(x=>x.id===id);if(v)v[k]=!v[k];}))render();}
});
try{if(localStorage.getItem(SAHA_KEY)==='1'){ui.page='saha';keepAwake(true);}}catch(_){}
applyTheme();

/* giriş-çıkış saatleri */
const timesReady=()=>state.visits.some(v=>'onsite_at' in v);
const payloadBase=payload;
payload=function(r,table){const p=payloadBase(r,table);if(table==='visits'&&r&&'onsite_at' in r){p.onsite_at=r.onsite_at||null;p.done_at=r.done_at||null;}if(table==='visits'&&r&&'exit_at' in r)p.exit_at=r.exit_at||null;if(table==='visits'&&r&&'mrn' in r){p.mrn=r.mrn||null;p.seal_no=r.seal_no||null;}if(table==='visits'&&r&&kantarCol&&'kantar_kg' in r)p.kantar_kg=kgNum(r.kantar_kg)||null;return p;};
UNDO_FIELDS.visits.push('onsite_at','done_at','exit_at','mrn','seal_no','kantar_kg');
const pad2=n=>String(n).padStart(2,'0');
function tsText(iso){if(!iso)return '—';const d=new Date(iso);if(isNaN(d))return '—';return `${pad2(d.getDate())}.${pad2(d.getMonth()+1)}.${d.getFullYear()}  ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;}
function toLocalInput(iso){if(!iso)return '';const d=new Date(iso);if(isNaN(d))return '';return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;}
function fromLocalInput(val){if(!val)return null;const d=new Date(val);return isNaN(d)?null:d.toISOString();}
function plateCompact(p){const parts=splitPlate(p).map(x=>x.replace(/\s+/g,'')).filter(Boolean);return parts.length?parts.join(' / '):String(p||'').replace(/\s+/g,'');}
/* Çıkış: güvenliğin ÇIKIŞ'a bastığı an (exit_at). Güvenlik çıkışı işlenmemiş eski kayıtlarda işlemlerin
   bittiği saat (done_at) çıkış sayılır; tablolarda bu durum ayrıca belirtilir. */
const outAt=v=>v.exit_at||v.done_at||null;
/* Uzun bekleyen: tesise girmiş ama işlemleri bitmemiş araç, girişinden beri eşik saati (Ayarlar > Uyarılar, herkes için
   ortak) aşınca panoda kırmızı görünür, bildirimlerde ve günlük raporda listelenir. Gelmeyen araçlar her gün bugüne
   aktarıldığı için (maybeCarry) bu uyarıya girmez. Giriş saati kayıtlı değilse (eski kayıt) geliş gününün başı sayılır. */
const WAIT_CHOICES=[['0','Kapalı'],['24','24 saat'],['48','48 saat'],['72','3 gün'],['120','5 gün'],['168','7 gün']];
const waitLimit=()=>{const h=Number(appearance.waitHours);return h>0?h:0;};
const waitStart=v=>v.onsite_at?Date.parse(v.onsite_at):Date.parse(v.date+'T00:00:00+03:00');
const waitHours=v=>{if(v.done||!v.onsite)return 0;const t=waitStart(v);return Number.isFinite(t)?Math.max(0,(Date.now()-t)/36e5):0;};
const isLong=v=>{const L=waitLimit();return L>0&&v.onsite&&!v.done&&waitHours(v)>=L;};
const waitText=h=>h>=48?Math.floor(h/24)+' gün'+(Math.floor(h%24)?' '+Math.floor(h%24)+' sa':''):Math.floor(h)+' sa';
function waitBadge(v){if(!isLong(v))return '';const h=waitHours(v);return `<span class="wait-badge" title="Tesise girişinden beri ${esc(waitText(h))} oldu, işlemleri bitmedi (uyarı eşiği ${esc(waitText(waitLimit()))})">${icon('clock')}${esc(waitText(h))}</span>`;}
function exitBadge(v){return v.exit_at?`<span class="exit-badge" title="Güvenlik çıkışı: ${esc(tsText(v.exit_at))}">${icon('left')}Çıktı ${esc(tsTime(v.exit_at))}</span>`:'';}
function exitCell(v){return v.exit_at?esc(tsText(v.exit_at)):v.done_at?`<span class="gate-est" title="Güvenlik çıkışı işlenmedi; işlemlerin bittiği saat">${esc(tsText(v.done_at))}*</span>`:'—';}
function stayMinutes(v){const o=outAt(v);if(!v.onsite_at||!o)return null;const m=Math.round((new Date(o)-new Date(v.onsite_at))/60000);return m>=0?m:null;}
const minText=m=>m<60?`${m} dk`:`${Math.floor(m/60)} sa ${pad2(m%60)} dk`;
function stayText(v){const m=stayMinutes(v);if(m==null)return v.onsite_at&&!outAt(v)?'İçeride':'—';return minText(m);}
function gateText(v){return `${plateCompact(v.plate)}\nTESİS GİRİŞ TARİH SAAT : ${tsText(v.onsite_at)}\nTESİS ÇIKIŞ TARİH SAAT : ${tsText(outAt(v))}\nMÜŞTERİ : ${String(v.customer||'—').toLocaleUpperCase('tr-TR')}`;}
function gateShare(list){if(!list.length)return;const text=list.map(gateText).join('\n\n');const custs=[...new Set(list.map(v=>v.customer||''))];const num=custs.length===1?waNumber(custs[0]):'';
 waLaunch(num,text);if(!num&&custs.length===1)toast(`${custs[0]||'Bu müşteri'} için numara kayıtlı değil; WhatsApp'ta kişiyi seçin.`);}
function gateCopy(list){if(list.length)copyOut(list.map(gateText).join('\n\n'),'',`${list.length} aracın giriş-çıkış bilgisi kopyalandı.`);}
const SQL_NOTE='Bu özellik için Supabase’de “giris-cikis-gecmis-yedek-kurulumu.sql” bir kez çalıştırılmalı.';

/* işlem geçmişi */
const LOG_TEXT={insert:'Kayıt oluşturuldu',delete:'Kayıt silindi',onsite_on:'TESİSTE işaretlendi',onsite_off:'TESİSTE işareti kaldırıldı',t1_on:'T1 YAZILDI işaretlendi',t1_off:'T1 işareti kaldırıldı',done_on:'İŞLEMLER BİTTİ işaretlendi',done_off:'BİTTİ işareti kaldırıldı',onsite_time:'Giriş saati düzeltildi',done_time:'İşlemler bitti saati düzeltildi',exit_on:'Tesisten ÇIKIŞ yaptı',exit_off:'ÇIKIŞ işareti kaldırıldı',exit_time:'Çıkış saati düzeltildi',move:'Gün değiştirildi',edit:'Bilgiler düzenlendi'};
const LOG_FIELDS={plate:'plaka',customer:'müşteri',declaration:'beyanname',carrier:'nakliyeci',registration:'ruhsat',note:'not',visit_time:'geliş saati'};
function logLine(l){let t=LOG_TEXT[l.action]||l.action;const d=l.detail||{};
 if(l.action==='move'&&d.to)t=`${fmt(d.from)} → ${fmt(d.to)} gününe taşındı`;
 if(l.action==='edit'&&Array.isArray(d.fields))t+=': '+d.fields.map(f=>LOG_FIELDS[f]||f).join(', ');
 if(['onsite_time','done_time','exit_on','exit_time'].includes(l.action)&&d.at)t+=` (${tsText(d.at)})`;
 const who=actorName(l);
 const k=l.action==='exit_off'?'off':l.action.startsWith('exit')?'exit':l.action.startsWith('onsite')?'onsite':l.action.startsWith('t1')?'t1':l.action.startsWith('done')?'done':l.action==='delete'||l.action.endsWith('_off')?'off':'edit';
 return `<li class="log-item k-${k}"><i></i><div><b>${esc(t)}</b><small>${esc(tsText(l.at))} · ${esc(who)}</small></div></li>`;}
async function loadHistory(id){const box=document.getElementById('gate-history');if(!box)return;
 try{const {data,error}=await client.rpc('visit_history',{p_visit_id:id});if(error)throw error;if(document.getElementById('gate-history')!==box)return;
  box.innerHTML=Array.isArray(data)&&data.length?`<ul class="log-list">${data.map(logLine).join('')}</ul>`:'<p class="help-note">Bu araç için henüz kayıtlı işlem yok. Kurulumdan sonraki işlemler burada görünür.</p>';}
 catch(e){box.innerHTML=`<p class="help-note">${esc(/visit_history|function|schema/i.test(e?.message||'')?SQL_NOTE:friendly(e))}</p>`;}}

/* tek araç raporu */
function gateReport(id){const v=state.visits.find(x=>x.id===id);if(!v)return;const ready='onsite_at' in v;
 openModal(`${modalHeader('Giriş – çıkış raporu',`${esc(v.plate)} · ${esc(v.customer||'Müşterisiz')}`)}<div class="modal-body gate-body">
 ${ready?`<div class="gate-grid"><div class="gate-stat in"><span>Tesis giriş</span><b>${tsText(v.onsite_at)}</b></div><div class="gate-stat done"><span>İşlemler bitti</span><b>${tsText(v.done_at)}</b></div><div class="gate-stat out"><span>Tesis çıkış</span><b>${exitCell(v)}</b></div><div class="gate-stat dur"><span>Tesiste kalma</span><b>${esc(stayText(v))}</b></div></div>
 <h3 class="gate-sub">WhatsApp mesajı</h3><pre class="gate-pre">${esc(gateText(v))}</pre>`:`<div class="notice">${icon('info')}<div>${esc(SQL_NOTE)}</div></div>`}
 ${VIEW_TOKEN?'':`<h3 class="gate-sub">İşlem geçmişi</h3><div id="gate-history"><p class="help-note">Yükleniyor…</p></div>`}</div>
 <div class="modal-footer">${ready?`<button type="button" class="btn" data-action="gate-copy" data-id="${esc(v.id)}">${icon('copy')}Kopyala</button><button type="button" class="btn wa-full gate-wa" data-action="gate-wa" data-id="${esc(v.id)}">${icon('wa')}WhatsApp’ta paylaş</button>`:''}${button('close-modal','Kapat')}</div>`);
 if(!VIEW_TOKEN)loadHistory(v.id);}

/* raporlar sayfası: toplu giriş-çıkış raporu */
/* Geç çıkış: "işlemler bitti" işaretlendikten sonra, bitiş gününü izleyen günün 10:00'undan (İstanbul) sonra güvenlik çıkışı.
   'late' = çıkış tam olarak ertesi günde ve 10:00'dan sonra; 'late2' = ertesi gün 10:00'dan sonra ve daha geç çıkanlar. */
const LATE_H=10,istDay=ts=>new Date(Date.parse(ts)+3*36e5).toISOString().slice(0,10);
const lateLimit=v=>Date.parse(addDays(istDay(v.done_at),1)+`T${pad2(LATE_H)}:00:00+03:00`);
const isLateExit=(v,onlyNext)=>!!(v.done_at&&v.exit_at&&Date.parse(v.exit_at)>lateLimit(v)&&(!onlyNext||istDay(v.exit_at)===addDays(istDay(v.done_at),1)));
const lateText=v=>{const m=Math.max(0,Math.round((Date.parse(v.exit_at)-lateLimit(v))/60000));return m<60?`${m} dk`:m<2880?`${Math.floor(m/60)} sa ${pad2(m%60)} dk`:`${Math.floor(m/1440)} gün ${Math.floor(m%1440/60)} sa`;};
function gateRows(){const from=ui.gateFrom||WORK_TODAY,to=ui.gateTo||from,c=ui.gateCust||'',st=ui.gateSt||'';
 if(st==='late'||st==='late2')return state.visits.filter(v=>isLateExit(v,st==='late')&&(!c||v.customer===c)&&istDay(v.exit_at)>=from&&istDay(v.exit_at)<=to).sort((a,b)=>String(a.exit_at).localeCompare(String(b.exit_at)));   // aralık çıkış gününe göre
 return state.visits.filter(v=>v.date>=from&&v.date<=to&&(!c||v.customer===c)&&(!st||(st==='out'?!!outAt(v):st==='in'?!!v.onsite_at&&!outAt(v):!v.onsite_at))).sort((a,b)=>a.date.localeCompare(b.date)||String(a.onsite_at||'~').localeCompare(String(b.onsite_at||'~'))||a.plate.localeCompare(b.plate));}
function gateSection(){if(VIEW_TOKEN)return '';const ready=timesReady(),late=ui.gateSt==='late'||ui.gateSt==='late2';const from=ui.gateFrom||WORK_TODAY,to=ui.gateTo||from;
 const custs=[...new Set(state.visits.map(v=>v.customer).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));
 const rows=ready?gateRows():[];const mins=rows.map(stayMinutes).filter(m=>m!=null);const avg=mins.length?Math.round(mins.reduce((a,b)=>a+b,0)/mins.length):null;
 return `<section class="card gate-card" id="gate-report"><div class="card-header"><div><h2>Giriş – çıkış raporu</h2><p>Giriş: TESİSTE işaretlendiği ya da güvenlik GİRİŞ'e bastığı an. Çıkış: güvenliğin ÇIKIŞ'a bastığı an. İşlemlerin bittiği saat ayrıca tutulur.</p></div>${ready?`<div class="actions"><button type="button" class="btn" data-action="gate-copy-all" ${rows.length?'':'disabled'}>${icon('copy')}Kopyala</button><button type="button" class="btn wa-full gate-wa" data-action="gate-wa-all" ${rows.length?'':'disabled'}>${icon('wa')}WhatsApp’ta paylaş</button></div>`:''}</div>
 ${ready?`<div class="gate-filters"><label>Başlangıç<input type="date" id="gate-from" value="${esc(from)}"></label><label>Bitiş<input type="date" id="gate-to" value="${esc(to)}"></label><label>Müşteri<select id="gate-cust"><option value="">Tüm müşteriler</option>${custs.map(c=>`<option ${c===ui.gateCust?'selected':''}>${esc(c)}</option>`).join('')}</select></label><label>Durum<select id="gate-st">${[['','Hepsi'],['out','Çıkış yapanlar'],['in','Hâlâ içeride'],['none','Giriş kaydı olmayan'],['late','Bittiden sonra ertesi gün 10:00’dan sonra çıkanlar'],['late2','Ertesi gün 10:00’dan sonra ve daha geç çıkanlar']].map(([k,l])=>`<option value="${k}" ${k===(ui.gateSt||'')?'selected':''}>${l}</option>`).join('')}</select></label><button type="button" class="btn small" data-action="gate-month">Bu ay</button></div>
 ${late?`<p class="help-note">Tarih aralığı <b>çıkış gününe</b> göredir. ${ui.gateSt==='late'?'Sayılanlar: <b>İşlemler bitti</b> işaretlendikten sonra, <b>ertesi gün</b> saat 10:00’dan sonra güvenlik çıkışı yapılan araçlar.':'Sayılanlar: <b>İşlemler bitti</b> işaretlendikten sonra, ertesi gün 10:00’dan sonra (daha sonraki günler dahil) güvenlik çıkışı yapılan araçlar.'}</p>`:''}
 <div class="gate-summary"><span><b>${rows.length}</b> araç</span><span><b>${rows.filter(v=>outAt(v)).length}</b> çıkış yaptı</span><span><b>${rows.filter(v=>v.onsite_at&&!outAt(v)).length}</b> içeride</span><span>Ortalama kalma <b>${avg==null?'—':avg<60?avg+' dk':Math.floor(avg/60)+' sa '+pad2(avg%60)+' dk'}</b></span></div>
 ${rows.length?`<div class="table-scroll"><table class="gate-table"><thead><tr><th>PLAKA</th><th>MÜŞTERİ</th><th>TESİS GİRİŞ</th><th>İŞLEM BİTTİ</th><th>TESİS ÇIKIŞ</th><th>KALMA</th>${late?'<th>10:00’DAN SONRA</th>':''}<th></th></tr></thead><tbody>${rows.map(v=>`<tr><td><button type="button" class="plate-button" data-action="gate-report" data-id="${esc(v.id)}" title="Raporu aç">${plateHTML(v.plate,'sm',v.carrier)}</button></td><td>${esc(v.customer)}</td><td class="gate-ts">${tsText(v.onsite_at)}</td><td class="gate-ts">${tsText(v.done_at)}</td><td class="gate-ts">${exitCell(v)}</td><td class="gate-dur">${esc(stayText(v))}</td>${late?`<td class="gate-dur">${esc(lateText(v))}</td>`:''}<td class="actions-cell"><button type="button" class="icon-btn wa-btn" data-action="gate-wa" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} giriş-çıkış bilgisini WhatsApp ile paylaş" title="WhatsApp ile paylaş">${icon('wa')}</button><button type="button" class="icon-btn" data-action="gate-report" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} raporu ve işlem geçmişi" title="Rapor ve işlem geçmişi">${icon('clock')}</button></td></tr>`).join('')}</tbody></table></div>`:`<p class="help-note" style="margin-top:14px">Seçilen aralıkta araç yok.</p>`}${rows.some(v=>!v.exit_at&&v.done_at)?'<p class="help-note">* Güvenlik çıkışı işlenmemiş; işlemlerin bittiği saat gösteriliyor.</p>':''}`
 :`<div class="notice">${icon('info')}<div>${esc(SQL_NOTE)}</div></div>`}</section>`;}
const reportsViewBase=reportsView;
reportsView=function(){return reportsViewBase()+gateSection();};

/* araç formunda saat düzeltme */
const openVisitFormBase=openVisitForm;
openVisitForm=function(id=null,d=null,preset=null){openVisitFormBase(id,d,preset);const v=id&&state.visits.find(x=>x.id===id);const grid=document.querySelector('#visit-form .form-grid');if(!v||!grid||!('onsite_at' in v))return;
 grid.insertAdjacentHTML('beforeend',`<details class="field full gate-edit"><summary>${icon('clock')}Giriş – çıkış saatleri <small>${v.onsite_at?tsText(v.onsite_at):'giriş yok'} · ${v.exit_at?tsText(v.exit_at):'çıkış yok'}</small></summary><div class="gate-edit-grid"><label>Tesis giriş<input type="datetime-local" name="onsite_at" value="${toLocalInput(v.onsite_at)}"></label><label>İşlemler bitti<input type="datetime-local" name="done_at" value="${toLocalInput(v.done_at)}"></label>${'exit_at' in v?`<label>Tesis çıkış<input type="datetime-local" name="exit_at" value="${toLocalInput(v.exit_at)}"></label>`:''}</div><p class="help-note">Giriş ve işlemler bitti saatleri TESİSTE ve BİTTİ işaretlenince, çıkış saati güvenlik ÇIKIŞ'a basınca otomatik yazılır. Yalnızca yanlış kaldıysa düzeltin.</p><button type="button" class="btn small" data-action="gate-report" data-id="${esc(v.id)}">${icon('wa')}Rapor ve işlem geçmişi</button></details>`);};
const visitFieldsBase=visitFields;
visitFields=function(form){const o=visitFieldsBase(form);const a=form.elements.onsite_at,b=form.elements.done_at,c=form.elements.exit_at;if(a&&b){o.onsite_at=fromLocalInput(a.value);o.done_at=fromLocalInput(b.value);}if(c)o.exit_at=fromLocalInput(c.value);return o;};
/* MRN ve mühür kutuları (sütunlar kuruluysa formda var) */
const visitFieldsTimes=visitFields;
visitFields=function(form){const o=visitFieldsTimes(form);if(form.elements.mrn){o.mrn=String(form.elements.mrn.value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');o.seal_no=String(form.elements.seal_no?.value||'').trim().toLocaleUpperCase('tr-TR').replace(/\s*[,;]\s*/g,', ');}return o;};

/* yan panel ve kartlara rapor düğmesi */
const sidePanelBase=sidePanel;
sidePanel=function(...args){return sidePanelBase(...args).replace(/(<button type="button" class="btn copy-btn" data-action="copy-visit" data-id="([^"]*)"[^>]*>[\s\S]*?<\/button>)/,(m,btn,id)=>`${btn}<button type="button" class="btn gate-btn" data-action="gate-report" data-id="${id}" title="Giriş-çıkış saatleri, WhatsApp raporu ve işlem geçmişi">${icon('clock')}Giriş-çıkış raporu</button>`);};
const vehicleCardBase=vehicleCard;
vehicleCard=function(v){return vehicleCardBase(v).replace('<button type="button" class="icon-btn wa-btn"',`<button type="button" class="icon-btn" data-action="gate-report" data-id="${esc(v.id)}" aria-label="${esc(v.plate)} giriş-çıkış raporu" title="Giriş-çıkış raporu ve işlem geçmişi">${icon('clock')}</button><button type="button" class="icon-btn wa-btn"`);};

/* otomatik sunucu yedeği */
const srvBackup={state:'unknown',last:null,list:[],checked:0};
async function checkBackups(force=false){if(VIEW_TOKEN||role!=='editor')return;if(!force&&Date.now()-srvBackup.checked<3600000)return;srvBackup.checked=Date.now();
 try{const {data,error}=await client.rpc('list_backups');if(error)throw error;srvBackup.list=Array.isArray(data)?data:[];srvBackup.state='ready';srvBackup.last=srvBackup.list[0]?.taken_at||null;}
 catch(_){srvBackup.state='missing';srvBackup.list=[];}
 if(ui.page==='data'||ui.notifOpen)render();else{const b=document.querySelector('.notif-btn');if(b){const tr=document.querySelector('.hdr-tools');if(tr){tr.outerHTML=headerTools();}}}}
const noticesBase=notices;
notices=function(){let l=noticesBase();if(srvBackup.state==='ready'){const age=srvBackup.last?(Date.now()-new Date(srvBackup.last).getTime())/3600000:Infinity;l=l.filter(x=>x.act!=='backup');if(age>36)l.unshift({lvl:'bad',t:'Otomatik yedek gecikti',d:srvBackup.last?`Son sunucu yedeği ${tsText(srvBackup.last)}.`:'Henüz sunucu yedeği alınmadı.',act:'backup-now',btn:'Şimdi yedekle'});}return l;};
function backupsSection(){if(VIEW_TOKEN)return '';const s=srvBackup;
 return `<section class="card backup-card"><div class="card-header"><div><h2>Otomatik sunucu yedekleri</h2><p>Her gece 03:00’te tüm veriler sunucuda otomatik yedeklenir; son 30 gün saklanır.</p></div>${s.state==='ready'&&role==='editor'?`<button type="button" class="btn" data-action="backup-now">${icon('refresh')}Şimdi yedekle</button>`:''}</div>
 ${s.state==='unknown'?'<p class="help-note">Yükleniyor…</p>':s.state==='missing'?`<div class="notice">${icon('info')}<div>${esc(SQL_NOTE)}</div></div>`:s.list.length?`<div class="backup-list">${s.list.slice(0,30).map((b,i)=>`<div class="backup-row"><span class="backup-dot${i===0?' last':''}"></span><div><b>${esc(tsText(b.taken_at))}</b><small>${b.visit_count??'?'} geliş · ${b.registry_count??'?'} plaka${i===0?' · en son':''}</small></div><button type="button" class="btn small" data-action="backup-dl" data-id="${esc(b.id)}">${icon('download')}İndir</button></div>`).join('')}</div>`:'<p class="help-note">Henüz yedek yok. İlk yedek bu gece alınacak ya da “Şimdi yedekle”ye basabilirsiniz.</p>'}</section>`;}
const dataViewBase=dataView;
dataView=function(){if(srvBackup.state==='unknown')setTimeout(()=>checkBackups(true),0);return dataViewBase()+backupsSection();};
async function downloadServerBackup(id){try{const {data,error}=await client.rpc('get_backup',{p_id:Number(id)});if(error)throw error;if(!data)throw new Error('Yedek bulunamadı.');
 const snap={schemaVersion:1,revision:0,updatedAt:data.taken_at,registry:(data.registry||[]).map(r=>mapRow(r,'registry')),visits:(data.visits||[]).map(r=>mapRow(r,'visits'))};
 const file={app:'PCS TRANSIT YYS',schemaVersion:1,mode:'real',source:'sunucu-yedegi',exportedAt:data.taken_at,settings:data.settings||{},data:snap};
 const d=new Date(data.taken_at);downloadBlob(new Blob([JSON.stringify(file,null,2)],{type:'application/json;charset=utf-8'}),`PCS_SUNUCU_YEDEGI_${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}_${pad2(d.getHours())}-${pad2(d.getMinutes())}.json`);toast('Sunucu yedeği indirildi.');}
 catch(e){toast(friendly(e),true);}}
async function backupNow(){if(!canEdit())return;try{const {error}=await client.rpc('take_backup_now');if(error)throw error;toast('Sunucuda yeni yedek alındı.');await checkBackups(true);}catch(e){toast(friendly(e),true);}}

/* olaylar */
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action,id=b.dataset.id;
 if(a==='gate-report'){e.stopPropagation();return gateReport(id);}
 if(a==='gate-wa'){const v=state.visits.find(x=>x.id===id);if(v)gateShare([v]);return;}
 if(a==='gate-copy'){const v=state.visits.find(x=>x.id===id);if(v)gateCopy([v]);return;}
 if(a==='gate-month'){const [y,m]=WORK_TODAY.split('-').map(Number);ui.gateFrom=`${y}-${pad2(m)}-01`;ui.gateTo=`${y}-${pad2(m)}-${pad2(new Date(Date.UTC(y,m,0)).getUTCDate())}`;render();document.getElementById('gate-report')?.scrollIntoView({block:'start'});return;}
 if(a==='gate-wa-all')return gateShare(gateRows());
 if(a==='gate-copy-all')return gateCopy(gateRows());
 if(a==='backup-dl')return downloadServerBackup(id);
 if(a==='backup-now'){ui.notifOpen=false;return backupNow();}});
document.addEventListener('change',e=>{const t=e.target;const k={'gate-from':'gateFrom','gate-to':'gateTo','gate-cust':'gateCust','gate-st':'gateSt'}[t.id];if(!k)return;ui[k]=t.value;if(k==='gateFrom'&&(!ui.gateTo||ui.gateTo<t.value))ui.gateTo=t.value;if(k==='gateTo'&&ui.gateFrom&&t.value<ui.gateFrom)ui.gateFrom=t.value;render();document.getElementById('gate-report')?.scrollIntoView({block:'start'});});
setTimeout(()=>checkBackups(),4000);setInterval(()=>checkBackups(),300000);

/* gün bazında toplu giriş-çıkış */
function gateDayRows(d,st){return state.visits.filter(v=>v.date===d&&(!st||(st==='out'?!!outAt(v):st==='in'?!!v.onsite_at&&!outAt(v):true))).sort((a,b)=>custPriority(a.customer)-custPriority(b.customer)||(a.customer||'').localeCompare(b.customer||'','tr')||String(a.onsite_at||'~').localeCompare(String(b.onsite_at||'~'))||a.plate.localeCompare(b.plate));}
function gateDayList(cust){const d=ui.gateDay||WORK_TODAY,st=ui.gateDaySt||'';const rows=gateDayRows(d,st);return cust==null?rows:rows.filter(v=>(v.customer||'')===cust);}
function gateDay(d){if(d)ui.gateDay=d;d=ui.gateDay||WORK_TODAY;const st=ui.gateDaySt||'';const ready=timesReady();const rows=gateDayRows(d,st),all=gateDayRows(d,'');
 const groups=new Map();for(const v of rows){const k=v.customer||'';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(v);}
 const chip=(k,l,n)=>`<button type="button" class="reg-cc${st===k?' active':''}" data-action="gate-day-st" data-st="${k}" aria-pressed="${st===k}">${l} <b>${n}</b></button>`;
 const title=fmt(d,{day:'numeric',month:'long',year:'numeric'})+' · '+(DAYS[weekday(d)-1]||'Pazar');
 openModal(`${modalHeader('Günlük giriş – çıkış',esc(title))}<div class="modal-body gate-day-body">
 <div class="gate-day-bar"><div class="gate-day-nav"><button type="button" class="icon-btn" data-action="gate-day-step" data-step="-1" aria-label="Önceki gün">${icon('left')}</button><input type="date" id="gate-day-date" value="${esc(d)}" aria-label="Gün seç"><button type="button" class="icon-btn" data-action="gate-day-step" data-step="1" aria-label="Sonraki gün">${icon('chevron')}</button>${d!==TODAY?`<button type="button" class="btn text small" data-action="gate-day-today">Bugün</button>`:''}</div>
 <div class="reg-countries" role="group" aria-label="Duruma göre süz">${chip('','Tümü',all.length)}${chip('out','Çıkış yapanlar',all.filter(v=>outAt(v)).length)}${chip('in','Hâlâ içeride',all.filter(v=>v.onsite_at&&!outAt(v)).length)}</div></div>
 ${!ready?`<div class="notice">${icon('info')}<div>${esc(SQL_NOTE)}</div></div>`:!rows.length?`<div class="empty-day">Bu gün için ${st==='out'?'çıkış yapan ':st==='in'?'içeride ':''}araç yok.</div>`:[...groups.entries()].map(([c,list])=>`<section class="gd-group" style="--bc:${custColor(c)}"><header><span class="gd-dot"></span><b>${esc(c||'Müşterisiz')}</b><small>${list.length} araç</small><span class="gd-acts"><button type="button" class="btn small" data-action="gate-day-copy" data-cust="${esc(c)}">${icon('copy')}Kopyala</button><button type="button" class="btn small gate-wa" data-action="gate-day-wa" data-cust="${esc(c)}">${icon('wa')}WhatsApp</button></span></header>
 <table class="gd-table"><thead><tr><th>PLAKA</th><th>TESİS GİRİŞ</th><th>İŞLEM BİTTİ</th><th>TESİS ÇIKIŞ</th><th>KALMA</th></tr></thead><tbody>${list.map(v=>`<tr><td>${plateHTML(v.plate,'sm',v.carrier)}</td><td class="gate-ts">${tsText(v.onsite_at)}</td><td class="gate-ts">${tsText(v.done_at)}</td><td class="gate-ts">${exitCell(v)}</td><td class="gate-dur">${esc(stayText(v))}</td></tr>`).join('')}</tbody></table></section>`).join('')}
 </div><div class="modal-footer">${ready&&rows.length?`<button type="button" class="btn" data-action="gate-day-copy">${icon('copy')}Tümünü kopyala (${rows.length})</button><button type="button" class="btn gate-wa" data-action="gate-day-wa">${icon('wa')}Tümünü WhatsApp’ta paylaş</button>`:''}${button('close-modal','Kapat')}</div>`);
 document.getElementById('modal').classList.add('gd-modal');document.getElementById('modal').addEventListener('close',()=>document.getElementById('modal').classList.remove('gd-modal'),{once:true});}
function carryBtn(d,n){return `<button type="button" class="btn small carry-btn" data-action="carry-next" data-date="${d}" title="Bu g\u00fcn\u00fcn i\u015flemi bitmemi\u015f ara\u00e7lar\u0131n\u0131 bir sonraki i\u015f g\u00fcn\u00fcne ta\u015f\u0131r">${icon('chevron')}Bitmeyenleri ertesi g\u00fcne al <b class="carry-count">${n}</b></button>`;}
function clearOrderBtn(d){return `<button type="button" class="btn text small" data-action="clear-order" data-date="${d}" title="Bu g\u00fcn i\u00e7in elle ayarlanm\u0131\u015f s\u0131ray\u0131 kald\u0131r\u0131r, durum s\u0131ras\u0131na g\u00f6re otomatik dizer">${icon('refresh')}Otomatik s\u0131rala</button>`;}
function gateDayBtn(d){return `<button type="button" class="btn small gate-day-btn" data-action="gate-day" data-date="${d}" title="Bu günün tüm araçlarının giriş-çıkış saatleri; müşteri bazında kopyala veya WhatsApp'ta paylaş">${icon('clock')}Giriş-çıkış</button>`;}
const dayBlockBase=dayBlock;
dayBlock=function(d,shown,all,bare){const h=dayBlockBase(d,shown,all,bare);if(VIEW_TOKEN||!all.length||bare)return h;
 return h.replace('<button type="button" class="btn text small copy-day"',`${gateDayBtn(d)}<button type="button" class="btn text small copy-day"`);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(!b)return;const a=b.dataset.action;
 if(a==='gate-day'){ui.gateDaySt='';return gateDay(b.dataset.date);}
 if(a==='gate-day-st'){ui.gateDaySt=b.dataset.st||'';return gateDay();}
 if(a==='gate-day-step'){return gateDay(addDays(ui.gateDay||WORK_TODAY,Number(b.dataset.step)));}
 if(a==='gate-day-today')return gateDay(TODAY);
 if(a==='gate-day-copy'){const l=gateDayList('cust' in b.dataset?b.dataset.cust:null);if(l.length)copyOut(l.map(gateText).join('\n\n'),'',`${l.length} aracın giriş-çıkış bilgisi kopyalandı.`);return;}
 if(a==='gate-day-wa'){const l=gateDayList('cust' in b.dataset?b.dataset.cust:null);if(l.length)gateShare(l);return;}});
document.addEventListener('change',e=>{if(e.target.id==='gate-day-date'&&validDate(e.target.value))gateDay(e.target.value);});
const gateSectionBase=gateSection;
gateSection=function(){return gateSectionBase().replace('<div class="actions">',`<div class="actions"><button type="button" class="btn gate-day-btn" data-action="gate-day" data-date="${esc(ui.gateFrom||WORK_TODAY)}">${icon('clock')}Günlük görünüm</button>`);};

/* Excel / CSV'den plaka kayıtlarını içe aktar: yalnızca yeni plakalar eklenir */
let importPlan=null;
async function readRegistryFile(file){const input=document.getElementById('registry-file');if(input)input.value='';if(!file)return;
 if(!canEdit()){toast('Bu işlem için düzenleyici yetkisi gerekli.',true);return;}
 let rows;try{if(!window.PCSXLSX)throw new Error('Excel bileşeni yüklenemedi.');rows=await PCSXLSX.readRegistry(file);}catch(e){toast('Dosya okunamadı: '+(e.message||e),true);return;}
 const seen=new Set(),add=[],existing=[],skipped=[];
 for(const r of rows){const plate=plateText(r.plate),customer=String(r.customer||'').trim();
  const rec={plate,customer,declaration:String(r.declaration||'').trim(),carrier:String(r.carrier||'').trim(),registration:kgText(r.registration)};
  if(!norm(plate)||!customer){skipped.push({...rec,why:'Plaka veya müşteri boş'});continue;}
  if(plate.length>30||[customer,rec.declaration,rec.carrier,rec.registration].some(x=>x.length>150)){skipped.push({...rec,why:'Alan çok uzun'});continue;}
  const k=norm(plate);if(seen.has(k)){skipped.push({...rec,why:'Dosyada tekrar ediyor'});continue;}seen.add(k);
  if(matchPlate(plate)){existing.push(rec);continue;}
  add.push({id:uid(),...rec});}
 importPlan={add};
 const stat=(n,l)=>`<div><strong>${n}</strong><span>${l}</span></div>`;
 const preview=add.slice(0,50).map(r=>`<tr><td>${esc(r.plate)}</td><td>${esc(r.customer)}</td><td>${esc(r.declaration)||DASH}</td><td>${esc(r.carrier)||DASH}</td></tr>`).join('');
 const skipList=skipped.slice(0,20).map(r=>`<li>${esc(r.plate||'(plaka yok)')} · ${esc(r.why)}</li>`).join('');
 openModal(`${modalHeader('Excel’den plaka al',esc(file.name))}<div class="modal-body"><div class="import-stat">${stat(add.length,'yeni plaka eklenecek')}${stat(existing.length,'zaten kayıtlı, atlanacak')}${stat(skipped.length,'hatalı satır')}</div>${add.length?`<div class="preview-scroll"><table class="preview-table"><thead><tr><th>PLAKA</th><th>MÜŞTERİ</th><th>BEYANNAME</th><th>NAKLİYECİ</th></tr></thead><tbody>${preview}</tbody></table></div>${add.length>50?'<p class="help-note">İlk 50 satır gösteriliyor.</p>':''}`:'<p class="confirm-text">Eklenecek yeni plaka yok.</p>'}${skipped.length?`<p class="help-note" style="margin-top:12px">Atlanan satırlar${skipped.length>20?' (ilk 20)':''}:</p><ul class="help-note">${skipList}</ul>`:''}<p class="form-note">Kayıtlı plakaların bilgileri değiştirilmez; yalnızca yeni plakalar eklenir.</p></div><div class="modal-footer">${button('close-modal','Vazgeç')}<button type="button" class="btn primary" data-action="import-confirm" ${add.length?'':'disabled'}>${icon('upload')}${add.length} plakayı ekle</button></div>`);
 onlineUI();}
async function importRegistry(){const plan=importPlan;if(!plan||!plan.add.length||!canEdit())return;importPlan=null;
 busy=true;onlineUI();let added=0,dup=0;
 const row=r=>({id:r.id,plate:r.plate,customer:r.customer,declaration:r.declaration,carrier:r.carrier,registration:r.registration});
 try{for(let i=0;i<plan.add.length;i+=500){const chunk=plan.add.slice(i,i+500).map(row);
   const {data,error}=await client.from('registry').insert(chunk).select('id');
   if(!error){added+=data.length;continue;}
   if(error.code!=='23505')throw error;
   /* bu arada başka biri aynı plakayı eklemiş: tek tek dene, tekrarları atla */
   for(const r of chunk){const {error:e1}=await client.from('registry').insert(r).select('id');if(!e1)added++;else if(e1.code==='23505')dup++;else throw e1;}}
  toast(`${added} plaka eklendi${dup?`; ${dup} plaka bu arada başka biri tarafından eklenmiş, atlandı`:''}.`);
 }catch(err){toast(`İçe aktarma yarıda kaldı (${added} plaka eklendi): `+friendly(err),true);}
 finally{busy=false;closeModal();generation++;await syncData();onlineUI();}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action="import-confirm"]');if(b&&!b.disabled&&canEdit())importRegistry();});

/* ===== Ruhsattan araç ekleme =====
   Ruhsat fotoğrafı (WhatsApp Web'den kopyala-yapıştır, sürükle-bırak ya da dosya seç) kuruluysa yapay zekâyla
   (Gemini, ruhsatAi) okunur; kurulu değilse ya da okuyamazsa bu bilgisayarda Tesseract ile okunur (fotoğraf bu
   durumda hiçbir yere gönderilmez). Okunan plakalar plaka kayıtlarıyla eşleştirilir:
   kayıtlı araç tek tıkla eklenir, yeni araçta plaka ve boş ağırlık toplamı forma doldurulur. */
const OCR_BASE=new URL('ocr/',location.href).href;
const WASM_SIMD_TEST=new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]);
let ocrWorkerP=null,ocrOnProgress=null;
const ruhsat={items:[],seq:0,running:false,returnId:null};
function loadScriptOnce(src){return new Promise((ok,fail)=>{if(window.Tesseract)return ok();const s=document.createElement('script');s.src=src;s.onload=()=>ok();s.onerror=()=>fail(new Error('Okuma programı yüklenemedi. İnternet bağlantısını kontrol edin.'));document.head.appendChild(s);});}
function ocrWorker(){
 if(!ocrWorkerP){ocrWorkerP=(async()=>{await loadScriptOnce(OCR_BASE+'tesseract.min.js');let simd=false;try{simd=WebAssembly.validate(WASM_SIMD_TEST);}catch(_){}
  const w=await window.Tesseract.createWorker('eng',1,{workerPath:OCR_BASE+'worker.min.js',corePath:OCR_BASE+(simd?'tesseract-core-simd-lstm.js':'tesseract-core-lstm.js'),langPath:OCR_BASE.slice(0,-1),gzip:true,workerBlobURL:false,cacheMethod:'none',logger:m=>{if(ocrOnProgress&&m&&typeof m.progress==='number')ocrOnProgress(m);}});
  await w.setParameters({tessedit_pageseg_mode:'11',debug_file:'/dev/null'});return w;})();
  ocrWorkerP.catch(()=>{ocrWorkerP=null;});}
 return ocrWorkerP;}
/* Okumadan önce: büyüt, griye çevir, kontrastı ger, hafif keskinleştir (küçük yazılar daha iyi okunur). */
/* rot: fotoğrafı saat yönünde kaç derece döndürerek okuyacağımız (0, 90, 180, 270) */
function ruhsatDraw(bmp,rot,sc){const bw=rot%180?bmp.height:bmp.width,bh=rot%180?bmp.width:bmp.height,w=Math.round(bw*sc),h=Math.round(bh*sc);
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d',{willReadFrequently:true});cx.imageSmoothingQuality='high';
 cx.translate(w/2,h/2);cx.rotate(rot*Math.PI/180);cx.drawImage(bmp,-bmp.width*sc/2,-bmp.height*sc/2,bmp.width*sc,bmp.height*sc);cx.setTransform(1,0,0,1,0,0);return {cv,cx,w,h};}
async function ruhsatRotated(file,rot){if(!rot)return file;const bmp=await createImageBitmap(file);const {cv}=ruhsatDraw(bmp,rot,1);if(bmp.close)bmp.close();return cv;}
async function ruhsatEnhance(file,rot=0){const bmp=await createImageBitmap(file);const sc=Math.min(3,Math.max(1,3000/(rot%180?bmp.height:bmp.width)));
 const {cv,cx,w,h}=ruhsatDraw(bmp,rot,sc);if(bmp.close)bmp.close();
 const img=cx.getImageData(0,0,w,h),d=img.data,n=w*h,g=new Float32Array(n),hist=new Uint32Array(256);
 for(let i=0,j=0;i<n;i++,j+=4){const v=(d[j]*299+d[j+1]*587+d[j+2]*114)/1000;g[i]=v;hist[v|0]++;}
 let lo=0,hi=255,acc=0;while(lo<254&&(acc+=hist[lo])<n*0.01)lo++;acc=0;while(hi>lo+1&&(acc+=hist[hi])<n*0.01)hi--;const k=255/(hi-lo);
 for(let i=0;i<n;i++)g[i]=(g[i]-lo)*k;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=g[i];if(x>0&&y>0&&x<w-1&&y<h-1)v=v+0.5*(4*g[i]-g[i-1]-g[i+1]-g[i-w]-g[i+w]);const q=i*4;d[q]=d[q+1]=d[q+2]=v<0?0:v>255?255:v;}
 cx.putImageData(img,0,0);cv.srcW=w/sc;cv.srcH=h/sc;return cv;}
/* Keskinleştirmesiz okuma: yalnızca gri ton ve kontrast. Keskinleştirme Bulgar/Romen ruhsatlarındaki ince
   güvenlik çizgilerini de belirginleştirip yazıyı bastırabiliyor; bu okuma o fotoğrafları kurtarır. */
async function ruhsatClean(file,rot=0){const bmp=await createImageBitmap(file);const sc=Math.min(3,Math.max(1,2000/(rot%180?bmp.height:bmp.width)));
 const {cv,cx,w,h}=ruhsatDraw(bmp,rot,sc);if(bmp.close)bmp.close();
 const img=cx.getImageData(0,0,w,h),d=img.data,n=w*h,g=new Uint8ClampedArray(n),hist=new Uint32Array(256);
 for(let i=0,j=0;i<n;i++,j+=4){const v=(d[j]*299+d[j+1]*587+d[j+2]*114)/1000;g[i]=v;hist[g[i]]++;}
 let lo=0,hi=255,acc=0;while(lo<254&&(acc+=hist[lo])<n*0.01)lo++;acc=0;while(hi>lo+1&&(acc+=hist[hi])<n*0.01)hi--;const k=255/(hi-lo);
 for(let i=0,q=0;i<n;i++,q+=4)d[q]=d[q+1]=d[q+2]=(g[i]-lo)*k;
 cx.putImageData(img,0,0);return cv;}
/* Okumalardan boş ağırlıklar: iki ağırlık bulan okumalardan en çok okumada tekrar edeni seçilir
   ("6520" bir okumada "8520" çıkabiliyor); hiçbiri iki bulamadıysa toplam en fazla iki farklı sayı olmalı. */
function ruhsatPickWeights(texts){const per=texts.map(ruhsatWeights),n=new Map();per.forEach(ws=>new Set(ws).forEach(v=>n.set(v,(n.get(v)||0)+1)));
 const pairs=per.filter(ws=>ws.length===2&&ws[0]!==ws[1]).map(ws=>[ws,n.get(ws[0])+n.get(ws[1])]).sort((a,b)=>b[1]-a[1]);
 if(pairs.length)return pairs[0][0];
 const all=[...n.keys()],sure=all.filter(v=>n.get(v)>1);return all.length<=2?all:sure.length===2?sure:[];}
const compactPlate=v=>latinPlate(v||'').toLocaleUpperCase('tr-TR').replace(/İ/g,'I').replace(/[^A-Z0-9]/g,'');
function fmtCompactPlate(c){c=compactPlate(c);let m;if((m=c.match(/^(\d{2})([A-Z]{1,3})(\d{2,5})$/))||(m=c.match(/^([A-Z]{1,3})(\d{2,4})([A-Z]{1,3})$/)))return m.slice(1).join(' ');if((m=c.match(/^([A-Z]{3,4})(\d{3,4})$/))||(m=c.match(/^([1-9][ABCEHJKLMPSTUZ][A-Z0-9])(\d{4})$/)))return m.slice(1).join(' ');return c;}
/* Küçük / bulanık fotoğrafta rakam harf sanılabilir (CM2817EK → "CM2B17EK"). Rakam grubunun ortasına düşen
   ve rakama benzeyen harfler rakama çevrilir; sonuç geçerli bir plaka değilse düzeltme yapılmaz. */
const DIGIT_LIKE={O:'0',Q:'0',D:'0',I:'1',L:'1',Z:'2',S:'5',G:'6',B:'8'};
function plateFix(c){const a=c.search(/\d/),b=c.length-1-[...c].reverse().join('').search(/\d/);if(a<0||b-a<2)return '';
 let f=c.slice(0,a);for(let i=a;i<=b;i++){const ch=c[i];if(/\d/.test(ch))f+=ch;else if(DIGIT_LIKE[ch])f+=DIGIT_LIKE[ch];else return '';}f+=c.slice(b+1);
 return f!==c&&plateCountry(f)?f:'';}
/* Metindeki plaka adayları: satır içinde en fazla 3 parçayı birleştir ("47 DU 965", "CT-46-AXL"), ülke biçimine uyanları al.
   Ruhsattaki alan harfi plakaya yapışmasın: "(A) X1580EM" → "AX1580EM" (Ukrayna biçimi), "A B-939-PLS" → "AB939PLS";
   tek harften sonrası da geçerli bir plakaysa tek harfli birleşim alınmaz. */
function ruhsatPlates(text){const out=[];const up=String(text||'').toLocaleUpperCase('tr-TR').replace(/İ/g,'I');
 const valid=c=>plateCountry(c)?c:plateFix(c);
 for(const line of up.split('\n')){const t=line.split(/[\s|()[\]{}"'“”‘’,;:]+/).map(x=>x.replace(/[^A-Z0-9]/g,'')).filter(Boolean);
  for(let i=0;i<t.length;i++){let c='';for(let j=i;j<Math.min(i+3,t.length);j++){if(t[j].length>8)break;c+=t[j];if(c.length<5||c.length>9)continue;
   if(t[i].length===1&&j>i&&valid(c.slice(1)))continue;const v=valid(c);if(v&&!out.includes(v))out.push(v);}}}
 return out;}
/* Birkaç okumanın plaka adaylarını güvene göre sıralar. Ruhsattaki desenlerden "AAS200" gibi plaka biçimine uyan
   anlamsız parçalar da çıkar; gerçek plaka ise "(A)" / "PLAKA" alanının yanında durur ve her okumada tekrar çıkar.
   Marka/model satırlarındaki parçalar ("SCHMITZ SCS 24 L 13.62 EB" → "24L1362") aşağı itilir.
   Dönen listenin .strong değeri: baştan kaç adayın gerçek plaka olacak kadar güçlü olduğu. */
const PLATE_LABEL=/PLAKA|\([A4]\)|^\W{0,2}A\W|REGISTRATION\s*N|OZNAKA/,PLATE_NOT=/\(D[.,]?[123]\)|^\W{0,2}D[.,]?[123]\b|\([EK]\)|SCHMITZ|\bSCS\b|KRONE|K[OÖ]E?GEL|SCHWARZ|MARKA|TICARI|MODEL|MOTOR/;
function ruhsatRank(texts){const score=new Map(),order=[];
 texts.filter(Boolean).forEach(text=>{const seen=new Set();let prev='';
  for(const line of String(text).toLocaleUpperCase('tr-TR').replace(/İ/g,'I').split('\n')){if(!line.trim())continue;
   for(const p of ruhsatPlates(line)){if(!score.has(p)){score.set(p,0);order.push(p);}
    let s=seen.has(p)?0:2;if(PLATE_LABEL.test(line)||PLATE_LABEL.test(prev))s+=3;if(PLATE_NOT.test(line))s-=4;if(['TR','BG','RO'].includes(plateCountry(p)))s+=1;
    score.set(p,score.get(p)+s);seen.add(p);}
   prev=line;}});
 const ranked=order.map((p,i)=>[p,score.get(p),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]),best=ranked[0]?.[1]||0;
 const out=ranked.map(x=>x[0]);out.strong=ranked.filter(x=>x[1]>=Math.max(5,best/3)).length;return out;}
/* Aracın cinsi: plakadan sonra gelen ilk "TRACTOR / ВЛЕКАЧ / ÇEKİCİ" ya da "SEMI-TRAILER / ПОЛУРЕМАРКЕ / RÖMORK"
   yazısı o plakanın çekici mi dorse mi olduğunu söyler (Kiril harfler İngilizce okuyucuda "BAEKAY", "NONYPEMAPKE" gibi çıkar). */
const KIND_TRAILER=/TRAIL|SEMI|REMAR|PEMAP|REMOR|R[ÖO]MORK|AUFLIEG|ANH[ÄA]NG|ПОЛУРЕМ|PRIKLJU[CČ]N|NACZEP/,KIND_TRACTOR=/TRA[CK]T|B[AN]EKA|BJIEKA|ВЛЕКА|[CÇ]EK[İI]C[İI]|ZUGMASCH|AUTOUTILITAR|VU[CČ]NO|CI[AĄ]GNIK/;
function ruhsatKinds(text,kinds){let last='',gap=0;
 for(const line of String(text||'').toLocaleUpperCase('tr-TR').replace(/İ/g,'I').split('\n')){if(!line.trim())continue;const ps=ruhsatPlates(line);if(ps.length){last=ps[ps.length-1];gap=0;}else gap++;
  if(!last||gap>15||kinds[last])continue;const k=KIND_TRAILER.test(line)?'trailer':KIND_TRACTOR.test(line)?'tractor':'';if(k){kinds[last]=k;last='';}}
 return kinds;}
/* Boş ağırlık: AB ruhsatında "(G) 8162" / "G 8332", Türk ruhsatında "G.1 NET AĞIRLIĞI 7180". Emin olunmayan sayı alınmaz.
   Türk ruhsatında "(G)" katar ağırlığıdır (kamyonette 6500 gibi boş ağırlık aralığına düşebilir), alınmaz. */
function ruhsatWeights(text){const out=[],t=String(text||'').replace(/[“”"'‘’|]/g,' ');
 for(const m of t.matchAll(/(?:\(G\)|\bG(?:\.?1)?\b|NET\s*A[GĞ]?IRL[I1L]?[GĞC][I1L])(?![^\d]{0,12}KATAR)[^\d]{0,30}?(\d{4,5})(?!\d)/gi)){const v=+m[1];if(v>=2000&&v<=16000)out.push(v);}
 return out;}
function lev1(a,b){if(a===b||Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}return e+(a.length-i)+(b.length-j)<=1;}
function ruhsatLookup(tractor,trailer){const full=tractor+trailer;const reg=full?state.registry.find(r=>norm(r.plate)===full)||null:null;
 const tractorReg=!reg&&tractor?state.registry.find(r=>norm(splitPlate(r.plate)[0]||'')===tractor&&r.customer)||null:null;
 /* çekici kayıtlı değilse dorsenin kaydı müşteriyi gösterir (dorse başka çekiciyle kayıtlı olabilir) */
 const trailerReg=!reg&&!tractorReg&&trailer?state.registry.find(r=>splitPlate(r.plate).some(p=>norm(p)===trailer)&&r.customer)||null:null;return {reg,tractorReg,trailerReg};}
/* Okunan adaylardan çekici ve dorseyi seç. Kayıtlı plakalar önce gelir; fotoğrafta tek harfi yanlış okunmuş
   plaka, kayıtlarda buna benzeyen TEK bir plaka varsa ona düzeltilir (birden fazlaysa düzeltilmez). */
function ruhsatResolve(cands,kinds={},strong=cands.length){const parts=new Map();for(const r of state.registry)splitPlate(r.plate).forEach((p,i)=>{const k=norm(p);if(!k)return;if(!parts.has(k))parts.set(k,[]);parts.get(k).push({r,i});});
 let fuzzy=false;const fixed=cands.slice(0,8).map(c=>{if(parts.has(c))return {c,k:c};let hit=null,n=0;for(const k of parts.keys())if(lev1(k,c)){hit=k;if(++n>1)break;}return n===1?{c,k:hit,fz:true}:{c,k:null};});
 const known=fixed.filter(f=>f.k),plates=[...new Set(fixed.filter((f,i)=>f.k||i<strong).map(f=>f.k||f.c))];let tractor='',trailer='';
 for(const a of known){for(const {r,i} of parts.get(a.k)){if(i!==0)continue;const p=splitPlate(r.plate).map(norm);const b=known.find(x=>x!==a&&x.k===p[1]);if(b){tractor=a.k;trailer=b.k;fuzzy=!!(a.fz||b.fz);break;}}if(tractor)break;}
 /* kayıtta çift yoksa: çekici/dorse ayrımı önce plaka kayıtlarından, sonra ruhsattaki cins yazısından yapılır.
    Dorse çekiciyle aynı ülke biçiminde olmalı; uyan yoksa yanlış tahmin yerine boş bırakılır.
   Ruhsatın kendi yazdığı cins ("SEMIREMORCA", "TRACTOR") kayıttaki sıradan önce gelir: kayıtta dorse başka bir
   satırda yanlışlıkla önde yazılmış olabilir. */
 if(!tractor){const regTr=p=>!!parts.get(p)?.some(x=>x.i===0),role=p=>kinds[p]||(parts.has(p)?(regTr(p)?'tractor':'trailer'):'');
  tractor=plates.find(p=>kinds[p]==='tractor')||plates.find(p=>role(p)==='tractor')||plates.find(p=>role(p)!=='trailer')||'';const hu=plates.some(p=>plateCountry(p)==='HU'),cc=plateCountry(tractor,hu);
  const rest=plates.filter(p=>p!==tractor&&(!tractor||plateCountry(p,hu)===cc));trailer=rest.find(p=>role(p)==='trailer')||rest.find(p=>role(p)!=='tractor')||(kinds[tractor]==='tractor'&&rest.find(p=>parts.has(p)&&!kinds[p]))||'';
  fuzzy=fixed.some(f=>f.fz&&(f.k===tractor||f.k===trailer));}
 /* Dorse okunamadıysa (parlama, kılıf) ve çekicinin kayıtlarda tek bir dorsesi varsa o yazılır; çekici dorse
    değiştirmiş olabileceği için kesin sayılmaz (kendiliğinden eklenmez, kişi kontrol eder). */
 let guess=false;
 if(tractor&&!trailer){const ds=[...new Set(state.registry.map(r=>splitPlate(r.plate).map(norm)).filter(p=>p[0]===tractor&&p[1]).map(p=>p[1]))];
  if(ds.length===1){trailer=ds[0];guess=true;fuzzy=true;}}
 return {tractor,trailer,fuzzy,guess,...ruhsatLookup(tractor,trailer)};}
const ruhsatPlateText=it=>it.reg?it.reg.plate:[fmtCompactPlate(it.tractor),fmtCompactPlate(it.trailer)].filter(Boolean).join(' - ');
const ruhsatSmall=it=>!!it.size&&Math.max(...it.size)<1100;
const ruhsatDate=it=>it.wa?waDate(it.wa):defaultDate();
/* Araç o gün zaten panodaysa yeni kayıt açılmaz; fotoğraftan okunan ruhsat kilosu mevcut kayda işlenir.
   Önce çekici + dorse birebir aranır; yoksa (elle eklemede) aynı çekiciyle o gün tek bir kayıt varsa o alınır. */
function ruhsatExisting(it,exactOnly=false){const d=ruhsatDate(it),day=state.visits.filter(x=>x.date===d),plate=ruhsatPlateText(it);if(!plate)return null;
 const exact=day.find(x=>norm(x.plate)===norm(plate));if(exact||exactOnly)return exact||null;
 const t=compactPlate(it.reg?splitPlate(it.reg.plate)[0]:it.tractor);if(!t)return null;const same=day.filter(x=>norm(splitPlate(x.plate)[0]||'')===t);return same.length===1?same[0]:null;}
/* işlenecek ruhsat kilosu: fotoğraftan okunan toplam; okunamadıysa plaka kaydındaki */
const ruhsatKg=it=>it.sum?kgText(String(it.sum)):(it.reg?.registration?kgText(it.reg.registration):'');
const kgSame=(a,b)=>String(a||'').replace(/\D/g,'')===String(b||'').replace(/\D/g,'');
async function ruhsatWriteKg(it,ex,kg){if(!canEdit())return false;
 if(!(await mutate(s=>{const v=s.visits.find(x=>x.id===ex.id);if(v)v.registration=kg;})))return false;
 justChangedMap.set(ex.id,Date.now());Object.assign(it,{status:'eklendi',kgSet:kg});
 /* plaka kaydında ruhsat boşsa oraya da yaz: sonraki gelişlerde kendiliğinden gelsin */
 const r=it.reg&&state.registry.find(x=>x.id===it.reg.id);if(r&&!String(r.registration||'').trim())await mutate(s=>{const x=s.registry.find(y=>y.id===r.id);if(x)x.registration=kg;});
 return true;}
async function ruhsatSetKg(it){const ex=ruhsatExisting(it),kg=ruhsatKg(it);if(!ex||!kg||!canEdit())return;
 if(String(ex.registration||'').trim()&&!kgSame(ex.registration,kg)&&!window.confirm(`${ex.plate} için panoda ${kgText(ex.registration)} yazılı. Ruhsattan okunan ${kg} ile değiştirilsin mi?`))return;
 if(await ruhsatWriteKg(it,ex,kg)){if(it.wa)await waMark(it,'mevcut',{plate:ex.plate,visit_id:ex.id});render();ruhsatUpdateCard(it);toast(`${ex.plate}: ruhsat ${kg} olarak panodaki kayda işlendi.`);}}
function ruhsatInfo(it){if(it.status==='sirada'||it.status==='okunuyor'||it.status==='uzakta')return '';const done=it.status==='eklendi';let h='';
 if(it.reg)h+=`<div class="rs-match ok">${icon('check')}<span>Kayıtlı araç: <b>${esc(it.reg.customer||'Müşterisiz')}</b>${it.reg.carrier?' · '+esc(it.reg.carrier):''}${it.reg.registration?' · '+esc(kgText(it.reg.registration)):''}</span></div>`;
 else if(it.tractorReg)h+=`<div class="rs-match warn">${icon('info')}<span>Çekici kayıtlı (<b>${esc(it.tractorReg.customer)}</b>) ${it.trailer?'ama bu dorseyle kaydı yok':'ama dorse fotoğrafta okunamadı'}. Formda kontrol edin.</span></div>`;
 else if(it.trailerReg)h+=`<div class="rs-match warn">${icon('info')}<span>Dorse kayıtlı (<b>${esc(it.trailerReg.customer)}</b>) ama bu çekiciyle kaydı yok. Formda kontrol edin.</span></div>`;
 else if(it.tractor)h+=`<div class="rs-match new">${icon('info')}<span>Yeni araç: plaka kayıtlarında yok. Müşteriyi formda seçin.</span></div>`;
 else if(!it.aiFail)h+=`<div class="rs-match bad">${icon('info')}<span>Plaka okunamadı. Plakayı elle yazın ya da daha net, düz çekilmiş bir fotoğraf deneyin.</span></div>`;
 if(it.aiNote&&(!it.tractor||!it.trailer||it.weights.length<2))h+=`<div class="rs-note">Yapay zekâ: ${esc(it.aiNote)}</div>`;
 if(it.aiFail)h+=`<div class="rs-note warn">Yapay zekâ birkaç kez denendi ama şu an okuyamadı. Biraz sonra <b>Yeniden oku</b>'ya basın. Beklemek istemezseniz <b>Bu bilgisayarda oku</b> (daha az güvenilir) ya da plakayı yukarıya elle yazıp <b>Formda aç</b>.</div>`;
 if(it.ocr&&ai.state!=='none')h+=`<div class="rs-note warn">Bu fotoğraf yapay zekâ yerine bu bilgisayarda okundu; plakaları ve kiloyu kontrol edin.</div>`;
 if(it.guess)h+=`<div class="rs-note warn">Dorse fotoğrafta okunamadı; çekicinin kayıttaki dorsesi (<b>${esc(fmtCompactPlate(it.trailer))}</b>) yazıldı. Çekici dorse değiştirmiş olabilir, kontrol edin.</div>`;
 else if(it.fuzzy)h+=`<div class="rs-note warn">Plaka fotoğrafta tam okunamadı; en yakın kayıtlı plaka seçildi. Lütfen kontrol edin.</div>`;
 if(it.status!=='hata')h+=`<div class="rs-note">${it.weights.length?`Okunan boş ağırlık: ${it.weights.map(v=>v+' kg').join(' + ')}${it.sum?` = <b>${it.sum} kg</b>`:''}`:'Boş ağırlık fotoğraftan okunamadı.'}</div>`;
 if(it.status==='tamam'&&!it.sum&&ruhsatSmall(it))h+=`<div class="rs-note warn">Fotoğraf çok küçük (${it.size[0]}×${it.size[1]} piksel), rakamlar net okunamıyor. WhatsApp'ta fotoğrafı tam ekran açıp öyle kopyalayın; gönderen kişiden fotoğrafı kırpmadan, yakından çekmesini isteyin.</div>`;
 if(it.wa&&!done&&!it.reg&&!it.tractorReg&&!it.trailerReg&&waCustomer(it.wa))h+=`<div class="rs-note">Gönderen numara <b>${esc(waCustomer(it.wa))}</b> müşterisine kayıtlı; formda müşteri olarak gelir.</div>`;
 const d=ruhsatDate(it),ex=done?null:ruhsatExisting(it),kg=ex?ruhsatKg(it):'';
 if(ex){const cur=String(ex.registration||'').trim();
  h+=`<div class="rs-match ok">${icon('check')}<span>Bu araç ${esc(fmt(d))} gününde zaten panoda (<b>${esc(ex.plate)}</b> · ${esc(ex.customer||'Müşterisiz')}). Yeni kayıt açılmaz; ruhsat bu kayda işlenir.</span></div>`;
  h+=`<div class="rs-note${cur&&kg&&!kgSame(cur,kg)?' warn':''}">Panodaki ruhsat: <b>${cur?esc(kgText(cur)):'boş'}</b>${kg?` · okunan: <b>${esc(kg)}</b>`:' · ruhsat kilosu okunamadı, formda elle girin'}</div>`;}
 if(!done)h+=`<div class="rs-acts">${ex?(kg&&!kgSame(ex.registration,kg)?`<button type="button" class="btn primary small" data-action="ruhsat-kg" data-id="${it.id}">${icon('check')}Ruhsatı kayda işle (${esc(kg)})</button>`:kg?`<button type="button" class="btn primary small" data-action="ruhsat-kg-ok" data-id="${it.id}">${icon('check')}Ruhsat zaten aynı, kapat</button>`:''):it.reg&&it.reg.customer?`<button type="button" class="btn primary small" data-action="ruhsat-add" data-id="${it.id}">${icon('plus')}Panoya ekle</button>`:''}<button type="button" class="btn small" data-action="ruhsat-form" data-id="${it.id}">${icon('doc')}Formda aç</button>${it.file||it.wa?.media_path?`<button type="button" class="btn text small" data-action="ruhsat-reread" data-id="${it.id}" title="Fotoğrafı yapay zekâyla baştan okur">${icon('refresh')}Yeniden oku</button>${it.status==='hata'&&ai.state!=='none'?`<button type="button" class="btn text small" data-action="ruhsat-ocr" data-id="${it.id}" title="Yapay zekâyı beklemeden fotoğrafı bu bilgisayardaki programla okur (daha az güvenilir)">${icon('upload')}Bu bilgisayarda oku</button>`:''}`:''}${it.wa?`<button type="button" class="btn text small" data-action="ruhsat-dismiss" data-id="${it.id}" title="Bu fotoğrafı eklemeden listeden kaldırır (ör. aynı ruhsat iki kez gönderildiyse)">${icon('close')}Listeden çıkar</button>`:''}</div>`;
 return h;}
function ruhsatStatusText(it){return it.status==='uzakta'?(it.wa?.status==='okunuyor'&&!it.wa.claimed_by?'Sunucuda yapay zekâyla okunuyor':'Başka bir ekranda okunuyor'):it.status==='sirada'?'Sırada':it.status==='okunuyor'?`${it.phase||'Okunuyor'}${it.progress?` · %${it.progress}`:''}`:it.status==='hata'?`Okunamadı: ${it.error}`:it.status==='eklendi'?(it.kgSet?`✓ Ruhsat panodaki kayda işlendi · ${it.kgSet}`:it.dup?'✓ Bu gün zaten panodaydı, tekrar eklenmedi':`✓ Panoya eklendi${it.wa?' · '+fmt(waDate(it.wa),{weekday:'long',day:'numeric',month:'long'}):''}${it.ai?' · yapay zekâ okudu':''}`):it.ai?'Okundu · yapay zekâ':'Okundu';}
function ruhsatCard(it){const ready=it.status==='tamam'||it.status==='hata';
 return `<article class="rs-item${it.status==='eklendi'?' is-done':''}${it.wa?' is-wa':''}" id="${it.id}">${it.url?`<img class="rs-thumb" src="${it.url}" alt="Ruhsat fotoğrafı"${it.rot?` style="transform:rotate(${it.rot}deg)"`:''}>`:`<div class="rs-thumb rs-thumb-empty">${icon('wa')}</div>`}<div class="rs-main">${it.wa?waSource(it.wa):''}<div class="rs-status ${it.status}">${esc(ruhsatStatusText(it))}</div>${ready?`<div class="rs-fields"><label>Çekici<input data-rs="${it.id}" data-k="tractor" value="${esc(fmtCompactPlate(it.tractor))}" maxlength="15" autocomplete="off" spellcheck="false"></label><label>Dorse<input data-rs="${it.id}" data-k="trailer" value="${esc(fmtCompactPlate(it.trailer))}" maxlength="15" autocomplete="off" spellcheck="false"></label></div>`:''}<div class="rs-info">${ruhsatInfo(it)}</div></div></article>`;}
function ruhsatListHTML(){const own=ruhsat.items.filter(x=>!x.wa);return own.length?`<p class="rs-day">Araçlar <b>${esc(fmt(defaultDate(),{weekday:'long',day:'numeric',month:'long'}))}</b> gününe eklenir.</p>${own.map(ruhsatCard).join('')}`:'';}
/* WhatsApp'tan gelenler pencerenin en üstünde durur; kontrol bekleyen varsa ilk o görülsün. */
function waListHTML(){const wa=ruhsat.items.filter(x=>x.wa);return wa.length?`<p class="rs-day rs-wa-head">${icon('wa')}<b>WhatsApp'tan gelenler</b> · hiçbiri siz onaylamadan panoya eklenmez.</p>${wa.map(ruhsatCard).join('')}`:'';}
function openRuhsat(){ruhsat.returnId=null;openModal(`${pmHead('ruhsat','Ruhsattan ekle',ai.state==='on'?'Fotoğraflar yapay zekâyla okunur, kayıtlı plakalar otomatik tanınır. Araçlar panoya siz onaylayınca eklenir.':ai.state==='none'?'Fotoğraf bu bilgisayarda okunur, kayıtlı plakalar otomatik tanınır. Araçlar panoya siz onaylayınca eklenir.':'Kayıtlı plakalar otomatik tanınır. Araçlar panoya siz onaylayınca eklenir.','Ruhsat ya da mesajdan araç')}<div class="modal-body" id="ruhsat-box"><div id="msg-list">${wmListHTML()}</div><div id="ruhsat-bulk">${ruhsatBulkHTML()}</div><div id="ruhsat-wa">${waListHTML()}</div><div id="msg-box">${wmBoxHTML()}</div><div class="rs-drop"><div class="rs-doc" aria-hidden="true"><i></i><i></i><i></i><b></b></div>${icon('upload')}<b>Ruhsat fotoğrafını ekleyin</b><div id="ruhsat-paste" class="rs-paste" contenteditable="true" inputmode="none" role="textbox" aria-label="Ruhsat fotoğrafını buraya yapıştırın" data-ph="Buraya tıklayıp Ctrl+V yapın ya da sağ tık → Yapıştır" autofocus></div><div class="rs-drop-acts"><button type="button" class="btn small" data-action="ruhsat-clip">${icon('copy')}Panodan yapıştır</button><label class="btn small" for="ruhsat-file">${icon('upload')}Fotoğraf seç</label></div><span>WhatsApp'ta fotoğrafı açıp sağ tıklayın → <b>Resmi kopyala</b> (masaüstü uygulamasında <b>Kopyala</b>), sonra buraya yapıştırın. Sürükleyip bırakmak da olur. Telefonda <b>Fotoğraf seç</b> ile galeriden seçin. Her fotoğraf bir araç (çekici + dorse) sayılır.</span></div><input type="file" id="ruhsat-file" accept="image/*" multiple hidden><div id="ruhsat-list">${ruhsatListHTML()}</div></div><div class="modal-footer">${button('ruhsat-clear','Bitenleri temizle','close','text')}${button('close-modal','Kapat')}</div>`);onlineUI();}
function ruhsatBulkRefresh(){const b=document.getElementById('ruhsat-bulk');if(b)b.innerHTML=ruhsatBulkHTML();}
function ruhsatRefresh(){const l=document.getElementById('ruhsat-list');if(l)l.innerHTML=ruhsatListHTML();const w=document.getElementById('ruhsat-wa');if(w)w.innerHTML=waListHTML();ruhsatBulkRefresh();onlineUI();}
function ruhsatUpdateCard(it){const el=document.getElementById(it.id);if(!el)return;el.outerHTML=ruhsatCard(it);ruhsatBulkRefresh();onlineUI();}
function ruhsatAllowed(){return !VIEW_TOKEN&&canEdit();}
/* Resim dosyası: türü image/* olan ya da (WhatsApp masaüstü gibi dosya olarak kopyalayan uygulamalarda türü boş gelen) uzantısı resim olan dosya */
const isImageFile=f=>!!f&&(/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name||''));
const ruhsatFiles=list=>[...(list||[])].filter(isImageFile);
function transferImages(dt){if(!dt)return [];const out=[];for(const it of [...(dt.items||[])])if(it.kind==='file'){const f=it.getAsFile();if(isImageFile(f))out.push(f);}return out.length?out:ruhsatFiles(dt.files);}
async function ruhsatFromClipboard(){if(!navigator.clipboard?.read){toast('Bu tarayıcı panoya erişime izin vermiyor. Ctrl+V ile yapıştırın ya da fotoğrafı seçin.',true);return;}
 try{const files=[];for(const item of await navigator.clipboard.read()){const t=item.types.find(x=>x.startsWith('image/'));if(t)files.push(new File([await item.getType(t)],'pano.'+(t.split('/')[1]||'png'),{type:t}));}
  if(files.length)ruhsatAdd(files);else toast('Panoda resim yok. WhatsApp\'ta fotoğrafı açıp sağ tıklayın → "Resmi kopyala", sonra tekrar deneyin.',true);}
 catch(_){toast('Panoya erişilemedi (tarayıcı izin vermedi). Ctrl+V ile yapıştırın ya da fotoğrafı kaydedip "Fotoğraf seç" ile ekleyin.',true);}}
function ruhsatAdd(files,pre=null){if(!ruhsatAllowed()||!files.length)return false;const m=document.getElementById('modal');
 if(!document.getElementById('ruhsat-box')){if(m.open){toast('Önce açık pencereyi kapatın, sonra fotoğrafı yapıştırın.',true);return false;}openRuhsat();}
 for(const f of files.slice(0,10)){if(f.size>20*1024*1024){toast('Fotoğraf çok büyük (en fazla 20 MB).',true);continue;}
  ruhsat.items.push({id:'rs'+(++ruhsat.seq),file:f,url:URL.createObjectURL(f),pre,status:'sirada',progress:0,phase:'',weights:[],sum:null,tractor:'',trailer:'',reg:null,tractorReg:null,trailerReg:null,fuzzy:false,guess:false,ai:false,aiNote:'',aiFail:false,ocr:false,error:''});}
 ruhsatRefresh();ruhsatRun();return true;}
async function ruhsatRun(){if(ruhsat.running)return;ruhsat.running=true;try{let it;while((it=ruhsat.items.find(x=>x.status==='sirada'&&(!x.wa||ruhsatAllowed()))))await (it.wa?waProcess(it):ruhsatProcess(it));}finally{ruhsat.running=false;}}
/* Fotoğraf birkaç farklı biçimde okunur ve sonuçlar birleştirilir; her biçim başka fotoğraflarda iyi sonuç verir:
   keskinleştirilmiş, hiç dokunulmamış ve keskinleştirmesiz gri. Yön seçimi okumanın kendi güven puanına göre değil,
   bulunan plaka ve ağırlığa göre yapılır: güven puanı anlamsız okumada da yüksek çıkabiliyor. */
const ruhsatQuality=text=>ruhsatRank([text]).strong+Math.min(2,ruhsatWeights(text).length);
/* Yapay zekâ ile okuma (Google Gemini, sunucu fonksiyonu supabase/functions/ruhsat-oku, kurulum supabase/GEMINI.md).
   Gemini kuruluysa fotoğraflar YALNIZCA onunla okunur. Hata verirse (ücretsiz kullanımda dakikadaki sınır, Google'ın
   yoğunluğu, bağlantı kopması) beklenip yeniden denenir: sınır dolunca Gemini'nin söylediği süre kadar, değilse
   giderek uzayan aralıklarla, en fazla altı kez (yaklaşık 4 dakika). Yine olmazsa kart "okunamadı" olur; "Yeniden oku"
   ile tekrar denenir, istenirse "Bu bilgisayarda oku" ile eski yoldan okunur. Hemen önceki fotoğraf da hiç
   okunamadıysa (Google uzun süre cevap vermiyorsa) sıradakiler üç denemeyle yetinir, liste saatlerce beklemesin.
   Bu bilgisayardaki okuma kendiliğinden yalnızca Gemini hiç kurulmamışsa (fonksiyon yok ya da anahtar tanımlı değil)
   çalışır. Okumalar arasında birkaç saniye beklenir ki art arda gelen fotoğraflar sınırı hemen doldurmasın; sınır
   dolduğunda bu ara bir süre uzatılır. */
const ai={state:'?',err:'',pauseUntil:0,last:0,gap:4000,failedAt:0},AI_GAP_MS=4000,AI_TRIES=6;
const AI_REASON={400:'Yapay zekâ bu fotoğrafı kabul etmedi',401:'giriş süresi dolmuş; sayfayı yenileyip tekrar giriş yapın',403:'bu hesabın yetkisi yok',429:'Yapay zekâ kullanım sınırı doldu',500:'Yapay zekâ hata verdi',502:'Yapay zekâ hata verdi',503:'Yapay zekâ şu an çok yoğun',504:'Yapay zekâ zamanında cevap vermedi',0:'sunucuya bağlanılamadı'};
/* Gemini'nin hata ayrıntısından (JSON) kısa, okunur bir cümle */
const aiDetail=d=>{if(!d)return '';let m=String(d);try{m=JSON.parse(m)?.error?.message||m;}catch(_){}return String(m).replace(/\s+/g,' ').slice(0,220);};
const AI_WAITS={429:[15,30,45,60,90],other:[5,15,30,60,90]},AI_FAIL='Yapay zekâ şu an okuyamadı';
/* kayıtlı not yapay zekânın okuyamadığını mı söylüyor (eski kayıtlarda "Gemini şu an okuyamadı" yazar) */
const aiFailNote=n=>{n=String(n||'');return n.startsWith(AI_FAIL)||n.startsWith('Gemini şu an okuyamadı');};
const sleep=ms=>new Promise(ok=>setTimeout(ok,ms));
/* bekleme süresini saniye saniye gösterir */
async function aiCountdown(ms,show){const end=Date.now()+ms;for(let left;(left=end-Date.now())>0;){show(Math.ceil(left/1000));await sleep(Math.min(1000,left));}}
/* Sonuç: {data} okundu · {none:true} Gemini kurulu değil · {err:'neden'} denendi, olmadı */
async function ruhsatAi(file,onPhase=()=>{}){if(ai.state==='none'||!client?.functions)return {none:true};
 const tries=Date.now()-ai.failedAt<5*60000?3:AI_TRIES;let refreshed=false;
 for(let i=1;;i++){
  const pace=Math.max(ai.pauseUntil,ai.last+ai.gap)-Date.now();if(pace>0)await sleep(pace);
  ai.last=Date.now();let st=0,body=null;
  try{const {data,error}=await client.functions.invoke('ruhsat-oku',{body:file,headers:{'Content-Type':file.type||'image/jpeg'},timeout:150000});
   if(!error){ai.state='on';ai.err='';ai.failedAt=0;ai.gap=Math.max(AI_GAP_MS,ai.gap-2000);return {data};}
   st=error.context?.status||0;if(typeof error.context?.json==='function')body=await error.context.json().catch(()=>null);}
  catch(_){st=0;}
  const why=st===400&&/API_KEY|API key/i.test(String(body?.detail||''))?'Gemini anahtarı (GEMINI_API_KEY) geçersiz':
   body?.reason||AI_REASON[st]||(st?'sunucu hatası '+st:AI_REASON[0]);
  ai.err=why;console.warn('Yapay zekâ okuması olmadı:',st,body?.error||'',String(body?.detail||'').slice(0,200));
  /* hiç kurulmamış: bu oturumda bir daha sorulmaz, fotoğraflar bu bilgisayarda okunur */
  if(st===404||st===501){ai.state='none';return {none:true};}
  /* oturum süresi dolmuş: bir kez yenileyip hemen tekrar dene */
  if(st===401&&!refreshed){refreshed=true;try{await client.auth.refreshSession();}catch(_){}i--;continue;}
  /* beklemekle düzelmeyecek hatalar: yetki yok, anahtar geçersiz, fotoğraf kabul edilmedi */
  if(st===401||st===403||st===400||body?.fatal)return {err:why};
  if(i>=tries){ai.failedAt=Date.now();return {err:why};}
  let sec=(st===429?AI_WAITS[429]:AI_WAITS.other)[Math.min(i-1,4)];
  if(st===429){const ra=+body?.retry_after||0;if(ra)sec=Math.min(90,Math.max(ra+2,10));ai.pauseUntil=Date.now()+sec*1000;ai.gap=Math.min(15000,Math.max(8000,ai.gap*1.5));}
  await aiCountdown(sec*1000,s=>onPhase(`${why}; ${s} sn sonra yeniden denenecek (deneme ${i+1}/${tries})`));
  onPhase('Yapay zekâ ile okunuyor');}}
/* Gemini'nin kart listesinden çekici, dorse ve ağırlıklar. Plaka kayıtlarıyla eşleştirme (tek harf düzeltme, kayıttaki
   dorse önerisi) bu bilgisayardaki okumayla aynı yoldan geçer. Hiç plaka ve ağırlık yoksa null (bu bilgisayarda okunur). */
function ruhsatFromAi(r){const vs=(r?.vehicles||[]).map(v=>({p:compactPlate(v.plate),k:v.kind,kg:+v.empty_weight_kg||0}));
 const plated=vs.filter(v=>v.p.length>=4);if(!plated.length&&!vs.some(v=>v.kg))return null;
 const kinds={};plated.forEach(v=>{if(v.k==='tractor'||v.k==='trailer')kinds[v.p]=v.k;});
 const cands=[...new Set(plated.map(v=>v.p))],res=ruhsatResolve(cands,kinds,cands.length);
 const t=vs.find(v=>v.k==='tractor'),d=vs.find(v=>v.k==='trailer');let ws=[t?.kg,d?.kg].filter(Boolean);
 if(ws.length<2){const all=vs.map(v=>v.kg).filter(Boolean);if(all.length<=2)ws=all;}
 return {...res,weights:ws,sum:ws.length===2?ws[0]+ws[1]:null,ai:true,aiNote:String(r.problem||'')};}
const OCR_PREP='Okuma programı hazırlanıyor (ilk kullanımda ~6 MB iner)';
async function ruhsatProcess(it){const ocr=it.forceOcr||ai.state==='none';it.forceOcr=false;
 it.status='okunuyor';it.phase=!ocr?'Yapay zekâ ile okunuyor':ocrWorkerP?'Bu bilgisayarda okunuyor':OCR_PREP;it.progress=0;ruhsatUpdateCard(it);
 const texts=[];let last=0,done=0,total=3;
 const status=()=>{const el=document.querySelector(`#${it.id} .rs-status`);if(el)el.textContent=ruhsatStatusText(it);};
 ocrOnProgress=m=>{const p=m.status==='recognizing text'?Math.round((done+m.progress)/total*100):Math.round(m.progress*100);if(Date.now()-last<250&&p<100)return;last=Date.now();it.progress=p;status();};
 try{const r=ocr?{none:true}:it.pre?{data:it.pre}:await ruhsatAi(it.file,t=>{it.phase=t;status();});it.pre=null;
  if(r.data){it.aiRaw=r.data;const got=ruhsatFromAi(r.data);
   if(got){Object.assign(it,got,{rot:0});it.status='tamam';}
   else{
    /* Fotoğrafta ruhsat yok: müşterinin gönderdiği araç listesinin ekran görüntüsü olabilir. Liste okunursa kart kapanır, liste "mesaj" olarak onaya düşer. */
    let l=null;if(it.file){it.phase='Araç listesi olup olmadığına bakılıyor';status();l=await wmAi(it.file,t=>{it.phase=t;status();});}
    if(l?.data?.items?.length)ruhsatToList(it,l.data);
    /* Gemini cevap verdi ama fotoğrafta okunur bir ruhsat bulamadı: nedenini yazar */
    else Object.assign(it,{status:'hata',ai:true,aiNote:'',error:'Yapay zekâ ruhsatı okuyamadı'+(r.data.problem?' · '+String(r.data.problem).slice(0,160):'')});}}
  /* Gemini birkaç kez denendi, olmadı: bu bilgisayarda okumaya geçilmez, karar kişiye kalır */
  else if(r.err)Object.assign(it,{status:'hata',aiFail:true,error:`${AI_FAIL} (${r.err})`});
  else{it.ai=false;it.ocr=true;it.phase=ocrWorkerP?'Bu bilgisayarda okunuyor':OCR_PREP;status();
  const w=await ocrWorker();it.phase='Bu bilgisayarda okunuyor';
  const read=async src=>{const d=(await w.recognize(src)).data;done++;return d;};
  const pass=async rot=>{const cv=await ruhsatEnhance(it.file,rot),d=await read(cv);return {rot,cv,text:d.text,conf:+d.confidence||0,q:ruhsatQuality(d.text)};};
  /* Yan ya da ters çekilmiş fotoğraf: düz okumada ne plaka ne ağırlık çıkıyorsa döndürülerek yeniden okunur. */
  let best=await pass(0);
  if(!best.q){total=6;it.phase='Fotoğraf yan çekilmiş olabilir, döndürülüp okunuyor';status();
   for(const rot of [270,90,180]){const r=await pass(rot);if(r.q>best.q||(r.q===best.q&&r.q&&r.conf>best.conf))best=r;if(best.q>=2)break;}
   total=done+2;it.phase='Okunuyor';}
  it.rot=best.rot;it.size=[Math.round(best.cv.srcW),Math.round(best.cv.srcH)];
  texts.push(best.text,(await read(await ruhsatRotated(it.file,best.rot))).text,(await read(await ruhsatClean(it.file,best.rot))).text);
  const cands=ruhsatRank(texts),kinds=texts.reduce((k,t)=>ruhsatKinds(t,k),{}),ws=ruhsatPickWeights(texts);
  Object.assign(it,{weights:ws,sum:ws.length===2?ws[0]+ws[1]:null},ruhsatResolve(cands,kinds,cands.strong));it.status='tamam';}}
 catch(e){it.status='hata';it.error=e?.message||String(e);}
 finally{ocrOnProgress=null;}
 ruhsatUpdateCard(it);}
/* Ruhsat yerine araç listesi çıkan fotoğraf: liste, yapıştırılan mesaj gibi "WhatsApp mesajları" bölümünde onay bekler. */
function ruhsatToList(it,d){const w=it.wa;
 wmsg.local.push({id:'lokal-'+(++wmsg.seq),local:true,from_number:w?.from_number||'',sender_name:w?.sender_name||'',body:(w?.caption?w.caption+'\n':'')+'(Fotoğraftaki liste)',status:'bekliyor',applied:{},created_at:w?.created_at||new Date().toISOString(),thumb:it.url||'',ai:{items:d.items,customer:d.customer||'',problem:d.problem||'',model:d.model||'',image:true}});
 it.status='liste';it.listRead=true;if(!w)ruhsat.items=ruhsat.items.filter(x=>x!==it);
 wmRefresh();ruhsatRefresh();toast(`Fotoğraf ruhsat değil, araç listesi olarak okundu (${d.items.length} araç). "WhatsApp mesajları" bölümünden kontrol edip onaylayın.`);}
/* Plaka kaydındaki bilgilerle panoya eklenecek geliş. WhatsApp fotoğrafında saat, fotoğrafın geldiği saattir. */
function ruhsatVisit(it){const r=it.reg;return {id:uid(),plate:r.plate,customer:r.customer||'',declaration:r.declaration||'',carrier:r.carrier||'',registration:kgText(r.registration||(it.sum?String(it.sum):'')),date:ruhsatDate(it),time:it.wa?tsTime(it.wa.created_at):timeNow(),note:'',onsite:false,t1:false,done:false,createdAt:new Date().toISOString()};}
async function ruhsatQuickAdd(it){const r=it.reg;if(!r||!r.customer||!canEdit())return;const d=ruhsatDate(it);
 if(state.visits.some(x=>x.date===d&&norm(x.plate)===norm(r.plate))&&!window.confirm(`${r.plate} için ${fmt(d)} gününde zaten bir geliş var. Yine de eklensin mi?`))return;
 const v=ruhsatVisit(it);
 if(await mutate(s=>{s.visits.push(v);})){justChangedMap.set(v.id,Date.now());ui.selected=v.id;it.status='eklendi';if(it.wa)await waMark(it,'eklendi',{plate:v.plate,visit_id:v.id});render();ruhsatUpdateCard(it);toast(`${v.plate} · ${v.customer}, ${fmt(d)} gününe eklendi.`);}}
/* Onay bekleyenlerden plaka kayıtlarında müşterisiyle birebir bulunan (harf düzeltmesi ya da dorse tahmini olmadan)
   ve o gün panoda olmayan araçlar: "Hepsini panoya ekle" ile tek onayla eklenir. */
const ruhsatReady=it=>it.status==='tamam'&&!!it.reg?.customer&&!it.fuzzy&&!it.guess&&!ruhsatExisting(it);
function ruhsatBulkHTML(){const n=ruhsat.items.filter(ruhsatReady).length,f=ruhsat.items.filter(x=>x.aiFail&&x.status==='hata').length;
 return (n?`<div class="rs-bulk">${icon('check')}<span><b>${n}</b> kayıtlı araç panoya eklenmeye hazır. Tek tek bakabilir ya da hepsini birden ekleyebilirsiniz.</span><button type="button" class="btn primary small" data-action="ruhsat-add-all">${icon('plus')}Hepsini panoya ekle (${n})</button></div>`:'')+
  (f>1?`<div class="rs-bulk warn">${icon('info')}<span>Yapay zekâ <b>${f}</b> fotoğrafı şu an okuyamadı.</span><button type="button" class="btn small" data-action="ruhsat-reread-all">${icon('refresh')}Hepsini yeniden oku</button></div>`:'');}
async function ruhsatAddAll(){if(!canEdit())return;const list=ruhsat.items.filter(ruhsatReady);if(!list.length)return;
 /* aynı araç aynı güne iki fotoğrafla geldiyse bir kez eklenir */
 const byKey=new Map(),add=[],dup=[];
 for(const it of list){const k=norm(it.reg.plate)+'|'+ruhsatDate(it);if(byKey.has(k))dup.push([it,byKey.get(k)]);else{const v=ruhsatVisit(it);byKey.set(k,v);add.push([it,v]);}}
 if(!window.confirm(`Şu ${add.length} araç panoya eklensin mi?\n\n${add.map(([,v])=>`• ${v.plate} · ${v.customer} · ${fmt(v.date)}`).join('\n')}${dup.length?`\n\n(${dup.length} fotoğraf aynı aracın tekrarı, ayrıca eklenmez.)`:''}`))return;
 /* her araç ayrı kayıt olarak sırayla yazılır (mutate tek seferde tek kayıt kabul eder) */
 const done=new Set();
 for(const [it,v] of add){if(!(await mutate(s=>{s.visits.push(v);})))break;done.add(v.id);justChangedMap.set(v.id,Date.now());it.status='eklendi';if(it.wa)await waMark(it,'eklendi',{plate:v.plate,visit_id:v.id});}
 if(!done.size)return;
 for(const [it,v] of dup)if(done.has(v.id)){it.status='eklendi';it.dup=true;if(it.wa)await waMark(it,'mevcut',{plate:v.plate,visit_id:v.id});}
 render();ruhsatRefresh();if(done.size===add.length)toast(`${add.length} araç panoya eklendi.`);else toast(`${done.size} araç eklendi; ${add.length-done.size} araç eklenemedi, tekrar deneyin.`,true);}
function ruhsatForm(it){ruhsat.returnId=it.id;pendingVisit=null;const tr=it.tractorReg||it.trailerReg,ex=ruhsatExisting(it);it.editVisit=ex?ex.id:null;
 if(ex){openVisitForm(ex.id);const f=document.getElementById('visit-form'),kg=ruhsatKg(it);if(f&&kg){f.elements.registration.value=kg.replace(/\D/g,'');f.elements.registration.focus();}return;}
 openVisitForm(null,ruhsatDate(it),{plate:ruhsatPlateText(it),registration:it.sum?String(it.sum):'',customer:tr?.customer||(it.wa?waCustomer(it.wa):'')||'',carrier:tr?.carrier||''});}
function ruhsatAfterSave(){wmAfterSave();const id=ruhsat.returnId;if(!id)return;ruhsat.returnId=null;const it=ruhsat.items.find(x=>x.id===id);if(it){it.status='eklendi';const v=it.editVisit&&state.visits.find(x=>x.id===it.editVisit);if(v){it.kgSet=kgText(v.registration)||'';it.dup=true;}
  if(it.wa)waMark(it,v?'mevcut':'eklendi',v?{plate:v.plate,visit_id:v.id}:{plate:ruhsatPlateText(it)});}
 if(ruhsat.items.some(x=>x.status!=='eklendi'))setTimeout(()=>{if(!document.getElementById('modal').open)openRuhsat();},300);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action^="ruhsat-"]');if(!b||b.disabled)return;const a=b.dataset.action;
 if(a==='ruhsat-open')return openRuhsat();
 if(a==='ruhsat-clip')return ruhsatFromClipboard();
 if(a==='ruhsat-clear'){ruhsat.items=ruhsat.items.filter(x=>{const keep=x.status!=='eklendi'&&(x.wa||x.status!=='hata');if(!keep&&x.url)URL.revokeObjectURL(x.url);return keep;});return ruhsatRefresh();}
 if(a==='ruhsat-add-all')return ruhsatAddAll();
 if(a==='ruhsat-reread-all')return (async()=>{for(const x of ruhsat.items.filter(y=>y.aiFail&&y.status==='hata'))await ruhsatReread(x);})();
 const it=ruhsat.items.find(x=>x.id===b.dataset.id);if(!it)return;if(a==='ruhsat-add')ruhsatQuickAdd(it);if(a==='ruhsat-ocr')ruhsatReread(it,true);if(a==='ruhsat-kg')ruhsatSetKg(it);if(a==='ruhsat-kg-ok'){it.status='eklendi';it.dup=true;if(it.wa)waMark(it,'mevcut',{plate:ruhsatPlateText(it)});ruhsatUpdateCard(it);}if(a==='ruhsat-form')ruhsatForm(it);if(a==='ruhsat-dismiss')waDismiss(it);if(a==='ruhsat-reread')ruhsatReread(it);});
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset?.rs)return;const it=ruhsat.items.find(x=>x.id===t.dataset.rs);if(!it)return;
 it[t.dataset.k]=compactPlate(t.value);it.fuzzy=false;Object.assign(it,ruhsatLookup(it.tractor,it.trailer));const box=document.querySelector(`#${it.id} .rs-info`);if(box)box.innerHTML=ruhsatInfo(it);onlineUI();});
document.addEventListener('change',e=>{if(e.target.id!=='ruhsat-file')return;const f=ruhsatFiles(e.target.files);e.target.value='';ruhsatAdd(f);});
document.addEventListener('paste',e=>{
 /* sohbet kutusuna yapıştırılan resim sohbete gider ("Ruhsattan ekle" penceresi açılmaz) */
 if(e.target?.id==='chat-input'){const f=transferImages(e.clipboardData);if(f.length){e.preventDefault();chatImages(f);}return;}
 if(!ruhsatAllowed())return;const f=transferImages(e.clipboardData);
 if(!f.length){if(e.target.closest?.('#ruhsat-paste')){e.preventDefault();toast('Yapıştırılan şey resim değil. WhatsApp\'ta fotoğrafı açıp sağ tıklayın → "Resmi kopyala" (masaüstü uygulamasında "Kopyala"). Olmazsa fotoğrafı kaydedip "Fotoğraf seç" ile ekleyin.',true);}return;}
 e.preventDefault();ruhsatAdd(f);});
/* yapıştırma kutusu yalnızca yapıştırmayı karşılar; yazı yazılmaz */
document.addEventListener('beforeinput',e=>{if(e.target.id==='ruhsat-paste')e.preventDefault();});
document.addEventListener('dragover',e=>{if(dragId||!ruhsatAllowed()||![...(e.dataTransfer?.types||[])].includes('Files'))return;e.preventDefault();e.dataTransfer.dropEffect='copy';document.documentElement.classList.add('rs-dragging');});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)document.documentElement.classList.remove('rs-dragging');});
document.addEventListener('drop',e=>{document.documentElement.classList.remove('rs-dragging');if(dragId||!ruhsatAllowed())return;const f=transferImages(e.dataTransfer);if(!f.length)return;e.preventDefault();
 if(e.target.closest?.('#chat-panel'))chatImages(f);else ruhsatAdd(f);});

/* WhatsApp'tan otomatik aktarma (kurulum: supabase/WHATSAPP.md).
   Sunucu fonksiyonu WhatsApp numarasına gelen fotoğrafı "ruhsat-gelen" deposuna koyar ve incoming_ruhsat
   tablosuna "yeni" satırı ekler. Panonun açık olduğu bir düzenleyici ekranı satırı üstlenir (iki ekran aynı
   fotoğrafı okumasın diye), fotoğrafı yapay zekâyla (kurulu değilse bu bilgisayarda) okur ve:
     - araç o gün zaten panodaysa ve ruhsatı aynıysa "mevcut" der, tekrar eklemez,
     - diğerlerini "bekliyor" yapar; tüm düzenleyicilerin "Ruhsattan ekle" penceresinde onaya düşer. Hiçbir araç
       sorulmadan panoya eklenmez (gün: fotoğrafın geldiği gün; Pazar gelirse Pazartesi).
   Tablo kurulmamışsa (whatsapp-kurulumu.sql çalıştırılmadıysa) sessizce devre dışı kalır. */
const WA_TABLE='incoming_ruhsat',WA_BUCKET='ruhsat-gelen',WA_STALE_MS=180000,WA_POLL_MS=30000;
const wa={ready:null,loading:false,loadedAt:0,channel:null,timer:null,thumbs:false,aiCol:false};
const waDate=row=>{const d=localToday(row.created_at||Date.now());return weekday(d)===0?addDays(d,1):d;};
const tsTime=iso=>{const d=new Date(iso);return isNaN(d)?timeNow():new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit',hour12:false}).format(d);};
const isMail=row=>String(row?.wa_message_id||'').startsWith('mail:');
/* Mail: tam adres, alan adından önceliklidir. customer_contacts.emails = {MÜŞTERİ:"a@x.com, @alan.com"} */
function mailCustomer(addr){const a=String(addr||'').trim().toLowerCase(),at=a.lastIndexOf('@');if(at<1)return '';const dom=a.slice(at+1);let byDom='';
 for(const [name,v] of Object.entries(customerEmails))for(const t of String(v||'').toLowerCase().split(/[\s,;]+/).filter(Boolean)){if(t===a)return name;if(!byDom&&(t==='@'+dom||t===dom))byDom=name;}return byDom;}
function waCustomer(row){if(isMail(row))return mailCustomer(row.from_number);const n=String(row?.from_number||'').replace(/\D/g,'').slice(-10);if(n.length<10)return '';
 for(const [name,v] of Object.entries(customerContacts))if(String(v||'').replace(/\D/g,'').slice(-10)===n)return name;return '';}
const msgWho=row=>[row.sender_name,row.from_number?(isMail(row)?'':'+')+row.from_number:''].filter(Boolean).join(' · ');
function waSource(row){const who=msgWho(row);
 return `<div class="rs-src">${icon('wa')}<span>WhatsApp${who?' · '+esc(who):''} · ${esc(tsText(row.created_at))}${row.caption?` · <i>“${esc(row.caption)}”</i>`:''}</span></div>`;}
const waPending=()=>ruhsat.items.filter(x=>x.wa&&(x.status==='tamam'||x.status==='hata')).length;
function waBadge(){const n=role==='editor'&&!VIEW_TOKEN?waPending()+wmPending():0;
 for(const b of document.querySelectorAll('[data-action="ruhsat-open"]')){let s=b.querySelector('.rs-badge');if(!n){s?.remove();continue;}
  if(!s){s=document.createElement('b');s.className='rs-badge';b.appendChild(s);}s.textContent=n;s.title=`WhatsApp'tan gelen ${n} kayıt (ruhsat ya da mesaj) kontrol bekliyor`;}}
function waTick(){if(Date.now()-wa.loadedAt>=WA_POLL_MS)waLoad();if(Date.now()-wmsg.loadedAt>=WA_POLL_MS)wmLoad();}
async function waLoad(){if(VIEW_TOKEN||!account||role!=='editor'||wa.ready===false||wa.loading)return;wa.loading=true;wa.loadedAt=Date.now();
 try{const {data,error}=await client.from(WA_TABLE).select('*').in('status',['yeni','okunuyor','bekliyor']).order('created_at').limit(200);
  if(error){if(/PGRST205|42P01/.test(error.code||'')||/does not exist|schema cache/i.test(error.message||''))wa.ready=false;return;}
  if(!wa.ready){wa.ready=true;waStart();}if(data?.length)wa.aiCol='ai' in data[0];waSync(data||[]);}
 catch(_){}finally{wa.loading=false;}}
/* WhatsApp tablosu için ayrı anlık bildirim kanalı: tablo yoksa ana kanal bozulmasın diye yalnızca tablo varken açılır. */
function waStart(){if(wa.channel||typeof client.channel!=='function')return;
 try{wa.channel=client.channel('pcs-whatsapp').on('postgres_changes',{event:'*',schema:'public',table:WA_TABLE},()=>{clearTimeout(wa.timer);wa.timer=setTimeout(waLoad,400);});wa.channel.subscribe();}catch(_){wa.channel=null;}}
/* çıkışta: kanal kapanır, liste temizlenir (aynı sayfada başka kullanıcı girerse öncekinin listesi görünmesin) */
function waStop(){wmStop();clearTimeout(wa.timer);if(wa.channel){try{client.removeChannel(wa.channel);}catch(_){}wa.channel=null;}
 Object.assign(wa,{ready:null,loadedAt:0});for(const x of ruhsat.items)if(x.wa&&x.url)URL.revokeObjectURL(x.url);ruhsat.items=ruhsat.items.filter(x=>!x.wa);}
/* Okunmuş satırı karta doldurur. Yapay zekânın ham cevabı (ai sütunu) varsa plaka kayıtlarıyla eşleştirme bu ekranda
   yeniden yapılır (tek harf düzeltme, kayıttaki dorse önerisi); yoksa satırdaki plaka ve ağırlıklar kullanılır. */
function waFill(it,row){const w=(row.weights||[]).map(Number).filter(Boolean),bad=!!row.note&&!row.tractor;
 const got=!bad&&row.ai?.vehicles?ruhsatFromAi(row.ai):null;
 if(got){Object.assign(it,got,{error:'',status:'tamam',aiFail:false,aiRaw:row.ai});return;}
 Object.assign(it,{tractor:row.tractor||'',trailer:row.trailer||'',weights:w,sum:w.length===2?w[0]+w[1]:null,fuzzy:!!row.fuzzy,error:row.note||'',status:bad?'hata':'tamam',ai:!!row.ai,aiNote:'',aiFail:bad&&aiFailNote(row.note)},ruhsatLookup(compactPlate(row.tractor),compactPlate(row.trailer)));}
/* Gemini'nin okuyamadığı WhatsApp fotoğrafı 10 dakikada bir kendiliğinden yeniden denenir (en fazla 12 saat; bu
   ekranda Gemini son 10 dakikada hiç okuyamadıysa beklenir). Hangi ekran önce üstlenirse o okur. */
const WA_RETRY_MS=10*60000,WA_RETRY_AGE_MS=12*3600000;
const waRetryDue=it=>it.wa&&it.aiFail&&it.status==='hata'&&ruhsatAllowed()&&ai.state!=='none'&&Date.now()-ai.failedAt>WA_RETRY_MS&&Date.now()-Date.parse(it.wa.updated_at||0)>WA_RETRY_MS&&Date.now()-Date.parse(it.wa.created_at||0)<WA_RETRY_AGE_MS;
/* Veritabanındaki açık satırları pencere listesiyle eşitler. Başka ekranda eklenen / çıkarılan satır listeden düşer. */
function waSync(rows){const ids=new Set(),before=waPending();let changed=false;
 for(const row of rows){const id='wa-'+row.id;ids.add(id);let it=ruhsat.items.find(x=>x.id===id);
  const free=row.status==='yeni'||(row.status==='okunuyor'&&Date.parse(row.claimed_at||0)<Date.now()-WA_STALE_MS);
  if(!it){it={id,wa:row,file:null,url:'',status:free?'sirada':'uzakta',progress:0,phase:'',weights:[],sum:null,tractor:'',trailer:'',reg:null,tractorReg:null,trailerReg:null,fuzzy:false,guess:false,ai:false,aiNote:'',aiFail:false,ocr:false,error:''};
   if(row.status==='bekliyor'){waFill(it,row);if(row.ai)waSettle(it);}ruhsat.items.push(it);changed=true;continue;}
  it.wa=row;if(it.status==='okunuyor'||it.status==='eklendi'||it.reclaim)continue;
  if(row.status==='bekliyor'&&(it.status==='sirada'||it.status==='uzakta')){waFill(it,row);if(row.ai)waSettle(it);changed=true;}
  else if(row.status!=='bekliyor'){const want=free?'sirada':'uzakta';if(it.status!==want){it.status=want;changed=true;}}}
 const kept=ruhsat.items.filter(x=>!x.wa||ids.has(x.id)||x.status==='eklendi'||x.status==='okunuyor');
 if(kept.length!==ruhsat.items.length){for(const x of ruhsat.items)if(!kept.includes(x)&&x.url)URL.revokeObjectURL(x.url);ruhsat.items=kept;changed=true;}
 if(changed)ruhsatRefresh();waBadge();
 const after=waPending();if(after>before&&!document.getElementById('ruhsat-box'))toast(`WhatsApp'tan gelen ${after} ruhsat kontrol bekliyor. "Ruhsattan ekle"ye bakın.`);
 for(const x of ruhsat.items)if(waRetryDue(x))ruhsatReread(x);
 waThumbs();ruhsatRun();}
/* Başka ekranda okunmuş fotoğrafların küçük resmini indir (sırayla). */
async function waThumbs(){if(wa.thumbs)return;wa.thumbs=true;
 try{let it;while((it=ruhsat.items.find(x=>x.wa&&!x.url&&!x.noThumb&&x.wa.media_path&&x.status!=='sirada'))){
  try{const {data,error}=await client.storage.from(WA_BUCKET).download(it.wa.media_path);if(error||!data)throw error;it.file=it.file||new File([data],'ruhsat',{type:data.type||it.wa.mime||'image/jpeg'});it.url=URL.createObjectURL(data);ruhsatUpdateCard(it);}
  catch(_){it.noThumb=true;}}}
 finally{wa.thumbs=false;}}
async function waMark(it,status,extra={}){const patch={status,...extra};
 if(status==='eklendi'||status==='mevcut'||status==='yoksayildi')Object.assign(patch,{handled_by:account?.id||null,handled_at:new Date().toISOString()});
 try{const {error}=await client.from(WA_TABLE).update(patch).eq('id',it.wa.id).select('id');if(error)throw error;Object.assign(it.wa,patch);waBadge();return true;}
 catch(e){toast('WhatsApp kaydı güncellenemedi: '+friendly(e),true);return false;}}
/* Fotoğrafı baştan okur: Gemini okuyamadıysa tekrar denemek ya da eski okumaları düzeltmek için. ocr=true ise
   Gemini beklenmeden bu bilgisayarda okunur. WhatsApp fotoğrafını bu ekran üstlenir (waProcess), sonuç yine onay bekler. */
async function ruhsatReread(it,ocr=false){if(!ruhsatAllowed()||it.status==='okunuyor'||it.status==='sirada')return;
 if(it.wa){if(!it.wa.media_path)return;it.reclaim=true;}else if(!it.file)return;
 Object.assign(it,{status:'sirada',progress:0,phase:'',tractor:'',trailer:'',weights:[],sum:null,reg:null,tractorReg:null,trailerReg:null,fuzzy:false,guess:false,ai:false,aiNote:'',aiFail:false,ocr:false,forceOcr:ocr,error:'',dup:false,kgSet:''});
 ruhsatUpdateCard(it);ruhsatRun();}
async function waDismiss(it){if(!canEdit())return;if(await waMark(it,'yoksayildi')){ruhsat.items=ruhsat.items.filter(x=>x!==it);if(it.url)URL.revokeObjectURL(it.url);ruhsatRefresh();waBadge();}}
async function waProcess(it){const row=it.wa;it.status='okunuyor';it.phase='WhatsApp fotoğrafı alınıyor';ruhsatUpdateCard(it);
 const stale=new Date(Date.now()-WA_STALE_MS).toISOString();
 const {data,error}=await client.from(WA_TABLE).update({status:'okunuyor',claimed_at:new Date().toISOString(),claimed_by:account?.id||null}).eq('id',row.id).or(`status.eq.yeni,${it.reclaim?'status.eq.bekliyor,':''}and(status.eq.okunuyor,claimed_at.lt."${stale}")`).select('*').then(r=>r,e=>({error:e}));
 it.reclaim=false;
 if(error||!data?.length){it.status='uzakta';ruhsatUpdateCard(it);return;} /* başka ekran üstlendi */
 Object.assign(row,data[0]);
 try{if(!row.media_path)throw new Error('fotoğraf artık depoda yok');const {data:blob,error:dErr}=await client.storage.from(WA_BUCKET).download(row.media_path);if(dErr||!blob)throw dErr||new Error('boş dosya');
  it.file=new File([blob],row.media_path.split('/').pop(),{type:blob.type||row.mime||'image/jpeg'});if(!it.url)it.url=URL.createObjectURL(blob);}
 catch(e){it.status='hata';it.error='Fotoğraf indirilemedi ('+(e?.message||e)+')';ruhsatUpdateCard(it);await waMark(it,'bekliyor',{note:it.error});return;}
 await ruhsatProcess(it);await waDecide(it);ruhsatUpdateCard(it);waBadge();}
/* Okuma bitince: hiçbir araç panoya kendiliğinden eklenmez, panodaki kayıt kendiliğinden değiştirilmez; fotoğraf
   "Ruhsattan ekle" penceresinde onay bekler (tek tek "Panoya ekle" ya da "Hepsini panoya ekle").
   Tek istisna: araç o gün zaten panodaysa ve ruhsat kilosu aynıysa (ya da okunamadıysa) yapılacak bir şey yoktur;
   fotoğraf "mevcut" diye kapanır, ekranda bir kez yazar. */
async function waDecide(it){
 /* fotoğraf ruhsat değil araç listesi çıktı: satır kapanır, liste mesaj olarak onaya düştü */
 if(it.listRead){await waMark(it,'yoksayildi',{note:'Araç listesi olarak okundu'});ruhsat.items=ruhsat.items.filter(x=>x!==it);ruhsatRefresh();waBadge();return;}
 const read={tractor:it.tractor,trailer:it.trailer,weights:it.weights};
 if(waSettle(it,read))return;
 if(await waMark(it,'bekliyor',{...read,fuzzy:!!it.fuzzy,note:it.status==='hata'?String(it.error||'').slice(0,300):'',...(wa.aiCol?{ai:it.aiRaw||null}:{})})&&!document.getElementById('ruhsat-box'))
  toast(`WhatsApp'tan gelen ${waPending()} ruhsat onayınızı bekliyor. "Ruhsattan ekle"ye bakın.`);}
/* araç o gün panodaysa ve ruhsatı aynıysa (ya da okunamadıysa) fotoğrafı "mevcut" diye kapatır; kapattıysa true.
   Sunucuda okunan fotoğraflarda da (waSync) aynı kural geçerlidir. */
function waSettle(it,read={}){const ex=it.status==='tamam'&&!it.fuzzy&&ruhsatAllowed()?ruhsatExisting(it,true):null,kg=ex?ruhsatKg(it):'';
 if(!ex||(kg&&!kgSame(ex.registration,kg)))return false;
 it.status='eklendi';it.dup=true;waMark(it,'mevcut',{plate:ex.plate,visit_id:ex.id,...read});toast(`WhatsApp: ${ex.plate} ${fmt(waDate(it.wa))} gününde zaten panoda, tekrar eklenmedi.`);return true;}
setInterval(()=>{if(!document.hidden)waTick();},WA_POLL_MS);

/* WhatsApp mesajından araç ekleme (kurulum: supabase/mesaj-kurulumu.sql ve supabase/GEMINI.md).
   Müşteri WhatsApp numarasına "yarın şu araçlar gelecek: 34 ABC 123 / PB 5678 CD ..." diye yazınca sunucu mesajı
   incoming_messages tablosuna koyar ve Gemini'ye okutur (plaka, tarih, saat; gelecek / tarihi değişti / iptal).
   Sonuç "Ruhsattan ekle" penceresinin üstündeki "WhatsApp mesajları" bölümünde araç araç onay bekler: hiçbir araç siz
   onaylamadan eklenmez, taşınmaz ya da silinmez. Aynı pencereden herhangi bir mesaj (WhatsApp, e-posta...) yapıştırılıp
   yapay zekâya okutulabilir; bu yol tablo kurulu olmasa da çalışır. Kayıtlı plakalar ruhsat fotoğraflarındakiyle aynı
   kurallarla tanınır (tek harf düzeltme, kayıttaki dorse önerisi); düzeltilmiş ya da tahmin edilmiş plaka toplu işleme
   girmez, tek tek onaylanır. İptal (silme) hiçbir zaman toplu yapılmaz. */
const MSG_TABLE='incoming_messages',WM_STALE_MS=180000;
const wmsg={ready:null,loading:false,loadedAt:0,channel:null,timer:null,rows:[],local:[],seq:0,dates:{},force:{},reading:false,returnKey:'',text:''};
const wmAll=()=>[...wmsg.rows,...wmsg.local];
/* mesaj satırını kimliğinden bulur; sohbet balonundan gelen satırlar (chat) listede ve rozette görünmez */
const wmRow=id=>wmAll().find(r=>r.id===id)||chat.rows.find(r=>r.id===id);
const wmDone=r=>!!r.ai?.items?.length&&r.ai.items.every((_,i)=>r.applied?.[i]);
const wmOpen=()=>wmAll().filter(r=>r.status==='bekliyor'&&!wmDone(r));
const wmPending=()=>role==='editor'&&!VIEW_TOKEN?wmOpen().length:0;
/* Plaka kayıtlarında olmayan araçların müşterisi: önce mesajın imzası (kayıtlı bir müşteriyle eşleşirse), sonra gönderen
   numara (Ayarlar > WhatsApp numaraları), sonra mesajdaki kayıtlı araçların ortak müşterisi. Çıkarım olduğu için bu araçlar
   kendiliğinden eklenmez; kartta tek tıkla onaylanır. Sonuç, kayıtlar değişmedikçe saklanır. */
function wmMsgCustomer(row){if(row._mcFor===state.registry)return row._mc;
 const names=[...new Set(state.registry.map(r=>r.customer).filter(Boolean))],up=v=>String(v||'').toLocaleUpperCase('tr-TR').replace(/\s+/g,' ').trim();
 let out=null;const sig=up(row.ai?.customer);
 if(sig.length>=4){const hit=names.filter(n=>up(n).includes(sig)||sig.includes(up(n)));if(hit.length===1)out={name:hit[0],src:'imza'};}
 if(!out){const w=waCustomer(row);if(w)out={name:w,src:'numara'};}
 if(!out){const by=new Map(state.registry.map(r=>[norm(r.plate),r.customer]));const found=new Set();
  for(const it of row.ai?.items||[]){const c=by.get(compactPlate(it.tractor)+compactPlate(it.trailer));if(c)found.add(c);}
  if(found.size===1)out={name:[...found][0],src:'liste'};}
 row._mcFor=state.registry;row._mc=out;return out;}
/* Bir mesaj satırındaki i. aracın bugünkü durumu: plaka kayıtlarıyla eşleşme, panoda ne var, ne yapılabilir. */
/* Mail betiği ek dosya adlarından MRN çıkarıp ai.declarations'a yazar; tek ise beyanname alanına, birden fazlaysa nota yazılır. */
function mailDecls(row){return isMail(row)&&Array.isArray(row.ai?.declarations)?row.ai.declarations.map(d=>String(d||'').trim().toUpperCase()).filter(Boolean):[];}
function wmItem(row,i){const it=row.ai.items[i],t=compactPlate(it.tractor),d=compactPlate(it.trailer),cands=[t,d].filter(Boolean),kinds={};
 if(t)kinds[t]='tractor';if(d)kinds[d]='trailer';
 const res=ruhsatResolve(cands,kinds,cands.length),plate=res.reg?res.reg.plate:[fmtCompactPlate(res.tractor),fmtCompactPlate(res.trailer)].filter(Boolean).join(' - ');
 const given=wmsg.dates[row.id+'.'+i]||it.date||'',base=given||row.day||(row.local?defaultDate():waDate(row)),sun=weekday(base)===0,date=sun?addDays(base,1):base;
 const t0=res.tractor||t,cars=state.visits.filter(v=>norm(v.plate)===norm(plate)||(t0&&norm(splitPlate(v.plate)[0]||'')===t0));
 const onDate=cars.find(v=>v.date===date)||null,open=cars.filter(v=>!v.done&&v.date>=addDays(TODAY,-3)).sort((a,b)=>a.date.localeCompare(b.date));
 const pick=l=>l.find(v=>v.date>=TODAY)||l[l.length-1]||null,from=open.filter(v=>v.date!==date);
 /* "Aracı yarına al" gibi cümleleri Gemini bazen "gelecek" sayar. Araç panoda zaten açıksa (o gün kaydı yok) ve açık kayıt
    hedef güne en çok 7 gün uzaktaysa yeni geliş açmak yerine mevcut kayıt taşınır; ayrı geliş isteyen "Yeni geliş olarak ekle"ye basar. */
 const forced=!!wmsg.force[row.id+'.'+i],pool=it.action==='move'?from:from.filter(v=>Math.abs(dateObj(v.date)-dateObj(date))<=7*DAY);
 let mode;if(it.action==='cancel')mode=(given&&onDate)||open.length?'cancel':'none';else if(!forced&&!onDate&&pool.length)mode='move';else mode=onDate?'mevcut':'add';
 const implied=mode==='move'&&it.action!=='move';
 const target=mode==='cancel'?((given&&onDate)||pick(open)):mode==='move'?pick(pool):null;
 const inf=res.reg||res.tractorReg||res.trailerReg?null:wmMsgCustomer(row);
 const customer=res.reg?.customer||res.tractorReg?.customer||res.trailerReg?.customer||inf?.name||'';
 /* Listedeki firmalar: tek firma → Beyanname sütununa firma adı, birden fazlaysa "PARSİYEL"; ücret ve firma listesi nota yazılır */
 const parties=Array.isArray(it.parties)?it.parties.filter(Boolean):[],fee=String(it.fee||'').trim();
 const dcl=mailDecls(row),feeP=feeCol&&fee?parseFee(fee):null,decl=parties.length===1?parties[0]:parties.length>1?'PARSİYEL':dcl.length===1?dcl[0]:'',noteText=[dcl.length>1&&!parties.length?'Beyanname: '+dcl.join(', '):'',feeP?'':fee,parties.length>1?parties.map((n,k)=>`${k+1}.${n}`).join(' · '):'',it.note||''].filter(Boolean).join(' · ').slice(0,600);
 const ready=!res.fuzzy&&!res.guess&&((mode==='move'&&!!target)||(mode==='add'&&!!res.reg?.customer));
 /* kayıtlı olmayan ama müşterisi çıkarılabilen yeni araç: onayla tek tıkla plaka kaydıyla birlikte eklenir */
 const newOk=mode==='add'&&!res.reg&&!res.fuzzy&&!res.guess&&!!customer&&!!res.tractor&&!!plateCountry(res.tractor)&&(!res.trailer||!!plateCountry(res.trailer));
 const fac0=isMail(row)&&['gelecek','gelmeyecek','belirsiz'].includes(it.facility)?it.facility:'gelecek',fac=fac0==='belirsiz'&&customer&&customerComes[customer]===false?'gelmeyecek':fac0,facNote=isMail(row)?String(it.facility_note||'').trim():'';
 return {i,it,row,fac,facNote,res,plate,date,bulk:ready||newOk?fac==='gelecek':false,noDate:!given,sun,onDate,target,mode,implied,customer,custSrc:inf?.src||'',decl,noteText,parties,fee,feeP,ready,newOk,go:ready||newOk,moveMiss:it.action==='move'&&mode==='add'};}
function wmVisit(x){const r=x.res.reg;return {id:uid(),plate:r?r.plate:x.plate,customer:x.customer||'',declaration:x.decl||r?.declaration||'',carrier:r?.carrier||'',registration:kgText(r?.registration||''),date:x.date,time:x.it.time||'',note:x.noteText||'',onsite:false,t1:false,done:false,...(x.feeP?{fee_amount:x.feeP.amount,fee_currency:x.feeP.cur}:{}),createdAt:new Date().toISOString()};}
/* Aracın sonucunu mesaj satırına yazar; hepsi bitince satır kapanır. Pano değişikliği zaten yapıldığı için veritabanı
   yazılamasa da kayıt bu ekranda işlenmiş sayılır (aynı araç ikinci kez eklenmesin). */
async function wmMark(row,i,res){row.applied={...(row.applied||{}),[i]:res};const done=wmDone(row),patch={applied:row.applied};
 if(done)Object.assign(patch,{status:'eklendi',handled_by:account?.id||null,handled_at:new Date().toISOString()});
 if(row.local){if(done)wmsg.local=wmsg.local.filter(x=>x!==row);return true;}
 try{const {error}=await client.from(MSG_TABLE).update(patch).eq('id',row.id).select('id');if(error)throw error;if(done)Object.assign(row,patch);if(done)wmsg.rows=wmsg.rows.filter(x=>x!==row);}
 catch(e){toast('Mesaj kaydı güncellenemedi: '+friendly(e),true);}
 return true;}
/* Tek aracı uygular (pano değişir). Başarılıysa sonuç, olmadıysa false döner. */
async function wmApply(row,i){if(!canEdit()||row.applied?.[i])return false;const x=wmItem(row,i);let ok=false,res={};
 if(x.mode==='add'){if(!x.go)return false;
  /* kayıtsız yeni araç: geliş formundaki gibi önce plaka kaydı açılır (müşteri, kayıttaki gibi); sonra geliş eklenir */
  if(!x.res.reg&&!(await writeRegistry(registryChange(null,{plate:x.plate,customer:x.customer,declaration:'',carrier:'',registration:''}))))return false;
  const v=wmVisit(x);ok=await mutate(s=>{s.visits.push(v);});if(ok){justChangedMap.set(v.id,Date.now());res={r:'eklendi',visit_id:v.id,plate:v.plate,date:x.date,newReg:!x.res.reg};}}
 else if(x.mode==='move'&&x.target){const id=x.target.id;ok=await mutate(s=>{const v=s.visits.find(y=>y.id===id);if(v)v.date=x.date;});if(ok){justChangedMap.set(id,Date.now());res={r:'tasindi',visit_id:id,plate:x.target.plate,date:x.date};}}
 else if(x.mode==='cancel'&&x.target){const id=x.target.id;ok=await mutate(s=>{s.visits=s.visits.filter(y=>y.id!==id);});if(ok)res={r:'silindi',plate:x.target.plate,date:x.target.date};}
 else{ok=true;res={r:'mevcut'};}
 if(!ok)return false;await wmMark(row,i,res);return res;}
async function wmApplyAll(row){if(!canEdit())return;const xs=row.ai.items.map((_,i)=>wmItem(row,i)).filter(x=>!row.applied?.[x.i]&&x.bulk);if(!xs.length)return;
 const lines=xs.map(x=>x.mode==='move'?`• ${x.plate}: ${fmt(x.target.date)} → ${fmt(x.date)} gününe taşınsın`:`• ${x.plate} · ${x.customer} · ${fmt(x.date)} gününe eklensin${x.res.reg?'':' (yeni plaka kaydıyla)'}`);
 if(!window.confirm(`Şu ${xs.length} işlem yapılsın mı?\n\n${lines.join('\n')}`))return;
 let n=0;for(const x of xs){if(!(await wmApply(row,x.i)))break;n++;}
 wmRefresh();toast(n===xs.length?`${n} araç işlendi.`:`${n} araç işlendi; ${xs.length-n} araç işlenemedi, tekrar deneyin.`,n!==xs.length);}
function wmForm(row,i){const x=wmItem(row,i);wmsg.returnKey=row.id+'|'+i;pendingVisit=null;
 openVisitForm(null,x.date,{plate:x.plate,customer:x.customer||waCustomer(row)||'',declaration:x.decl||'',registration:'',note:x.noteText||'',time:x.it.time||'',...(x.feeP?{fee_amount:x.feeP.amount,fee_currency:x.feeP.cur}:{})});}
/* Formdan kaydedilince: o araç için yeni bir geliş gerçekten açıldıysa madde "eklendi" olur ve pencere geri gelir. */
function wmAfterSave(){const k=wmsg.returnKey;if(!k)return;wmsg.returnKey='';const [rid,i]=k.split('|'),row=wmRow(rid);if(!row)return;
 const x=wmItem(row,+i),t=compactPlate(x.res.tractor||x.it.tractor);
 if(!state.visits.some(v=>norm(splitPlate(v.plate)[0]||'')===t&&Date.now()-Date.parse(v.createdAt||0)<300000))return;
 wmMark(row,+i,{r:'eklendi',plate:x.plate,date:x.date}).then(()=>{if(wmOpen().length)setTimeout(()=>{if(!document.getElementById('modal').open)openRuhsat();},300);});}
const WM_ACT={add:'Gelecek',move:'Tarih değişti',cancel:'İptal'};
function wmResultText(d){return d.r==='eklendi'?`✓ Panoya eklendi${d.newReg?' ve plaka kayıtlarına işlendi':''}${d.date?' · '+fmt(d.date,{weekday:'long',day:'numeric',month:'long'}):''}`:d.r==='tasindi'?`✓ ${fmt(d.date,{weekday:'long',day:'numeric',month:'long'})} gününe taşındı`:d.r==='silindi'?'✓ Panodan silindi':d.r==='atlandi'?'Atlandı':'✓ Yapılacak bir şey yoktu';}
function wmItemHTML(row,i){const x=wmItem(row,i),it=x.it,done=row.applied?.[i],rid=esc(row.id),dayName=d=>fmt(d,{weekday:'long',day:'numeric',month:'long'});
 const badge=`<span class="msg-act ${esc(it.action)}">${WM_ACT[it.action]||'Gelecek'}</span>`,fields=`data-row="${rid}" data-i="${i}"`;
 if(done)return `<div class="msg-item is-done"><div class="msg-plate">${plateHTML(x.plate||'—','sm')}</div><div class="msg-what">${badge}<div class="rs-status eklendi">${esc(wmResultText(done))}</div></div></div>`;
 let info='';const ok=t=>`<div class="rs-match ok">${icon('check')}<span>${t}</span></div>`,warn=t=>`<div class="rs-match warn">${icon('info')}<span>${t}</span></div>`,nw=t=>`<div class="rs-match new">${icon('info')}<span>${t}</span></div>`;
 if(x.mode==='move')info+=ok(`Panoda şu an <b>${esc(dayName(x.target.date))}</b> gününde (${esc(x.target.customer||'Müşterisiz')}); <b>${esc(dayName(x.date))}</b> gününe taşınır.`);
 if(x.mode==='move'&&x.implied)info+=`<div class="rs-note warn">Mesajda “taşı / ertele” yazmıyor ama araç panoda açık olduğu için yeni geliş açmak yerine mevcut kayıt taşınır. Ayrı bir geliş istiyorsanız <b>Yeni geliş olarak ekle</b>'ye basın.</div>`;
 else if(x.mode==='cancel')info+=warn(`Panodaki <b>${esc(dayName(x.target.date))}</b> geliş (${esc(x.target.customer||'Müşterisiz')}) <b>silinir</b>. Geri alınabilir (Ctrl+Z).`);
 else if(x.mode==='none')info+=`<div class="rs-match bad">${icon('info')}<span>Panoda bu araç için açık kayıt yok; yapılacak bir şey yok.</span></div>`;
 else if(x.mode==='mevcut')info+=ok(`Bu araç <b>${esc(dayName(x.date))}</b> gününde zaten panoda; tekrar eklenmez.`);
 else if(x.res.reg)info+=ok(`Kayıtlı araç: <b>${esc(x.res.reg.customer||'Müşterisiz')}</b>${x.res.reg.carrier?' · '+esc(x.res.reg.carrier):''}`);
 else if(x.res.tractorReg)info+=warn(`Çekici kayıtlı (<b>${esc(x.res.tractorReg.customer)}</b>) ama bu dorseyle kaydı yok. Formda kontrol edin.`);
 else if(x.res.trailerReg)info+=warn(`Dorse kayıtlı (<b>${esc(x.res.trailerReg.customer)}</b>) ama bu çekiciyle kaydı yok. Formda kontrol edin.`);
 else if(x.newOk)info+=nw(`Yeni araç: plaka kayıtlarında yok. Müşteri <b>${esc(x.customer)}</b> olarak alındı (${x.custSrc==='imza'?'mesajın imzasından':x.custSrc==='numara'?(isMail(x.row)?'gönderen mail adresinden':'gönderen numaradan'):'listedeki diğer kayıtlı araçlardan'}); onaylarsanız plaka kaydıyla birlikte eklenir. Yanlışsa <b>Formda aç</b>.`);
 else info+=nw(`Yeni araç: plaka kayıtlarında yok. Müşteriyi formda seçin.${waCustomer(row)?` Gönderen ${isMail(row)?'mail adresi':'numara'} <b>${esc(waCustomer(row))}</b> müşterisine kayıtlı; formda müşteri olarak gelir.`:''}`);
 if(x.fac==='belirsiz')info+=warn('Beyanname görülmedi, tesis kodunu kontrol edin.'+(x.facNote?' ('+esc(x.facNote)+')':''));
 else if(x.fac==='gelmeyecek')info+=warn('<b>Tesise gelmeyecek</b> görünüyor'+(x.facNote?': '+esc(x.facNote):'')+'. Yanlışsa yine de ekleyebilirsiniz.');
 else if(x.facNote&&isMail(x.row))info+=`<div class="rs-note">${esc(x.facNote)}</div>`;
 if(x.moveMiss)info+=warn('Mesajda tarih değişikliği yazıyor ama panoda bu araç için açık kayıt yok; yeni geliş olarak eklenir.');
 if(x.res.guess)info+=`<div class="rs-note warn">Mesajda yalnız çekici yazıyor; çekicinin kayıttaki dorsesi (<b>${esc(fmtCompactPlate(x.res.trailer))}</b>) yazıldı. Kontrol edin.</div>`;
 else if(x.res.fuzzy)info+=`<div class="rs-note warn">Plaka kayıtlardaki en yakın plakayla eşleştirildi. Lütfen kontrol edin.</div>`;
 if(x.noDate&&x.mode!=='none'&&x.mode!=='cancel')info+=`<div class="rs-note warn">Mesajda tarih yok; ${esc(dayName(x.date))} (${row.dayChosen?'seçtiğiniz gün':row.chat?'bugün':'mesajın geldiği gün'}) yazıldı. Gerekirse tarihi değiştirin.</div>`;
 if(x.sun)info+=`<div class="rs-note warn">Pazar günü kayıt alınmaz; Pazartesi gününe alındı.</div>`;
 if(x.mode==='add'||x.mode==='move'){const bits=[it.time?`Saat: <b>${esc(it.time)}</b>`:'',x.decl?`Beyanname: <b>${esc(x.decl)}</b>`:'',x.fee?`Ücret: <b>${esc(x.fee)}</b>`:'',x.parties.length>1?`Firmalar: ${x.parties.map(n=>esc(n)).join(', ')}`:'',it.note?`Not: ${esc(it.note)}`:''].filter(Boolean);if(bits.length)info+=`<div class="rs-note">${bits.join(' · ')}</div>`;}
 const keep=x.mode==='mevcut'||x.mode==='none',main=x.mode==='move'?`<button type="button" class="btn primary small" data-action="msg-apply" ${fields}>${icon('check')}Tarihi değiştir</button>`
  :x.mode==='cancel'?`<button type="button" class="btn danger small" data-action="msg-apply" ${fields}>${icon('trash')}Panodan sil</button>`
  :keep?`<button type="button" class="btn primary small" data-action="msg-apply" ${fields}>${icon('check')}Tamam, kapat</button>`
  :x.go?`<button type="button" class="btn primary small" data-action="msg-apply" ${fields}>${icon('plus')}${x.res.reg?'Panoya ekle':'Plaka kaydıyla ekle'}</button>`:'';
 const acts=`<div class="rs-acts">${main}${x.mode==='add'?`<button type="button" class="btn small" data-action="msg-form" ${fields}>${icon('doc')}Formda aç</button>`:''}${x.implied?`<button type="button" class="btn small" data-action="msg-addnew" ${fields} title="Panodaki kaydı taşımaz; yeni bir geliş açar">${icon('plus')}Yeni geliş olarak ekle</button>`:''}${keep?'':`<button type="button" class="btn text small" data-action="msg-skip" ${fields}>${icon('close')}Atla</button>`}</div>`;
 const dateBox=x.mode==='cancel'||keep&&x.mode==='none'?'':`<label class="msg-date">Tarih<input type="date" data-msgdate="${rid}.${i}" value="${esc(x.date)}"></label>`;
 return `<div class="msg-item"><div class="msg-plate">${plateHTML(x.plate||'—','sm')}${badge}</div><div class="msg-what">${info}${acts}</div>${dateBox}</div>`;}
function wmCardHTML(row){const items=row.ai?.items||[],rid=esc(row.id),cust=waCustomer(row),who=msgWho(row),mail=isMail(row);
 const kind=mail?'Mail':row.ai?.image?(row.local&&!who?'Yapıştırılan liste (resim)':'WhatsApp · fotoğraftaki liste'):row.local?'Yapıştırılan mesaj':'WhatsApp';
 const head=`<div class="rs-src${mail?' is-mail':''}">${icon(mail?'mail':'wa')}<span>${mail?'<b class="msg-mail-tag">Mail</b>':kind}${who?' · '+esc(who):''}${cust?' · <b>'+esc(cust)+'</b>':''} · ${esc(tsText(row.created_at))}</span></div>${row.thumb?`<a class="msg-thumb" href="${esc(row.thumb)}" target="_blank" rel="noopener" title="Fotoğrafı büyük aç"><img src="${esc(row.thumb)}" alt="Gönderilen liste"></a>`:''}`;
 const text=`<details class="msg-text"><summary>“${esc(String(row.body||'').replace(/\s+/g,' ').slice(0,110))}${String(row.body||'').length>110?'…':''}”</summary><pre>${esc(row.body||'')}</pre></details>`;
 let body='';const bulk=items.filter((_,i)=>!row.applied?.[i]&&wmItem(row,i).bulk).length;
 if(row.status==='okunuyor'){const stale=Date.now()-Date.parse(row.created_at||0)>WM_STALE_MS;body=`<div class="rs-status uzakta">${stale?'Sunucu mesajı okuyamadı gibi görünüyor':'Sunucuda yapay zekâyla okunuyor…'}</div>${stale&&!mail?`<div class="rs-acts"><button type="button" class="btn small" data-action="msg-reread" data-row="${rid}">${icon('refresh')}Yeniden oku</button></div>`:''}`;}
 else if(row.status==='hata')body=`<div class="rs-match bad">${icon('info')}<span>${esc(row.note||'Yapay zekâ mesajı okuyamadı')}. ${mail?'Mail okuma betiği bir sonraki çalışmada yeniden dener.':'Biraz sonra <b>Yeniden oku</b>\'ya basın.'}</span></div>${mail?'':`<div class="rs-acts"><button type="button" class="btn primary small" data-action="msg-reread" data-row="${rid}">${icon('refresh')}Yeniden oku</button></div>`}`;
 else{const nc=items.map((_,i)=>i).filter(i=>wmItem(row,i).fac==='gelmeyecek');body=items.map((_,i)=>nc.includes(i)?'':wmItemHTML(row,i)).join('');if(nc.length)body+=`<details class="msg-nocome" data-row="${rid}" ${wmsg.noOpen?.has(row.id)?'open':''}><summary>${icon('info')}<b>Tesise gelmeyecek (${nc.length})</b> · beyannamede tesis kodu yok; yanlışsa buradan tek tek ekleyin</summary>${nc.map(i=>wmItemHTML(row,i)).join('')}</details>`;if(mail&&mailDecls(row).length)body+=`<div class="rs-note">Beyanname: <b>${mailDecls(row).map(esc).join(', ')}</b></div>`;if(row.ai?.problem)body+=`<div class="rs-note">Yapay zekâ: ${esc(row.ai.problem)}</div>`;}
 const foot=row.status==='bekliyor'?`<div class="rs-acts msg-foot">${bulk>1?`<button type="button" class="btn primary small" data-action="msg-all" data-row="${rid}">${icon('check')}Hepsini uygula (${bulk})</button>`:''}<button type="button" class="btn text small" data-action="msg-dismiss" data-row="${rid}" title="Mesajı işlem yapmadan listeden kaldırır">${icon('close')}Mesajı kapat</button></div>`:`<div class="rs-acts msg-foot"><button type="button" class="btn text small" data-action="msg-dismiss" data-row="${rid}">${icon('close')}Mesajı kapat</button></div>`;
 return `<article class="msg-card" id="msg-${rid}">${head}${text}${body}${foot}</article>`;}
function wmListHTML(){const rows=wmAll().filter(r=>r.status!=='yoksayildi'&&!wmDone(r));
 return rows.length?`<p class="rs-day rs-wa-head">${icon('wa')}<b>${rows.some(isMail)?'Gelen mesajlar (WhatsApp · Mail)':'WhatsApp mesajları'}</b> · hiçbir araç siz onaylamadan eklenmez, taşınmaz ya da silinmez.</p>${rows.map(wmCardHTML).join('')}`:'';}
function wmBoxHTML(){return ai.state==='none'?'':`<details class="msg-paste"><summary>${icon('doc')}<b>Mesajdan araç ekle</b> · müşterinin yazdığı listeyi yapıştırın</summary><textarea id="msg-text" rows="5" maxlength="6000" placeholder="Örn: Yarın şu araçlar gelecek: 34 ABC 123 / PB 5678 CD, CB 1234 AB. Perşembedeki 06 KL 4567 iptal.">${esc(wmsg.text)}</textarea><div class="rs-acts"><button type="button" class="btn primary small" data-action="msg-read">${icon('refresh')}Yapay zekâyla oku</button></div></details>`;}
function wmRefresh(){const l=document.getElementById('msg-list');if(l)l.innerHTML=wmListHTML();waBadge();onlineUI();if(chat.open)chatRender();}
/* Mesaj metnini Gemini'ye okutur (ruhsat-oku, mesaj modu). Sonuç: {data} · {none:true} kurulu değil · {err:'neden'} */
async function wmAi(text,onPhase=()=>{},chatMode=false,imgMode='liste'){if(ai.state==='none'||!client?.functions)return {none:true};let refreshed=false,last='',detail='';
 /* text bir dosyaysa (liste ekran görüntüsü) fotoğraf "liste" modunda okunur: ruhsat-oku içindeki yazı mesaj gibi okunur */
 const img=text&&typeof text==='object'?text:null;
 for(let i=1;i<=3;i++){let st=0,body=null;
  try{const {data,error}=await client.functions.invoke('ruhsat-oku',img?{body:img,headers:{'Content-Type':img.type||'image/jpeg','x-pcs-mode':imgMode,'x-pcs-today':TODAY},timeout:150000}:{body:JSON.stringify(chatMode?{text,today:TODAY,chat:true,context:chatContext(),...chatPast()}:{text,today:TODAY}),headers:{'Content-Type':'application/json'},timeout:chatMode?50000:150000});
   if(!error&&Array.isArray(data?.items)){ai.state='on';return {data};}
   /* liste modunu bilmeyen eski sürüm fotoğrafı ruhsat gibi okur ve "vehicles" döndürür */
   if(!error&&img&&Array.isArray(data?.vehicles))return {err:'ruhsat-oku fonksiyonunun güncel hali Supabase’e yüklenmemiş (supabase/GEMINI.md)'};
   if(error){st=error.context?.status||0;if(typeof error.context?.json==='function')body=await error.context.json().catch(()=>null);}}
  catch(_){st=0;}
  last=body?.reason||AI_REASON[st]||(st?'sunucu hatası '+st:AI_REASON[0]);detail=aiDetail(body?.detail);
  /* ruhsat-oku fonksiyonunun mesaj modundan önceki sürümü hâlâ yüklüyse mesajı "dosya türü" diye reddeder */
  if(st===400&&/Desteklenmeyen dosya/.test(body?.error||''))last='ruhsat-oku fonksiyonunun güncel hali Supabase’e yüklenmemiş (supabase/GEMINI.md)';
  if(st===404||st===501){ai.state='none';return {none:true};}
  if(st===401&&!refreshed){refreshed=true;try{await client.auth.refreshSession();}catch(_){}i--;continue;}
  /* sohbet: cevap bekleyen kişi dakikalarca beklemesin; sunucu en çok ~40 sn dener, zaman aşımında tekrar denenmez, en çok 2 deneme */
  if(chatMode&&st===0){last='yapay zekâ zamanında cevap vermedi';break;}
  if(body?.fatal||!(st===429||st>=500||st===0)||i===(chatMode?2:3))break;
  await aiCountdown(Math.min(40,st===429?Math.max(5,+body?.retry_after||15):8)*1000,n=>onPhase(`${n} sn sonra yeniden denenecek`));}
 return {err:last,detail};}
async function wmReadPaste(b){if(!canEdit()||wmsg.reading)return;const ta=document.getElementById('msg-text'),text=String(ta?.value||'').trim();wmsg.text=text;
 if(text.length<6){toast('Önce müşterinin mesajını yapıştırın.',true);return;}
 wmsg.reading=true;const label=b.innerHTML;b.disabled=true;b.textContent='Okunuyor…';
 try{const r=await wmAi(text,t=>{b.textContent=t;});
  if(r.none){toast('Yapay zekâ kurulu değil (kurulum: supabase/GEMINI.md).',true);return;}
  if(r.err){toast('Mesaj okunamadı: '+r.err,true);return;}
  const d=r.data;if(!d.items.length){toast('Mesajda araç bulunamadı'+(d.problem?': '+String(d.problem).replace(/[.\s]+$/,''):'.'),true);return;}
  wmsg.local.push({id:'lokal-'+(++wmsg.seq),local:true,from_number:'',sender_name:'',body:text,status:'bekliyor',applied:{},created_at:new Date().toISOString(),ai:{items:d.items,customer:d.customer||'',problem:d.problem||'',model:d.model||''}});
  wmsg.text='';if(ta)ta.value='';wmRefresh();document.getElementById('msg-list')?.scrollIntoView({block:'nearest',behavior:'smooth'});}
 finally{wmsg.reading=false;b.disabled=false;b.innerHTML=label;}}
async function wmReread(row){if(!canEdit()||wmsg.reading||row.local)return;wmsg.reading=true;
 try{const r=await wmAi(row.body);if(!r.data){toast(r.none?'Yapay zekâ kurulu değil.':'Mesaj okunamadı: '+r.err,true);return;}
  const d=r.data,ai2={items:d.items,customer:d.customer||'',problem:d.problem||'',model:d.model||''};
  const patch=d.items.length?{status:'bekliyor',note:'',ai:ai2,applied:{}}:{status:'yoksayildi',note:('Araç bulunamadı'+(d.problem?' · '+d.problem:'')).slice(0,300),ai:ai2};
  const {error}=await client.from(MSG_TABLE).update(patch).eq('id',row.id).select('id');if(error)throw error;
  Object.assign(row,patch);if(patch.status==='yoksayildi'){wmsg.rows=wmsg.rows.filter(x=>x!==row);toast('Mesajda araç bulunamadı.',true);}}
 catch(e){toast('Mesaj kaydı güncellenemedi: '+friendly(e),true);}
 finally{wmsg.reading=false;wmRefresh();}}
async function wmDismiss(row){if(!canEdit())return;
 if(!row.local){try{const {error}=await client.from(MSG_TABLE).update({status:'yoksayildi',handled_by:account?.id||null,handled_at:new Date().toISOString()}).eq('id',row.id).select('id');if(error)throw error;}catch(e){toast('Mesaj kaydı güncellenemedi: '+friendly(e),true);return;}}
 wmsg.rows=wmsg.rows.filter(x=>x!==row);wmsg.local=wmsg.local.filter(x=>x!==row);wmRefresh();}
function wmSync(rows){const before=wmPending(),old=new Map(wmsg.rows.map(r=>[r.id,r]));
 wmsg.rows=rows.map(r=>{const o=old.get(r.id);return o&&o.updated_at===r.updated_at?o:r;});wmRefresh();
 const after=wmPending();if(after>before&&!document.getElementById('ruhsat-box'))toast(`WhatsApp'tan gelen ${after} mesaj onayınızı bekliyor. "Ruhsattan ekle"ye bakın.`);}
async function wmLoad(){if(VIEW_TOKEN||!account||role!=='editor'||wmsg.ready===false||wmsg.loading)return;wmsg.loading=true;wmsg.loadedAt=Date.now();
 try{const {data,error}=await client.from(MSG_TABLE).select('*').in('status',['okunuyor','bekliyor','hata']).order('created_at').limit(100);
  if(error){if(/PGRST205|42P01/.test(error.code||'')||/does not exist|schema cache/i.test(error.message||''))wmsg.ready=false;return;}
  if(!wmsg.ready){wmsg.ready=true;wmStart();}wmSync(data||[]);}
 catch(_){}finally{wmsg.loading=false;}}
/* ayrı anlık bildirim kanalı: tablo yoksa ana kanal bozulmasın diye yalnızca tablo varken açılır */
function wmStart(){if(wmsg.channel||typeof client.channel!=='function')return;
 try{wmsg.channel=client.channel('pcs-mesaj').on('postgres_changes',{event:'*',schema:'public',table:MSG_TABLE},()=>{clearTimeout(wmsg.timer);wmsg.timer=setTimeout(wmLoad,400);});wmsg.channel.subscribe();}catch(_){wmsg.channel=null;}}
function wmStop(){clearTimeout(wmsg.timer);if(wmsg.channel){try{client.removeChannel(wmsg.channel);}catch(_){}wmsg.channel=null;}Object.assign(wmsg,{ready:null,loadedAt:0,rows:[],local:[],dates:{},force:{},returnKey:''});}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action^="msg-"]');if(!b||b.disabled)return;const a=b.dataset.action;
 if(a==='msg-read')return wmReadPaste(b);
 const row=wmRow(b.dataset.row);if(!row)return;const i=+b.dataset.i;
 if(a==='msg-all')return wmApplyAll(row);
 if(a==='msg-dismiss')return wmDismiss(row);
 if(a==='msg-reread')return wmReread(row);
 if(a==='msg-form')return wmForm(row,i);
 if(a==='msg-addnew'){wmsg.force[row.id+'.'+i]=true;return wmRefresh();}
 if(a==='msg-skip'){await wmMark(row,i,{r:'atlandi'});return wmRefresh();}
 if(a==='msg-apply'){const x=wmItem(row,i);
  if(x.mode==='cancel'&&!window.confirm(`${x.plate} için panodaki ${fmt(x.target.date)} gelişi silinsin mi?`))return;
  const r=await wmApply(row,i);wmRefresh();
  if(r&&r.r==='eklendi')toast(`${r.plate} · ${fmt(r.date)} gününe eklendi.`);else if(r&&r.r==='tasindi')toast(`${r.plate} ${fmt(r.date)} gününe taşındı.`);else if(r&&r.r==='silindi')toast(`${r.plate} panodan silindi.`);}});
document.addEventListener('change',e=>{const k=e.target.dataset?.msgdate;if(!k||!e.target.value)return;wmsg.dates[k]=e.target.value;wmRefresh();});

/* Sohbet balonu (sayfanın sağ altı): ofis kendi cümlesini buraya yazar ("yarın 34 ABC 123 / PB 5678 CD gelecek, CB 1234 AB
   cuma gününe ertelendi"), Gemini okur ve hazır olanları panoya kendisi işler. Müşteri WhatsApp mesajlarından farkı:
   bunu yazan düzenleyicinin kendisidir, o yüzden ayrıca onay istenmez. Yine de şunlar sorulmadan yapılmaz: silme (iptal),
   plakası kayıtlarda olmayan ya da kayıtlara benzetilerek bulunan araç, müşterisi bilinmeyen araç. Yapılanlar sohbette
   yazar; son işlem Ctrl+Z ile geri alınır. Mesaj okuma ve araç işleme kuralları WhatsApp mesajlarıyla aynıdır (wm*). */
const chat={open:false,msgs:[],rows:[],seq:0,busy:false,built:false,undo:[]};
/* sohbette tarih sorulurken sunulan günler: bugün ve sonraki iş günü (Pazar atlanır) */
const chatDay=n=>{const d=weekday(TODAY)===0?addDays(TODAY,1):TODAY;return n?nextWorkday(d):d;};
const chatShown=()=>!!account&&role==='editor'&&!VIEW_TOKEN&&!GUARD_ACCT&&!inGuard()&&ui.page!=='saha';
const CHAT_EX=['Yarın 34 ABC 123 / PB 5678 CD ve CB 1234 AB gelecek','CB 1234 AB cuma gününe ertelendi','24. sıradaki aracın müşterisini ETL LOJ yap','Bugün kaç araç tesiste?'];
function chatBuild(){if(chat.built)return;chat.built=true;const d=document.createElement('div');d.id='chat-root';
 d.innerHTML=`<button type="button" id="chat-fab" class="chat-fab" data-action="chat-toggle" aria-label="Sohbet: yazarak araç ekle" aria-expanded="false">${icon('chat','ic-chat')}${icon('close','ic-x')}<b class="chat-dot" hidden></b></button>
<section id="chat-panel" class="chat-panel" role="dialog" aria-label="Pano asistanı" hidden><header class="chat-head"><span class="chat-ava" aria-hidden="true">AI</span><div><b>Pano asistanı</b><small>Yazın; ekler, düzeltir, sorularınızı yanıtlar</small></div><button type="button" class="icon-btn" data-action="chat-toggle" aria-label="Sohbeti kapat">${icon('close')}</button></header><div id="chat-pend"></div><div id="chat-log" class="chat-log" aria-live="polite"></div><form id="chat-form" class="chat-form" autocomplete="off"><button type="button" class="chat-attach" data-action="chat-attach" aria-label="Liste fotoğrafı ya da ekran görüntüsü ekle" title="Müşterinin gönderdiği listenin fotoğrafını ekleyin (ya da kutuya yapıştırın)">${icon('clip')}</button><input type="file" id="chat-file" accept="image/*" multiple hidden><textarea id="chat-input" rows="1" maxlength="6000" placeholder="Örn: yarın 34 ABC 123 gelecek" aria-label="Mesajınız"></textarea><button type="submit" class="chat-send" aria-label="Gönder">${icon('send')}</button></form></section>`;
 document.body.appendChild(d);}
function chatSummary(row){if(row.ai.image)return `Fotoğraftan ${row.ai.items.length} araç okudum. Fotoğraftan okuduğum için hiçbirini kendiliğinden işlemedim; kontrol edip onaylayın:`;
 const n=row.ai.items.length,done=Object.values(row.applied||{}).filter(a=>a.r==='eklendi'||a.r==='tasindi'||a.r==='silindi').length,wait=row.ai.items.filter((_,i)=>!row.applied?.[i]).length;
 return `${n} araç anladım${done?`; ${done} tanesini panoya işledim`:''}${wait?`. ${wait} tanesi için onayınız gerekiyor:`:'. Hepsi tamam ✓'}`;}
function chatMsgHTML(m){if(m.who==='me')return `<div class="chat-msg me"><div class="chat-bub">${m.img?`<img class="chat-img" src="${esc(m.img)}" alt="Gönderilen fotoğraf">`:esc(m.text)}</div></div>`;
 let body;if(m.typing)body=`<div class="chat-typing" aria-label="Okunuyor"><i></i><i></i><i></i></div>${m.phase?`<small>${esc(m.phase)}</small>`:''}`;
 else if(m.rowId){const row=chat.rows.find(r=>r.id===m.rowId);
  const ask=row?.ask?`<p><b>Mesajda tarih yok.</b> Bu ${row.ai.items.length} aracı hangi güne yazayım?</p><div class="chat-chips chat-days"><button type="button" class="chat-chip" data-action="chat-day" data-row="${esc(row.id)}" data-d="${chatDay(0)}">Bugün · ${esc(fmt(chatDay(0)))}</button><button type="button" class="chat-chip" data-action="chat-day" data-row="${esc(row.id)}" data-d="${chatDay(1)}">Yarın · ${esc(fmt(chatDay(1)))}</button></div>`:'';
  const pend=row&&!row.ask?row.ai.items.filter((_,i)=>!row.applied?.[i]&&wmItem(row,i).go).length:0;
  body=row?`<p>${esc(chatSummary(row))}</p>${ask}${row.ai.items.map((_,i)=>wmItemHTML(row,i)).join('')}${pend>1?`<div class="rs-acts"><button type="button" class="btn primary small" data-action="msg-all" data-row="${esc(row.id)}">${icon('check')}Hepsini uygula (${pend})</button></div>`:''}${row.ai.problem?`<div class="rs-note">${esc(row.ai.problem)}</div>`:''}`:'';}
 else if(m.html)body=m.html+(m.plan&&!m.plan.done?`<div class="rs-acts"><button type="button" class="btn primary small" data-action="chat-plan" data-k="${m.id}">${icon('check')}Uygula (${m.plan.jobs.length} araç)</button><button type="button" class="btn text small" data-action="chat-plan-no" data-k="${m.id}">Vazgeç</button></div>`:'')+(m.del&&!m.del.done?`<div class="rs-acts"><button type="button" class="btn danger small" data-action="chat-del" data-k="${m.id}">${icon('trash')}Sil (${m.del.ids.length} araç)</button><button type="button" class="btn text small" data-action="chat-del-no" data-k="${m.id}">Vazgeç</button></div>`:'');
 else if(m.answer)body=`<p class="chat-answer">${esc(m.text).replace(/\n/g,'<br>')}</p>`;
 else body=`<p>${esc(m.text)}</p>`;
 return `<div class="chat-msg ai"><span class="chat-ava sm" aria-hidden="true">AI</span><div class="chat-bub${m.error?' err':''}">${body}</div></div>`;}
function chatRender(){const log=document.getElementById('chat-log');if(!log)return;
 const hello=`<div class="chat-msg ai"><span class="chat-ava sm" aria-hidden="true">AI</span><div class="chat-bub"><p>Merhaba! Gelecek, ertelenen ya da iptal edilen araçları yazın; kayıtları düzeltin ya da silin (“24. sıradaki aracın müşterisini ... yap”, “CB 1234 AB tesiste”, “CB 1234 AB kaydını sil”) panodaki her şeyi sorun (“bugün kaç araç tesiste?”, “BULTRANS’ın beyanname numaraları ne?”) ya da geçmişi (“Kasım’da BULTRANS kaç araç getirdi?”, “34 ABC 123 kaç kez geldi?”). Müşterinin gönderdiği listenin ekran görüntüsünü de (📎 ile ya da kutuya yapıştırarak) okurum. Yazdıklarınızı panoya işlerim; silme, toplu değişiklik ve emin olamadıklarımı size sorarım.</p><div class="chat-chips">${CHAT_EX.map(t=>`<button type="button" class="chat-chip" data-action="chat-ex" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div></div></div>`;
 const stick=chat.busy||log.scrollHeight-log.scrollTop-log.clientHeight<80;log.innerHTML=hello+chat.msgs.map(chatMsgHTML).join('');if(stick)log.scrollTop=log.scrollHeight;
 /* gün sorusu cevabın en üstündedir; uzun listede kaybolmasın diye cevabın başına kaydırılır */
 const lastM=chat.msgs[chat.msgs.length-1],qa=lastM?.rowId&&chat.rows.find(r=>r.id===lastM.rowId)?.ask?log.querySelector('.chat-msg.ai:last-child'):null;
 if(qa)log.scrollTop+=qa.getBoundingClientRect().top-log.getBoundingClientRect().top-8;
 const n=wmPending(),pend=document.getElementById('chat-pend');if(pend)pend.innerHTML=n?`<button type="button" class="chat-pend" data-action="ruhsat-open">${icon('wa')}<span>WhatsApp'tan gelen <b>${n}</b> mesaj onayınızı bekliyor</span><em>Aç →</em></button>`:'';
 const dot=document.querySelector('#chat-fab .chat-dot');if(dot){dot.hidden=!n||chat.open;dot.textContent=n||'';}onlineUI();}
function chatApply(){const p=document.getElementById('chat-panel'),f=document.getElementById('chat-fab');if(p)p.hidden=!chat.open;if(f){f.setAttribute('aria-expanded',String(chat.open));f.classList.toggle('open',chat.open);}}
function chatToggle(){chat.open=!chat.open;chatApply();if(chat.open){chatRender();setTimeout(()=>document.getElementById('chat-input')?.focus(),50);}}
/* sayfa her çizildiğinde: düzenleyiciye açık ekranlarda balon görünür; saha, güvenlik ve görüntüleyici ekranlarında gizlenir */
function chatSync(){const show=chatShown();if(show)chatBuild();const r=document.getElementById('chat-root');if(!r)return;r.hidden=!show;
 if(!show&&chat.open){chat.open=false;chatApply();}else if(show&&chat.open)chatRender();else if(show)chatDot();}
function chatDot(){const n=wmPending(),dot=document.querySelector('#chat-fab .chat-dot');if(dot){dot.hidden=!n||chat.open;dot.textContent=n||'';}}
function chatGrow(){const i=document.getElementById('chat-input');if(!i)return;i.style.height='auto';i.style.height=Math.min(120,i.scrollHeight)+'px';}
/* hazır ekleme ve taşımalar kendiliğinden işlenir; panoda zaten olanlar kapatılır. Silme ve emin olunamayanlar bekler. */
async function chatAuto(row){if(row.ai?.image)return; /* fotoğraftan okunanlar kendiliğinden işlenmez */
 for(let i=0;i<row.ai.items.length;i++){const x=wmItem(row,i);if(row.applied?.[i]||!(x.ready||x.mode==='mevcut'||x.mode==='none'))continue;if(!(await wmApply(row,i)))break;chatRender();}}
/* ---- sohbetle sorgu: Gemini yalnızca ne sorulduğunu çıkarır; sayım ve liste burada, pano verisinden hesaplanır
   (pano kayıtları Google'a gönderilmez) ---- */
const CQ_ST={onsite:'tesiste',waiting:'gelecek',t1:'T1 yazıldı',done:'tamamlanan',open:'bitmemiş'};
const cqHit=(v,st)=>st==='onsite'?(v.onsite&&!v.done):st==='waiting'?(!v.onsite&&!v.done):st==='t1'?!!v.t1:st==='done'?!!v.done:st==='open'?!v.done:true;
const cqState=v=>v.done?'Bitti':v.onsite&&v.t1?'Tesiste · T1':v.onsite?'Tesiste':v.t1?'T1 yazıldı':'Gelecek';
const cqCust=(v,c)=>!c||norm(v.customer||'').includes(norm(c));
function chatQuery(q){const day=q.date||chatDay(0),scope=q.plate?'Son kayıtlar':q.week?`${ui.week}. hafta`:fmt(day,{day:'numeric',month:'long'});
 const base=(q.plate?state.visits.filter(v=>compactPlate(v.plate).includes(q.plate)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8):q.week?weekVisits():state.visits.filter(v=>v.date===day)).filter(v=>cqCust(v,q.customer));
 const rows=base.filter(v=>cqHit(v,q.status)),what=[q.customer,q.status?CQ_ST[q.status]:'',q.plate?fmtCompactPlate(q.plate):''].filter(Boolean).join(' · '),head=`<b>${esc(scope)}${what?' · '+esc(what):''}</b>`;
 if(q.kind==='summary'){const n=f=>base.filter(f).length;
  return `<p>${head}</p><div class="chat-sum"><span><b>${base.length}</b>Toplam</span><span><b>${n(v=>cqHit(v,'onsite'))}</b>Tesiste</span><span><b>${n(v=>cqHit(v,'waiting'))}</b>Gelecek</span><span><b>${n(v=>v.t1&&!v.done)}</b>T1 yazıldı</span><span><b>${n(v=>v.done)}</b>Biten</span></div>`;}
 const list=q.kind==='list'&&rows.length?rows.slice(0,12).map(v=>`<button type="button" class="chat-row" data-action="chat-go" data-id="${esc(v.id)}">${plateHTML(v.plate,'sm',v.carrier)}<span>${esc(v.customer||'Müşterisiz')}${q.week||q.plate?' · '+esc(fmt(v.date,{day:'numeric',month:'short'})):''}</span><i>${esc(cqState(v))}</i></button>`).join('')+(rows.length>12?`<small>… ve ${rows.length-12} araç daha</small>`:''):'';
 return `<p>${head}: <b>${rows.length}</b> araç</p>${list}`;}
/* ---- sohbetle rapor: Gemini yalnızca süzgeci çıkarır (tarih aralığı, müşteri, plaka, gruplama); sayımlar burada, bütün
   kayıtlardan hesaplanır (geçmiş kayıtlar Google'a gönderilmez) ---- */
const crDay=d=>fmt(d,{day:'2-digit',month:'2-digit',year:'numeric'});
const crMonthName=m=>`${MONTHS_TR[+m.slice(5,7)-1]} ${m.slice(0,4)}`;
/* aralık tam bir takvim ayıysa "2026-08" */
const crFullMonth=(from,to)=>from&&to&&from.slice(0,7)===to.slice(0,7)&&from.slice(8)==='01'&&addDays(to,1).slice(8)==='01'?from.slice(0,7):'';
function crRange(q){const m=crFullMonth(q.from,q.to);if(m)return crMonthName(m);
 if(q.from&&q.to)return q.from===q.to?crDay(q.from):`${crDay(q.from)} – ${crDay(q.to)}`;
 return q.from?`${crDay(q.from)} – bugün`:q.to?`İlk kayıt – ${crDay(q.to)}`:'Tüm kayıtlar';}
function crSum(rows){const s={n:rows.length,came:0,load:0,weighed:0,tot:{}},stays=[];
 for(const v of rows){if(v.onsite||v.onsite_at||v.done)s.came++;const m=stayMinutes(v);if(m!=null)stays.push(m);
  const y=yukOf(v);if(y&&y.yuk!=null&&y.yuk>=0){s.load+=y.yuk;s.weighed++;}
  const f=feeOf(v);if(f&&f.amount>0)s.tot[f.cur]=Math.round(((s.tot[f.cur]||0)+f.amount)*100)/100;}
 s.avg=stays.length?Math.round(stays.reduce((a,b)=>a+b,0)/stays.length):null;s.max=stays.length?Math.max(...stays):null;
 s.fee=feeTotals(s.tot,FEE_CUR.map(x=>x[0]).filter(c=>s.tot[c]));if(s.fee==='—')s.fee='';return s;}
const CR_GROUP={customer:[v=>v.customer||'Müşterisiz'],carrier:[v=>v.carrier||'Nakliyecisiz'],month:[v=>v.date.slice(0,7),crMonthName],day:[v=>v.date,crDay],
 plate:[v=>compactPlate(splitPlate(v.plate)[0]||v.plate),c=>fmtCompactPlate(c)]};
/* sıralama ölçütü; ücrette para birimleri toplanmaz, sırayla (EUR, USD, ...) karşılaştırılır */
const crCmp={count:(a,b)=>b.s.n-a.s.n,stay:(a,b)=>(b.s.avg??-1)-(a.s.avg??-1),load:(a,b)=>b.s.load-a.s.load,
 fee:(a,b)=>{for(const [c] of FEE_CUR){const d=(b.s.tot[c]||0)-(a.s.tot[c]||0);if(d)return d;}return 0;}};
function crGroups(q,rows){const [key,label=k=>k]=CR_GROUP[q.group],map=new Map(),time=q.group==='month'||q.group==='day';
 for(const v of rows){const k=key(v);if(!map.has(k))map.set(k,[]);map.get(k).push(v);}
 const list=[...map].map(([k,l])=>({key:k,name:label(k),s:crSum(l)}));
 list.sort(time?(a,b)=>a.key.localeCompare(b.key):(a,b)=>(crCmp[q.sort]||crCmp.count)(a,b)||b.s.n-a.s.n||a.name.localeCompare(b.name,'tr'));
 const shown=time?list.slice(-12):list.slice(0,12),rest=list.length-shown.length;
 return shown.map(g=>`<div class="chat-grp"><div><span>${esc(g.name)}</span><b>${g.s.n} araç</b></div><small>${esc([g.s.avg!=null?'ort. '+minText(g.s.avg):'',g.s.weighed?'yük '+fmtKg(g.s.load):'',g.s.fee].filter(Boolean).join(' · '))}</small></div>`).join('')+(rest?`<small>${time?`Daha eski ${rest} satır gösterilmedi.`:`… ve ${rest} tane daha`}</small>`:'');}
function chatReport(q){const rows=state.visits.filter(v=>(!q.from||v.date>=q.from)&&(!q.to||v.date<=q.to)&&cqCust(v,q.customer)&&(!q.plate||compactPlate(v.plate).includes(q.plate))&&(!q.carrier||norm(v.carrier||'').includes(norm(q.carrier))));
 const who=[q.customer,q.plate?fmtCompactPlate(q.plate):'',q.carrier].filter(Boolean).join(' · '),head=`<p class="chat-rep-head">${esc(crRange(q)+(who?' · '+who:''))}</p>`;
 if(!rows.length)return head+'<p>Bu aralıkta kayıt yok.</p>';
 const s=crSum(rows),kv=(l,x)=>`<div class="chat-kv"><span>${l}</span><b>${esc(x)}</b></div>`;
 const total=kv('Araç',String(s.n))+(s.came<s.n?kv('Tesise gelen',String(s.came)):'')+(s.avg!=null?kv('Ortalama kalma',minText(s.avg))+kv('En uzun kalma',minText(s.max)):'')+(s.weighed?kv('Toplam yük',`${fmtKg(s.load)} (${s.weighed} tartım)`):'')+(s.fee?kv('Ücret',s.fee):'');
 const visits=q.plate&&!q.group?rows.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8).map(v=>`<button type="button" class="chat-row" data-action="chat-go" data-id="${esc(v.id)}">${plateHTML(v.plate,'sm',v.carrier)}<span>${esc(v.customer||'Müşterisiz')} · ${esc(fmt(v.date,{day:'numeric',month:'short',year:'numeric'}))}</span><i>${esc(cqState(v))}</i></button>`).join(''):'';
 const month=crFullMonth(q.from,q.to),xlText=month&&!who?`${crMonthName(month)} için Excel hazırla`:'';
 const xl=xlText?`<div class="chat-chips"><button type="button" class="chat-chip" data-action="chat-say" data-t="${esc(xlText)}">${esc(xlText)}</button></div>`:'';
 return head+(q.group?crGroups(q,rows)+kv('Toplam',`${s.n} araç`):total)+visits+xl;}
/* devam soruları ("peki Ekim'de?") için son mesajlar yapay zekâya gider: kullanıcının yazdıkları ve cevapların kısa hali */
const chatPlain=h=>new DOMParser().parseFromString(String(h||'').replace(/<\/(p|div|span|i|button|small)>/g,'</$1> '),'text/html').body.textContent;
const chatReportHist=q=>'rapor: '+(Object.entries(q).filter(([,x])=>x).map(([k,x])=>`${k}=${x}`).join(', ')||'tüm kayıtlar');
function chatHistory(){let now=chat.msgs.length-1;while(now>0&&chat.msgs[now].who!=='me')now--;   // şu an cevaplanan mesajdan öncekiler
 return chat.msgs.slice(0,Math.max(0,now)).filter(m=>!m.typing).map(m=>{const row=m.rowId&&chat.rows.find(r=>r.id===m.rowId);
  const t=m.who==='me'?(m.img?'[fotoğraf]':m.text):m.hist||(row?chatSummary(row):m.text||chatPlain(m.html));
  return {role:m.who==='me'?'user':'assistant',text:String(t||'').replace(/\s+/g,' ').trim().slice(0,300)};}).filter(h=>h.text).slice(-8);}
const chatPast=()=>{const history=chatHistory();return history.length?{history}:{};};
/* ---- sohbetle düzeltme: kaydı bul, değişiklikleri araç başına tek işlemde uygula ---- */
const FE_TR={customer:'Müşteri',declaration:'Beyanname',carrier:'Nakliyeci',note:'Not',note_add:'Not',plate:'Plaka',registration:'Ruhsat',time:'Saat',date:'Tarih',onsite:'Tesiste',t1:'T1 yazıldı',done:'İşlemler bitti'};
const ceKey=f=>f==='note_add'?'note':f==='date'?'date':f;
function ceCustomer(name){const names=[...new Set([...state.registry,...state.visits].map(r=>r.customer).filter(Boolean))],n=norm(name),exact=names.find(x=>norm(x)===n);if(exact)return exact;
 const hit=n.length>=4?names.filter(x=>norm(x).includes(n)||n.includes(norm(x))):[];return hit.length===1?hit[0]:String(name).toLocaleUpperCase('tr-TR');}
function ceValue(cur,f,val){switch(f){case 'customer':return ceCustomer(val);case 'plate':return plateText(val);case 'registration':return kgText(val);
  case 'note_add':return cur.note?`${cur.note} · ${val}`:val;case 'date':return weekday(val)===0?addDays(val,1):val;case 'onsite':case 't1':case 'done':return val==='true';default:return val;}}
const ceShow=(f,x)=>f==='onsite'||f==='t1'||f==='done'?(x?'evet':'hayır'):f==='date'?fmt(x):(x===''||x==null?'boş':String(x));
function ceTargets(e){const day=e.date||(ui.day!=='all'?ui.day:defaultDate());
 if(e.selected){const v=state.visits.find(x=>x.id===(panelId||ui.selected));return v?{rows:[v]}:{err:'Seçili araç yok; panoda bir araca tıklayın.'};}
 if(e.position){const rows=sortRows(state.visits.filter(v=>v.date===day)),v=rows[e.position-1];return v?{rows:[v]}:{err:`${fmt(day)} gününde ${e.position}. sırada araç yok (o gün ${rows.length} araç var).`};}
 if(e.plate){const p=e.plate,all=state.visits.filter(v=>{const [a,b]=splitPlate(v.plate).map(compactPlate);return a===p||b===p||compactPlate(v.plate)===p;});
  let c=e.date?all.filter(v=>v.date===e.date):all.filter(v=>!v.done&&v.date>=addDays(TODAY,-3));
  if(!c.length&&!e.date)c=all.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,1);
  if(!c.length)return {err:`${fmtCompactPlate(p)} panoda bulunamadı.`};
  if(c.length>1)c=[c.find(v=>v.date===day)||c.slice().sort((a,b)=>Math.abs(dateObj(a.date)-dateObj(TODAY))-Math.abs(dateObj(b.date)-dateObj(TODAY)))[0]];
  return {rows:[c[0]]};}
 if(e.customer){const rows=state.visits.filter(v=>v.date===day&&cqCust(v,e.customer));return rows.length?{rows,bulk:rows.length>1}:{err:`${fmt(day)} gününde “${e.customer}” müşterisinin aracı yok.`};}
 return {err:'Hangi araç olduğunu anlayamadım.'};}
/* "dorse plakasını CT 42 AMT yap": yapay zekâ tek plaka döndürürse aracın öteki plakası silinmesin. Hangisinin değişeceği
   cümledeki "dorse" / "çekici" sözcüğünden, o yoksa hangisine daha çok benzediğinden anlaşılır */
function cePlate(cur,val,said){const now=splitPlate(cur),nv=splitPlate(val);if(nv.length!==1||!now.length)return val;
 const w=clAscii(said),named=w.match(/(dorse|cekici) plaka(?:si|sini|sina|yi|yla)\b/)?.[1],dorse=/\bdorse/.test(w),cekici=/\bcekici/.test(w);
 const one=fmtCompactPlate(nv[0]),diff=p=>{const a=compactPlate(p),b=compactPlate(one);let d=Math.abs(a.length-b.length);for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])d++;return d;};
 const k=named?(named==='dorse'?1:0):dorse!==cekici?(dorse?1:0):now.length>1&&diff(now[1])<diff(now[0])?1:0;
 if(now.length<2)return k===1?`${now[0]} - ${one}`:val;
 const out=now.slice();out[k]=one;return out.join(' - ');}
function cePlan(edits,said=''){const jobs=new Map(),lines=[];let bulk=false;
 for(const e of edits){const t=ceTargets(e);if(t.err){lines.push({bad:true,text:t.err});continue;}if(t.bulk)bulk=true;
  for(const v of t.rows){const j=jobs.get(v.id)||{id:v.id,ch:[]};const prev=j.ch.filter(([f])=>f==='plate').pop()?.[1]??v.plate;
   j.ch.push([e.field,e.field==='plate'?cePlate(prev,e.value,said):e.value]);jobs.set(v.id,j);}}
 return {jobs:[...jobs.values()],lines,bulk};}
async function ceRun(plan){const out=[...plan.lines],undo=[];
 for(const j of plan.jobs){const v=state.visits.find(x=>x.id===j.id);if(!v){out.push({bad:true,text:'Kayıt bu arada silinmiş.'});continue;}
  const cur={...v},diff=[];for(const [f,val] of j.ch){const k=ceKey(f),nv=ceValue(cur,f,val);if(nv===''||nv==null||nv===cur[k])continue;diff.push([f,cur[k],nv]);cur[k]=nv;}
  if(!diff.length){out.push({text:`${v.plate}: zaten böyle, değişiklik yok.`});continue;}
  const ok=await mutate(s=>{const x=s.visits.find(y=>y.id===j.id);if(x)for(const [f,,nv] of diff)x[ceKey(f)]=nv;});
  if(ok){justChangedMap.set(j.id,Date.now());undo.push({id:j.id,ch:diff.map(([f,o,n])=>[ceKey(f),o,n])});}
  out.push(ok?{ok:true,text:`${v.plate} · ${diff.map(([f,o,n])=>`${FE_TR[f]}: ${ceShow(f,o)} → ${ceShow(f,n)}`).join('; ')}`}:{bad:true,text:`${v.plate}: kaydedilemedi.`});}
 if(undo.length){out.undoId=++chat.seq;chat.undo.push({id:out.undoId,kind:'edit',jobs:undo});if(chat.undo.length>20)chat.undo.shift();}
 return out;}
const chatUndoBtn=id=>`<div class="rs-acts"><button type="button" class="btn text small" data-action="chat-undo" data-k="${id}">Geri al</button></div>`;
const ceHTML=out=>`<p>${out.every(x=>x.bad)?'Yapamadım:':out.some(x=>x.bad)?'Kısmen yaptım:':'Düzelttim:'}</p>${out.map(x=>`<div class="rs-note${x.bad?' warn':''}">${x.bad?'⚠':'✓'} ${esc(x.text)}</div>`).join('')}${out.undoId?chatUndoBtn(out.undoId):''}`;
/* ---- sohbetle silme: hedefler düzeltmedeki gibi bulunur; silinen kayıt "Geri al" ile aynı kimlikle geri yazılır ---- */
const cdLinesHTML=(head,lines)=>`<p>${head}</p>${lines.map(x=>`<div class="rs-note${x.bad?' warn':''}">${x.bad?'⚠':'✓'} ${esc(x.text)}</div>`).join('')}`;
function cdPlan(dels){const ids=[],lines=[];
 for(const e of dels){const t=ceTargets(e);if(t.err){lines.push({bad:true,text:t.err});continue;}for(const v of t.rows)if(!ids.includes(v.id))ids.push(v.id);}
 return {ids,lines,done:false};}
function cdPlanHTML(plan){const rows=plan.ids.map(id=>state.visits.find(v=>v.id===id)).filter(Boolean);
 return `<p><b>${rows.length} araç kaydı silinecek</b> (ana plaka kaydı korunur):</p>${rows.slice(0,8).map(v=>`<div class="rs-note">${esc(v.plate)} · ${esc(v.customer||'Müşterisiz')} · ${esc(fmt(v.date,{day:'numeric',month:'short'}))}</div>`).join('')}${rows.length>8?`<div class="rs-note">… ve ${rows.length-8} araç daha</div>`:''}${plan.lines.map(x=>`<div class="rs-note warn">⚠ ${esc(x.text)}</div>`).join('')}`;}
async function cdRun(plan){const out=[...plan.lines],gone=[];
 for(const id of plan.ids){const v=state.visits.find(x=>x.id===id);if(!v){out.push({bad:true,text:'Kayıt bu arada silinmiş.'});continue;}
  const copy=structuredClone(v),ok=await mutate(s=>{s.visits=s.visits.filter(x=>x.id!==id);});
  if(ok)gone.push(copy);out.push(ok?{ok:true,text:`${v.plate} · ${fmt(v.date)} silindi`}:{bad:true,text:`${v.plate}: silinemedi.`});}
 if(gone.length){out.undoId=++chat.seq;chat.undo.push({id:out.undoId,kind:'delete',rows:gone});if(chat.undo.length>20)chat.undo.shift();}
 return `${cdLinesHTML(out.every(x=>x.bad)?'Silemedim:':out.some(x=>x.bad)?'Kısmen sildim:':'Sildim:',out)}${out.undoId?chatUndoBtn(out.undoId):''}`;}
function cePlanHTML(plan){const names=plan.jobs.slice(0,8).map(j=>{const v=state.visits.find(x=>x.id===j.id);return v?`${esc(v.plate)} · ${esc(v.customer||'Müşterisiz')}`:'';}).filter(Boolean);
 const what=[...new Set(plan.jobs.flatMap(j=>j.ch.map(([f,val])=>`${FE_TR[f]}: ${f==='onsite'||f==='t1'||f==='done'?(val==='true'?'evet':'hayır'):val}`)))].join('; ');
 return `<p><b>${plan.jobs.length} araç</b> değişecek (${esc(what)}):</p>${names.map(n=>`<div class="rs-note">${n}</div>`).join('')}${plan.jobs.length>8?`<div class="rs-note">… ve ${plan.jobs.length-8} araç daha</div>`:''}${plan.lines.map(x=>`<div class="rs-note warn">⚠ ${esc(x.text)}</div>`).join('')}`;}
/* Sohbete fotoğraf: önce ruhsat mı diye bakılır (ruhsatsa "Ruhsattan ekle" penceresinde açılır), değilse müşterinin gönderdiği
   araç listesi olarak okunur. Fotoğraftan okunanlar hiçbir zaman kendiliğinden işlenmez; kullanıcı onaylar. */
async function chatSendImage(file){const inp=document.getElementById('chat-input');if(chat.busy)return;
 if(!canEdit()){chat.msgs.push({who:'ai',error:true,text:navigator.onLine===false?'İnternet bağlantısı yok; şu an değişiklik yapılamaz.':'Şu an değişiklik yapılamıyor (yetkiniz yok ya da bir kayıt işlemi sürüyor). Biraz sonra tekrar deneyin.'});chatRender();return;}
 if(file.size>10*1024*1024){chat.msgs.push({who:'ai',error:true,text:'Fotoğraf çok büyük (en fazla 10 MB). Ekran görüntüsü almayı deneyin.'});chatRender();return;}
 chat.busy=true;const url=URL.createObjectURL(file);
 chat.msgs.push({who:'me',img:url,text:'Fotoğraf'});const typing={who:'ai',typing:true,phase:'Fotoğraf okunuyor'};chat.msgs.push(typing);chatRender();
 const out=m=>{const k=chat.msgs.indexOf(typing);if(k>=0)chat.msgs.splice(k,1);chat.msgs.push(m);};
 try{const r=await ruhsatAi(file,t=>{typing.phase=t;chatRender();});
  if(r.none)out({who:'ai',error:true,text:'Yapay zekâ kurulu değil (kurulum: supabase/GEMINI.md).'});
  else if(r.err)out({who:'ai',error:true,text:'Okuyamadım: '+r.err+'. Biraz sonra tekrar deneyin.'});
  else if(ruhsatFromAi(r.data)){
   if(ruhsatAdd([file],r.data))out({who:'ai',text:'Bu bir ruhsat fotoğrafı. “Ruhsattan ekle” penceresinde açtım; orada kontrol edip ekleyin.'});
   else out({who:'ai',error:true,text:'Bu bir ruhsat fotoğrafı ama “Ruhsattan ekle” penceresi şu an açılamadı. Açık pencereyi kapatıp fotoğrafı tekrar ekleyin.'});}
  else{typing.phase='Araç listesi olup olmadığına bakılıyor';chatRender();
   const l=await wmAi(file,t=>{typing.phase=t;chatRender();});
   if(l.err)out({who:'ai',error:true,text:'Okuyamadım: '+l.err+'. Biraz sonra tekrar deneyin.'});
   else if(!l.data?.items?.length)out({who:'ai',error:true,text:'Fotoğrafta ruhsat ya da araç listesi bulamadım'+(l.data?.problem||r.data.problem?' ('+String(l.data?.problem||r.data.problem).replace(/[.\s]+$/,'')+')':'')+'. Fotoğraf net değilse listeyi yazıp gönderebilirsiniz.'});
   else{const d=l.data,row={id:'chat-'+(++chat.seq),local:true,chat:true,day:weekday(TODAY)===0?addDays(TODAY,1):TODAY,from_number:'',sender_name:'',body:'(Fotoğraftaki liste)',status:'bekliyor',applied:{},created_at:new Date().toISOString(),thumb:url,ai:{items:d.items,customer:d.customer||'',problem:d.problem||'',model:d.model||'',image:true}};
    chat.rows.push(row);row.ask=d.items.filter(v=>v.action!=='cancel'&&!v.date).length>=2;out({who:'ai',rowId:row.id});}}}
 catch(e){out({who:'ai',error:true,text:'Bir sorun oldu: '+(e?.message||e)});}
 finally{chat.busy=false;chatRender();}}
async function chatImages(files){for(const f of files.slice(0,3))await chatSendImage(f);}
/* Sık kullanılan kısa soru ve komutlar yerelde, yapay zekâya gitmeden anında cevaplanır ("bugün kaç araç tesiste?",
   "gelecek araçları listele", "CB 1234 AB tesiste"). Cümledeki HER sözcük bilinen bir sözcük olmalı; biri bile
   tanınmazsa ya da plaka dışında rakam varsa (tarih, sıra no...) null döner ve cümle Gemini'ye gider. Böylece yanlış anlama
   riski küçüktür: emin olunamayan her şey yapay zekâya bırakılır. Dönen nesne sunucunun cevabıyla aynı biçimdedir. */
const clAscii=t=>String(t||'').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g,c=>({'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u'}[c])).replace(/[^a-z0-9]+/g,' ').trim();
/* Sohbetteki yapay zekâya gönderilen pano özeti: seçili günün sıra numaralı araçları ve müşteri adları (araç ya da müşteri adı çözmek için) */
/* Yapay zekâya giden pano özeti (yalnızca veri): seçili günün sıra numaralı araçları ve ayrıntıları (saat, beyanname, nakliyeci,
   ruhsat, not), müşteri adları, seçili araç ve haftanın diğer günleri. Soru cevaplama ve "hangi araç" çözümü bununla yapılır. */
function chatContext(){const day=ui.day!=='all'?ui.day:defaultDate(),rows=sortRows(state.visits.filter(v=>v.date===day)).slice(0,150);
 const names=[...new Set(state.registry.concat(state.visits).map(r=>r.customer).filter(Boolean))].slice(0,80);
 const cut=(x,n)=>String(x||'').replace(/\s+/g,' ').trim().slice(0,n);
 const more=v=>[v.time?'saat '+v.time:'',v.declaration?'beyanname '+cut(v.declaration,40):'',v.carrier?'nakliyeci '+cut(v.carrier,30):'',v.registration?'ruhsat '+cut(v.registration,12):'',v.note?'not: '+cut(v.note,60):''].filter(Boolean).join(' | ');
 const line=(v,i)=>{const m=more(v);return `${i+1}. ${v.plate} | ${v.customer||'-'} | ${cqState(v)}${m?' | '+m:''}`;};
 const sel=state.visits.find(x=>x.id===(panelId||ui.selected));
 const other=weekVisits().filter(v=>v.date!==day).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,120);
 let out=`BOARD DAY ${day} (row number. plates | customer | state | details):\n`+rows.map(line).join('\n')+`\nCUSTOMERS: ${names.join('; ')}`;
 if(sel)out+=`\nSELECTED VEHICLE: ${sel.plate} | ${sel.customer||'-'} | ${sel.date} | ${cqState(sel)}`;
 if(other.length)out+=`\nOTHER DAYS OF THIS WEEK (date | plates | customer | state):\n`+other.map(v=>`${v.date} | ${v.plate} | ${v.customer||'-'} | ${cqState(v)}`).join('\n');
 return out.slice(0,9000);}
const CL_FILL=new Set('bugun bugunun yarin yarinin dun dunun bu hafta haftada haftanin kac arac araci araclar araclari aracin tane adet var mi mu olan olanlar olani hangi hangileri hangisi listele goster listesi ver bana soyle ne nedir nelerdir neler kadar sayisi toplam su an simdi ve ile icin da de durum durumu durumda ozet ozeti gunun gunluk genel hepsi tum tumu son kayitlari kayitlar gecmisi nerede henuz yazilan yazilanlar yazildi yazilmis un in nin nun dan den yi yu i u ye ya dorse dorsesi cekici cekicisi plaka plakasi plakali tir kamyon lutfen misin misiniz'.split(' '));
const CL_STAT={tesiste:'onsite',tesisteki:'onsite',tesistekiler:'onsite',girmis:'onsite',girenler:'onsite',iceride:'onsite',icerideki:'onsite',gelecek:'waiting',gelecekler:'waiting',bekleyen:'waiting',bekleyenler:'waiting',gelmeyen:'waiting',gelmemis:'waiting',gelmedi:'waiting',t1:'t1',biten:'done',bitenler:'done',tamamlanan:'done',tamamlananlar:'done',bitmis:'done',bitmeyen:'open',bitmeyenler:'open',acik:'open'};
/* kayıt düzeltme sözcükleri: durum kutusu (tesiste / T1 / bitti) ve olumsuz hâlleri */
const CL_EDIT={tesiste:'onsite',tesise:'onsite',tesisine:'onsite',girdi:'onsite',geldi:'onsite',iceride:'onsite',iceri:'onsite',t1:'t1',bitti:'done',bitir:'done',bitirin:'done',bitirildi:'done',tamam:'done',tamamla:'done',tamamlandi:'done',tamamlayin:'done',bitmis:'done'};
const CL_EDITNEG={gelmedi:'onsite',girmedi:'onsite',bitmedi:'done',yazilmadi:'t1',yazilmamis:'t1',yapilmadi:'t1'};
const CL_NEG=new Set('degil yok kaldir kaldirin geri'.split(' '));
const CL_EDITFILL=new Set('yazildi yazdim yazdik yazin yaz yazilsin yazilmis islemler islemleri islem yap yapin yapar yapalim yapiniz olsun oldu olarak isaretle isaretlendi isaretleyin isaretini isareti isaret ve ile aracin araci arac araca artik simdi hemen lutfen misin misiniz rica ederim tamamen yi yu i u ye ya dorse dorsesi dorseli cekici cekicisi tir kamyon plaka plakasi plakali olan bu su sunu bunu onu bir sadece de da al alin'.split(' '));
const CL_POSAFTER=new Set('sirada siradaki siradakini numarali nolu numaradaki satirdaki satirda'.split(' ')),CL_POSBEFORE=new Set('satir sira no numara'.split(' '));
const CL_EDITTXT={onsite:'tesiste',t1:'T1 yazıldı',done:'bitti'},CL_EDITTXTNEG={onsite:'tesiste değil',t1:'T1 yazılmadı',done:'bitmedi'};
/* sıralama: "sıralamayı düzenler misin: 1. biten 2. tesiste 3. T1" -> cümledeki durum sözcüklerinin geçiş sırası öncelik sırasıdır */
const CLB={items:[],customer:'',problem:'',model:'yerel',edits:[],queries:[]};
const CL_SORTKEY={biten:'done',bitenler:'done',bitmis:'done',bitti:'done',tamamlanan:'done',tamamlananlar:'done',tamamlandi:'done',tesiste:'onsite',tesisteki:'onsite',tesistekiler:'onsite',tesise:'onsite',girmis:'onsite',t1:'t1',gelecek:'waiting',gelecekler:'waiting',bekleyen:'waiting',bekleyenler:'waiting',gelmeyen:'waiting',gelmemis:'waiting'};
function chatSortCmd(raw){const text=String(raw||'').trim();if(text.length>400)return null;const toks=clAscii(text).split(' ').filter(Boolean);if(!toks.length||toks.length>70||!toks.some(w=>w.startsWith('sirala')))return null;
 if(toks.some(w=>/^(alta|asagi|asagiya|sona|sonuna|sonlara|dibe|geriye)$/.test(w)))return null;   // "biten araçları en alta al": konum belirtiyor, yapay zekâya
 if(toks.some(w=>/^(sifirla|sifirlayin|varsayilan|varsayilana|otomatik|otomatige|eskisi|eski)$/.test(w)))return {...CLB,sorts:[{order:[],reset:true}]};
 const order=[];for(const w of toks){const k=CL_SORTKEY[w];if(k&&!order.includes(k))order.push(k);}
 return order.length?{...CLB,sorts:[{order,reset:false}]}:null;}
/* "geri al": son sohbet işlemini (düzeltme ya da sıralama) geri alır */
const CL_UNDOOK=new Set('geri al alin getir don son islemi islemleri yaptigini yaptigin yaptiklarini degisikligi degisiklikleri bunu onu lutfen eski haline hale undo'.split(' '));
function chatUndoCmd(raw){const toks=clAscii(raw).split(' ').filter(Boolean);if(!toks.length||toks.length>8||!(toks.includes('geri')||toks.includes('undo'))||!toks.some(w=>/^(al|alin|getir|don|undo)$/.test(w))||!toks.every(w=>CL_UNDOOK.has(w)))return null;return {...CLB,undo:true};}
/* sayfa gezinme: "raporlara git", "ayarları aç", "panoya git" */
const CL_NAV={pano:'pano',panoya:'pano',panoyu:'pano',rapor:'reports',raporlar:'reports',raporlara:'reports',raporlari:'reports',rapora:'reports',veri:'data',veriler:'data',verilere:'data',yedek:'data',yedege:'data',ayar:'settings',ayarlar:'settings',ayarlara:'settings',ayarlari:'settings',plakalar:'registry',kayitlar:'registry',kayitlara:'registry',kayitlari:'registry',bekleyenler:'pending',bekleyenlere:'pending'};
const CL_NAVV=new Set('git gec gidelim ac acin gotur goster'.split(' ')),CL_NAVF=new Set('lutfen bana sayfasi sayfasina sayfayi ekrani ekranina bolumu bolumune ve'.split(' '));
/* Tek araçlık düzeltme ("3. sıradaki aracın dorse plakasını CT 42 AMT yap"): yapay zekâya gitmeden anında yapılır. Hedef: sıra
   numarası, seçili araç ya da panodaki bir plaka. Birden fazla iş, olumsuz cümle ya da anlaşılmayan değer yapay zekâya kalır. */
const CL_FIELD={musterisini:'customer',nakliyecisini:'carrier',beyannamesini:'declaration',ruhsatini:'registration'};
const CL_CMD=/^((?:(\d{1,3})\s*\.?\s*(?:siradaki|numarali|nolu)(?:\s+arac(?:inin|in)?)?|(secili|bu)\s+aracin|([a-z0-9][a-z0-9 ]{3,14}?)(?:\s*'?(?:nin|nun|in|un))?(?:\s+(?:plakali\s+)?arac(?:inin|in))?)\s+((?:dorse|cekici)\s+plaka(?:sini|sina|si|yi)|dorsesini|cekicisini|plaka(?:sini|sina|si|yi)|musterisini|nakliyecisini|beyannamesini|ruhsatini)\s+)(.+?)\s+(?:olarak\s+)?(?:yap|yaz|olsun|olacak|degistir|duzelt|ypa)\s*[.!]?$/;
const clFold=t=>t.toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g,c=>({'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u'}[c]));
function chatFieldCmd(raw){const text=String(raw||'').trim(),fold=clFold(text);if(text.length>120||fold.length!==text.length)return null;
 const m=fold.match(CL_CMD);if(!m)return null;
 const [,head,pos,sel,target,word,folded]=m,val=text.slice(head.length,head.length+folded.length).trim(),field=CL_FIELD[word]||'plate';
 if(/[,;\n]/.test(val)||/\b(ve|yap|yaz|sil|degil|tesiste|t1|bitti)\b/.test(folded))return null;
 const isPlate=x=>{const c=compactPlate(x);return c.length>=5&&c.length<=10&&/\d/.test(c)&&/[A-Z]/.test(c);};
 let value=val;
 if(field==='plate'){const parts=splitPlate(val);if(!parts.length||!parts.every(isPlate))return null;value=plateText(val);}
 else if(field==='registration'){if(!/^\d[\d. ]*(\s*(kg|kilo))?$/i.test(val))return null;value=val.replace(/\D/g,'');if(value.length<3||value.length>6)return null;}
 else if(val.length<2||val.length>60)return null;
 let plate='';
 if(target){plate=compactPlate(target);if(!state.visits.some(v=>compactPlate(v.plate)===plate||splitPlate(v.plate).map(compactPlate).includes(plate)))return null;}
 return {items:[],customer:'',problem:'',model:'yerel',queries:[],edits:[{plate,position:pos?+pos:0,selected:!!sel,customer:'',date:'',field,value}]};}
const CL_NAVT={pano:'Pano',reports:'Raporlar',data:'Veri ve Yedek',settings:'Ayarlar',registry:'Plaka Kayıtları',pending:'Bekleyenler'};
function clNav(toks){const pages=[...new Set(toks.filter(w=>CL_NAV[w]).map(w=>CL_NAV[w]))];if(pages.length!==1)return '';
 const verbs=toks.filter(w=>CL_NAVV.has(w));if(!verbs.length||!toks.every(w=>CL_NAV[w]||CL_NAVV.has(w)||CL_NAVF.has(w)))return '';
 return pages[0]==='pending'&&verbs.every(w=>w==='goster')?'':pages[0];}   // "bekleyenleri göster" bir sorudur
function chatLocal(raw,loose=false){const text=String(raw||'').trim();if(text.length>(loose?160:90)||/\n/.test(text))return null;
 const toks=clAscii(text).split(' ').filter(Boolean);if(!toks.length||toks.length>(loose?24:14))return null;
 const nv=loose?'':clNav(toks);if(nv)return {items:[],customer:'',problem:'',model:'yerel',edits:[],queries:[],nav:nv};
 /* bilinen plakalar (çekici ve dorse ayrı ayrı): 1-4 ardışık sözcük birleşince bir plaka çıkarsa o sözcükler plaka sayılır */
 const known=new Map();for(const r of [...state.visits,...state.registry])for(const part of splitPlate(r.plate).map(compactPlate))if(part.length>=5&&/\d/.test(part)&&/[A-Z]/.test(part))known.set(part.toLowerCase(),part);
 const used=new Array(toks.length).fill(false),plates=[];
 for(let i=0;i<toks.length;i++){if(used[i])continue;for(let n=4;n>=1;n--){if(i+n>toks.length)continue;const c=toks.slice(i,i+n).join('');if(known.has(c)){for(let k=i;k<i+n;k++)used[k]=true;plates.push(known.get(c));break;}}}
 /* "24. sıradaki araç", "satır 24": sıra numarası */
 let pos=0;
 for(let i=0;i<toks.length&&!pos;i++){if(used[i]||!/^\d{1,3}$/.test(toks[i]))continue;
  if(CL_POSAFTER.has(toks[i+1])&&!used[i+1]){pos=+toks[i];used[i]=used[i+1]=true;}
  else if(i&&CL_POSBEFORE.has(toks[i-1])&&!used[i-1]){pos=+toks[i];used[i]=used[i-1]=true;}}
 /* müşteri adı: adındaki sözcükler cümlede art arda geçiyorsa (en uzun ad kazanır) */
 let cust='',custN=[],custI=0;const names=[...new Set([...state.registry,...state.visits].map(r=>r.customer).filter(Boolean))];
 for(const nm of names){const nt=clAscii(nm).split(' ').filter(Boolean),len=nt.join('').length;if(len<3||len<=custN.join('').length)continue;
  for(let i=0;i+nt.length<=toks.length;i++)if(nt.every((w,k)=>toks[i+k]===w&&!used[i+k])){cust=nm;custN=nt;custI=i;break;}}
 for(let k=0;k<custN.length;k++)used[custI+k]=true;
 const rest=toks.filter((_,i)=>!used[i]);
 if(!loose&&rest.some(w=>/\d/.test(w)&&w!=='t1'))return null;   // t1 dışında rakam (tarih, bilinmeyen plaka) varsa yapay zekâya
 if(loose&&rest.some(w=>/^\d+$/.test(w)))return null;
 const base={items:[],customer:'',problem:'',model:'yerel',edits:[],queries:[]};
 const q0={kind:'',status:'',customer:cust,plate:'',date:'',week:false};
 const fields=[...new Set(rest.map(w=>CL_EDITNEG[w]||CL_EDIT[w]).filter(Boolean))];
 const sel=fields.length>0&&!plates.length&&!pos&&(rest.includes('secili')||rest.includes('secilen')||(rest.includes('bu')&&!rest.includes('hafta')&&rest.some(w=>w==='arac'||w==='araci'||w==='aracin')));
 if(plates.length||pos||sel){
  if(cust)return null;
  /* aynı aracın çekici ve dorse plakası tek hedeftir; farklı araçların plakaları ayrı hedef olur (en çok 8) */
  const recs=state.visits.concat(state.registry),both=(x,y)=>recs.some(r=>{const ps=splitPlate(r.plate).map(compactPlate);return ps.includes(x)&&ps.includes(y);});
  const targets=[];for(const p of [...new Set(plates)])if(!targets.some(t=>both(t,p)))targets.push(p);if(targets.length>8||(pos&&targets.length))return null;
  /* "34 ABC 123 tesiste mi", "... ne durumda": soru; aracın durumu gösterilir */
  if(!loose&&targets.length===1&&!pos&&!sel&&rest.some(w=>w==='mi'||w==='mu'||w==='ne'||w==='nedir'||w==='nerede'||w==='durum'||w==='durumda')&&rest.every(w=>CL_FILL.has(w)||CL_EDIT[w]||CL_EDITNEG[w]))return {...base,queries:[{...q0,kind:'list',plate:targets[0]}]};
  const neg=rest.some(w=>CL_NEG.has(w)||CL_EDITNEG[w]);
  const known2=w=>CL_EDIT[w]||CL_EDITNEG[w]||CL_NEG.has(w)||CL_EDITFILL.has(w)||w==='secili'||w==='secilen';
  if(fields.length&&(loose||rest.every(known2))){
   const tg=pos?[{plate:'',position:pos,selected:false}]:sel?[{plate:'',position:0,selected:true}]:targets.map(plate=>({plate,position:0,selected:false}));
   const who=pos?`${pos}. sıradaki araç`:sel?'seçili araç':targets.map(fmtCompactPlate).join(' ve ');
   const canon=`${who} ${fields.map(f=>(neg?CL_EDITTXTNEG:CL_EDITTXT)[f]).join(' ')}`;
   return {...base,canon,edits:tg.flatMap(t=>fields.map(f=>({...t,customer:'',date:'',field:f,value:neg?'false':'true'})))};}
  if(loose||pos||sel||targets.length!==1)return null;
  if(rest.length&&rest.every(w=>CL_FILL.has(w)))return {...base,queries:[{...q0,kind:'list',plate:targets[0]}]};
  return null;}
 if(loose)return null;
 if(!rest.every(w=>CL_FILL.has(w)||CL_STAT[w]))return null;
 const stats=[...new Set(rest.filter(w=>CL_STAT[w]).map(w=>CL_STAT[w]))];if(stats.length>1)return null;
 const has=w=>rest.includes(w),status=stats[0]||'';
 let date='';if(has('yarin'))date=chatDay(1);else if(has('dun')){const d=addDays(TODAY,-1);date=weekday(d)===0?addDays(d,-1):d;}
 const week=has('hafta')||has('haftada')||has('haftanin');if(week&&date)return null;
 let kind='';
 if(has('kac')||has('sayisi')||has('adet')||has('tane'))kind='count';
 else if(has('ozet')||has('ozeti')||(has('durum')&&!status))kind='summary';
 else if(status||has('listele')||has('goster')||has('hangi')||has('hangileri')||has('hangisi')||has('listesi'))kind='list';
 if(!kind)return null;
 if(kind==='summary'&&status)return null;
 return {...base,queries:[{...q0,kind,status,date,week}]};}
/* Plaka yazım hatası: "B 150 BW yi T1 yazıldı yap" gibi, bilinen bir plakaya bir harf uzaklıktaki (ya da bir iki harfi eksik)
   yazılmış plaka varsa ve düzeltilmiş cümle yerelde anlaşılabiliyorsa, yapay zekâyı beklemeden "Şunu mu demek istediniz?" denir. */
const clNear=(a,b)=>{if(a===b||Math.abs(a.length-b.length)>2)return false;if(b.startsWith(a)||a.startsWith(b))return true;if(a.length===b.length){let d=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i]&&++d>1)return false;return true;}
 const [x,y]=a.length>b.length?[a,b]:[b,a];if(x.length-y.length!==1)return false;for(let i=0;i<x.length;i++)if(x.slice(0,i)+x.slice(i+1)===y)return true;return false;};
function chatSuggest(raw){const text=String(raw||'').trim();if(text.length>90||chatLocal(text))return null;
 const words=text.split(/\s+/),known=new Map();for(const r of [...state.visits,...state.registry])for(const part of splitPlate(r.plate).map(compactPlate))if(part.length>=5&&/\d/.test(part)&&/[A-Z]/.test(part))known.set(part,part);
 for(let n=3;n>=1;n--)for(let i=0;i+n<=words.length;i++){const c=compactPlate(words.slice(i,i+n).join(''));if(c.length<4||c.length>9||!/\d/.test(c)||!/[A-Z]/.test(c)||known.has(c))continue;
  const hits=[...known.keys()].filter(k=>clNear(c,k));if(hits.length!==1)continue;
  const fixed=[...words.slice(0,i),fmtCompactPlate(hits[0]),...words.slice(i+n)].join(' ');
  if(chatLocal(fixed))return {bad:words.slice(i,i+n).join(' '),fixed};}
 return null;}
/* Excel isteği ("Kasım ayındaki işlem süreleri için excel hazırla"): sitedeki hazır Excel dosyaları yapay zekâya gitmeden indirilir.
   Ay yazılıysa o ayın raporu (araç başına tesis giriş, işlem bitti, çıkış, kalma); ücret / fatura / tutar geçerse müşteri raporu.
   Ay yazılmamışsa hangi ay istendiği sorulur. */
const CL_AYLAR={ocak:0,subat:1,mart:2,nisan:3,mayis:4,haziran:5,temmuz:6,agustos:7,eylul:8,ekim:9,kasim:10,aralik:11};
function chatExcelCmd(raw){const text=String(raw||'').trim();if(text.length>200)return null;
 const toks=clAscii(text).split(' ').filter(Boolean);
 if(!toks.some(w=>/^(ex[cs]?el+|eksel+|xlsx)[a-z]*$/.test(w)))return null;
 const [cy,cm]=TODAY.slice(0,7).split('-').map(Number),yr=toks.find(w=>/^20\d\d$/.test(w))||'';
 let month='';
 for(const w of toks){const k=Object.keys(CL_AYLAR).find(a=>w.startsWith(a));if(k){const mi=CL_AYLAR[k]+1;month=`${yr||(mi>cm?cy-1:cy)}-${pad2(mi)}`;break;}}
 if(!month&&toks.some(w=>/^ay([a-z]*)$/.test(w))){
  if(toks.includes('gecen')||toks.includes('onceki')){const d=new Date(Date.UTC(cy,cm-2,1));month=`${d.getUTCFullYear()}-${pad2(d.getUTCMonth()+1)}`;}
  else if(toks.includes('bu'))month=TODAY.slice(0,7);}
 return {month,customers:toks.some(w=>/^(ucret|ucretler|ucretleri|fatura|faturalari|tutar|tutarlari)$/.test(w))};}
async function chatExcelRun(x){
 if(!x.month){const ms=[...new Set([TODAY.slice(0,7),...state.visits.map(v=>String(v.date||'').slice(0,7))])].filter(m=>/^\d{4}-\d{2}$/.test(m)).sort().reverse().slice(0,4);
  return {who:'ai',html:`<p>Hangi ay için Excel hazırlayayım?</p><div class="chat-chips">${ms.map(m=>{const t=`${MONTHS_TR[+m.slice(5)-1]} ${m.slice(0,4)} için Excel hazırla${x.customers?' (ücret)':''}`;return `<button type="button" class="chat-chip" data-action="chat-say" data-t="${esc(t)}">${esc(t)}</button>`;}).join('')}</div>`};}
 const label=`${MONTHS_TR[+x.month.slice(5)-1]} ${x.month.slice(0,4)}`,n=state.visits.filter(v=>String(v.date||'').startsWith(x.month+'-')).length;
 if(!n)return {who:'ai',error:true,text:`${label} için kayıtlı araç yok; Excel hazırlanmadı.`};
 if(x.customers){exportCustomers(x.month);return {who:'ai',html:`<p>${esc(label)} müşteri raporunu (müşteri başına araç sayısı ve ücret toplamı) Excel olarak indirdim.</p>`};}
 await exportExcel('month',{month:x.month});
 return {who:'ai',html:`<p>${esc(label)} aylık raporunu Excel olarak indirdim: ${n} araç; müşteri, plaka, tesis giriş, işlem bitti, tesis çıkış ve kalma süresiyle, müşteri bazlı özetiyle birlikte.</p>`};}
async function chatSend(text){text=String(text||'').trim();const inp=document.getElementById('chat-input');if(text.length<4||chat.busy)return;
 if(!canEdit()){chat.msgs.push({who:'ai',error:true,text:navigator.onLine===false?'İnternet bağlantısı yok; şu an değişiklik yapılamaz.':'Şu an değişiklik yapılamıyor (yetkiniz yok ya da bir kayıt işlemi sürüyor). Biraz sonra tekrar deneyin.'});chatRender();return;}
 chat.busy=true;if(inp){inp.value='';chatGrow();}
 chat.msgs.push({who:'me',text});const typing={who:'ai',typing:true,phase:'',t0:Date.now(),auto:true};chat.msgs.push(typing);chatRender();
 const out=m=>{const k=chat.msgs.indexOf(typing);if(k>=0)chat.msgs.splice(k,1);chat.msgs.push(m);};
 /* yapay zekâ cevabını beklerken geçen süre görünür (yeniden deneme geri sayımı yazıyorsa o kalır) */
 const tick=setInterval(()=>{if(typing.auto){const n=Math.round((Date.now()-typing.t0)/1000);typing.phase=n>=3?`Yanıt bekleniyor… ${n} sn`:'';chatRender();}},1000);
 try{const xl=chatExcelCmd(text);if(xl){out(await chatExcelRun(xl));return;}
  const loc=chatLocal(text)||chatFieldCmd(text)||chatSortCmd(text)||chatUndoCmd(text),sug=loc?null:chatSuggest(text);
  if(sug){out({who:'ai',html:`<p>“${esc(sug.bad)}” plakasını panoda bulamadım. Şunu mu demek istediniz?</p><div class="chat-chips"><button type="button" class="chat-chip" data-action="chat-say" data-t="${esc(sug.fixed)}">${esc(sug.fixed)}</button></div>`});return;}
  const r=loc?{data:loc}:await wmAi(text,t=>{typing.auto=false;typing.phase=t;chatRender();},true);
  if(r.none)out({who:'ai',error:true,text:'Yapay zekâ kurulu değil (kurulum: supabase/GEMINI.md).'});
  else if(r.err){
   /* yapay zekâya ulaşılamadıysa metindeki plaka + durum sözcüğünden yerelde anlaşılan bir cümle önerilir */
   const lo=chatLocal(text,true),det=r.detail?`<details class="chat-det"><summary>Teknik ayrıntı</summary><code>${esc(r.detail)}</code></details>`:'';
   if(lo?.canon)out({who:'ai',html:`<p>Yapay zekâya ulaşamadım (${esc(r.err)}). Şunu mu demek istediniz?</p><div class="chat-chips"><button type="button" class="chat-chip" data-action="chat-say" data-t="${esc(lo.canon)}">${esc(lo.canon)}</button></div>${det}`});
   else out({who:'ai',error:true,html:`<p>Okuyamadım: ${esc(r.err)}. Biraz sonra tekrar yazın.</p>${det}`});
   if(inp&&!inp.value){inp.value=text;chatGrow();}}
  else{const d=r.data,items=d.items||[],edits=d.edits||[],queries=d.queries||[],dels=d.deletes||[],reports=d.reports||[],ans=String(d.answer||'').trim(),nav=CL_NAVT[d.nav]?d.nav:'';
   const acts=items.length||edits.length||queries.length||reports.length||dels.length||(d.sorts||[]).length;
   if(nav&&!acts){ui.page=nav;render();out({who:'ai',text:`${CL_NAVT[nav]} sayfasını açtım.`});return;}
   if(d.undo){out({who:'ai',html:await chatUndoLast()});return;}
   /* yapay zekânın serbest cevabı (soru, açıklama): yalnızca bilgi; değişiklikler aşağıdaki adımlarla yapılır */
   if(ans)out({who:'ai',answer:true,text:ans});
   for(const sx of (d.sorts||[]).slice(0,1))out({who:'ai',html:await chatSortRun(sx.reset?[]:sx.order||[])});
   /* 1) sorular: yalnızca okur */
   for(const q of queries)out({who:'ai',html:chatQuery(q)});
   for(const q of reports)out({who:'ai',html:chatReport(q),hist:chatReportHist(q)});
   /* 2) düzeltmeler: tek araçsa hemen uygulanır; müşteri adıyla birden fazla araç değişecekse önce onay sorulur */
   if(edits.length){const plan=cePlan(edits,text);
    if(plan.bulk&&plan.jobs.length>1)out({who:'ai',id:++chat.seq,plan,html:cePlanHTML(plan)});
    else{chatRender();out({who:'ai',html:ceHTML(await ceRun(plan))});}}
   /* 3) araç bildirimleri */
   if(items.length){const row={id:'chat-'+(++chat.seq),local:true,chat:true,day:weekday(TODAY)===0?addDays(TODAY,1):TODAY,from_number:'',sender_name:'',body:text,status:'bekliyor',applied:{},created_at:new Date().toISOString(),ai:{items,customer:d.customer||'',problem:d.problem||'',model:d.model||''}};
    chat.rows.push(row);
    /* iki ya da daha fazla araçta hiç tarih yazmıyorsa yanlış güne toplu kayıt açmamak için önce gün sorulur */
    row.ask=items.filter(v=>v.action!=='cancel'&&!v.date).length>=2;
    out({who:'ai',rowId:row.id});chatRender();if(!row.ask)await chatAuto(row);}
   /* 4) silme: her zaman önce onay sorulur; "Geri al" ile kayıt geri gelir */
   if(dels.length){const plan=cdPlan(dels);out(plan.ids.length?{who:'ai',id:++chat.seq,del:plan,html:cdPlanHTML(plan)}:{who:'ai',html:cdLinesHTML('Silemedim:',plan.lines)});}
   if(nav&&acts){ui.page=nav;render();out({who:'ai',text:`${CL_NAVT[nav]} sayfasını açtım.`});}
   if(!acts&&!ans)out({who:'ai',text:'Bunu anlayamadım'+(d.problem?' ('+String(d.problem).replace(/[.\s]+$/,'')+')':'')+'. Şunları yazabilirsiniz: gelecek / ertelenen / iptal edilen araçlar (plaka ve gün), kayıt düzeltme (“24. sıradaki aracın müşterisini ... yap”, “CB 1234 AB tesiste”), sıralama (“sıralamayı biten, tesiste, T1 olarak düzenle”), geri alma (“geri al”), soru (“bugün kaç araç tesiste?”), geçmiş sorusu (“geçen ay en çok hangi müşteri geldi?”).'});}}
 catch(e){out({who:'ai',error:true,text:'Bir sorun oldu: '+(e?.message||e)});}
 finally{clearInterval(tick);chat.busy=false;chatRender();}}
/* ---- sıralama ve geri alma ---- */
async function appearanceSave(value){let {error}=await client.rpc('save_app_setting',{p_key:'appearance',p_value:value});
 if(error&&error.code==='PGRST202'){const r=await client.from('app_settings').update({value,updated_at:new Date().toISOString()}).eq('key','appearance').select('key');error=r.error;if(!error&&!r.data?.length)error={code:'SETUP'};}
 if(error)throw error;}
const stSaved=val=>{const a=lastSettings?.appearance&&typeof lastSettings.appearance==='object'?lastSettings.appearance:{};return {...APP_DEFAULT,...a,colors:{...APP_DEFAULT.colors,...(a.colors||{})},statusOrder:val};};
const stLine=o=>(statusOrder(o)||['done','onsite','t1','waiting']).map((k,i)=>`${i+1}. ${ST_TXT[k]}`).join(' · ');
/* durum sıralamasını ayarlar (boş liste = varsayılan). Seçili günde elle ayarlanmış sıra varsa o gün otomatiğe döner, yoksa yeni kural görünmez. */
async function chatSortRun(order){const val=order.join(','),prev=appearance.statusOrder||'';
 const days=ui.day!=='all'?[ui.day]:dates(),manual=orderReady()?days.filter(d=>state.visits.some(v=>v.date===d&&v.sort_order!=null)):[];
 const prevOrders=manual.map(d=>({date:d,ids:sortRows(state.visits.filter(v=>v.date===d)).map(v=>v.id)}));
 busy=true;onlineUI();
 try{await appearanceSave(stSaved(val));appearance.statusOrder=val;if(lastSettings)lastSettings.appearance=stSaved(val);
  for(const d of manual){const {data,error}=await client.from('visits').update({sort_order:null}).eq('visit_date',d).select('*');if(error)throw error;applyLocal('visits',data);}
  generation++;busy=false;render();syncData();}
 catch(err){busy=false;return `<p>Sıralamayı kaydedemedim: ${esc(err.code==='SETUP'||err.code==='42501'?'önce ayar-kaydetme-kurulumu.sql dosyasını Supabase’de çalıştırın':friendly(err))}</p>`;}
 finally{busy=false;onlineUI();}
 const id=++chat.seq;chat.undo.push({id,kind:'sort',prev,orders:prevOrders});if(chat.undo.length>20)chat.undo.shift();
 return `<p>Sıralamayı düzenledim${val?'':' (varsayılana döndü)'}: <b>${esc(stLine(val))}</b><br><small>Her müşterinin araçları kendi içinde bu sırayla dizilir${manual.length?`; elle ayarlanmış sıra olan gün otomatiğe döndü (${manual.map(d=>esc(fmt(d,{day:'numeric',month:'long'}))).join(', ')})`:''}.</small></p>${chatUndoBtn(id)}`;}
async function chatUndoEntry(id){const k=chat.undo.findIndex(x=>x.id===id);if(k<0)return '<p>Bu işlem zaten geri alınmış ya da geri alınamıyor.</p>';const e=chat.undo[k];chat.undo.splice(k,1);
 if(e.kind==='sort'){busy=true;onlineUI();
  try{await appearanceSave(stSaved(e.prev));appearance.statusOrder=e.prev;if(lastSettings)lastSettings.appearance=stSaved(e.prev);
   for(const o of e.orders){const {error}=await client.rpc('set_visit_order',{p_ids:o.ids.filter(i=>state.visits.some(v=>v.id===i))});if(error)throw error;}
   generation++;busy=false;await syncData();render();}
  catch(err){busy=false;return `<p>Geri alamadım: ${esc(friendly(err))}</p>`;}
  finally{busy=false;onlineUI();}
  return `<p>Sıralamayı geri aldım: <b>${esc(stLine(e.prev))}</b></p>`;}
 if(e.kind==='delete'){const lines=[];
  for(const r of e.rows){if(state.visits.some(v=>v.id===r.id)){lines.push({bad:true,text:`${r.plate}: kayıt zaten panoda.`});continue;}
   const ok=await mutate(s=>{s.visits.push(structuredClone(r));});if(ok)justChangedMap.set(r.id,Date.now());
   lines.push(ok?{ok:true,text:`${r.plate} · ${fmt(r.date)} geri geldi`}:{bad:true,text:`${r.plate}: geri getirilemedi.`});}
  return cdLinesHTML(lines.every(x=>x.bad)?'Geri alamadım:':'Geri aldım:',lines);}
 const lines=[];
 for(const j of e.jobs){const v=state.visits.find(x=>x.id===j.id);if(!v){lines.push({bad:true,text:'Kayıt bu arada silinmiş.'});continue;}
  const back=j.ch.filter(([f,,nv])=>v[f]===nv);if(!back.length){lines.push({bad:true,text:`${v.plate}: bu arada değişmiş, dokunmadım.`});continue;}
  const ok=await mutate(s=>{const x=s.visits.find(y=>y.id===j.id);if(x)for(const [f,o] of back)x[f]=o;});
  if(ok)justChangedMap.set(j.id,Date.now());
  lines.push(ok?{ok:true,text:`${v.plate} · ${back.map(([f,o,n])=>`${FE_TR[f]||f}: ${ceShow(f,n)} → ${ceShow(f,o)}`).join('; ')}`}:{bad:true,text:`${v.plate}: geri alınamadı.`});}
 return `<p>${lines.every(x=>x.bad)?'Geri alamadım:':'Geri aldım:'}</p>${lines.map(x=>`<div class="rs-note${x.bad?' warn':''}">${x.bad?'⚠':'✓'} ${esc(x.text)}</div>`).join('')}`;}
const chatUndoLast=()=>chat.undo.length?chatUndoEntry(chat.undo[chat.undo.length-1].id):'<p>Geri alınacak bir işlem yok.</p>';
document.addEventListener('click',e=>{const b=e.target.closest('[data-action^="chat-"]');if(!b)return;const a=b.dataset.action;
 if(a==='chat-undo'){if(chat.busy||!canEdit())return;chat.busy=true;const m=chat.msgs.find(x=>x.html&&x.html.includes(`data-k="${b.dataset.k}"`));if(m)m.html=m.html.replace(/<div class="rs-acts"><button[^>]*data-action="chat-undo"[^>]*>Geri al<\/button><\/div>/,'');chatRender();
  chatUndoEntry(+b.dataset.k).then(html=>{chat.msgs.push({who:'ai',html});}).finally(()=>{chat.busy=false;chatRender();});return;}
 if(a==='chat-toggle')return chatToggle();
 if(a==='chat-day'){const row=chat.rows.find(r=>r.id===b.dataset.row);if(!row||!row.ask||chat.busy||!canEdit())return;chat.busy=true;row.day=b.dataset.d;row.dayChosen=true;row.ask=false;chatRender();chatAuto(row).finally(()=>{chat.busy=false;chatRender();});return;}
 if(a==='chat-go')return kGoVisit(b.dataset.id);
 if(a==='chat-attach')return document.getElementById('chat-file')?.click();
 if(a==='chat-plan'||a==='chat-plan-no'){const m=chat.msgs.find(x=>x.id===+b.dataset.k);if(!m||!m.plan||m.plan.done||chat.busy)return;
  if(a==='chat-plan-no'){m.plan.done=true;m.html='<p>Vazgeçtim, bir şey değiştirmedim.</p>';chatRender();return;}
  if(!canEdit())return;chat.busy=true;m.plan.done=true;m.html='<p>Uygulanıyor…</p>';chatRender();
  ceRun(m.plan).then(o=>{m.html=ceHTML(o);}).finally(()=>{chat.busy=false;chatRender();});return;}
 if(a==='chat-del'||a==='chat-del-no'){const m=chat.msgs.find(x=>x.id===+b.dataset.k);if(!m||!m.del||m.del.done||chat.busy)return;
  if(a==='chat-del-no'){m.del.done=true;m.html='<p>Vazgeçtim, hiçbir kaydı silmedim.</p>';chatRender();return;}
  if(!canEdit())return;chat.busy=true;m.del.done=true;m.html='<p>Siliniyor…</p>';chatRender();
  cdRun(m.del).then(h=>{m.html=h;}).finally(()=>{chat.busy=false;chatRender();});return;}
 if(a==='chat-say'){if(!chat.busy)chatSend(b.dataset.t);return;}
 if(a==='chat-ex'){const i=document.getElementById('chat-input');if(i){i.value=b.dataset.t;chatGrow();i.focus();}}});
document.addEventListener('change',e=>{if(e.target.id!=='chat-file')return;const f=ruhsatFiles(e.target.files);e.target.value='';if(f.length)chatImages(f);});
document.addEventListener('submit',e=>{if(e.target.id!=='chat-form')return;e.preventDefault();chatSend(document.getElementById('chat-input')?.value);});
document.addEventListener('keydown',e=>{if(e.target.id==='chat-input'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();chatSend(e.target.value);return;}
 if(e.key==='Escape'&&chat.open&&e.target.closest?.('#chat-root')&&!document.getElementById('modal')?.open)chatToggle();});
document.addEventListener('input',e=>{if(e.target.id==='chat-input')chatGrow();});

/* ---------- NCTS (BİLGE Gümrük Platformu): MRN ve mühür numarası ----------
   "NCTS'den al" penceresi: Hareket Gümrük İdaresi listesi (kopyalayıp yapıştırma ya da "Tümünü Dışa Aktar" Excel / CSV dosyası) ya da
   Beyanname Detay > Yazdır çıktısı (Transit Refakat Belgesi PDF'i / fotoğrafı; yapay zekâ okur) okunur, plakaya göre panodaki
   gelişlerle eşleştirilir ve ÖNİZLEME sonrası onayla araç kaydına yazılır. Siteye giriş yapılmaz, şifre alınmaz; hiçbir araç eklenmez.
   Mesaj biçimi (WhatsApp):  dorse plakası / MRN / mühür no  (üç satır; araç başına, boş satırla ayrılır). */
const NC_MRN_RE=/\b\d{2}[A-Z]{2}[A-Z0-9]{14}\b/,nc={recs:[],busy:false,note:'',lastSent:0};
const ncKnown=()=>{const m=new Set();for(const r of [...state.visits,...state.registry])for(const p of splitPlate(r.plate).map(compactPlate))if(p.length>=5&&/\d/.test(p)&&/[A-Z]/.test(p))m.add(p);return m;};
function ncSeals(t){const T=String(t||'').toLocaleUpperCase('tr-TR');if(!/M[ÜU]H[ÜU]R/.test(T))return [];const out=[];
 for(const m of T.matchAll(/\b[İI][A-Z0-9]\d{7,9}\b/g))out.push(m[0]);
 for(const m of T.matchAll(/M[ÜU]H[ÜU]R[^A-Z0-9İ\n]{0,14}([A-ZİŞĞÜÖÇ]{1,3}\d{6,10})/g))out.push(m[1]);
 return [...new Set(out)];}
/* bir kayıt parçasındaki plakalar: varış gümrük idaresi kodundan (BG001008) sonraki belirteçler + panodaki bilinen plakalar */
function ncPlates(seg,known){const T=String(seg||'').toUpperCase(),out=[],codes=[...T.matchAll(/\b[A-Z]{2}\d{6}\b/g)];
 if(codes.length){const last=codes[codes.length-1];for(const w of T.slice(last.index+last[0].length).split(/[\s,;]+/)){const c=w.replace(/[^A-Z0-9]/g,'');if(c.length>=4&&c.length<=10&&/\d/.test(c)&&/[A-Z]/.test(c))out.push(c);}}
 const comp=T.replace(/[^A-Z0-9]/g,'');for(const p of known)if(comp.includes(p))out.push(p);
 return [...new Set(out)];}
function ncFromText(text){const t=String(text||'').replace(/ /g,' ').replace(/\r/g,''),known=ncKnown(),lr=[...t.matchAll(/\b\d{2}LR[A-Z0-9]{8,16}\b/g)];
 const segs=lr.length?lr.map((m,i)=>({lrn:m[0],text:t.slice(m.index,i+1<lr.length?lr[i+1].index:undefined)})):t.split(/\n+/).filter(l=>NC_MRN_RE.test(l.toUpperCase())).map(l=>({lrn:'',text:l}));
 return segs.map(g=>({lrn:g.lrn,mrn:(NC_MRN_RE.exec(g.text.toUpperCase())||[''])[0],status:(/\b[A-Z]{3}_[A-Z]{3}\b/.exec(g.text.toUpperCase())||[''])[0],plates:ncPlates(g.text,known),seals:ncSeals(g.text)}));}
/* Excel / CSV: başlık satırından (MRN, LRN, Plaka, Durum, Mühür) sütunlar bulunur; bulunamazsa satırlar düz metin gibi okunur */
function ncFromRows(rows){const hn=h=>String(h||'').toUpperCase().replace(/İ/g,'I').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Z0-9]/g,'');
 for(let i=0;i<Math.min(20,rows.length);i++){const h=(rows[i]||[]).map(hn),mi=h.findIndex(x=>x==='MRN'||x.startsWith('MRN'));if(mi<0)continue;
  const li=h.findIndex(x=>x.startsWith('LRN')),pi=h.findIndex(x=>/PLAKA|PLATE|TASIMAARACI/.test(x)),di=h.findIndex(x=>x==='DURUM'),si=h.findIndex(x=>/MUHUR|SEAL/.test(x)),known=ncKnown(),out=[];
  for(const r of rows.slice(i+1)){if(!r||!r.some(v=>String(v||'').trim()))continue;const cell=k=>k<0?'':String(r[k]??'').trim(),line=r.map(v=>String(v??'')).join(' ');
   const mrn=cell(mi).toUpperCase().replace(/[^A-Z0-9]/g,'');
   const pl=cell(pi).toUpperCase().split(/[,;\n/]+/).map(x=>x.replace(/[^A-Z0-9]/g,'')).filter(x=>x.length>=4);
   const seals=cell(si)?cell(si).toLocaleUpperCase('tr-TR').split(/[,;\n]+/).map(x=>x.replace(/[^A-Z0-9İŞĞÜÖÇ]/g,'')).filter(x=>x.length>=4):ncSeals(line);
   out.push({lrn:cell(li).toUpperCase(),mrn:NC_MRN_RE.test(mrn)?mrn:'',status:cell(di).toUpperCase(),plates:[...new Set([...pl,...ncPlates(line,known)])],seals});}
  return out;}
 return ncFromText(rows.map(r=>(r||[]).map(v=>String(v??'')).join(' ')).join('\n'));}
const ncMrnOk=r=>!!r.mrn;
/* eşleştirme: plakası (çekici ya da dorse) tutan gelişler; bitmemiş ve bugüne en yakın olan seçilir */
function ncMatch(r){const ps=r.plates.map(compactPlate).filter(Boolean);if(!ps.length)return null;
 const c=state.visits.filter(v=>{const parts=splitPlate(v.plate).map(compactPlate);return ps.some(p=>parts.includes(p)||compactPlate(v.plate)===p);});
 if(!c.length)return null;const sc=v=>(v.done?1000:0)+Math.abs(dateObj(v.date)-dateObj(TODAY))/DAY;return c.slice().sort((a,b)=>sc(a)-sc(b))[0];}
const ncSealText=r=>(r.seals||[]).join(', ');
const ncChange=(r,v)=>{const m=r.mrn&&r.mrn!==(v.mrn||''),s=ncSealText(r)&&ncSealText(r)!==(v.seal_no||'');return m||s;};
function ncRows(){return nc.recs.map(r=>{const v=ncMatch(r);return {r,v};});}
/* ana ekrandaki NCTS WhatsApp kartı: eşleşen, MRN'si okunmuş, henüz gönderilmemiş araçların mesajı */
const ncReady=()=>[...new Map(ncRows().filter(({r,v})=>v&&ncMrnOk(r)&&!r.sent).map(x=>[x.v.id,x])).values()];
function kWaCard(){if(!canEdit()||VIEW_TOKEN)return '';
 const list=ncReady();
 const st=!ncw.sup?'Bu tarayıcı klasör izlemeyi desteklemiyor (Chrome / Edge kullanın)':!ncw.h?'<button type="button" class="k-link" data-action="ncts-open">NCTS klasörünü seç</button>':ncw.perm!=='granted'?'<button type="button" class="k-link" data-action="ncw-scan">Klasör izni ver</button>':'<i class="k-wa-dot" aria-hidden="true"></i>NCTS klasörü izleniyor';
 /* her araç ayrı satır: kendi mesajı ve kendi WhatsApp düğmesi; gönderilince satır kalkar */
 const items=list.map(({r,v})=>`<li class="k-wa-item"><pre class="k-wa-pre">${esc(ncRowMsg(r,v))}</pre><div class="k-wa-acts"><button type="button" class="k-wa-btn" data-action="k-wa-send" data-id="${esc(v.id)}" title="${esc(v.plate)} · WhatsApp'ta aç">${icon('wa')}Gönder</button><button type="button" class="k-wa-x" data-action="k-wa-skip" data-id="${esc(v.id)}" title="Göndermeden listeden kaldır" aria-label="Listeden kaldır">×</button></div></li>`).join('');
 return `<article class="k-card k-wa"><div class="k-card-h"><span>${signatureV2On()?'Genel bakış':'NCTS · WhatsApp'}</span>${list.length?`<b>${list.length} araç</b>`:''}</div>
 ${list.length?`<ul class="k-wa-list">${items}</ul>`:`<p class="k-wa-empty">${signatureV2On()?icon('wa')+'<b>NCTS · WHATSAPP</b><span>':''}${nc.lastSent?'Hepsi WhatsApp’a gönderildi ✓':'Gönderilecek mesaj yok. NCTS klasörüne belge düşünce burada görünür.'}${signatureV2On()?'</span>':''}</p>`}
 <div class="k-wa-st">${signatureV2On()?sig2Icon('folder'):''}${st}</div></article>`;}
const NC_KEY='pcs.nctsRecs';
function ncSave(){try{const now=Date.now();for(const r of nc.recs)r.t=r.t||now;nc.recs=nc.recs.filter(r=>now-r.t<(r.sent?864e5:3*864e5));localStorage.setItem(NC_KEY,JSON.stringify(nc.recs.slice(-60)));}catch(_){}}
function ncLoad(){try{const a=JSON.parse(localStorage.getItem(NC_KEY)||'[]'),now=Date.now();return Array.isArray(a)?a.filter(r=>r&&typeof r.mrn==='string'&&Array.isArray(r.plates)&&Array.isArray(r.seals)&&now-(r.t||now)<(r.sent?864e5:3*864e5)):[];}catch(_){return [];}}
nc.recs=ncLoad();
/* mesajda yalnızca DORSE plakası yazılır (kayıtta ikinci plaka; yoksa belgedeki ikinci plaka). Dorse yoksa (tek parça araç) elde olan tek plaka yazılır. */
const trailerOf=(v,r)=>{const p=splitPlate(v.plate).map(compactPlate).filter(Boolean);if(p.length>1)return p[1];
 const d=(r?.plates||[]).map(compactPlate).filter(Boolean);if(d.length>1&&d[1]!==p[0])return d[1];return p[0]||compactPlate(v.plate);};
const sealList=v=>String(v.seal_no||'').split(/[,;]+/).map(x=>x.trim()).filter(Boolean);
/* WhatsApp mesajı: dorse plakası, MRN, mühür numarası (üç satır); birden fazla araçta boş satırla ayrılır */
function mrnMessage(list){return list.filter(v=>v.mrn).map(v=>[trailerOf(v),v.mrn,sealList(v).join(', ')].filter(Boolean).join('\n')).join('\n\n');}
/* tablodaki satırdan (okunan belge + eşleşen araç) mesaj: dorse plakası / MRN / mühür; yazılması beklenmez */
const ncRowMsg=(r,v)=>{const sl=(r.seals&&r.seals.length)?r.seals:sealList(v);return [trailerOf(v,r),r.mrn||v.mrn,sl.join(', ')].filter(Boolean).join('\n');};
function sendNcRows(list){if(!list.length)return;waLaunch('',list.map(({r,v})=>ncRowMsg(r,v)).join('\n\n'));}   // numara yok: mesaj WhatsApp'ta açılır, grubu / kişiyi siz seçersiniz
function sendMrn(list){const l=list.filter(v=>v.mrn);if(!l.length){toast('Bu araçta MRN yok.',true);return;}waLaunch('',mrnMessage(l));}
function ncResultHTML(){if(nc.busy)return `<p class="help-note">${esc(nc.note||'Okunuyor…')}</p>`;if(nc.note&&!nc.recs.length)return `<p class="help-note">${esc(nc.note)}</p>`;
 if(!nc.recs.length)return '<p class="help-note nc-empty">Henüz okunan belge yok. Belgeler NCTS klasörüne düştüğünde burada görünür.</p>';
 const rows=ncRows(),canApply=ncCol&&rows.some(({r,v},i)=>v&&ncMrnOk(r)&&ncChange(r,v)&&r.inc!==false);
 const body=rows.map(({r,v},i)=>{const state_=!ncMrnOk(r)?'MRN henüz yok':!v?'panoda eşleşen araç yok':r.applied?'yazıldı ✓':ncChange(r,v)?(v.mrn?'değişecek':'eklenecek'):'zaten aynı';
  const ok=!!v&&ncMrnOk(r)&&ncChange(r,v)&&!r.applied;
  return `<tr class="${ok?'':'nc-off'}"><td><input type="checkbox" class="nc-inc" data-i="${i}" ${ok&&r.inc!==false?'checked':''} ${ok?'':'disabled'} aria-label="Uygula"></td><td>${r.plates.slice(0,2).map(p=>`<b>${esc(fmtCompactPlate(p))}</b>`).join('<br>')||DASH}</td><td class="nc-mrn">${esc(r.mrn)||DASH}${r.status?`<small>${esc(r.status)}</small>`:''}${r.via?'<small>bilgisayarda okundu</small>':''}</td><td>${esc(ncSealText(r))||DASH}</td><td>${v?`${esc(v.plate)}<small>${esc(v.customer||'Müşterisiz')} · ${esc(fmt(v.date,{day:'numeric',month:'short'}))}</small>`:DASH}</td><td>${esc(state_)}</td><td>${v&&ncMrnOk(r)?(r.sent?'<span class="nc-sent">gönderildi ✓</span>':`<button type="button" class="btn small nc-wa-row" data-action="nc-wa-row" data-i="${i}" title="WhatsApp'ta aç (grubu siz seçersiniz)">${icon('wa')}WhatsApp</button>`):''}</td></tr>`;}).join('');
 ncRowsNow=rows;
 return `<div class="table-scroll"><table class="nc-table"><thead><tr><th></th><th>Plaka</th><th>MRN</th><th>Mühür</th><th>Panodaki araç</th><th>Durum</th><th></th></tr></thead><tbody>${body}</tbody></table></div>
  ${ncCol?'':'<div class="rs-note warn">MRN / mühür alanları henüz kurulu değil: <b>supabase/guvenlik-kurulumu.sql</b> dosyasının tamamını Supabase SQL Editor’de bir kez çalıştırın.</div>'}
  <div class="rs-acts"><button type="button" class="btn primary" data-action="nc-apply" ${canApply?'':'disabled'}>${icon('check')}Seçilenleri araç kaydına yaz</button></div>`;}
let ncRowsNow=[];
const ncRefresh=()=>{ncSave();const o=document.getElementById('nc-out');if(o)o.innerHTML=ncResultHTML();ncwRender();};
function openNcts(){if(!canEdit())return;nc.recs=nc.recs.filter(r=>!(r.applied&&r.sent));nc.note='';nc.busy=false;
 openModal(`${modalHeader('NCTS’den MRN ve mühür al','BİLGE Gümrük Platformu · Hareket Gümrük İdaresi')}<div class="modal-body">
 <div id="nc-out">${ncResultHTML()}</div>
 <div id="ncw-box">${ncwHTML()}</div>
 <details class="nc-manual"><summary>Elle ekle (yapıştır / dosya seç)</summary>
  <div class="field full"><label for="nc-text">Yapıştırın</label><textarea id="nc-text" rows="4" placeholder="26LR…  26TR…  GUA_INV  …  A6301EM, A4627HM" spellcheck="false"></textarea></div>
  <div class="field full"><label for="nc-file">Dosya <span class="optional">(Excel, CSV, PDF · birden fazla seçilebilir)</span></label><input id="nc-file" type="file" accept=".xlsx,.csv,.tsv,.pdf" multiple></div>
  <div class="rs-acts"><button type="button" class="btn primary" data-action="nc-read">Oku</button></div>
 </details></div>`);}
/* PDF'in yazı katmanı bilgisayarda okunur (pdf.js, Apache-2.0): ücretsiz, sınırsız, belge dışarı gitmez. Taranmış (resim) PDF'te yazı yoktur: yapay zekâya geçilir. */
const PDFJS_BASE=new URL('pdfjs/',location.href).href;let pdfjsP=null;
function pdfjsLoad(){if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
 return pdfjsP||(pdfjsP=new Promise((ok,fail)=>{const s=document.createElement('script');s.src=PDFJS_BASE+'pdf.min.js';
  s.onload=()=>{window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS_BASE+'pdf.worker.min.js';ok(window.pdfjsLib);};
  s.onerror=()=>{pdfjsP=null;fail(new Error('PDF okuyucu yüklenemedi'));};document.head.appendChild(s);}));}
async function pdfText(file,maxPages=4){const lib=await pdfjsLoad();
 const doc=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
 try{let out='';for(let p=1;p<=Math.min(doc.numPages,maxPages);p++){const tc=await (await doc.getPage(p)).getTextContent();let y0=null;
   for(const it of tc.items){if(typeof it.str!=='string')continue;const y=it.transform?.[5];if(y0!==null&&Math.abs(y-y0)>2)out+='\n';else if(out&&!out.endsWith('\n'))out+=' ';out+=it.str;y0=y;}
   out+='\n';}
  return out;}
 finally{try{doc.destroy();}catch(_){}}}
/* tek bir Transit Refakat Belgesi'nin yazısından MRN, LRN, plakalar ve mühürler (MRN yoksa null) */
function ncFromDocText(text){const T=String(text||'').replace(/ /g,' ').replace(/\r/g,'').toLocaleUpperCase('tr-TR');
 let ms=[...T.matchAll(/\b\d{2}[A-Z]{2}[A-Z0-9]{14}\b/g)].map(m=>m[0]);
 if(!ms.length)ms=[...T.replace(/\s+/g,'').matchAll(/\d{2}TR[A-Z0-9]{14}/g)].map(m=>m[0]);   // MRN parçalara bölünmüşse
 if(!ms.length)return null;
 const cnt={};for(const m of ms)cnt[m]=(cnt[m]||0)+1;const mrn=[...new Set(ms)].sort((a,b)=>cnt[b]-cnt[a])[0];   // en çok geçen; eşitse ilk görünen
 const lrn=(/\b\d{2}LR[A-Z0-9]{8,16}\b/.exec(T)||[''])[0];
 const plates=[],comp=T.replace(/[^A-Z0-9]/g,'');for(const p of ncKnown())if(comp.includes(p))plates.push(p);
 /* etiketin hemen altındaki / yanındaki yazı (bir sonraki "[12 34]" etiketine kadar): plaka biçiminde belirteçler */
 const toks=w=>w.split(/[\s,;/()[\]:]+/);
 for(const m of T.matchAll(/(?:TAŞIMA ARAC[İI]\s*(?:\[[\d ]+\])?|PLAKA)([^[]{0,100})/g))for(const w of toks(m[1])){
  if(/^[A-Z0-9]{5,10}$/.test(w)&&/\d/.test(w)&&/[A-Z]/.test(w)&&!/^[A-Z]{2}\d{6}$/.test(w)&&w!==mrn&&!ms.includes(w)&&!w.includes('LR')&&plates.length<4)plates.push(w);}
 /* çekici ile dorse aynı satırda ise (ör. "T2328AM  BG 30  T2721EB") satırdaki diğer plaka biçimli belirteçler de alınır */
 const plateLike=w=>/^[A-Z0-9]{5,10}$/.test(w)&&/\d/.test(w)&&/[A-Z]/.test(w)&&!/^[A-Z]{2}\d{6}$/.test(w)&&w!==mrn&&!ms.includes(w)&&!w.includes('LR');
 for(const line of T.split('\n')){const ws=toks(line);if(ws.some(w=>plates.includes(w)))for(const w of ws)if(plateLike(w)&&plates.length<4)plates.push(w);}
 const seals=ncSeals(T);
 for(const m of T.matchAll(/M[ÜU]H[ÜU]R([^]{0,90})/g))for(const w of toks(m[1])){if(/^[A-ZİŞĞÜÖÇ]{1,3}\d{7,10}$/.test(w)&&!seals.includes(w)&&w!==lrn)seals.push(w);}
 return {lrn,mrn,status:'',plates:[...new Set(plates)].slice(0,4),seals:[...new Set(seals)].slice(0,10),doc:true,via:'yerel'};}
/* tek dosyadan kayıtlar: Excel / CSV listesi ya da yazı katmanlı PDF (hepsi bilgisayarda okunur; yapay zekâ ve kota yok) */
async function ncFileRecs(f,onNote=()=>{}){
 if(/\.(xlsx|csv|tsv)$/i.test(f.name)){if(!window.PCSXLSX?.readRows)throw new Error('Excel bileşeni yüklenemedi.');return ncFromRows(await PCSXLSX.readRows(f));}
 if(/\.pdf$/i.test(f.name)||f.type==='application/pdf'){onNote('PDF okunuyor…');let txt='';
  try{txt=await pdfText(f);}catch(e){throw new Error('PDF açılamadı: '+(e?.name==='PasswordException'?'şifreli':String(e?.message||e).slice(0,80)));}
  const rec=ncFromDocText(txt);if(rec)return [rec];
  const n=txt.replace(/\s/g,'').length,err=new Error(n<20?'PDF’te yazı katmanı yok (taranmış / resim PDF): yazı katmanlı PDF gerekir':`belgede MRN bulunamadı (${n} karakter okundu${/MRN/i.test(txt)?', “MRN” yazısı var ama numara yok':''})`);err.soft=true;throw err;}
 throw new Error('Desteklenmeyen dosya türü: yazı katmanlı PDF, Excel ya da CSV kullanın.');}
/* aynı MRN iki kez gelirse (liste + belge) birleştirilir: mühür belgeden, plaka ikisinden */
function ncMerge(all){const by=new Map();for(const r of all){const key=r.mrn||'~'+by.size;const o=by.get(key);if(!o)by.set(key,{...r});else{o.plates=[...new Set([...o.plates,...r.plates])];o.seals=[...new Set([...o.seals,...r.seals])];o.lrn=o.lrn||r.lrn;o.status=o.status||r.status;}}
 return [...by.values()].filter(r=>r.mrn||r.plates.length);}
async function ncRead(btn){const text=document.getElementById('nc-text')?.value||'',files=[...(document.getElementById('nc-file')?.files||[])];if(nc.busy)return;
 if(!text.trim()&&!files.length){toast('Önce listeyi yapıştırın ya da bir dosya seçin.',true);return;}
 nc.busy=true;nc.note='Okunuyor…';if(btn)btn.disabled=true;ncRefresh();const errs=[];let all=[];
 try{if(text.trim())all.push(...ncFromText(text));
  let k=0;for(const f of files){k++;nc.note=`Okunuyor… ${k}/${files.length} · ${f.name}`;ncRefresh();
   try{all.push(...await ncFileRecs(f,t=>{nc.note=t;ncRefresh();}));}catch(e){errs.push(`${f.name}: ${e.message||e}`);}}
  const rd=ncMerge(all);nc.recs=[...nc.recs.filter(r=>!r.sent&&!rd.some(x=>x.mrn&&x.mrn===r.mrn)),...rd];
  nc.note=errs.length?errs.join(' · '):nc.recs.length?'':'Okunabilen kayıt bulunamadı. MRN ve plaka sütunlarıyla birlikte yapıştırın.';}
 catch(e){nc.note='Okunamadı: '+(e.message||e);}
 finally{nc.busy=false;if(btn)btn.disabled=false;ncRefresh();}}
async function ncApply(btn){if(!ncCol||!canEdit()||nc.busy)return;const todo=ncRows().filter(({r,v},i)=>v&&ncMrnOk(r)&&ncChange(r,v)&&!r.applied&&r.inc!==false);if(!todo.length)return;
 nc.busy=true;nc.note='Yazılıyor…';if(btn)btn.disabled=true;ncRefresh();let ok=0,fail=0;
 for(const {r,v} of todo){const done=await mutate(s=>{const x=s.visits.find(y=>y.id===v.id);if(!x)return;if(r.mrn)x.mrn=r.mrn;if(ncSealText(r))x.seal_no=ncSealText(r);});if(done){r.applied=true;justChangedMap.set(v.id,Date.now());ok++;}else fail++;}
 nc.busy=false;nc.note='';ncRefresh();toast(fail?`${ok} araç güncellendi, ${fail} araç yazılamadı.`:`${ok} araca MRN / mühür yazıldı.`,!!fail);}
/* İndirilenlerden otomatik okuma: tarayıcı İndirilenler klasörünün kendisini seçtirmez; bunun içinde açılan bir klasör (ör. NCTS) bir kez seçilir.
   Klasör (izin) tarayıcıda saklanır; yeni düşen dosyalar okunur, MRN içermeyenler yok sayılır, yalnızca seçilen klasöre bakılır. */
const NCW_EXT=/\.(pdf|xlsx|csv|tsv)$/i,NCW_AUTO_KEY='pcs.nctsAuto';
const ncw={sup:typeof window.showDirectoryPicker==='function',h:null,perm:'',since:0,seen:{},fails:{},busy:false,last:0,msg:'',ready:false,auto:false};
try{ncw.auto=localStorage.getItem(NCW_AUTO_KEY)==='1';}catch(_){}
const ncwDb=()=>new Promise((res,rej)=>{const q=indexedDB.open('pcs-ncts',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);});
async function ncwGet(k){try{const db=await ncwDb();return await new Promise(res=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(undefined);});}catch(_){return undefined;}}
async function ncwSet(k,v){try{const db=await ncwDb();await new Promise((res,rej)=>{const t=db.transaction('kv','readwrite'),o=t.objectStore('kv');if(v===undefined)o.delete(k);else o.put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});return true;}catch(_){return false;}}
async function ncwPerm(ask){if(!ncw.h)return '';try{let p=await ncw.h.queryPermission({mode:'read'});if(p!=='granted'&&ask)p=await ncw.h.requestPermission({mode:'read'});return p;}catch(_){return 'denied';}}
let ncwSig='';
const ncwRender=()=>{const g=ncBadge()+'|'+ncReady().length+'|'+(ncw.h?ncw.perm:'x');if(g!==ncwSig){ncwSig=g;render();}};   // bant yalnızca düğme rozeti değişince yeniden çizilir (yazarken bozulmasın)
const ncPending=()=>ncRows().filter(({r,v})=>v&&ncMrnOk(r)&&ncChange(r,v)&&!r.applied).length;
function ncBadge(){const n=ncPending();return n?` <span class="nc-badge" title="Okunan belgelerden ${n} araç için MRN / mühür hazır">${n}</span>`:(ncw.h&&ncw.perm!=='granted'?' <span class="nc-badge off" title="NCTS klasörü için izin gerekiyor">!</span>':'');}
function ncwHTML(){
 if(!ncw.sup)return `<div class="nc-folder"><b>Klasörden otomatik oku</b><p class="help-note">Bu tarayıcı klasör izlemeyi desteklemiyor. Bilgisayarda Chrome ya da Edge kullanın.</p></div>`;
 const st=ncw.h?(ncw.perm==='granted'?`İzlenen klasör: <b>${esc(ncw.h.name)}</b>${ncw.busy?' · taranıyor…':''}`:`Klasör: <b>${esc(ncw.h.name)}</b> · izin gerekiyor (“Şimdi tara”ya basın)`):'Klasör seçilmedi';
 return `<div class="nc-folder"><b>Klasörden otomatik oku</b><p class="help-note">Belgeleri kaydettiğiniz klasörü bir kez seçin (ör. <b>İndirilenler › NCTS</b>; tarayıcı İndirilenler’in kendisini seçtirmez). Oraya düşen yeni PDF / Excel dosyaları kendiliğinden okunur; yalnızca MRN içerenler kullanılır. Hepsi bilgisayarınızda okunur.</p>
 <div class="nc-folder-st">${st}${ncw.msg?`<small>${esc(ncw.msg)}</small>`:''}</div>
 <div class="rs-acts"><button type="button" class="btn small" data-action="ncw-pick">${ncw.h?'Klasörü değiştir':'Klasör seç'}</button>${ncw.h?'<button type="button" class="btn small" data-action="ncw-scan">Şimdi tara</button><button type="button" class="btn small" data-action="ncw-off">Bırak</button>':''}</div>
 <label class="ncw-auto"><input type="checkbox" id="ncw-auto" ${ncw.auto?'checked':''}> Eşleşenleri sormadan araç kaydına yaz <span class="optional">(Geri al ile döner)</span></label></div>`;}
const ncwRefresh=()=>{const o=document.getElementById('ncw-box');if(o)o.innerHTML=ncwHTML();};
async function ncwInit(){if(ncw.ready||!ncw.sup||VIEW_TOKEN)return;ncw.ready=true;ncw.h=(await ncwGet('dir'))||null;ncw.since=(await ncwGet('since'))||0;ncw.seen=(await ncwGet('seen'))||{};
 if(!ncw.h)return;ncw.perm=await ncwPerm(false);ncwRender();ncwTimers();if(ncw.perm==='granted')ncwScan(true);}
let ncwTimed=false;
const NCW_EVERY=12000;   // klasör 12 saniyede bir taranır (sekme arka plandayken tarayıcı en çok dakikada bire düşürebilir)
function ncwTimers(){if(ncwTimed)return;ncwTimed=true;setInterval(()=>ncwScan(),NCW_EVERY);
 addEventListener('focus',()=>ncwScan());document.addEventListener('visibilitychange',()=>{if(!document.hidden)ncwScan();});
 /* tarayıcı yeniden açıldıktan sonra klasör izni, ilk dokunuşta (kullanıcı hareketiyle) bir kez istenir; reddedilirse bu açılışta bir daha sorulmaz */
 const ask=()=>{document.removeEventListener('pointerdown',ask,true);if(ncw.h&&ncw.perm!=='granted')ncwPerm(true).then(p=>{ncw.perm=p;ncwRefresh();ncwRender();ncwScan(true);});};
 document.addEventListener('pointerdown',ask,true);}
async function ncwScan(force){if(!ncw.h||ncw.busy||nc.busy||!canEdit()||ncw.perm!=='granted'||(!force&&Date.now()-ncw.last<NCW_EVERY-4000))return;
 ncw.busy=true;ncw.last=Date.now();ncw.msg='';ncwRefresh();const fresh=[];let seenDirty=false;
 try{const cand=[];
  for await(const [name,h] of ncw.h.entries()){if(h.kind!=='file'||!NCW_EXT.test(name))continue;const f=await h.getFile(),key=`${name}|${f.size}|${f.lastModified}`;
   if(ncw.seen[key]||f.lastModified<ncw.since||!f.size||f.size>10e6||(ncw.fails[key]||0)>=3)continue;
   const age=Date.now()-f.lastModified;if(age>=0&&age<3000)continue;   // hâlâ yazılıyor olabilir: sonraki taramada
   cand.push({f,key});}
  cand.sort((a,b)=>a.f.lastModified-b.f.lastModified);
  for(const {f,key} of cand.slice(0,5)){ncw.msg=`Okunuyor… ${f.name}`;ncwRefresh();
   try{const recs=await ncFileRecs(f,t=>{ncw.msg=t;ncwRefresh();});ncw.msg='';
    fresh.push(...recs.filter(r=>r.mrn||!r.doc&&r.plates.length).map(r=>({...r,src:f.name})));ncw.seen[key]=Date.now();seenDirty=true;}
   catch(e){if(e?.soft){ncw.seen[key]=Date.now();seenDirty=true;ncw.msg=`${f.name}: ${e.message} · yok sayıldı`;}else{ncw.fails[key]=(ncw.fails[key]||0)+1;ncw.msg=`${f.name}: ${e.message||e}`;}}}
  if(seenDirty){const lim=Date.now()-30*864e5;for(const k of Object.keys(ncw.seen))if(ncw.seen[k]<lim)delete ncw.seen[k];await ncwSet('seen',ncw.seen);}}
 catch(e){ncw.msg=e?.name==='NotFoundError'?'Klasör bulunamadı; yeniden seçin.':'Klasör okunamadı: '+(e.message||e);if(e?.name==='NotFoundError'||e?.name==='NotAllowedError')ncw.perm='prompt';}
 ncw.busy=false;
 if(fresh.length){nc.recs=ncMerge([...nc.recs,...fresh]);ncRefresh();
  if(ncw.auto&&ncCol&&canEdit())await ncApply();
  else{const n=ncPending();toast(n?`NCTS belgesi okundu: ${n} araç için MRN / mühür hazır. “NCTS’den al” düğmesinden onaylayın.`:'NCTS belgesi okundu, panoda eşleşen yeni araç yok.');}}
 ncwRefresh();ncwRender();}
async function ncwPick(){let h;try{h=await window.showDirectoryPicker({id:'pcs-ncts',mode:'read'});}catch(e){if(e?.name!=='AbortError')toast('Bu klasör seçilemedi. İndirilenler’in kendisi seçilemez; içinde yeni bir klasör (ör. NCTS) açıp onu seçin.',true);return;}
 ncw.h=h;ncw.perm='granted';ncw.since=Date.now()-864e5;ncw.seen={};ncw.fails={};ncw.msg='';
 const ok=await ncwSet('dir',h);await ncwSet('since',ncw.since);await ncwSet('seen',{});if(!ok)toast('Klasör bu oturum için seçildi; tarayıcı kalıcı saklayamadı.',true);
 ncw.ready=true;ncwTimers();ncwRefresh();ncwScan(true);}
async function ncwOff(){ncw.h=null;ncw.perm='';ncw.seen={};await ncwSet('dir');await ncwSet('seen');await ncwSet('since');ncwRefresh();ncwRender();}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action^="nc-"],[data-action^="ncw-"],[data-action="ncts-open"],[data-action="wa-mrn"],[data-action^="k-wa-"]');if(!b)return;const a=b.dataset.action;
 if(a==='ncts-open'){const ask=ncw.h&&ncw.perm!=='granted'?ncwPerm(true):null;openNcts();if(ask)ask.then(p=>{ncw.perm=p;ncwRefresh();ncwRender();ncwScan(true);});else if(ncw.h)ncwScan(true);return;}
 if(a==='ncw-pick')return ncwPick();
 if(a==='ncw-scan'){ncwPerm(true).then(p=>{ncw.perm=p;ncwRefresh();ncwScan(true);});return;}
 if(a==='ncw-off')return ncwOff();
 if(a==='nc-read')return ncRead(b);
 if(a==='nc-apply')return ncApply(b);
 if(a==='k-wa-send'||a==='k-wa-skip'){const x=ncReady().find(y=>y.v.id===b.dataset.id);if(!x)return;if(a==='k-wa-send')sendNcRows([x]);x.r.sent=Date.now();nc.lastSent=Date.now();ncSave();render();return;}
 if(a==='nc-wa-row'){const x=ncRowsNow[+b.dataset.i];if(x&&x.v){sendNcRows([x]);x.r.sent=Date.now();nc.lastSent=Date.now();ncRefresh();}return;}
 if(a==='wa-mrn'){const v=state.visits.find(x=>x.id===b.dataset.id);if(v)sendMrn([v]);}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='ncw-auto'){ncw.auto=t.checked;try{localStorage.setItem(NCW_AUTO_KEY,t.checked?'1':'0');}catch(_){}if(t.checked)ncwScan(true);return;}if(!t.classList?.contains('nc-inc'))return;const r=nc.recs[+t.dataset.i];if(r){r.inc=t.checked;ncRefresh();}});
/* Güvenlik ekranı (?guvenlik=ANAHTAR, kurulum: supabase/guvenlik-kurulumu.sql).
   Giriş yapmadan açılır; güvenlik yalnızca plaka, müşteri, ruhsat (kilo) ve saatleri görür, yalnızca iki şey yapabilir:
     GİRİŞ -> araç TESİSTE olur, giriş saati yazılır
     ÇIKIŞ -> ayrı bir çıkış saati yazılır ("işlemler bitti" saatine dokunulmaz)
   "Bekleyenler" üç bloktur: Gelecek araçlar (giriş bekliyor) → Tesiste · işlemde → Çıkışa hazır (ofis
   "işlemleri bitti" dedi; en son biten en başta). "Çıkanlar" yalnızca seçilen aralığın araçlarını gösterir.
   Tarih aralığı seçilebilir (Bugün / Bu hafta ya da en fazla 31 gün); "Rapor" sekmesinden giriş-çıkışlar
   müşteri bazında kopyalanır / WhatsApp'ta paylaşılır. Yanlış basılan düğme 15 dk içinde geri alınabilir; işaretleme son 7 gün ile yarın arasında
   (sunucu da aynı kuralları uygular). Liste 10 sn'de bir yenilenir. */
const GUARD_UNDO_MS=15*60000,GUARD_POLL_MS=10000;
const guard={rows:[],today:'',from:'',to:'',skew:0,loaded:false,error:'',fatal:'',why:'',busy:new Set(),q:'',tab:'wait',repSt:'',at:'',seq:0,canMark:true,drv:null,sel:new Set()};
const gView=()=>GUARD_VIEW||!guard.canMark; // izleme linki: GİRİŞ / ÇIKIŞ yok
const gIn=v=>!!(v.onsite||v.onsite_at),gOut=v=>!!v.exit_at,gNow=()=>Date.now()+guard.skew;
const gToday=()=>guard.today||localToday();
function guardRange(){const f=guard.from||gToday();return {from:f,to:guard.to||f};}
function guardWeek(){const t=gToday(),m=addDays(t,-((weekday(t)+6)%7));return {from:m,to:weekday(t)===0?t:addDays(m,5)};}
const gCanMark=v=>!gView()&&!!v.visit_date&&v.visit_date>=addDays(gToday(),-7)&&v.visit_date<=addDays(gToday(),1);
/* Zayıf mobil bağlantıda cevapsız kalan istek ekranı kilitlemesin: süre dolunca bırakılır, yenisi denenir */
function guardRpc(name,params,ms){let t;const ac=typeof AbortController==='function'?new AbortController():null;let q=client.rpc(name,params);if(ac&&typeof q?.abortSignal==='function')q=q.abortSignal(ac.signal);
 return Promise.race([Promise.resolve(q),new Promise((_,rej)=>{t=setTimeout(()=>{ac?.abort();rej(Object.assign(new Error('Sunucu yanıt vermedi'),{code:'TIMEOUT'}));},ms);})]).finally(()=>clearTimeout(t));}
const timeNowSec=()=>new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date());
async function guardLoad(){const params={p_token:GUARD_TOKEN||null};if(guard.from){params.p_from=guard.from;params.p_to=guard.to||guard.from;}const seq=++guard.seq;
 guard.loading=true;guard.lastLoad=Date.now();document.querySelector('[data-action="guard-refresh"]')?.classList.add('spin');
 try{const {data,error}=await guardRpc('guard_board',params,15000);if(error)throw error;if(seq!==guard.seq)return;
  const was=guard.loaded?new Map(guard.rows.map(v=>[v.id,!!v.done])):null;
  Object.assign(guard,{rows:Array.isArray(data?.visits)?data.visits:[],today:data?.today||localToday(),skew:data?.now?Date.parse(data.now)-Date.now():0,loaded:true,error:'',fatal:'',why:'',sqlOld:false,at:timeNowSec(),canMark:data?.can_mark!==false});
  if(was)for(const v of guard.rows)if(v.done&&was.get(v.id)===false)justChangedMap.set(v.id,Date.now());
  for(const id of [...guard.sel])if(!guard.rows.some(v=>v.id===id&&gOut(v)))guard.sel.delete(id);}   // çıkışı geri alınan / listeden kalkan araç seçimden düşer
 catch(e){if(seq!==guard.seq)return;
  if(e?.code==='42501'){const off=GUARD_ACCT&&!GUARD_ACCT.active,msg=String(e?.message||'');
   /* hesap açıkken "linki geçersiz" yanıtı: veritabanında guard_board'un eski (yalnızca linkle çalışan) sürümü duruyor */
   const oldSql=!!GUARD_ACCT&&!off&&/linki geçersiz/i.test(msg);guard.sqlOld=oldSql;
   guard.fatal=!GUARD_ACCT?'Bu güvenlik linki geçersiz ya da yenilenmiş. Yeni linki ofisten isteyin.':off?'Bu hesabın erişimi ofis tarafından durdurulmuş.':oldSql?'Veritabanı kurulumu tamamlanmamış.':'Bu hesabın güvenlik ekranına erişimi yok.';guard.why=GUARD_ACCT&&!off?msg:'';}
  else if(e?.code==='PGRST202'&&guard.from){guard.from=guard.to='';toast('Tarih seçimi için ofisin Supabase’de guvenlik-kurulumu.sql dosyasının yeni halini çalıştırması gerekiyor.',true);return guardLoad();}
  else if(e?.code==='PGRST202')guard.fatal='Güvenlik ekranı henüz kurulmadı. Ofis, Supabase’de guvenlik-kurulumu.sql dosyasını çalıştırmalı.';
  else if(e?.code==='22023'&&guard.from){guard.from=guard.to='';toast(e.message,true);return guardLoad();}
  else guard.error=e?.code==='TIMEOUT'?'Bağlantı yavaş; liste birkaç saniye içinde yeniden denenecek.':isNetErr(e)?'İnternet bağlantısı yok. Bağlantı gelince liste kendiliğinden yenilenir.':'Liste yenilenemedi: '+(e?.message||e);}
 guard.loading=false;renderGuard();}
/* ---- Sürücüye mesaj (güvenlik ekranı) ----
   Güvenlik sürücünün adını ve telefonunu karta yazar; "PARK ALANI MÜSAİT KANTARA GELİNİZ" mesajı plakanın ülkesine uygun dilde
   hazırlanır (dil elle de seçilir) ve WhatsApp'ta o numaraya açılır; gönder düğmesine güvenlik basar. Ad ve telefon araç kaydına
   yazılır (guard_driver, supabase/guvenlik-kurulumu.sql); kayıt yazılamazsa mesaj yine açılır. */
const DRV_LANG={
 tr:['Türkçe','PARK ALANI MÜSAİT KANTARA GELİNİZ'],
 en:['English','PARKING AREA IS AVAILABLE. PLEASE COME TO THE WEIGHBRIDGE.'],
 bg:['Български','ПАРКИНГЪТ Е СВОБОДЕН. МОЛЯ, ЕЛАТЕ НА КАНТАРА.'],
 ro:['Română','LOCUL DE PARCARE ESTE LIBER. VĂ RUGĂM SĂ VENIȚI LA CÂNTAR.'],
 el:['Ελληνικά','Ο ΧΩΡΟΣ ΣΤΑΘΜΕΥΣΗΣ ΕΙΝΑΙ ΔΙΑΘΕΣΙΜΟΣ. ΠΑΡΑΚΑΛΟΥΜΕ ΠΡΟΣΕΛΘΕΤΕ ΣΤΗ ΓΕΦΥΡΟΠΛΑΣΤΙΓΓΑ.'],
 hu:['Magyar','A PARKOLÓ SZABAD. KÉRJÜK, JÖJJÖN A HÍDMÉRLEGHEZ.'],
 cs:['Čeština','PARKOVIŠTĚ JE VOLNÉ. PŘIJEĎTE PROSÍM NA VÁHU.'],
 sq:['Shqip','VENDPARKIMI ËSHTË I LIRË. JU LUTEMI VINI TEK PESHORJA.'],
 uk:['Українська','МІСЦЕ НА ПАРКІНГУ ВІЛЬНЕ. БУДЬ ЛАСКА, ПІД’ЇЖДЖАЙТЕ НА ВАГИ.'],
 ru:['Русский','ПАРКОВКА СВОБОДНА. ПОЖАЛУЙСТА, ПОДЪЕЗЖАЙТЕ НА ВЕСЫ.'],
 sr:['Srpski','PARKING JE SLOBODAN. MOLIMO VAS, DOĐITE NA VAGU.'],
 pl:['Polski','MIEJSCE NA PARKINGU JEST WOLNE. PROSZĘ PODJECHAĆ NA WAGĘ.']};
const DRV_BY_COUNTRY={TR:'tr',BG:'bg',RO:'ro',MD:'ro',GR:'el',HU:'hu',CZ:'cs',AL:'sq',UA:'uk',PL:'pl',SK:'cs',RS:'sr',BA:'sr',HR:'sr',MK:'sr'},DRV_CALL={TR:'90',BG:'359',RO:'40',MD:'373',GR:'30',HU:'36',CZ:'420',AL:'355',UA:'380',PL:'48',SK:'421',SI:'386',HR:'385',RS:'381',BA:'387',MK:'389',LT:'370',LV:'371',EE:'372',DE:'49',AT:'43',IT:'39',NL:'31'};
const drvCountry=v=>{const c=plateCountries(v.plate,v.carrier||'');return c[0]||c[1]||'';};
const drvAutoLang=v=>DRV_BY_COUNTRY[drvCountry(v)]||'en';
const drvLang=(v,d)=>DRV_LANG[d.lang]?d.lang:drvAutoLang(v);
/* telefon -> WhatsApp numarası (yalnızca rakam, ülke kodlu). "+359…" ve "00359…" olduğu gibi; "0532…" ve ülke kodsuz kısa numara plakanın ülke koduyla */
function drvPhone(raw,v){let s=String(raw||'').replace(/[^\d+]/g,'');if(!s)return '';
 if(s.startsWith('+'))s=s.slice(1);else if(s.startsWith('00'))s=s.slice(2);
 else{const code=DRV_CALL[drvCountry(v)]||'90';s=s.startsWith('0')?code+s.slice(1):s.length<=10?code+s:s;}
 return /^\d{8,15}$/.test(s)?s:'';}
const drvMessage=(v,d)=>[String(d.name||'').trim(),String(d.phone||'').trim(),'PCS TRANSİT',DRV_LANG[drvLang(v,d)][1]].filter(Boolean).join('\n');
function drvForm(v){const d=guard.drv,auto=drvAutoLang(v),num=drvPhone(d.phone,v);
 return `<form class="guard-drv" data-id="${esc(v.id)}" autocomplete="off"><label>Ad soyad<input id="drv-name" data-drv="name" value="${esc(d.name)}" maxlength="80" autocapitalize="words" enterkeyhint="next" aria-label="Sürücünün adı soyadı"></label>
 <label>Telefon<input id="drv-phone" data-drv="phone" type="tel" inputmode="tel" value="${esc(d.phone)}" maxlength="24" placeholder="+359 88 123 4567" aria-label="Sürücünün telefon numarası"></label>
 <label>Mesaj dili<select id="drv-lang" data-drv="lang" aria-label="Mesaj dili"><option value="auto"${d.lang==='auto'?' selected':''}>Otomatik · ${esc(DRV_LANG[auto][0])} (plakaya göre)</option>${Object.entries(DRV_LANG).map(([k,l])=>`<option value="${k}"${d.lang===k?' selected':''}>${esc(l[0])}</option>`).join('')}</select></label>
 <pre class="guard-drv-prev" id="drv-prev">${esc(drvMessage(v,d))}</pre><small class="guard-drv-num" id="drv-num">${num?'WhatsApp numarası: +'+esc(num):'Telefon yazılınca WhatsApp numarası burada görünür'}</small>
 <div class="guard-drv-acts"><button type="button" class="guard-drv-send" data-action="guard-drv-send" data-id="${esc(v.id)}">${icon('wa')}<span>WhatsApp’ta gönder</span></button><button type="button" class="guard-drv-save" data-action="guard-drv-save" data-id="${esc(v.id)}">Kaydet</button><button type="button" class="guard-drv-close" data-action="guard-drv" data-id="${esc(v.id)}">Kapat</button></div></form>`;}
function drvPreview(){const d=guard.drv,v=d&&guard.rows.find(x=>x.id===d.id);if(!v)return;const p=document.getElementById('drv-prev'),n=document.getElementById('drv-num'),num=drvPhone(d.phone,v);
 if(p)p.textContent=drvMessage(v,d);if(n)n.textContent=num?'WhatsApp numarası: +'+num:'Telefon yazılınca WhatsApp numarası burada görünür';}
/* sürücü bilgisini kaydeder; sessiz=true: hata olursa yalnızca uyarı verir (mesaj yine de açılacak) */
async function drvSave(v,silent){const d=guard.drv;if(!d||d.id!==v.id||gView())return false;
 const name=String(d.name||'').trim(),phone=String(d.phone||'').replace(/[^\d+]/g,'');if(name===(v.driver_name||'')&&phone===(v.driver_phone||''))return true;
 try{const {data,error}=await guardRpc('guard_driver',{p_token:GUARD_TOKEN||null,p_visit_id:v.id,p_name:name,p_phone:phone},20000);if(error)throw error;
  if(data&&typeof data==='object')Object.assign(v,data);renderGuard();if(!silent)toast('Sürücü bilgisi kaydedildi.');return true;}
 catch(e){toast(e?.code==='PGRST202'?'Sürücü bilgisi kaydedilemedi: ofis Supabase’de guvenlik-kurulumu.sql dosyasını yeniden çalıştırmalı.':e?.code==='TIMEOUT'?'Bağlantı yavaş; sürücü bilgisi kaydedilmemiş olabilir.':e?.code==='42501'?'Sürücü bilgisi kaydedilemedi: '+(e?.message||'yetki yok'):isNetErr(e)?'İnternet yok; sürücü bilgisi kaydedilmedi.':(e?.message||'Sürücü bilgisi kaydedilemedi.'),true);return false;}}
async function drvSend(v){const d=guard.drv;if(!d||d.id!==v.id)return;const num=drvPhone(d.phone,v);
 if(!num){toast('Sürücünün telefon numarasını yazın (örn. +359 88 123 4567).',true);document.getElementById('drv-phone')?.focus();return;}
 const msg=drvMessage(v,d);await drvSave(v,true);waLaunch(num,msg);}
/* Kart: GİRİŞ ve ÇIKIŞ yan yana, aynı blokta. Basılan düğme saatini gösterir ("✓ GİRİŞ 10:29").
   ÇIKIŞ, giriş yapılmadan basılamaz. Eski günlerin araçlarında düğmeler yalnızca bilgi gösterir.
   Çıkış yapan aracın kartında giriş-çıkış bilgisini WhatsApp'ta paylaşma düğmesi vardır. */
function guardCard(v,ctx){const board=ctx==='board',busy=guard.busy.has(v.id),inn=gIn(v),out=gOut(v),dis=busy?' disabled':'',can=gCanMark(v);const {from}=guardRange();
 const recent=t=>t&&gNow()-Date.parse(t)<GUARD_UNDO_MS;
 const inBtn=inn?`<div class="guard-btn in done">${icon('check')}<span>Giriş</span><b>${v.onsite_at?esc(tsTime(v.onsite_at)):'✓'}</b></div>`
  :can?`<button type="button" class="guard-btn in" data-action="guard-mark" data-k="giris" data-id="${esc(v.id)}"${dis}>${stIcon('onsite',true)}<span>Giriş</span></button>`
  :`<div class="guard-btn in off"><span>Giriş</span><b>—</b></div>`;
 const outBtn=out?`<div class="guard-btn out done">${icon('check')}<span>Çıkış</span><b>${esc(tsTime(v.exit_at))}</b></div>`
  :can&&inn?`<button type="button" class="guard-btn out" data-action="guard-mark" data-k="cikis" data-id="${esc(v.id)}"${dis}><span>Çıkış</span>${icon('chevron')}</button>`
  :`<div class="guard-btn out off" title="${can?'Önce GİRİŞ yapılmalı':''}"><span>Çıkış</span>${can?'<b>önce giriş</b>':''}</div>`;
 const undo=!can?'':out?(recent(v.exit_at)?'cikis_geri':''):inn&&recent(v.onsite_at)?'giris_geri':'',ready=!!v.done&&!out&&!board;
 const showDate=v.visit_date&&(v.visit_date<from||guard.from);
 return `<article class="saha-card guard-card${out&&guard.tab!=='out'?' is-done':''}${ready?' is-ready':''}${justChanged(v.id)?' just-changed':''}${guard.sel.has(v.id)?' is-sel':''}" style="--bc:${custColor(v.customer)}"><div class="saha-card-top">${plateHTML(v.plate)}${showDate?`<span class="guard-old">${esc(fmt(v.visit_date,{day:'numeric',month:'long'}))}</span>`:v.visit_time?`<span class="saha-time">${icon('clock')}${esc(String(v.visit_time).slice(0,5))}</span>`:''}</div>
 <div class="guard-meta"><div class="saha-cust"><i></i>${esc(v.customer||'Müşterisiz')}</div>${kgText(v.registration)?`<span class="guard-reg" title="Ruhsat">${icon('doc')}Ruhsat <b>${esc(kgText(v.registration))}</b></span>`:''}</div>
 ${v.mrn||v.seal_no?`<div class="guard-ncts">${v.mrn?`<span>MRN <b>${esc(v.mrn)}</b></span>`:''}${v.seal_no?`<span>Mühür <b>${esc(v.seal_no)}</b></span>`:''}</div>`:''}
 ${!board&&(ready||inn&&!out)?`<div class="guard-state${v.done?' ok':''}">${v.done?`${icon('check')}İşlemleri bitti · çıkabilir`:`${icon('clock')}İşlemleri sürüyor`}</div>`:''}
 <div class="guard-pair">${inBtn}${outBtn}</div>
 ${gView()?(v.driver_name||v.driver_phone?`<div class="guard-driver"><span class="guard-drv-info">${esc([v.driver_name,v.driver_phone].filter(Boolean).join(' · '))}</span></div>`:''):`<div class="guard-driver">${v.driver_name||v.driver_phone?`<span class="guard-drv-info">${esc([v.driver_name,v.driver_phone].filter(Boolean).join(' · '))}</span>`:''}<button type="button" class="guard-drv-btn" data-action="guard-drv" data-id="${esc(v.id)}" aria-expanded="${guard.drv?.id===v.id}">${icon('wa')}<span>${v.driver_phone?'Sürücüye mesaj':'Sürücü · mesaj'}</span></button></div>${guard.drv?.id===v.id?drvForm(v):''}`}
 ${undo||out?`<div class="guard-foot">${out?`<button type="button" class="guard-sel${guard.sel.has(v.id)?' on':''}" data-action="guard-sel" data-id="${esc(v.id)}" aria-pressed="${guard.sel.has(v.id)}" title="Toplu paylaşmak için seç"><span class="gs-box">${guard.sel.has(v.id)?icon('check'):''}</span><span>Seç</span></button>`:''}${out?`<button type="button" class="guard-wa" data-action="guard-card-wa" data-id="${esc(v.id)}" title="Giriş-çıkış bilgisini WhatsApp’ta paylaş">${icon('wa')}<span>WhatsApp</span></button>`:''}${undo?`<button type="button" class="guard-undo" data-action="guard-mark" data-k="${undo}" data-id="${esc(v.id)}"${dis}>${icon('undo')}${undo==='cikis_geri'?'Çıkışı geri al':'Girişi geri al'}</button>`:''}</div>`:''}</article>`;}
/* Rapor: seçilen aralığın araçları müşteri bazında; panodaki "Günlük giriş – çıkış" penceresiyle aynı biçim */
function guardRepRows(st,cust){const {from,to}=guardRange(),q=norm(guard.q);
 return guard.rows.filter(v=>v.visit_date>=from&&v.visit_date<=to&&(cust==null||(v.customer||'')===cust)&&(!q||norm(v.plate).includes(q)||norm(v.customer).includes(q))&&(!st||(st==='out'?!!outAt(v):st==='in'?!!v.onsite_at&&!outAt(v):true)))
  .sort((a,b)=>(a.customer||'').localeCompare(b.customer||'','tr')||a.visit_date.localeCompare(b.visit_date)||String(a.onsite_at||'~').localeCompare(String(b.onsite_at||'~'))||a.plate.localeCompare(b.plate));}
function guardReport(){const st=guard.repSt||'',all=guardRepRows(''),rows=guardRepRows(st);const groups=new Map();for(const v of rows){const k=v.customer||'';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(v);}
 const chip=(k,l,n)=>`<button type="button" class="reg-cc${st===k?' active':''}" data-action="guard-rep-st" data-st="${k}" aria-pressed="${st===k}">${l} <b>${n}</b></button>`;
 return `<div class="guard-rep"><div class="guard-rep-bar"><div class="reg-countries" role="group" aria-label="Duruma göre süz">${chip('','Tümü',all.length)}${chip('out','Çıkış yapanlar',all.filter(v=>outAt(v)).length)}${chip('in','Hâlâ içeride',all.filter(v=>v.onsite_at&&!outAt(v)).length)}</div>${rows.length?`<div class="gd-acts"><button type="button" class="btn" data-action="guard-rep-copy">${icon('copy')}Tümünü kopyala (${rows.length})</button><button type="button" class="btn gate-wa" data-action="guard-rep-wa">${icon('wa')}Tümünü WhatsApp’ta paylaş</button></div>`:''}</div>
 ${rows.length?[...groups.entries()].map(([c,list])=>`<section class="gd-group" style="--bc:${custColor(c)}"><header><span class="gd-dot"></span><b>${esc(c||'Müşterisiz')}</b><small>${list.length} araç</small><span class="gd-acts"><button type="button" class="btn small" data-action="guard-rep-copy" data-cust="${esc(c)}">${icon('copy')}Kopyala</button><button type="button" class="btn small gate-wa" data-action="guard-rep-wa" data-cust="${esc(c)}">${icon('wa')}WhatsApp</button></span></header>
 <table class="gd-table"><thead><tr><th>PLAKA</th><th>TESİS GİRİŞ</th><th>İŞLEM BİTTİ</th><th>TESİS ÇIKIŞ</th><th>KALMA</th></tr></thead><tbody>${list.map(v=>`<tr><td>${plateHTML(v.plate,'sm',v.carrier)}</td><td class="gate-ts">${tsText(v.onsite_at)}</td><td class="gate-ts">${tsText(v.done_at)}</td><td class="gate-ts">${exitCell(v)}</td><td class="gate-dur">${esc(stayText(v))}</td></tr>`).join('')}</tbody></table></section>`).join('')
  +(rows.some(v=>!v.exit_at&&v.done_at)?'<p class="help-note">* Güvenlik çıkışı işlenmemiş; işlemlerin bittiği saat gösteriliyor.</p>':'')
  :`<div class="saha-empty">${icon('check')}<b>Bu aralıkta ${st==='out'?'çıkış yapan ':st==='in'?'içeride ':''}araç yok</b></div>`}</div>`;}
/* Toplu paylaşım: çıkış yapmış araçlar seçilir, hepsinin giriş-çıkış bilgisi tek WhatsApp mesajında gider */
const gSelRows=()=>guard.rows.filter(v=>guard.sel.has(v.id)&&gOut(v)).sort((a,b)=>String(a.exit_at).localeCompare(String(b.exit_at)));
function gSelAllBtn(list){const ids=list.filter(gOut).map(v=>v.id);if(ids.length<2)return '';const all=ids.every(id=>guard.sel.has(id));
 return `<button type="button" class="guard-selall" data-action="guard-sel-all" data-ids="${ids.join(',')}">${all?'Seçimi kaldır':`Hepsini seç (${ids.length})`}</button>`;}
function gSelBar(){const n=gSelRows().length;if(!n)return '';
 return `<div class="guard-selbar" role="region" aria-label="Seçilen araçlar"><b>${n} araç seçildi</b><div class="guard-selacts"><button type="button" class="guard-selwa" data-action="guard-sel-wa">${icon('wa')}<span>WhatsApp’ta paylaş</span></button><button type="button" class="guard-selcp" data-action="guard-sel-copy">Kopyala</button><button type="button" class="guard-selno" data-action="guard-sel-clear">Temizle</button></div></div>`;}
function guardSelShare(how){const rows=gSelRows();if(!rows.length)return;const text=rows.map(gateText).join('\n\n');
 if(how==='wa'){waLaunch('',text);toast(`${rows.length} aracın bilgisi WhatsApp’a aktarıldı; kişiyi ya da grubu seçip gönderin.`);}
 else copyOut(text,'',`${rows.length} aracın giriş-çıkış bilgisi kopyalandı.`);
 guard.sel.clear();renderGuard();}
function renderGuard(){const app=document.getElementById('app');document.title=gView()?'Güvenlik izleme · PCS TRANSİT':'Güvenlik · PCS TRANSİT';
 const out=GUARD_ACCT?`<button type="button" class="saha-icon guard-signout" data-action="guard-signout" aria-label="Çıkış yap" title="Çıkış yap">${icon('logout')}</button>`:'';
 if(guard.fatal){app.innerHTML=`<div class="saha guard"><div class="guard-fatal">${icon('info')}<b>${esc(guard.fatal)}</b>${GUARD_ACCT?`<p class="guard-fatal-help">${guard.sqlOld?'Ofiste: Supabase → <b>SQL Editor</b>’de <b>guvenlik-kurulumu.sql</b> dosyasının <b>tamamı</b> yeniden çalıştırılmalı; beş kontrol satırı “tamam” olmalı.':'Ofiste: <b>Ayarlar → Güvenlik hesapları</b> bölümünde bu e-posta listede olmalı ve durumu “Açık” olmalı; değilse “Erişimi aç”a basılır.'}${guard.why?`<small>Sunucu yanıtı: ${esc(guard.why)}</small>`:''}</p><button type="button" class="btn" data-action="guard-signout">${icon('logout')}Çıkış yap</button>`:''}</div></div>`;return;}
 const q=norm(guard.q),rows=guard.rows,dark=getTheme()==='dark',today=gToday(),{from,to}=guardRange(),week=guardWeek();
 const match=v=>!q||norm(v.plate).includes(q)||norm(v.customer).includes(q);
 const inRange=v=>v.visit_date>=from&&v.visit_date<=to,isOut=v=>gOut(v)&&inRange(v),isAll=v=>inRange(v)||!gOut(v);
 const tabs=[['wait','Bekleyenler',rows.filter(v=>!gOut(v)).length],['out','Çıkanlar',rows.filter(isOut).length],['all','Tümü',rows.filter(isAll).length],['rep','Rapor · paylaş',guardRepRows('').length]];
 const tab=tabs.find(t=>t[0]===guard.tab)?.[0]||'wait';const list=rows.filter(match);
 const byTime=(a,b)=>a.visit_date.localeCompare(b.visit_date)||String(a.visit_time||'~').localeCompare(String(b.visit_time||'~'))||a.plate.localeCompare(b.plate);
 let body;
 if(!guard.loaded)body=`<div class="saha-empty">${icon('clock')}<b>Yükleniyor…</b></div>`;
 else if(tab==='rep')body=guardReport();
 else if(tab==='wait'){
  const ready=list.filter(v=>v.done&&!gOut(v)).sort((a,b)=>String(b.done_at||'').localeCompare(String(a.done_at||''))||byTime(a,b));
  const coming=list.filter(v=>!gIn(v)&&!gOut(v)&&!v.done).sort(byTime);
  const inside=list.filter(v=>gIn(v)&&!gOut(v)&&!v.done).sort((a,b)=>String(a.onsite_at||'~').localeCompare(String(b.onsite_at||'~'))||byTime(a,b));
  const justOut=list.filter(v=>gOut(v)&&gNow()-Date.parse(v.exit_at)<GUARD_UNDO_MS).sort((a,b)=>String(b.exit_at).localeCompare(String(a.exit_at)));
  const cols=[['coming','Gelecek araçlar','Giriş bekleniyor',stIcon('onsite',true),coming],['inside','Tesiste · işlemde','Giriş yapıldı, işlemleri sürüyor',icon('clock'),inside],['ready','Çıkışa hazır','İşlemleri bitti, çıkabilir',icon('check'),ready]];
  const cards=l=>l.map(v=>guardCard(v,'board')).join('');
  body=q&&!coming.length&&!inside.length&&!ready.length&&!justOut.length?`<div class="saha-empty">${icon('search')}<b>Eşleşen araç yok</b><small>Araç listede yoksa ofise haber verin.</small></div>`
   :`<nav class="guard-jump" aria-label="Bloklara git">${cols.map(([k,t,,,l])=>`<button type="button" class="${k}" data-action="guard-jump" data-k="${k}">${esc(t)}<b>${l.length}</b></button>`).join('')}</nav>
   <div class="guard-board">${cols.map(([k,t,sub,ic,l])=>`<section class="guard-col ${k}" id="guard-col-${k}" aria-label="${esc(t)}"><header class="guard-col-head"><span class="guard-col-ic">${ic}</span><div><b>${esc(t)}</b><small>${esc(sub)}</small></div><span class="guard-col-n">${l.length}</span></header>
    <div class="guard-col-list">${l.length?cards(l):`<p class="guard-col-empty">${k==='coming'?'Gelecek araç yok':k==='inside'?'Tesiste araç yok':'Çıkışa hazır araç yok'}</p>`}${k==='ready'&&!justOut.length&&rows.filter(isOut).length?`<button type="button" class="guard-tohint" data-action="guard-to-out">${icon('wa')}<span>Çıkan ${rows.filter(isOut).length} aracı seçip tek mesajla paylaş</span></button>`:''}${k==='ready'&&justOut.length?`<div class="guard-col-seprow"><p class="guard-col-sep">${gView()?'Az önce çıkanlar':'Az önce çıkanlar · 15 dk geri alınabilir'}</p>${gSelAllBtn(justOut)}</div>${cards(justOut)}`:''}</div></section>`).join('')}</div>`;}
 else{const l=(tab==='out'?list.filter(isOut).sort((a,b)=>String(b.exit_at).localeCompare(String(a.exit_at))):list.filter(isAll).sort(byTime));
  body=l.length?`${tab==='out'||tab==='all'?`<div class="guard-selrow"><span class="guard-selhint">Birden çok aracı tek mesajla paylaşmak için çıkan araçlarda <b>Seç</b>’e basın.</span>${gSelAllBtn(l)}</div>`:''}<div class="saha-grid">${l.map(guardCard).join('')}</div>`:`<div class="saha-empty">${icon('check')}<b>${q?'Eşleşen araç yok':'Bu listede araç yok'}</b></div>`;}
 const title=from===to?`${fmt(from,{day:'numeric',month:'long'})} ${DAYS[weekday(from)-1]||'Pazar'}`:`${fmt(from,{day:'numeric',month:'short'})} – ${fmt(to,{day:'numeric',month:'short'})}`;
 const focus=document.activeElement?.id,sel=document.activeElement?.selectionStart;
 app.innerHTML=`<div class="saha guard"><div class="guard-head"><header class="saha-top"><div class="saha-brand"><img src="logo.svg" alt=""><div><b>PCS TRANSİT</b><small>${gView()?'Güvenlik · izleme':GUARD_ACCT?'Güvenlik · '+esc(GUARD_ACCT.name):'Güvenlik · giriş-çıkış'}</small></div></div><div class="saha-date"><b>${esc(title)}</b><small>${guard.error?'Bağlantı sorunu':guard.loaded?'Güncel · '+esc(guard.at):'Yükleniyor…'}</small>${gView()?'<span class="guard-view-pill">Yalnızca görüntüleme</span>':''}</div><div class="saha-top-btns"><button type="button" class="saha-icon guard-refresh${guard.loading?' spin':''}" data-action="guard-refresh" aria-label="Listeyi şimdi yenile" title="Şimdi yenile (liste 10 sn’de bir kendiliğinden yenilenir)">${icon('refresh')}</button><button type="button" class="saha-icon" data-action="theme-toggle" aria-label="${dark?'Gündüz moduna geç':'Gece moduna geç'}">${icon(dark?'sun':'moon')}</button>${out}</div></header>
 <div class="guard-bar"><div class="guard-dates" role="group" aria-label="Tarih aralığı"><button type="button" class="icon-btn" data-action="guard-day-step" data-step="-1" aria-label="Önceki">${icon('left')}</button><input type="date" id="guard-from" value="${esc(from)}" max="${esc(addDays(today,7))}" aria-label="Başlangıç tarihi"><span>–</span><input type="date" id="guard-to" value="${esc(to)}" max="${esc(addDays(today,7))}" aria-label="Bitiş tarihi"><button type="button" class="icon-btn" data-action="guard-day-step" data-step="1" aria-label="Sonraki">${icon('chevron')}</button></div>
 <div class="guard-presets" role="group" aria-label="Hızlı tarih seçimi">${[['guard-today','Bugün',from===today&&to===today],['guard-week','Bu hafta',from===week.from&&to===week.to]].map(([a,l,on])=>`<button type="button" class="${on?'active':''}" data-action="${a}" aria-pressed="${on}">${l}</button>`).join('')}</div>
 <label class="saha-input guard-search">${icon('search')}<input id="guard-q" placeholder="Plaka yazın" value="${esc(guard.q)}" aria-label="Plaka ara" autocapitalize="characters" autocomplete="off" enterkeyhint="search"></label></div>
 <div class="saha-tabs" role="group" aria-label="Liste">${tabs.map(([k,l,n])=>`<button type="button" class="saha-tab${tab===k?' active':''}" data-action="guard-tab" data-k="${k}" aria-pressed="${tab===k}">${l}<b>${n}</b></button>`).join('')}</div></div>
 ${guard.error?`<div class="guard-alert" role="alert">${icon('info')}<span>${esc(guard.error)}</span></div>`:''}${body}${gSelBar()}</div>`;
 if(focus==='guard-q'||focus==='drv-name'||focus==='drv-phone'){const i=document.getElementById(focus);i?.focus();if(sel!=null)try{i?.setSelectionRange(sel,sel);}catch(_){}}}
function setGuardRange(f,t){const today=gToday();if(!validDate(f)||!validDate(t))return;if(t<f)[f,t]=[t,f];
 if((dateObj(t)-dateObj(f))/DAY>30){toast('En fazla 31 günlük aralık seçilebilir.',true);t=addDays(f,30);}
 if(t>addDays(today,7)){toast('İleri tarih en fazla 1 hafta seçilebilir.',true);return renderGuard();}
 if(f<addDays(today,-62)){toast('Güvenlik ekranında en fazla 2 ay öncesi gösterilir.',true);return renderGuard();}
 if(f===today&&t===today)guard.from=guard.to='';else{guard.from=f;guard.to=t;}guard.loaded=false;renderGuard();guardLoad();}
async function guardMark(id,k){const v=guard.rows.find(x=>x.id===id);if(!v||guard.busy.has(id)||gView())return;guard.busy.add(id);renderGuard();
 try{const {data,error}=await guardRpc('guard_mark',{p_token:GUARD_TOKEN||null,p_visit_id:id,p_action:k},20000);if(error)throw error;
  if(data&&typeof data==='object')Object.assign(v,data);justChangedMap.set(id,Date.now());guard.q='';
  toast(`${v.plate} ${{giris:'giriş yaptı, tesiste.',cikis:'çıkış yaptı.',giris_geri:'girişi geri alındı.',cikis_geri:'çıkışı geri alındı.'}[k]}`);}
 catch(e){toast(e?.code==='TIMEOUT'?'Bağlantı yavaş; işlem kaydedilmemiş olabilir. Liste yenileniyor, kartı kontrol edin.':e?.code==='42501'?(GUARD_ACCT?'İşlem reddedildi: '+(e?.message||'yetki yok'):'Bu güvenlik linki artık geçersiz.'):isNetErr(e)?'İnternet bağlantısı yok; işlem kaydedilmedi. Tekrar deneyin.':(e?.message||'İşlem kaydedilemedi.'),true);}
 finally{guard.busy.delete(id);}
 await guardLoad();}
function guardShare(how,cust){const rows=guardRepRows(guard.repSt||'',cust==null?null:cust);if(!rows.length)return;const text=rows.map(gateText).join('\n\n');
 if(how==='wa')waLaunch('',text);else copyOut(text,'',`${rows.length} aracın giriş-çıkış bilgisi kopyalandı.`);}
function guardStart(){if(guard.started)return;guard.started=true;document.documentElement.classList.add('guard-mode');renderGuard();guardLoad();keepAwake(true);
 /* önceki istek bitmeden (ya da 15 sn süresi dolmadan) yenisi başlamaz: bağlantı takılırsa ekranda uyarı çıkar */
 setInterval(()=>{if(!document.hidden&&!guard.busy.size&&!guard.loading)guardLoad();},GUARD_POLL_MS);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){guardLoad();wakeLock=null;keepAwake(true);}});
 window.addEventListener('online',guardLoad);
 const back=()=>{if(!document.hidden&&Date.now()-(guard.lastLoad||0)>5000)guardLoad();};window.addEventListener('focus',back);window.addEventListener('pageshow',back);}
/* Giriş yapan kişi güvenlik hesabı mı? Ağ hatasında bir sonraki senkronda yeniden sorulur;
   fonksiyon yoksa (SQL eski) herkes eskisi gibi ofis panosuna girer. */
async function guardAccountCheck(){try{const {data,error}=await client.rpc('guard_account');if(error){if(!isNetErr(error))guardChecked=true;return null;}guardChecked=true;return data&&typeof data==='object'?data:null;}catch(e){if(!isNetErr(e))guardChecked=true;return null;}}
function enterGuardAccount(g){GUARD_ACCT={name:String(g.name||'').trim()||'Güvenlik',active:g.active!==false};stopRealtime();state=realState=emptyState();clearCache();closeModal();
 if(!GUARD_ACCT.active)guard.fatal='Bu hesabın erişimi ofis tarafından durdurulmuş.';guardStart();}
document.addEventListener('click',e=>{if(!inGuard())return;const b=e.target.closest('[data-action^="guard-"]');if(!b||b.disabled)return;const a=b.dataset.action;
 if(a==='guard-signout'){b.disabled=true;(async()=>{try{await client.auth.signOut();}catch(_){}location.reload();})();return;}
 if(a==='guard-tab'){guard.tab=b.dataset.k;return renderGuard();}
 if(a==='guard-to-out'){guard.tab='out';return renderGuard();}
 if(a==='guard-refresh')return guardLoad();
 if(a==='guard-mark')return guardMark(b.dataset.id,b.dataset.k);
 if(a==='guard-drv'){const v=guard.rows.find(x=>x.id===b.dataset.id);if(!v||gView())return;guard.drv=guard.drv?.id===v.id?null:{id:v.id,name:v.driver_name||'',phone:v.driver_phone||'',lang:'auto'};renderGuard();if(guard.drv)document.getElementById('drv-name')?.focus();return;}
 if(a==='guard-drv-save'||a==='guard-drv-send'){const v=guard.rows.find(x=>x.id===b.dataset.id);if(!v||gView()||b.disabled)return;b.disabled=true;(a==='guard-drv-send'?drvSend(v):drvSave(v,false)).finally(()=>{b.disabled=false;});return;}
 if(a==='guard-sel'){const id=b.dataset.id,v=guard.rows.find(x=>x.id===id);if(!v||!gOut(v))return;guard.sel.has(id)?guard.sel.delete(id):guard.sel.add(id);return renderGuard();}
 if(a==='guard-sel-all'){const ids=String(b.dataset.ids||'').split(',').filter(Boolean),all=ids.every(id=>guard.sel.has(id));for(const id of ids)all?guard.sel.delete(id):guard.sel.add(id);return renderGuard();}
 if(a==='guard-sel-clear'){guard.sel.clear();return renderGuard();}
 if(a==='guard-sel-wa'||a==='guard-sel-copy')return guardSelShare(a==='guard-sel-wa'?'wa':'copy');
 if(a==='guard-card-wa'){const v=guard.rows.find(x=>x.id===b.dataset.id);if(v)waLaunch('',gateText(v));return;}
 if(a==='guard-rep-st'){guard.repSt=b.dataset.st;return renderGuard();}
 if(a==='guard-rep-copy'||a==='guard-rep-wa')return guardShare(a==='guard-rep-wa'?'wa':'copy','cust' in b.dataset?b.dataset.cust:null);
 if(a==='guard-today')return setGuardRange(gToday(),gToday());
 if(a==='guard-week'){const w=guardWeek();return setGuardRange(w.from,w.to);}
 if(a==='guard-jump'){document.getElementById('guard-col-'+b.dataset.k)?.scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(a==='guard-day-step'){const {from,to}=guardRange(),n=Math.round((dateObj(to)-dateObj(from))/DAY)+1,st=Number(b.dataset.step)*n;return setGuardRange(addDays(from,st),addDays(to,st));}});
document.addEventListener('input',e=>{if(!inGuard()||e.target.id!=='guard-q')return;guard.q=e.target.value;renderGuard();});
for(const ev of ['input','change'])document.addEventListener(ev,e=>{const t=e.target;if(!inGuard()||!guard.drv||!t.dataset?.drv)return;guard.drv[t.dataset.drv]=t.value;drvPreview();});
document.addEventListener('change',e=>{if(!inGuard())return;const id=e.target.id;if(id!=='guard-from'&&id!=='guard-to')return;const r=guardRange();
 let f=id==='guard-from'?e.target.value:r.from,t=id==='guard-to'?e.target.value:r.to;if(t<f){if(id==='guard-from')t=f;else f=t;}setGuardRange(f,t);});

/* Ayarlar: güvenlik linki (yalnızca düzenleyici) */
function guardLinkEditor(){if(role!=='editor'||VIEW_TOKEN)return '';
 return `<section class="card" style="margin-top:16px"><div class="card-header"><div><h2>Güvenlik linki</h2><p>Kapıdaki güvenlik görevlisi bu linki telefonunda ya da tabletinde açar; giriş yapmadan bugünün araçlarını görür ve yalnızca <b>GİRİŞ</b> ve <b>ÇIKIŞ</b> düğmelerine basabilir. GİRİŞ aracı TESİSTE yapar; ÇIKIŞ ayrı bir çıkış saati yazar, “işlemler bitti” saatine dokunmaz.</p></div></div><div class="link-row"><input id="guard-link" type="text" readonly value="${esc(guardLink)}" placeholder="Linki görmek için “Linki göster”e basın" aria-label="Güvenlik linki">${guardLink?button('glink-copy','Kopyala','doc'):button('glink-show','Linki göster','search','primary')}</div>${guardLink?`<div class="actions" style="margin-top:12px"><a class="btn" href="${esc(guardLink)}" target="_blank" rel="noopener">${icon('tablet')}Güvenlik ekranını aç</a>${button('glink-wa','WhatsApp ile gönder','wa')}</div>`:''}<p class="help-note" style="margin-top:10px">Güvenlik ekranı yalnızca plaka, müşteri, ruhsat (kilo) ve saatleri görür; beyanname ve nakliyeci bilgilerini göremez. Link yanlış ellere geçerse “Yeni link oluştur” deyin; eski link o an çalışmaz olur.</p><div class="actions" style="margin-top:12px">${button('glink-rotate','Yeni link oluştur','refresh','danger')}</div></section>`;}
/* Ayarlar: güvenlik ekranı izleme linki (yalnızca görüntüleme; güvenlik linkinden ayrı anahtar) */
function guardViewLinkEditor(){if(role!=='editor'||VIEW_TOKEN)return '';
 return `<section class="card" style="margin-top:16px"><div class="card-header"><div><h2>Güvenlik ekranı izleme linki</h2></div></div><p class="help-note" style="margin:0 0 12px">Bu linki açan kişi güvenlik ekranını giriş yapmadan görür: gelecek, tesisteki ve çıkışa hazır araçlar, çıkanlar ve rapor. <b>GİRİŞ</b> ve <b>ÇIKIŞ</b> yapamaz. Güvenlik linkinden ayrıdır; biri yenilenince diğeri etkilenmez.</p><div class="link-row"><input id="guard-view-link" type="text" readonly value="${esc(guardViewLink)}" placeholder="Linki görmek için “Linki göster”e basın" aria-label="Güvenlik ekranı izleme linki">${guardViewLink?button('gvlink-copy','Kopyala','doc'):button('gvlink-show','Linki göster','search','primary')}</div>${guardViewLink?`<div class="actions" style="margin-top:12px"><a class="btn" href="${esc(guardViewLink)}" target="_blank" rel="noopener">${icon('tablet')}İzleme ekranını aç</a>${button('gvlink-wa','WhatsApp ile gönder','wa')}</div>`:''}<p class="help-note" style="margin-top:10px">Linki yalnızca görmesi gereken kişiye verin. Yanlış ellere geçerse “Yeni izleme linki” deyin; eski link o an çalışmaz olur.</p><div class="actions" style="margin-top:12px">${button('gvlink-rotate','Yeni izleme linki','refresh','danger')}</div></section>`;}
/* Müşteri linki (musteri.html?k=ANAHTAR): müşteri giriş yapmadan yalnızca kendi araçlarının giriş / çıkış saatlerini görür.
   Anahtar müşteri adına bağlıdır; yenilenince eski link çalışmaz (kurulum: supabase/musteri-linki-kantar-kurulumu.sql). */
async function clinkOpen(name,rotate){if(!canEdit()||VIEW_TOKEN||!name)return;
 if(rotate&&!window.confirm(`${name} için yeni link oluşturulsun mu? Eski link hemen çalışmaz olur; yeni linki müşteriye tekrar göndermeniz gerekir.`))return;
 openModal(`${modalHeader('Müşteri linki',esc(name))}<div class="modal-body"><p class="help-note">Link hazırlanıyor…</p></div>`);
 try{const {data,error}=await client.rpc(rotate?'rotate_customer_link':'get_customer_link',{p_customer:name});if(error)throw error;if(!data)throw new Error('Link alınamadı.');
  const url=location.origin+location.pathname.replace(/[^/]*$/,'')+'musteri.html?k='+encodeURIComponent(data);
  openModal(`${modalHeader('Müşteri linki',esc(name))}<div class="modal-body clink-body"><p class="help-note">Bu linki açan kişi giriş yapmadan yalnızca <b>${esc(name)}</b> müşterisinin araçlarını görür: plaka, tarih, durum, tesis giriş, işlem bitti ve çıkış saati. Beyanname, nakliyeci, ruhsat, ücret ve başka müşterilerin araçları görünmez.</p>
   <label class="clink-lab" for="clink-url">Link</label><input id="clink-url" class="clink-url" readonly value="${esc(url)}">
   <div class="actions clink-acts"><button type="button" class="btn primary" data-action="clink-copy">${icon('copy')}Kopyala</button><button type="button" class="btn cp-wa" data-action="clink-wa" data-name="${esc(name)}" data-url="${esc(url)}">${icon('wa')}WhatsApp ile gönder</button><a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${icon('arrow')}Önizle</a></div>
   <p class="help-note clink-note">${rotate?'Yeni link oluşturuldu; eski link artık çalışmıyor.':'Link yanlış kişiye gittiyse yenileyin: eski link hemen kapanır.'}</p></div>
   <div class="modal-footer"><button type="button" class="btn text" data-action="clink-rotate" data-name="${esc(name)}">${icon('refresh')}Linki yenile</button>${button('close-modal','Kapat')}</div>`);
 }catch(err){openModal(`${modalHeader('Müşteri linki',esc(name))}<div class="modal-body"><p class="help-note">${err?.code==='PGRST202'?'Önce <b>supabase/musteri-linki-kantar-kurulumu.sql</b> dosyasını Supabase > SQL Editor’de bir kez çalıştırın.':esc(friendly(err))}</p></div><div class="modal-footer">${button('close-modal','Kapat')}</div>`);}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-action^="clink-"]');if(!b)return;const a=b.dataset.action;
 if(a==='clink-open')return clinkOpen(b.dataset.name);
 if(a==='clink-rotate')return clinkOpen(b.dataset.name,true);
 if(a==='clink-copy'){const i=document.getElementById('clink-url');if(!i)return;navigator.clipboard.writeText(i.value).then(()=>toast('Müşteri linki kopyalandı.'),()=>{i.select();toast('Kopyalanamadı; linki seçip Ctrl+C ile kopyalayın.',true);});return;}
 if(a==='clink-wa'){const n=b.dataset.name,num=waNumber(n);waLaunch(num,`Merhaba, ${n} araçlarınızın tesisimize giriş ve çıkış saatlerini bu linkten görebilirsiniz:\n${b.dataset.url}`);if(!num)toast(`${n} için numara kayıtlı değil; WhatsApp'ta kişiyi seçin.`);}});
const GLINK={
 glink:{get:()=>guardLink,set:v=>{guardLink=v;},param:'guvenlik',rpc:['get_guard_link','rotate_guard_link'],copied:'Güvenlik linki kopyalandı.',
  wa:l=>`PCS TRANSİT güvenlik giriş-çıkış ekranı:\n${l}\n\nAraç kapıdan girince GİRİŞ, çıkınca ÇIKIŞ düğmesine basın.`,
  ask:'Yeni güvenlik linki oluşturulsun mu? Eski link hemen çalışmaz olur; güvenliğe yeni linki göndermeniz gerekir.',done:'Yeni güvenlik linki oluşturuldu; eski link artık çalışmıyor.'},
 gvlink:{get:()=>guardViewLink,set:v=>{guardViewLink=v;},param:'guvenlik-izle',rpc:['get_guard_view_link','rotate_guard_view_link'],copied:'İzleme linki kopyalandı.',
  wa:l=>`PCS TRANSİT kapı giriş-çıkış ekranı (yalnızca görüntüleme):\n${l}`,
  ask:'Yeni izleme linki oluşturulsun mu? Eski izleme linki hemen çalışmaz olur; güvenlik linki etkilenmez.',done:'Yeni izleme linki oluşturuldu; eski izleme linki artık çalışmıyor.'}};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action^="glink-"],[data-action^="gvlink-"]');if(!b||b.disabled)return;const [kind,a]=b.dataset.action.split('-'),L=GLINK[kind];if(!L)return;
 if(a==='copy'){try{await navigator.clipboard.writeText(L.get());toast(L.copied);}catch(_){document.getElementById(kind==='glink'?'guard-link':'guard-view-link')?.select();toast('Kopyalanamadı; linki seçip Ctrl+C ile kopyalayın.',true);}return;}
 if(a==='wa')return waLaunch('',L.wa(L.get()));
 if(!canEdit())return;
 if(a==='rotate'&&!window.confirm(L.ask))return;
 busy=true;onlineUI();
 try{const {data,error}=await client.rpc(a==='show'?L.rpc[0]:L.rpc[1]);if(error)throw error;if(!data)throw new Error('Link alınamadı.');
  L.set(location.origin+location.pathname+'?'+L.param+'='+encodeURIComponent(data));busy=false;render();if(a==='rotate')toast(L.done);}
 catch(err){toast(err?.code==='PGRST202'?'Önce guvenlik-kurulumu.sql dosyasının yeni halini Supabase’de çalıştırın.':friendly(err),true);}
 finally{busy=false;onlineUI();}});

/* Ayarlar: güvenlik hesapları (yalnızca düzenleyici). Kullanıcı Supabase'de açılır, burada güvenlik hesabı yapılır. */
const gAccts={state:'idle',list:[]};
async function loadGuardAccounts(){gAccts.state='loading';
 try{const {data,error}=await client.rpc('list_guard_accounts');if(error)throw error;gAccts.list=Array.isArray(data)?data:[];gAccts.state='ready';}
 catch(e){gAccts.list=[];gAccts.state=e?.code==='PGRST202'?'missing':'error';}
 if(ui.page==='settings')render();}
function guardAccountsEditor(){if(role!=='editor'||VIEW_TOKEN)return '';if(gAccts.state==='idle')setTimeout(loadGuardAccounts,0);
 const st=a=>!a.active?['off','Erişim durduruldu']:!a.has_user?['warn','Supabase’de kullanıcı yok']:['ok',a.last_sign_in_at?'Açık · son giriş '+tsText(a.last_sign_in_at):'Açık · henüz giriş yapmadı'];
 const rows=gAccts.state==='missing'?`<div class="notice">${icon('info')}<div>Önce guvenlik-kurulumu.sql dosyasının yeni halini Supabase’de çalıştırın.</div></div>`
  :gAccts.state==='error'?`<p class="help-note">Liste alınamadı. ${button('gacc-reload','Tekrar dene','refresh','small')}</p>`
  :gAccts.state!=='ready'?'<p class="help-note">Yükleniyor…</p>'
  :gAccts.list.length?`<div class="gacc-list">${gAccts.list.map(a=>{const [k,t]=st(a),e=esc(a.email);return `<div class="gacc-row${a.active?'':' off'}"><span class="gacc-ic">${icon('user')}</span><div class="gacc-who"><b>${esc(a.name||a.email.split('@')[0])}</b><small>${e}</small></div><span class="gacc-st ${k}">${esc(t)}</span><div class="gacc-acts"><button type="button" class="btn small" data-action="${a.active?'gacc-off':'gacc-on'}" data-email="${e}" data-name="${esc(a.name)}">${a.active?'Erişimi durdur':'Erişimi aç'}</button>${a.has_user?'':`<button type="button" class="btn small danger" data-action="gacc-del" data-email="${e}">Sil</button>`}</div></div>`;}).join('')}</div>`
  :'<p class="help-note">Henüz güvenlik hesabı yok.</p>';
 return `<p class="help-note" style="margin:0 0 10px">Görevli kendi e-postası ve şifresiyle giriş yapınca <b>yalnızca güvenlik ekranını</b> görür: gelecek, tesisteki ve çıkışa hazır araçlar, GİRİŞ / ÇIKIŞ, çıkanlar ve rapor. Ofis panosu, beyanname ve nakliyeci bilgisi kapalıdır. İşlem geçmişinde “Güvenlik · ad” yazılır.</p>
 <ol class="gacc-steps"><li>Supabase → Authentication → Users → <b>Add user → Create new user</b>: görevlinin e-postası ve şifresi, “Auto Confirm User” işaretli.</li><li>Aynı e-postayı aşağıya yazıp <b>Ekle</b>’ye basın.</li><li>Görevli sitede bu e-posta ve şifreyle giriş yapar.</li></ol>
 <div class="gacc-form"><input id="gacc-email" type="email" placeholder="guvenlik@ornek.com" autocomplete="off" spellcheck="false" aria-label="Güvenlik hesabının e-postası"><input id="gacc-name" type="text" placeholder="Görevlinin adı (ör. Tepecik kapı)" maxlength="60" autocomplete="off" aria-label="Görevlinin adı">${button('gacc-add','Ekle','plus','primary')}</div>
 ${rows}<p class="help-note" style="margin-top:10px">Görevli ayrılırsa ya da telefon kaybolursa “Erişimi durdur”a basın; o an güvenlik ekranını açamaz. Listeden tamamen silmek için önce kullanıcıyı Supabase’den silin.</p>`;}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action^="gacc-"]');if(!b||b.disabled)return;const a=b.dataset.action;
 if(a==='gacc-reload'){gAccts.state='idle';return render();}
 if(!canEdit())return;let email=b.dataset.email||'',name=b.dataset.name||'',active=a!=='gacc-off';
 if(a==='gacc-add'){email=(document.getElementById('gacc-email')?.value||'').trim().toLowerCase();name=(document.getElementById('gacc-name')?.value||'').trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast('Geçerli bir e-posta yazın.',true);document.getElementById('gacc-email')?.focus();return;}
  if(email===String(account?.email||'').toLowerCase()){toast('Kendi hesabınızı güvenlik hesabı yapamazsınız.',true);return;}
  if(!window.confirm(`${email} güvenlik hesabı yapılsın mı?\n\nBu hesap bundan sonra yalnızca güvenlik ekranını görür; ofis panosunu, beyanname ve nakliyeci bilgisini göremez.`))return;}
 if(a==='gacc-off'&&!window.confirm(`${email} için erişim durdurulsun mu? Görevli güvenlik ekranını o an açamaz.`))return;
 if(a==='gacc-del'&&!window.confirm(`${email} listeden silinsin mi?`))return;
 busy=true;onlineUI();
 try{const {error}=a==='gacc-del'?await client.rpc('delete_guard_account',{p_email:email}):await client.rpc('save_guard_account',{p_email:email,p_name:name,p_active:active});if(error)throw error;
  toast(a==='gacc-add'?'Güvenlik hesabı eklendi.':a==='gacc-off'?'Erişim durduruldu.':a==='gacc-on'?'Erişim açıldı.':'Hesap listeden silindi.');}
 catch(err){toast(err?.code==='PGRST202'?'Önce guvenlik-kurulumu.sql dosyasının yeni halini Supabase’de çalıştırın.':err?.message&&err.code==='22023'?err.message:friendly(err),true);}
 finally{busy=false;}
 await loadGuardAccounts();});

/* Ayarlar: otomatik günlük rapor maili (yalnızca düzenleyici). Gönderimi GitHub'daki "Günlük rapor maili" görevi
   yapar (.github/workflows/gunluk-rapor.yml); burada alıcılar, açık/kapalı durumu ve görevin kullandığı anahtar yönetilir. */
const repCfg={state:'idle',data:null};
const REPO_URL='https://github.com/atakankolbasi-spec/pcs-yys';
async function loadReportCfg(){repCfg.state='loading';
 try{const {data,error}=await client.rpc('get_report_settings');if(error)throw error;repCfg.data=data||{};repCfg.state='ready';}
 catch(e){repCfg.data=null;repCfg.state=e?.code==='PGRST202'?'missing':'error';}
 if(ui.page==='settings')render();}
function reportEditor(){if(role!=='editor'||VIEW_TOKEN)return '';if(repCfg.state==='idle')setTimeout(loadReportCfg,0);const d=repCfg.data||{};
 const link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
 const setup=`<details class="rep-setup"${repCfg.state==='missing'||!d.last_run_at?' open':''}><summary>Kurulum (bir kez)</summary><ol class="gacc-steps">
  <li>Supabase → SQL Editor’de <b>gunluk-rapor-kurulumu.sql</b> dosyasının tamamını çalıştırın.</li>
  <li>Gönderen Gmail hesabında <b>2 Adımlı Doğrulama</b> açık olmalı. ${link('https://myaccount.google.com/apppasswords','Uygulama şifreleri')} sayfasında “PCS Rapor” adıyla bir şifre oluşturun; verilen 16 harfli şifreyi kopyalayın (normal Gmail şifresi çalışmaz).</li>
  <li>GitHub’da ${link(REPO_URL+'/settings/secrets/actions','Settings → Secrets and variables → Actions')} → <b>New repository secret</b> ile üç değer ekleyin: <b>GMAIL_ADRES</b> (gönderen Gmail adresi), <b>GMAIL_UYGULAMA_SIFRESI</b> (16 harfli şifre), <b>PCS_RAPOR_ANAHTARI</b> (aşağıdaki rapor anahtarı).</li>
  <li>Denemek için ${link(REPO_URL+'/actions/workflows/gunluk-rapor.yml','Actions → Günlük rapor maili')} → <b>Run workflow</b>. Sonuç burada “Son çalışma” olarak görünür.</li></ol></details>`;
 if(repCfg.state==='missing')return `<div class="notice">${icon('info')}<div>Önce Supabase’de <b>gunluk-rapor-kurulumu.sql</b> dosyasını çalıştırın.</div></div>${setup}`;
 if(repCfg.state==='error')return `<p class="help-note">Ayarlar alınamadı. ${button('rep-reload','Tekrar dene','refresh','small')}</p>`;
 if(repCfg.state!=='ready')return '<p class="help-note">Yükleniyor…</p>';
 const last=d.last_run_at?`<p class="rep-last ${d.last_ok?'ok':'bad'}">${icon(d.last_ok?'check':'info')}<span>Son çalışma: ${esc(tsText(d.last_run_at))} · ${esc(d.last_note||'')}</span></p>`:'<p class="help-note" style="margin-top:10px">Henüz çalışmadı. Kurulumu tamamlayıp GitHub’dan bir kez deneyin.</p>';
 return `<p class="help-note" style="margin:0 0 12px">Her iş günü (Pazartesi–Cumartesi) yaklaşık <b>23:00</b>’te günün raporu aşağıdaki adreslere e-postayla gider: günün özeti, müşteri bazında sayılar, araçların giriş–çıkış saatleri ve ekte günlük Excel. Araç olmayan günlerde gönderilmez.</p>
 <label class="rep-on"><input type="checkbox" id="rep-enabled" ${d.enabled?'checked':''}> Günlük rapor gönderilsin</label>
 <label class="rep-label" for="rep-to">Alıcılar <small>(her satıra bir e-posta, en fazla 20)</small></label>
 <textarea id="rep-to" rows="4" spellcheck="false" autocomplete="off" placeholder="ornek@firma.com">${esc((d.recipients||[]).join('\n'))}</textarea>
 <div class="actions" style="margin-top:10px">${button('rep-save','Kaydet','check','primary')}</div>${last}
 <h3 class="set-sub">Rapor anahtarı</h3><p class="help-note" style="margin:0 0 8px">GitHub’a <b>PCS_RAPOR_ANAHTARI</b> adıyla girilir. Anahtarı bilen, günlerin araç listesini (gece yedeği kuruluysa bütün kayıtları) okuyabilir; yanlış ellere geçerse “Yeni anahtar” deyip GitHub’daki değeri de güncelleyin.</p>
 <div class="link-row"><input id="rep-token" type="password" readonly value="${esc(d.token||'')}" aria-label="Rapor anahtarı">${button('rep-show','Göster','search')}${button('rep-copy','Kopyala','doc')}</div>
 <div class="actions" style="margin-top:10px">${button('rep-rotate','Yeni anahtar','refresh','danger')}</div>${setup}`;}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action^="rep-"]');if(!b||b.disabled)return;const a=b.dataset.action;
 if(a==='rep-reload'){repCfg.state='idle';return render();}
 if(a==='rep-show'){const i=document.getElementById('rep-token');if(!i)return;const show=i.type==='password';i.type=show?'text':'password';b.lastChild.textContent=show?'Gizle':'Göster';return;}
 if(a==='rep-copy'){try{await navigator.clipboard.writeText(repCfg.data?.token||'');toast('Rapor anahtarı kopyalandı.');}catch(_){const i=document.getElementById('rep-token');if(i){i.type='text';i.select();}toast('Kopyalanamadı; anahtarı seçip Ctrl+C ile kopyalayın.',true);}return;}
 if(!canEdit())return;
 if(a==='rep-save'){const list=(document.getElementById('rep-to')?.value||'').split(/[\s,;]+/).map(x=>x.trim().toLowerCase()).filter(Boolean),enabled=!!document.getElementById('rep-enabled')?.checked;
  const bad=list.find(x=>!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x));if(bad){toast(`Geçersiz e-posta: ${bad}`,true);return;}
  if(enabled&&!list.length){toast('Rapor açıkken en az bir alıcı yazın.',true);return;}
  busy=true;onlineUI();
  try{const {data,error}=await client.rpc('save_report_settings',{p_enabled:enabled,p_recipients:list});if(error)throw error;repCfg.data=data||repCfg.data;toast(enabled?`Kaydedildi: rapor ${list.length} alıcıya gidecek.`:'Kaydedildi: otomatik rapor kapalı.');}
  catch(err){toast(err?.code==='PGRST202'?'Önce gunluk-rapor-kurulumu.sql dosyasını Supabase’de çalıştırın.':err?.code==='22023'?err.message:friendly(err),true);}
  finally{busy=false;}render();return;}
 if(a==='rep-rotate'){if(!window.confirm('Yeni rapor anahtarı oluşturulsun mu? Eski anahtar hemen çalışmaz olur; GitHub’daki PCS_RAPOR_ANAHTARI değerini de güncellemeniz gerekir.'))return;
  busy=true;onlineUI();
  try{const {error}=await client.rpc('rotate_report_token');if(error)throw error;toast('Yeni anahtar oluşturuldu; GitHub’daki değeri güncelleyin.');}
  catch(err){toast(friendly(err),true);}finally{busy=false;}await loadReportCfg();}});

/* Ayarlar: gece yedeği (e-posta; yalnızca düzenleyici). Gönderimi GitHub'daki "Gece yedeği" görevi yapar
   (.github/workflows/gece-yedegi.yml): her gece bütün kayıtlar JSON + CSV olarak alıcılara gider. Günlük raporla aynı rapor anahtarı
   ve Gmail değerleri kullanılır; burada yalnızca alıcılar ve açık/kapalı durumu yönetilir. */
const bkCfg={state:'idle',data:null};
async function loadBackupCfg(){bkCfg.state='loading';
 try{const {data,error}=await client.rpc('get_backup_settings');if(error)throw error;bkCfg.data=data||{};bkCfg.state='ready';}
 catch(e){bkCfg.data=null;bkCfg.state=e?.code==='PGRST202'?'missing':'error';}
 if(ui.page==='settings')render();}
function backupEditor(){if(role!=='editor'||VIEW_TOKEN)return '';if(bkCfg.state==='idle')setTimeout(loadBackupCfg,0);const d=bkCfg.data||{};
 const link=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
 const head='<h3 class="set-sub" style="margin-top:26px">Gece yedeği (e-posta)</h3>';
 const setup=`<details class="rep-setup"${bkCfg.state==='missing'||!d.last_at?' open':''}><summary>Kurulum (bir kez)</summary><ol class="gacc-steps">
  <li>Günlük rapor kurulu olmalı (yukarıdaki adımlar): yedek aynı gönderen Gmail ve GitHub değerlerini kullanır, yeni bir gizli değer girmeniz gerekmez.</li>
  <li>Supabase → SQL Editor’de <b>gece-yedegi-kurulumu.sql</b> dosyasının tamamını çalıştırın (iki satır “tamam”).</li>
  <li>Aşağıda alıcıları yazıp yedeği açın, <b>Kaydet</b>’e basın.</li>
  <li>Denemek için ${link(REPO_URL+'/actions/workflows/gece-yedegi.yml','Actions → Gece yedeği')} → <b>Run workflow</b>. Sonuç burada “Son yedek” olarak görünür.</li></ol></details>`;
 if(bkCfg.state==='missing')return `${head}<div class="notice">${icon('info')}<div>Önce Supabase’de <b>gece-yedegi-kurulumu.sql</b> dosyasını çalıştırın (günlük rapor kurulumu önceden yapılmış olmalı).</div></div>${setup}`;
 if(bkCfg.state==='error')return `${head}<p class="help-note">Yedek ayarları alınamadı. ${button('bkp-reload','Tekrar dene','refresh','small')}</p>`;
 if(bkCfg.state!=='ready')return `${head}<p class="help-note">Yükleniyor…</p>`;
 const last=d.last_at?`<p class="rep-last ${d.last_ok?'ok':'bad'}">${icon(d.last_ok?'check':'info')}<span>Son yedek: ${esc(tsText(d.last_at))} · ${esc(d.last_note||'')}</span></p>`:'<p class="help-note" style="margin-top:10px">Henüz yedek gönderilmedi. Kurulumu tamamlayıp GitHub’dan bir kez deneyin.</p>';
 return `${head}<p class="help-note" style="margin:0 0 12px">Her gece <b>02:30</b>’da bütün plaka kayıtları, gelişler ve ayarlar aşağıdaki adreslere e-postayla gider: tam yedek (JSON) ve iki CSV (Excel’de açılır). Böylece verinin Supabase’in dışında, e-posta kutunuzda da bir kopyası durur. Dosyalar müşteri bilgisi içerir; yalnızca güvendiğiniz adresleri yazın.</p>
 <label class="rep-on"><input type="checkbox" id="bkp-enabled" ${d.enabled?'checked':''}> Gece yedeği gönderilsin</label>
 <label class="rep-label" for="bkp-to">Alıcılar <small>(her satıra bir e-posta, en fazla 5)</small></label>
 <textarea id="bkp-to" rows="3" spellcheck="false" autocomplete="off" placeholder="ornek@firma.com">${esc((d.recipients||[]).join('\n'))}</textarea>
 <div class="actions" style="margin-top:10px">${button('bkp-save','Kaydet','check','primary')}</div>${last}${setup}`;}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-action^="bkp-"]');if(!b||b.disabled)return;const a=b.dataset.action;
 if(a==='bkp-reload'){bkCfg.state='idle';return render();}
 if(!canEdit())return;
 if(a==='bkp-save'){const list=(document.getElementById('bkp-to')?.value||'').split(/[\s,;]+/).map(x=>x.trim().toLowerCase()).filter(Boolean),enabled=!!document.getElementById('bkp-enabled')?.checked;
  const bad=list.find(x=>!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x));if(bad){toast(`Geçersiz e-posta: ${bad}`,true);return;}
  if(list.length>5){toast('Yedek en fazla 5 adrese gönderilebilir.',true);return;}
  if(enabled&&!list.length){toast('Yedek açıkken en az bir alıcı yazın.',true);return;}
  busy=true;onlineUI();
  try{const {data,error}=await client.rpc('save_backup_settings',{p_enabled:enabled,p_recipients:list});if(error)throw error;bkCfg.data=data||bkCfg.data;toast(enabled?`Kaydedildi: gece yedeği ${list.length} alıcıya gidecek.`:'Kaydedildi: gece yedeği kapalı.');}
  catch(err){toast(err?.code==='PGRST202'?'Önce gece-yedegi-kurulumu.sql dosyasını Supabase’de çalıştırın.':err?.code==='22023'?err.message:friendly(err),true);}
  finally{busy=false;}render();}});

/* çevrimdışı açılış için uygulama dosyalarını önbelleğe alan service worker */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{}));
window.addEventListener('offline',()=>{if(!account)return;storageError='İnternet bağlantısı yok. Son alınan kayıtlar gösteriliyor; bağlantı gelince otomatik güncellenir.';render();});

if(GUARD_TOKEN)guardStart();else if(VIEW_TOKEN){account={id:'public-view',email:''};role='viewer';syncData();}else authScreen();
})();

