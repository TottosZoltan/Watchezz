'use strict';
const ico=(n,f='l')=>`<svg class="ix" viewBox="0 0 24 24" fill="none" aria-hidden="true">${IX[n]?.[f]||IX[n]?.l||''}</svg>`;
const ico2=n=>ico(n).replace('class="ix"','class="ix i-l"')+ico(n,'b').replace('class="ix"','class="ix i-b"');
const ibtn=(a,ic,tip,ex='',cls='',txt='')=>`<button class="ib ${cls}" data-a="${a}" data-tip="${tip}" aria-label="${tip}" ${ex}>${ico2(ic)}${txt}</button>`;
const S0anim=()=>{try{const v=JSON.parse(localStorage.getItem('wzanim'));if(typeof v==='boolean')return v}catch(e){}return !matchMedia('(prefers-reduced-motion: reduce)').matches};

const SLOT=ls('wzslot','');
const app=initializeApp({apiKey:"AIzaSyD4b4HJFdjABaJCAd2NGHdCRtQN64aKZqY",authDomain:"watchezz-app.firebaseapp.com",projectId:"watchezz-app",storageBucket:"watchezz-app.firebasestorage.app",messagingSenderId:"204132807015",appId:"1:204132807015:web:4a0d3fc668b22739be7fc2"},SLOT||'[DEFAULT]');
const auth=getAuth(app),db=initializeFirestore(app,{localCache:persistentLocalCache()});
const TMDB="ecea1b4eb31e29bfa559e39693752e87";

const GEN=['Akció','Sci-fi','Dráma','Romantika','Vígjáték','Thriller','Horror','Kaland'];
const REL={'Akció':['Thriller','Kaland'],'Sci-fi':['Akció','Kaland'],'Dráma':['Romantika','Thriller'],'Romantika':['Dráma','Vígjáték'],'Vígjáték':['Romantika','Kaland'],'Thriller':['Akció','Horror','Dráma'],'Horror':['Thriller'],'Kaland':['Akció','Sci-fi']};
const HUE={'Akció':12,'Sci-fi':205,'Dráma':275,'Romantika':335,'Vígjáték':42,'Thriller':165,'Horror':0,'Kaland':95};
const TG={28:'Akció',12:'Kaland',16:'Kaland',35:'Vígjáték',80:'Thriller',99:'Dráma',18:'Dráma',10751:'Vígjáték',14:'Kaland',36:'Dráma',27:'Horror',10402:'Dráma',9648:'Thriller',10749:'Romantika',878:'Sci-fi',53:'Thriller',10752:'Dráma',37:'Akció',10759:'Akció',10765:'Sci-fi',10762:'Kaland',10766:'Dráma'};
const ACC=['#2f6bff','#7c5cff','#12b886','#f59f00','#e64980','#228be6'];

const S={anim:S0anim(),badges:new Set(),cfg:{},adminUid:null,banned:null,feat:null,warnMsg:null,bc:null,sq:'',pf:{},stories:[],story:null,sheet:null,seen:[],admin:false,ann:'',reports:[],ready:false,user:null,prof:null,reviews:[],likes:{},tab:'feed',sub:'',ptab:'grid',mode:'in',busy:false,lk:{},rp:{},rpt:{},extra:{},got:0,following:new Set(),followers:new Set(),fresh:[],src:{},trend:null,draft:{mode:'rev',q:'',res:[],sel:null,g:'Akció',s:0,x:''}};
let seed=Date.now(),seed0=seed,toast='',tm;
try{S.seen=JSON.parse(localStorage.getItem('wzseen')||'[]')}catch(e){}
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=id=>document.getElementById(id);
function rng(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const sugBox=()=>{const l=S.sugg.filter(u=>!S.following.has(u)&&!hidden(u)).slice(0,3);return l.length?`<h3>Ajánlott ismerősök</h3>${people(l)}`:''};
const feed=()=>{const a=[],l=S.reviews.filter(r=>!hidden(r.uid)&&!notInt(r.id));for(let i=0;i<l.length;i+=30)a.push(...mix(l.slice(i,i+30)));return a};
/* személyre szabás: a választott és kedvelt műfajok döntenek, a kor és a nem csak gyenge kiinduló becslés */
const PRIOR={sex:{m:['Akció','Sci-fi','Thriller'],f:['Romantika','Dráma','Vígjáték']},age:[[18,['Kaland','Vígjáték']],[30,['Vígjáték','Horror','Sci-fi']],[50,['Thriller','Dráma']],[200,['Dráma','Kaland']]]};
const ageOf=bd=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(bd||'');if(!m)return null;const n=new Date();return n.getFullYear()-m[1]-((n.getMonth()+1)*100+n.getDate()<m[2]*100+ +m[3]?1:0)};
let tasteK='',tasteM={};
function taste(){const p=S.prof,k=[seed,S.user?.uid,p.genres,p.bd,p.sex].join('|');
  if(k!==tasteK){tasteK=k;const t={},add=(g,n)=>t[g]=(t[g]||0)+n,age=ageOf(p.bd);
    for(const g of p.genres){add(g,3);(REL[g]||[]).forEach(x=>add(x,.5))}
    const liked=S.reviews.filter(r=>S.likes?.[r.id]&&r.g&&r.uid!==S.user?.uid);liked.forEach(r=>add(r.g,4*Math.min(1,liked.length/5)/liked.length));
    (PRIOR.sex[p.sex]||[]).forEach(g=>add(g,.4));if(age!==null)PRIOR.age.find(x=>age<x[0])[1].forEach(g=>add(g,.4));
    tasteM=t}
  return tasteM}
const wshuf=(a,t)=>a.map(r=>[Math.pow(rng(),1/(1+(t[r.g]||0))),r]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
function mix(L){
  const s0=seed,t=taste(),p=S.prof.genres.length?S.prof.genres:Object.keys(t).sort((a,b)=>t[b]-t[a]).slice(0,3),R=L.filter(r=>!r.pin),pin=L.filter(r=>r.pin).map(r=>({...r,k:-1}));
  const A=wshuf(R.filter(r=>p.includes(r.g)),t),B=wshuf(R.filter(r=>!p.includes(r.g)&&(REL[r.g]||[]).some(x=>p.includes(x))),t),C=wshuf(R.filter(r=>!p.includes(r.g)&&!(REL[r.g]||[]).some(x=>p.includes(x))),t);
  const bk=[A,B,C],out=[];
  while(A.length+B.length+C.length){let i=rng()<.7?0:rng()<.67?1:2;if(!bk[i].length)i=bk.findIndex(q=>q.length);out.push({...bk[i].shift(),k:i})}
  seed=s0;return pin.concat(out)}
/* két feed: a „Követett” csak a követetteké és a közeli barátoké (időrendben); a „Neked” mindenkié,
   súlyozott sorsolással, ahol ők FRIEND-szeres eséllyel jönnek */
const FRIEND=150;
S.ftab=ls('wz_ftab','all');
const isNear=r=>S.following.has(r.uid)||S.following.has(r.co)||(S.prof.cf||[]).includes(r.uid)||rpTime(r.id)>0||!!(S.prof.ownFeed&&isMine(r));
/* bejegyzésenként állandó „véletlenszám” a maghoz: új vagy kedvelt elemtől a többi sorrendje nem ugrál */
const luck=id=>{let h=2166136261^(seed|0);for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(0+i),16777619);h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return((h>>>0)+1)/4294967297};
function forYou(L){const t=taste(),now=Date.now();
  const key=r=>{const own=isMine(r)&&!S.prof.ownFeed,days=Math.max(0,Math.floor((now-Math.max(mil(r.ts),rpTime(r.id)*1e3))/864e5));
    const w=(isNear(r)?FRIEND:1)*(1+(t[r.g]||0))/(1+days/7);return own?null:Math.log(luck(r.id))/w};
  const pin=L.filter(r=>r.pin),rest=L.filter(r=>!r.pin).map(r=>[key(r),r]).filter(x=>x[0]!==null).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
  return pin.concat(rest)}
const fmt=ts=>{try{const d=ts.toDate(),n=new Date(),day=x=>x.toLocaleDateString('hu-HU',{month:'short',day:'numeric',...(x.getFullYear()!==n.getFullYear()&&{year:'numeric'})});
  if(n-d>=6048e5)return day(d);const hm=d.toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit'}),s=d.toDateString();
  return (s===n.toDateString()?'ma':s===new Date(n-864e5).toDateString()?'tegnap':day(d))+' '+hm}catch(e){return 'most'}};
const bg=(r,big)=>{if(r.p)return `background-image:url(${E(big?r.p.replace('/w500/','/w780/'):r.p)})`;const h=HUE[r.g]??200;return `background-image:linear-gradient(160deg,hsl(${h} 70% 48%),hsl(${(h+45)%360} 60% 16%))`};
const poster=(r,c='')=>`<div class="poster ${c}" style="${bg(r)}" role="img" aria-label="${E(r.t)}">${r.p?'':`<b>${E(r.t)}</b><s>${E(r.y)}</s>`}</div>`;
const cur=(p,k)=>{const t=p?.tmp?.[k],n=Date.now();return t&&n>=t.from&&n<t.to?t.img:p?.[k]};
const AV=(uid,n=40)=>{const p=S.pf[uid]||{},ph=cur(p,'photo'),at=`data-av="${E(uid)}" data-n="${n}" style="width:${n}px;height:${n}px;font-size:${Math.round(n*.45)}px"`;return ph?`<img class="ab" ${at} src="${E(ph)}" alt="">`:`<span class="ab" ${at}>${E((p.name||'?')[0].toUpperCase())}</span>`};
const stars=n=>{n=Math.max(0,Math.min(5,+n||0));return'★'.repeat(n|0)+(n%1?'½':'')+'☆'.repeat(5-Math.ceil(n))};
function tile(r){
  const badge=r.k===-1?'Kiemelt':(r.k===2&&S.prof.genres.length?'Meglepetés':'');
  return `<button class="tile" data-rid="${E(r.id)}" style="${bg(r)}" ${r.tid&&!r.mine?`data-a="title" data-v="${key(r)}"`:`data-a="sheet" data-id="${E(r.id)}"`} aria-label="${E(r.t)}">${badge?`<span class="bd">${badge}</span>`:''}<span class="ov"><b>${E(r.t)}</b><span class="st">${stars(r.s)}</span></span></button>`}
function sheetHTML(r){
  const on=S.likes[r.id],own=r.uid===S.user.uid,d=`data-id="${E(r.id)}"`,pinned=(S.prof.pins||[]).includes(r.id);
  return `<div class="ovw sheet"><div class="in">${ohd('sclose')}<div class="th flat">${poster(r)}<div style="min-width:0"><h2>${E(r.t)}</h2><div class="tags">${[r.y,r.g,r.se?`${+r.se}. évad ${+r.ep}. rész`:''].filter(Boolean).map(x=>`<span>${E(x)}</span>`).join('')}</div><div class="st" style="font-size:20px;margin-top:8px">${stars(r.s)}</div>${r.tid?`<button class="ghost" style="margin-top:6px" data-a="title" data-v="${key(r)}">${ico('info')}A film adatlapja</button>`:''}</div></div>
${listBtns(r)}<div class="box"><button class="who uh" style="margin:0 0 8px" data-a="user" data-u="${E(r.uid)}">${AV(r.uid,34)}<span>${E(r.a)}${vb(r.uid)} · ${fmt(r.ts)}</span></button><div class="${(r.spoil&&!saw(r)||ahead(r))&&!own?'spoil':''}" data-a="reveal" style="white-space:pre-wrap">${rich(r.x,saw(r))}</div>${(galOf(r).length?galOf(r):r.img&&isImg(r.img)?[r.img,...(r.more||[])].filter(isImg):[]).map(u=>`<img class="rph" src="${E(u.replace('#w',''))}" alt="Kép">`).join('')}${tmdbPics(r).map(u=>`<img class="rph" src="${E(u)}" alt="Kép a filmből">`).join('')}<button class="del" data-a="likers" ${d}><span data-lc="${E(r.id)}">${lcs(r.id)}</span> kedvelés</button></div>
<div class="bar center">${isMine(r)&&!on?'':ibtn('like','heart','Tetszik',`${d} data-like="${E(r.id)}"`,on?'on':'')}${ibtn('repost','rep','Újraosztás',`${d} data-rp="${E(r.id)}"`,S.rp[r.id]?.has(S.user.uid)?'on':'')}${ibtn('sendpost','dm','Küldés üzenetben',d)}${ibtn('card','image','Megosztás képként',d)}${own?ibtn('editrv','edit','Szerkesztés',d)+ibtn('pinme','pin',pinned?'Kitűzés levétele':'Kitűzés a profilra',d,pinned?'on':''):ibtn('hide','eye','Nem érdekel',d)+ibtn('rep','flag','Jelentés',d)}${S.admin?ibtn('pin','crown',r.pin?'Kiemelés levétele':'Kiemelés (admin)',d,r.pin?'on':''):''}${own||S.admin?ibtn('del','trash','Törlés',d,'danger'):''}</div>
${own||S.admin?`<div class="box">${[['post','Bejegyzés'],['reel','Scroll']].map(([w,n])=>`<h3>${n} mérete</h3><div class="chips">${[['','Alap'],['916','9:16'],['23','2:3'],['45','4:5'],['11','1:1'],['169','16:9']].map(([k,t])=>`<button class="chip ${(r.fmt?.[w]||'')===k?'on':''}" data-a="fmt" data-v="${w}:${k}" data-id="${E(r.id)}">${t}</button>`).join('')}</div>`).join('')}</div>`:''}
<div id="info"></div>
<h3 style="margin-top:18px">Kommentek</h3><div id="cm"></div>${S.cfg.noCom&&!S.admin?'<p class="meta">A kommentelés most szünetel.</p>':`<div class="row"><input id="cmx" maxlength="300" placeholder="Írj kommentet…" value="${E(S.cmx||'')}">${ibtn('csend','send','Küldés')}</div>`}</div></div>`}
function groups(){const m=new Map();S.stories.forEach(x=>{if(!m.has(x.uid))m.set(x.uid,[]);m.get(x.uid).push(x)});return m}
const unseen=g=>g.some(x=>!S.seen.includes(x.id));
function storyRow(){
  const m=groups(),me=S.user.uid,own=m.get(me);
  const others=[...m.entries()].filter(([u])=>S.following.has(u)&&!hidden(u)).sort((a,b)=>unseen(b[1])-unseen(a[1]));
  return `<div class="stories"><div class="sb"><button class="ringb" data-a="${own?'story':'newstory'}" data-u="${me}" aria-label="Saját sztori"><span class="ring ${own?(unseen(own)?'':'seen'):'add'}">${AV(me,60)}</span></button><span class="plus" data-a="newstory" role="button" aria-label="Új sztori">+</span><span class="nm">Te</span></div>${others.map(([u,g])=>`<button class="sb" data-a="story" data-u="${E(u)}"><span class="ring ${unseen(g)?(g.some(x=>x.cf)?'cf':''):'seen'}">${AV(u,60)}</span><span class="nm">${E(g[0].a)}${vb(u)}</span></button>`).join('')}</div>`}
const Y={},INFO={};
const key=r=>(r.mt==='tv'?'tv':'movie')+(+r.tid||0);
function listBtns(r){if(!r.tid)return'';const w=(S.prof.wl||{})[key(r)];return `<div class="seg" style="margin:12px 0">${[['want','Megnézném'],['seen','Láttam']].map(([v,l])=>`<button class="${w?.st===v?'on':''}" data-a="wl" data-v="${v}" data-id="${E(r.id)}">${l}</button>`).join('')}</div>`}
async function saveWl(){try{await updateDoc(doc(db,'users',S.user.uid),{wl:S.prof.wl});await putPf({seen:seenN()})}catch(e){say('A lista mentése nem sikerült')}}
async function info(r){if(!r.tid)return;const k=key(r),mt=r.mt||'movie';try{
  const [m,w]=await Promise.all([api(`${mt}/${+r.tid}`,'&append_to_response=videos,credits&include_video_language=hu,en'),prov(mt,+r.tid)]);
  const el=$('info');if(!el||S.sheet!==r.id)return;
  el.innerHTML=`${provBox(w)}<div class="box"><h3>A címről</h3><div class="meta">${E(lenOf(m,mt))}</div><div>${E(m.overview||'Nincs magyar leírás.')}</div>${trailer(m)}</div>`
}catch(e){console.error(e)}}
const api=async(path,q='')=>{const k=path+q;if(!INFO[k]){const r=await fetch(`https://api.themoviedb.org/3/${path}?api_key=${TMDB}&language=hu-HU${q}`);if(!r.ok)throw Error(r.status);INFO[k]=await r.json()}return INFO[k]};
const item=(m,mt)=>({tid:m.id,mt:m.media_type||mt,t:m.title||m.name,y:(m.release_date||m.first_air_date||'').slice(0,4),p:m.poster_path?'https://image.tmdb.org/t/p/w500'+m.poster_path:'',g:(m.genre_ids||(m.genres||[]).map(x=>x.id)).map(i=>TG[i]).find(Boolean)||'Dráma'});
const card=m=>`<button class="tile" style="${bg(m)}" data-a="title" data-v="${key(m)}"><span class="ov"><b>${E(m.t)}</b></span></button>`;
const strip=(h,l)=>l.length?`<h3 style="margin:18px 0 8px">${h}</h3><div class="strip">${l.map(card).join('')}</div>`:'';
const MOOD={'Könnyed':'35','Borzongós':'27','Sírós':'18','Agyzsibbasztó':'28','Elgondolkodtató':'9648','Romantikus':'10749'};
let revC;
const mosaic=l=>`<div class="dgrid">${l.map(m=>`<button class="dc" style="${bg(m)}" data-a="title" data-v="${E(key(m))}" aria-label="${E(m.t)}">${m.n?`<i>★ ${(m.sum/m.n).toFixed(1)} · ${m.n}${m.ai?' · 🤖':''}</i>`:m.ai?'<i>🤖 AI-kritika</i>':''}<span>${E(m.t)}</span></button>`).join('')}</div>`;
async function reviewed(){if(revC&&Date.now()-revC.t<60000)return revC.l;const map=new Map();
  (await getDocs(query(collection(db,'reviews'),orderBy('ts','desc'),limit(150)))).docs.forEach(x=>{const r=x.data();if(!r.tid||hidden(r.uid))return;const id=(r.mt||'movie')+r.tid,m=map.get(id)||{tid:r.tid,mt:r.mt||'movie',t:r.t,y:r.y,p:r.p,n:0,sum:0,ai:0};if(r.bot)m.ai++;else{m.n++;m.sum+=r.s}map.set(id,m)});
  revC={t:Date.now(),l:[...map.values()].sort((a,b)=>b.n-a.n||b.ai-a.ai)};return revC.l}
async function disc(){const el=$('disc');if(!el)return;try{
  const g=S.mood?'&with_genres='+MOOD[S.mood]:'',mine=S.onlyMine?`&watch_region=HU&with_watch_monetization_types=flatrate&with_watch_providers=${(S.prof.prov||[]).join('|')}`:'';
  const types=S.typ?[S.typ]:S.mood?['movie']:['movie','tv'];
  const more=(await Promise.all(types.flatMap(mt=>[1,2].map(async page=>(await api('discover/'+mt,'&sort_by=popularity.desc&vote_count.gte=100&page='+page+g+mine)).results.map(m=>item(m,mt)))))).flat();
  const rev=S.mood||S.onlyMine?[]:(await reviewed()).filter(m=>!S.typ||m.mt===S.typ),has=new Set(rev.map(m=>m.mt+m.tid));
  el.innerHTML=`${rev.length?`<h3>Kritikákkal</h3>${mosaic(rev.slice(0,30))}`:''}<h3>${S.mood?E(S.mood)+' estére':'Még több film és sorozat'}</h3>${mosaic(more.filter(m=>!has.has(m.mt+m.tid)))}`}catch(e){console.error(e);el.innerHTML='<div class="empty">Most nem sikerült betölteni. Próbáld újra később.</div>'}}
addEventListener('click',e=>{if(e.target.closest('[data-typ]')){S.typ={undefined:'movie','':'movie',movie:'tv',tv:''}[S.typ];render();disc()}});
const seenIt=(k,v)=>S[k]===v||localStorage['wz_'+k]===v;
const bubble=(id,html)=>`<div class="pop inl" data-nid="${E(id)}" data-bub="${E(id)}">${html}<button class="x" data-x="1" aria-label="Bezárás">✕</button></div>`;
/* közlemény: külön réteg az appon kívül, a render() nem nyúl hozzá */
const annL=document.createElement('div');annL.id='annl';annL.innerHTML='<p></p><button aria-label="Bezárás">✕</button>';
function closeAnn(){const t=S.ann;S.annSeen=t;try{localStorage.wz_annSeen=t}catch{}annL.remove();setDoc(doc(db,'users',S.user.uid),{annSeen:t},{merge:true}).catch(console.error)}
let ax=null;annL.querySelector('button').onclick=closeAnn;
annL.onpointerdown=e=>{if(e.target.closest('button'))return;ax=e.clientX;try{annL.setPointerCapture(e.pointerId)}catch{}};
annL.onpointermove=e=>{if(ax!=null)annL.style.transform=`translateX(${e.clientX-ax}px)`};
annL.onpointerup=annL.onpointercancel=e=>{if(ax==null)return;const d=e.clientX-ax;ax=null;annL.style.transform='';if(e.type==='pointerup'&&Math.abs(d)>80)closeAnn()};
setInterval(()=>{const t=S.user&&S.ann,show=t&&S.annSeen!==undefined&&!seenIt('annSeen',t)&&$('app').dataset.v==='feed'&&!PG.length&&!$('cmp')&&!$('sted');
  if(!show)return annL.remove();const p=annL.firstChild,x='📣 '+t;if(p.textContent!==x)p.textContent=x;if(!annL.isConnected)document.body.append(annL)},400);
function featBub(){const f=S.feat;return f&&S.featSeen!==undefined&&!seenIt('featSeen',key(f))?`<div class="pick" data-nid="${E('feat:'+key(f))}" data-bub="${E('feat:'+key(f))}"><button data-a="title" data-v="${E(key(f))}">${poster(f)}<span><small>${ico('crown')} A HÉT AJÁNLATA</small><b>${E(f.t)}</b><em>${E(f.y||'')}</em></span></button><button data-pickx="1" aria-label="Bezárás">✕</button></div>`:''}
addEventListener('click',e=>{const p=e.target.closest('[data-pickx]')?.closest('.pick');if(p){addGone(p.dataset.bub);p.remove()}});
const prog=r=>(S.prof.wl||{})[key(r)];
const ahead=r=>{if(!r.se)return false;const w=prog(r);return !w||(w.st!=='seen'&&((w.s||1)<r.se||((w.s||1)===r.se&&(w.ep||0)<r.ep)))};
let PG=[],CUR;
/* ═══ előzmények: minden lépés elteszi az előző állapotot, a vissza oda tér vissza ═══ */
let HS=[],skipPop=false;
const snap=()=>({tab:S.tab,sub:S.sub,ptab:S.ptab,sheet:S.sheet,pg:PG.slice(),y:scrollY,ry:$('reel')?.scrollTop??S.rs??0,py:pgScroller()?.scrollTop||0,sy:document.querySelector('#app>.ovw')?.scrollTop||0});
const remember=()=>{HS.push(snap());history.pushState({wz:HS.length},'')};
const closePages=()=>{if(!PG.length)return;PG=[];closeChat();drawPg()};
function restore(s){keep();
  const same=s.pg.length===PG.length&&s.pg.at(-1)===PG.at(-1);
  if(!same&&PG.at(-1)?.chat)closeChat();
  if(s.tab==='up'&&!S.draft.editId)s.tab='feed';
  S.tab=s.tab;S.sub=s.sub;S.ptab=s.ptab;S.sheet=s.sheet;S.rs=s.ry;PG=s.pg.slice();
  render();
  if(!same){$('pg').dataset.f=0;drawPg(s.py)}
  requestAnimationFrame(()=>{scrollTo(0,s.y);const r=$('reel');if(r)r.scrollTop=s.ry;const o=document.querySelector('#app>.ovw');if(o){o.style.animation='none';o.scrollTop=s.sy}})}
function goBack(){if(HS.length)return history.back();if(S.sheet||PG.length||S.sub){S.sheet=null;S.sub='';closePages();render()}}
// a teljes képernyős rétegeket (menü, sztori, szerkesztők) a telefon vissza gombja először ezeket zárja
function closeOverlay(){const q=$('qm');if(q){q.remove();if(q.dataset.story!==undefined&&S.story)drawStory();return true}
  if($('crop')){$('crop').remove();return true}
  if($('qrm')){$('qrm').remove();return true}
  if($('sec')){$('sec').remove();return true}
  const adj=document.querySelector('#adj [data-k=adjok]');if(adj){adj.click();return true}
  if($('grp')){$('grp').back();return true}
  if($('sted')){$('sted').back();return true}
  const t=document.querySelector('#botp [data-k=x],#cmp [data-k=back]');
  if(t){t.click();return true}
  if(S.story){closeStory();return true}
  return false}
addEventListener('click',e=>{if(e.isTrusted&&history.state?.wz==null)history.pushState({wz:0},'')},true);
const openPg=f=>{remember();PG.push(f);drawPg()};
async function drawPg(y0){const el=$('pg'),f=PG.at(-1);if(!f){el.innerHTML='';el.dataset.f=0;document.body.classList.remove('chat');return}
  const wrap=h=>`<div class="ovw" style="z-index:25"><div class="in">${ohd('back')}<div class="fill">${h}</div></div></div>`;document.body.classList.toggle('chat',!!f.chat);
  const y=y0??(el.dataset.f==PG.length?pgScroller()?.scrollTop:0);el.dataset.f=PG.length;
  if(!y)el.innerHTML=wrap(skPage());
  try{const h=await f();if(PG.at(-1)!==f)return;
    if(f.reels){el.innerHTML=`<div class="ovw myreels" style="z-index:25"><div class="rlist">${h}</div>${ohd('back')}</div>`;el.firstChild.style.animation='none';pgScroller().scrollTop=y||0;backdrops(pgScroller());return}
    el.innerHTML=wrap(h);el.firstChild.scrollTop=y||0;el.firstChild.style.animation='none';if(y)el.querySelectorAll('.fill>*').forEach(x=>x.style.animation='none')}catch(e){console.error(e);el.innerHTML=wrap('<div class="empty">Nem sikerült betölteni.</div>')}}
function titlePg(mt,id,o){return Object.assign(titlePg0(mt,id,o),{k:['t',mt,id]})}
const titlePg0=(mt,id,o={})=>async()=>{
  const [m,w_]=await Promise.all([api(`${mt}/${id}`,'&append_to_response=credits,recommendations,videos&include_video_language=hu,en'),prov(mt,id)]),it=item(m,mt);CUR=it;
  const rv=(await getDocs(query(collection(db,'reviews'),where('tid','==',id)))).docs.map(d=>d.data()).filter(r=>(r.mt||'movie')===mt);
  await ensurePf(rv.map(r=>r.uid));
  const w=prog(it),real=rv.filter(r=>!r.bot),avg=real.length?(real.reduce((a,r)=>a+r.s,0)/real.length).toFixed(1):'–';
  const dirs=mt==='tv'?m.created_by||[]:(m.credits?.crew||[]).filter(c=>c.job==='Director');
  const cast=[...dirs.map(c=>({...c,role:mt==='tv'?'Alkotó':'Rendező'})),...(m.credits?.cast||[]).slice(0,12).map(c=>({...c,role:c.character}))];
  let eps='';if(mt==='tv'){o.s=o.s||w?.s||1;const se=await api(`tv/${id}/season/${o.s}`);
    eps=`<h3 style="margin-top:18px">Epizódok</h3><div class="chips">${m.seasons.filter(x=>x.season_number).map(x=>`<button class="chip ${x.season_number===o.s?'on':''}" data-a="sea" data-v="${x.season_number}">${x.season_number}. évad</button>`).join('')}</div>${se.episodes.map(e=>{const n=e.episode_number,done=w&&!ahead({...it,se:o.s,ep:n});return `<div class="res"><div style="flex:1">${n}. ${E(e.name)}</div>${ibtn('upto','tick','Eddig láttam',`data-v="${n}"`,done?'on':'')}${ibtn('rev','edit','Kritika erről a részről',`data-v="${n}"`)}</div>`}).join('')}`;CUR.season=o.s}
  const bd=/^\/[\w.-]+$/.test(m.backdrop_path)?`https://image.tmdb.org/t/p/w780${m.backdrop_path}`:'',top=(S.prof.top4||[]).some(x=>key(x)===key(it));
  const date=m.release_date||m.first_air_date,facts=[[mt==='tv'?'Alkotó':'Rendező',dirs.map(x=>x.name).join(', ')],['Eredeti cím',m.original_title||m.original_name],['Megjelenés',date?new Date(date).toLocaleDateString('hu-HU'):''],['Ország',(m.production_countries||[]).map(c=>c.iso_3166_1).join(', ')],['Nyelv',(m.spoken_languages||[]).map(l=>l.name||l.english_name).join(', ')]].filter(x=>x[1]);
  return `${bd?`<div class="hero" style="background-image:url(${bd})"></div>`:''}<div class="th ${bd?'':'flat'}">${poster(it)}<div style="min-width:0"><h2>${E(it.t)}</h2><div class="tags">${[it.y,lenOf(m,mt),...(m.genres||[]).slice(0,3).map(g=>g.name)].filter(Boolean).map(x=>`<span>${E(x)}</span>`).join('')}</div></div></div>
<div class="scores"><div><b>${avg}${real.length?' ★':''}</b><small>Watchezz (${real.length})</small></div><div><b>${m.vote_average?m.vote_average.toFixed(1):'–'}</b><small>TMDB / 10</small></div></div>
<div class="bar center">${ibtn('twl','save','Megnézném','data-v="want"',w?.st==='want'?'on':'')}${ibtn('twl','eye','Láttam','data-v="seen"',w?.st==='seen'?'on':'')}${ibtn('recpg','useradd','Ajánlom egy barátnak')}${ibtn('sendtitle','dm','Küldés üzenetben')}${ibtn('tlist','list','Listához adás')}${ibtn('top4','medal','Top 4 filmem','',top?'on':'')}</div>
${canPost()?`<button class="cta" style="margin-top:0" data-a="rev">${ico('edit')}Kritikát írok</button>`:''}
${provBox(w_)}
<div class="box"><h3>Történet</h3><div>${E(m.overview||'Nincs magyar leírás.')}</div>${trailer(m)}</div>
${cast.length?`<div class="box"><h3>Stáb és szereplők</h3><div class="cast">${cast.map(c=>`<button data-a="person" data-v="${+c.id}"><i ${/^\/[\w.-]+$/.test(c.profile_path)?`style="background-image:url(https://image.tmdb.org/t/p/w185${c.profile_path})"`:''}></i>${E(c.name)}<small>${E(c.role||'')}</small></button>`).join('')}</div></div>`:''}
${facts.length?`<div class="box"><h3>Adatok</h3><dl class="facts">${facts.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl></div>`:''}
${m.belongs_to_collection?`<button class="cta alt" data-a="coll" data-v="${+m.belongs_to_collection.id}">${ico('list')}Nézési sorrend: ${E(m.belongs_to_collection.name)}</button>`:''}
<h3 style="margin-top:18px">Kritikák</h3>${rv.map(r=>`<div class="res" style="display:block"><b>${E(r.a)}</b>${vb(r.uid)} <span class="st">${stars(r.s)}</span>${r.se?` <small>${+r.se}×${+r.ep}</small>`:''}<div class="${(r.spoil&&!saw(r)||ahead(r))&&r.uid!==S.user.uid?'spoil':''}" data-a="reveal">${rich(r.x,saw(r))}</div></div>`).join('')||'<div class="empty">Írd meg az elsőt.</div>'}
${eps}${strip('Hasonló címek',(m.recommendations?.results||[]).slice(0,10).map(x=>item(x,mt)))}`};
const personPg=id=>async()=>{const m=await api('person/'+id,'&append_to_response=combined_credits'),c=m.combined_credits,l=m.known_for_department==='Directing'?c.crew.filter(x=>x.job==='Director'):c.cast;
  return `<h2>${E(m.name)}</h2><p>${E((m.biography||'').slice(0,500))}</p><div class="grid">${[...new Map(l.map(x=>[x.id,x])).values()].sort((a,b)=>b.popularity-a.popularity).slice(0,20).map(x=>card(item(x))).join('')}</div>`};
const collPg=id=>async()=>{const m=await api('collection/'+id);return `<h2>${E(m.name)}</h2><p class="sub">Megjelenési sorrendben</p>${m.parts.sort((a,b)=>(a.release_date||'9').localeCompare(b.release_date||'9')).map((x,i)=>{const it=item(x,'movie');return `<button class="res" data-a="title" data-v="${key(it)}"><b>${i+1}.</b>${poster(it)}<div>${E(it.t)} <small>${E(it.y)}</small>${prog(it)?.st==='seen'?' ✓':''}</div></button>`}).join('')}`};
async function soon(){for(const el of document.querySelectorAll('.soon')){const w=S.prof.wl[el.dataset.k];try{const m=await api(`${w.mt}/${+w.tid}`),n=m.next_episode_to_air,d=n?.air_date||m.release_date,days=d?Math.ceil((new Date(d)-Date.now())/864e5):-1;
  const fresh=w.mt==='tv'&&w.ns&&m.number_of_seasons>w.ns;
  el.textContent=(fresh?'🔔 Új évad! ':'')+(days>0?`${n?'Következő rész':'Premier'} ${days} nap múlva`:'');
  if(w.mt==='tv'&&!w.ns){w.ns=m.number_of_seasons;saveWl()}}catch(e){}}}
async function wipe(){const u=auth.currentUser;
  if(Date.now()-new Date(u.metadata.lastSignInTime)>3e5)return say('Lépj ki és be újra, utána törölheted');
  if(!confirm('Végleg törlöd a fiókodat és minden tartalmadat?'))return;
  for(const c of ['reviews','stories','reports'])for(const d of (await getDocs(query(collection(db,c),where('uid','==',u.uid)))).docs)await deleteDoc(d.ref);
  for(const d of (await getDocs(collection(db,'users',u.uid,'likes'))).docs)await deleteDoc(d.ref);
  for(const [c,f] of [['likes','uid'],['likes','author'],['follows','from'],['follows','to'],['comments','uid'],['comments','author'],['reposts','uid'],['reposts','author'],['views','uid'],['views','owner'],['recs','from'],['recs','to'],['requests','from'],['requests','to']])try{for(const d of (await getDocs(query(collection(db,c),where(f,'==',u.uid)))).docs)await deleteDoc(d.ref)}catch(e){console.error(e)}
  await wipeExtra(u.uid);
  if(S.prof.tag)await deleteDoc(doc(db,'tags',S.prof.tag)).catch(console.error);
  await deleteDoc(doc(db,'profiles',u.uid));await pkForget();await unpublish(u.uid);await deleteDoc(doc(db,'users',u.uid));await deleteUser(u);put('wzacc',accs().filter(x=>x.uid!==u.uid))}
const act=(a,id,ic,tip,on,txt='')=>`<button class="${on?'on':''}" ${a==='rlike'&&!on&&isMine(R(id))?'disabled':''} data-a="${a}" data-id="${E(id)}" data-tip="${tip}" aria-label="${tip}" ${a==='rlike'?`data-like="${E(id)}"`:''}>${ico2(ic)}${txt}</button>`;
const slide=(r,ext)=>{const v=/^https:\/\/res\.cloudinary\.com\/[^"<>\s]+$/.test(r.vid||'')?r.vid:'',lay=fmtCls(r,'reel')?(r.fmt.reel==='916'?4:2):layOf(r,true),full=lay===4,pics=v?[]:galOf(r);return `<section class="slide l${lay}${fmtCls(r,'reel')} ${full?(v?'vd':'full'):''}" data-id="${E(r.id)}">${v?`<video class="rv${full?'':' shot'}" src="${v.replace('/upload/','/upload/f_mp4,q_auto/')}" data-raw="${v}" crossorigin="anonymous" loop playsinline muted preload="metadata"${full?vstyle(posOf(r.vpos)):''}></video>`:pics.length?`<div class="shot gal">${carousel(pics.map((u,i)=>gimg(r,u,lay<4,'simg',full||fmtCls(r,'reel')?posOf(r.posR?.[i]||r.pos?.[i]):null)))}</div>`:`<div class="shot" ${r.tid&&!full?`data-k="${E(key(r))}"`:''} style="${bg(r,full)}"></div>`}<div class="info"><button class="who uh" style="flex:none" data-a="user" data-u="${E(r.uid)}">${AV(r.uid,34)}<span>${E(r.a)}${vb(r.uid)}<time>${fmt(r.ts)}</time></span></button><div class="say ${(r.spoil&&!saw(r)||ahead(r))&&(ext||r.uid!==S.user.uid)?'spoil':''}" data-a="reveal">${rich(r.x,saw(r))}</div>${moreBtn}<div class="sfoot"><div class="ftitle">${E(r.t)}${r.se?` · ${+r.se}. évad ${+r.ep}. rész`:''}</div>${trk(r)}<div class="srow">${r.tid?`<button class="cta sm" data-a="title" data-v="${E(key(r))}">${r.mt==='tv'?'Sorozat':'Film'} megnyitása</button>`:''}${pvSlot(r)}<span class="st">${stars(r.s)}</span></div></div></div><div class="rail"><button data-a="user" data-u="${E(r.uid)}" aria-label="Profil">${AV(r.uid,42)}</button>${act('rlike',r.id,'heart','Tetszik',S.likes[r.id],`<span data-lc="${E(r.id)}">${lcs(r.id)}</span>`)}<button class="${S.rp[r.id]?.has(S.user.uid)?'on':''}" data-a="repost" data-rp="${E(r.id)}" data-id="${E(r.id)}" aria-label="Újraosztás">${ico2('rep')}<small data-rc="${E(r.id)}">${S.rp[r.id]?.size||''}</small></button>${r.tid?act('save',r.id,'save','Megnézném később',prog(r)?.st==='want')+act('sendpost',r.id,'dm','Küldés üzenetben'):''}${act('sheet',r.id,'more','Részletek')}</div></section>`};
function backdrops(el=$('reel')){ensurePf(S.reviews.map(r=>r.uid)).then(()=>el.querySelectorAll('.slide').forEach(x=>{const r=R(x.dataset.id);if(r&&S.pf[r.uid])x.querySelector('.who .ab').outerHTML=AV(r.uid,34)}));
  const io=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const k=e.target.dataset.k.match(/^(movie|tv)(\d+)$/);if(!k)return;try{const m=await api(`${k[1]}/${k[2]}`,'&append_to_response=credits,recommendations');if(/^\/[\w.-]+$/.test(m.backdrop_path))e.target.style.backgroundImage=`url(https://image.tmdb.org/t/p/w780${m.backdrop_path})`}catch(x){}}),{root:el,rootMargin:'100% 0px'});
  el.querySelectorAll('.shot[data-k]').forEach(x=>io.observe(x));if(el.id==='reel')el.onscroll=()=>S.rs=el.scrollTop}
/* saját (vagy közreműködőként jegyzett) bejegyzés: ezt nem lehet lájkolni */
const isMine=r=>!!r&&(r.uid===S.user.uid||r.co===S.user.uid);
const myPosts=()=>pinSort(S.reviews.filter(r=>isMine(r)&&r.kind!=='reel'),S.prof.pins);
const myReels=()=>pinSort(S.reviews.filter(r=>isMine(r)&&(r.kind==='reel'||r.kind==='both')),S.prof.pins);
const myPostsPg=async()=>{const l=myPosts();await ensurePf(l.map(r=>r.uid));return l.map(r=>post(r)).join('')||'<div class="empty">Nincs több bejegyzésed.</div>'};
const myReelsPg=async()=>{const l=myReels();await ensurePf(l.map(r=>r.uid));return l.map(r=>slide(nm(r))).join('')||'<section class="slide"><div class="empty">Nincs több scrollod.</div></section>'};
myReelsPg.reels=true;
/* a profilról megnyitva a koppintott elemnél kezdődik a lista */
async function openMine(f,id){remember();PG.push(f);await drawPg();const t=[...$('pg').querySelectorAll('.post,.slide')].find(x=>x.dataset.id===id);if(t)pgScroller().scrollTop=t.offsetTop-(f.reels?0:64)}
const pgScroller=()=>$('pg').querySelector('.rlist')||$('pg').firstChild;
async function like(id){const me=S.user.uid,on=!S.likes[id],r=S.reviews.find(x=>x.id===id)||S.extra[id],set=S.lk[id]||(S.lk[id]=new Set());
  if(on&&isMine(r))return;
  on?(S.likes[id]=1,set.add(me)):(delete S.likes[id],set.delete(me));paint();
  const a=doc(db,'users',me,'likes',id),b=doc(db,'likes',id+'_'+me);
  if(r)(on?setDoc(b,{rid:id,uid:me,author:r.uid,ts:serverTimestamp()}):deleteDoc(b)).catch(likeErr);
  await(on?setDoc(a,{ts:serverTimestamp()}):deleteDoc(a))}
let G,lp,hp,tap=0,lastTap,block=0,held=false;
const ORDER=['feed','reel','dm','disc','me'],PT=['grid','reels','likes','list'];
const go=t=>{keep();if(t!==S.tab||S.sub||S.sheet||PG.length)remember();S.tab=t;S.sub='';S.sheet=null;closePages();render()};
function quick(id){const r=S.reviews.find(x=>x.id===id);if(!r)return;const b=(a,l)=>`<button data-a="${a}" data-id="${E(id)}">${l}</button>`;
  document.body.insertAdjacentHTML('beforeend',`<div id="qm"><div><h3>${E(r.t)}</h3>${isMine(r)&&!S.likes[id]?'':b('rlike',S.likes[id]?'Kedvelés visszavonása':'Tetszik')}${r.tid?b('save',prog(r)?.st==='want'?'Levétel a listáról':'Megnézném később'):''}${b('sendpost','Küldés')}${r.uid!==S.user.uid?b('hide','Nem érdekel'):''}${b('sheet','Megnyitás')}<button>Mégse</button></div></div>`)}
function pause(){if(held||!S.story)return;held=true;clearTimeout(S.stm);S.left-=Date.now()-S.t0;document.querySelector('.sv').classList.add('paused')}
function resume(){clearTimeout(hp);if(!held||document.activeElement?.id==='srep')return;held=false;block=Date.now()+400;if(!S.story)return;S.t0=Date.now();S.stm=setTimeout(nextStory,Math.max(300,S.left));document.querySelector('.sv').classList.remove('paused')}
function jump(d){if(S.story.hl)return closeStory();const m=groups(),ids=[...m.keys()].filter(u=>u===S.user.uid||(S.following.has(u)&&!hidden(u))),j=ids.indexOf(S.story.list[0].uid)+d;if(!ids[j])return closeStory();S.story={list:m.get(ids[j]),i:0};drawStory()}
async function refresh(){say('Frissítés…');try{seed=seed0=Date.now();await loadFeed();await loadStories();await ensurePf(S.reviews.map(r=>r.uid));watchLikes();S.fresh=[];render();say('Frissítve')}catch(e){say('Nem sikerült frissíteni')}}
/* ═══ gesztusok: az oldal követi az ujjat, pöccintésre is vált ═══ */
const EASE='cubic-bezier(.2,.8,.2,1)',buzz=()=>navigator.vibrate?.(12);
const settle=el=>{if(!el?.style.transform)return;el.style.transition=`transform .3s ${EASE},opacity .3s`;el.style.transform=el.style.opacity='';setTimeout(()=>el.style.transition='',320)};
const stage=()=>S.tab==='reel'&&!S.sub&&$('reel')||$('app');
function reset(){$('ptr').style.transform='';settle(G?.drag)}
// mit csinál a vízszintes húzás innen (dir: 1 = balra, -1 = jobbra); null, ha arra nincs semmi
function swipeTo(g,dir){
  if(g.sv)return()=>jump(dir);
  if(g.ov)return dir<0?goBack:null;
  if(S.sub)return dir<0?goBack:null;
  const i=ORDER.indexOf(S.tab);
  if(S.tab==='me'){const n=PT[PT.indexOf(S.ptab)+dir];if(n)return()=>{S.ptab=n;render()};return dir<0?()=>go('disc'):null}
  if(i<0)return dir<0?()=>go('feed'):null;
  if(ORDER[i+dir])return()=>go(ORDER[i+dir]);
  return dir<0&&canPost()?()=>storyEd():null}
// kicsúsztatja a régit, végrehajtja a váltást, becsúsztatja az újat
function fling(el,axis,sign,act,back){
  const clear=()=>{el.style.transition=el.style.transform=el.style.opacity=''};
  if(!S.anim||!el){if(el)clear();return act()}
  const out=el.animate([{transform:el.style.transform||'none',opacity:el.style.opacity||1},{transform:axis==='x'?`translateX(${sign*45}%)`:'translateY(60%)',opacity:0}],{duration:150,easing:'ease-in',fill:'forwards'});
  out.onfinish=()=>{clear();act();
    if(back)return setTimeout(()=>out.cancel(),250);
    out.cancel();$('app').classList.remove('enter');stage().animate([{transform:`translateX(${-sign*28}%)`,opacity:0},{transform:'none',opacity:1}],{duration:260,easing:EASE})}}
addEventListener('touchstart',e=>{clearTimeout(lp);if(e.touches.length>1||!S.user||e.target.closest('[data-si],[data-nid],#cmp,#annl,#sted,#qm,#crop,#prev,#nav,#hd,.ohd,.cast,.atabs')){G=null;return}
  const t=e.touches[0],el=e.target,ov=el.closest('.ovw');
  G={x:t.clientX,y:t.clientY,px:t.clientX,py:t.clientY,pt:e.timeStamp,vx:0,vy:0,top:scrollY<=0,hs:!!el.closest('.stories,.strip,.carou,input,textarea')||(!!el.closest('#reel,.rlist')&&t.clientY<innerHeight*.75),ov,ot:(ov?.querySelector('.rlist')||ov)?.scrollTop||0,sv:el.closest('.sv')};
  const c=el.closest('.tile[data-rid],.slide,.pimg');
  if(c&&!el.closest('.rail,.cta'))lp=setTimeout(()=>{if(G){G.long=true;buzz();quick(c.dataset.rid||c.dataset.id||c.closest('.post').dataset.id)}},480);
  if(G.sv&&!el.closest('button,input'))hp=setTimeout(pause,200)},{passive:true});
addEventListener('touchmove',e=>{if(!G)return;const t=e.touches[0],dx=t.clientX-G.x,dy=t.clientY-G.y,dt=e.timeStamp-G.pt;
  if(dt>0){G.vx=(t.clientX-G.px)/dt;G.vy=(t.clientY-G.py)/dt;G.px=t.clientX;G.py=t.clientY;G.pt=e.timeStamp}
  if(!G.axis){if(Math.hypot(dx,dy)<10)return;G.axis=Math.abs(dx)>Math.abs(dy)*1.3?'x':'y'}
  clearTimeout(lp);clearTimeout(hp);if(G.long)return;
  if(G.axis==='x'){if(G.hs||$('qm')||!e.cancelable)return;e.preventDefault();
    const can=swipeTo(G,dx<0?1:-1),el=G.drag=G.sv||G.ov||stage();el.style.transition='none';
    el.style.transform=`translateX(${dx*(can?.9:.18)}px)`;el.style.opacity=can?1-Math.min(Math.abs(dx)/innerWidth,1)*.45:'';return}
  if(dy<=0)return;
  if(G.sv||(G.ov&&G.ot<=0)){if(!e.cancelable)return;G.drag=G.sv||G.ov;G.drag.style.transition='none';G.drag.style.transform=`translateY(${dy*.75}px) scale(${1-Math.min(dy/2500,.08)})`;e.preventDefault()}
  else if(!G.ov&&G.top&&!S.sub&&['feed','disc','me'].includes(S.tab)){$('ptr').style.transform=`translateY(${Math.min(dy/2,84)}px) rotate(${dy*2}deg)`;if(dy>130&&!G.pull2){G.pull2=true;buzz()}G.pull=true;if(e.cancelable)e.preventDefault()}},{passive:false});
addEventListener('touchend',e=>{clearTimeout(lp);resume();if(!G)return;const g=G,t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;G=null;$('ptr').style.transform='';
  if(g.long){block=Date.now()+400;return settle(g.drag)}
  // ha az ujj a felengedés előtt megállt, az már nem pöccintés
  if(e.timeStamp-g.pt>90)g.vx=g.vy=0;
  const sign=Math.sign(dx),side=g.axis==='x'&&!g.hs&&(Math.abs(dx)>Math.min(innerWidth*.28,160)||(Math.abs(dx)>35&&g.vx*sign>.45)),
    down=g.axis==='y'&&(dy>120||(dy>40&&g.vy>.6));
  if(g.axis==='x'&&g.drag)block=Date.now()+350;
  if(g.sv){if(down){block=Date.now()+400;return fling(g.sv,'y',1,closeStory,true)}if(side){block=Date.now()+400;const el=g.sv;el.style.transition=el.style.transform=el.style.opacity='';return jump(-sign)}return settle(g.drag)}
  if(g.pull){if(dy>130)refresh();return}
  if(g.ov&&down&&g.drag){block=Date.now()+400;return fling(g.ov,'y',1,goBack,true)}
  const act=side&&!$('qm')&&swipeTo(g,-sign);
  if(act)return fling(g.drag||g.ov||stage(),'x',sign,act,!!g.ov);
  settle(g.drag)},{passive:true});
addEventListener('touchcancel',()=>{clearTimeout(lp);resume();reset();G=null},{passive:true});
addEventListener('click',e=>{if(Date.now()<block){e.stopPropagation();e.preventDefault()}},true);
addEventListener('contextmenu',e=>{if(e.target.closest('.tile,.slide,.sv,.pimg'))e.preventDefault()});
addEventListener('click',e=>{const x=e.target.closest('.slide')||e.target.closest('.pimg')?.closest('.post');if(!x||e.target.closest('button,.spoil'))return;const n=Date.now();if(n-tap<350&&x===lastTap&&!isMine(R(x.dataset.id))){const id=x.dataset.id;if(!S.likes[id])like(id).catch(()=>say('Nem sikerült'));const b=x.getBoundingClientRect();x.insertAdjacentHTML('beforeend',`<i class="pop" style="left:${e.clientX-b.left}px;top:${e.clientY-b.top}px">♥</i>`);navigator.vibrate?.(12);const h=x.lastElementChild;setTimeout(()=>h.remove(),700)}tap=n;lastTap=x});
/* születési dátum és nem: csak a privát users dokumentumba kerül */
const HONAP=['január','február','március','április','május','június','július','augusztus','szeptember','október','november','december'];
const SEXES=[['f','Nő'],['m','Férfi'],['x','Nem adom meg']];
const demoNeed=()=>!!S.prof&&(!S.prof.bd||!S.prof.sex);
const demoState=()=>{if(S.demo?.uid!==S.user.uid){const[y,m,d]=(S.prof.bd||'').split('-');S.demo={uid:S.user.uid,y:y||'',m:+m||'',d:+d||'',sex:S.prof.sex||''}}return S.demo};
function demoFields(){const s=demoState(),Y=new Date().getFullYear(),
  sel=(k,h,list)=>`<select data-bd="${k}" aria-label="${h}"><option value="">${h}</option>${list.map(([v,t])=>`<option value="${v}" ${String(s[k])===String(v)?'selected':''}>${t}</option>`).join('')}</select>`;
  return `<label>Születési dátum</label><div class="bdrow">${sel('y','Év',Array.from({length:101},(_,i)=>[Y-i,Y-i]))}${sel('m','Hónap',HONAP.map((h,i)=>[i+1,h]))}${sel('d','Nap',Array.from({length:31},(_,i)=>[i+1,i+1]))}</div>
<label>Nem</label><div class="seg">${SEXES.map(([v,t])=>`<button class="${s.sex===v?'on':''}" data-a="sex" data-v="${v}">${t}</button>`).join('')}</div><p class="meta">Más nem látja. A feed személyre szabásához használjuk.</p>`}
/* ellenőrzés és beírás a profilba; hiba esetén false */
function demoTake(){const s=demoState(),d=new Date(+s.y,s.m-1,+s.d);
  if(!s.y||!s.m||!s.d)return say('Add meg a születési dátumod'),false;
  if(d.getMonth()!==s.m-1||d>new Date())return say('Ilyen dátum nincs, ellenőrizd a napot'),false;
  if(!s.sex)return say('Válaszd ki a nemed (vagy a „Nem adom meg” lehetőséget)'),false;
  S.prof.bd=`${s.y}-${String(s.m).padStart(2,'0')}-${String(s.d).padStart(2,'0')}`;S.prof.sex=s.sex;return true}
addEventListener('change',e=>{const k=e.target.dataset?.bd;if(k&&S.user)demoState()[k]=e.target.value});

const V={
demo:()=>`<div class="top"><h1>Még két adat</h1></div><p class="sub">Ezekből pontosabban tudjuk összeállítani a feededet. Egyszer kell megadni, a Beállításokban később módosíthatod.</p>${demoFields()}<button class="cta" data-a="demosave">Mentés</button><button class="ghost" style="margin-top:14px;width:100%" data-a="out">Kilépés</button>`,
reel:()=>`<div id="reel">${feed().filter(r=>r.kind!=='post').map(r=>slide(nm(r))).join('')||'<section class="slide"><div class="empty">Még nincs kritika.</div></section>'}${S.more?'<button class="cta" data-a="more">Több betöltése</button>':''}</div>`,
disc:()=>`<div class="sbar">${ico('search')}<input id="sq" type="search" placeholder="Film, sorozat vagy ember…" autocomplete="off" value="${E(S.sq||'')}"></div><div id="sres"></div><div id="dwrap" ${S.sq?'hidden':''}><div class="filt"><button class="chip ${S.typ?'on':''}" data-typ="1">${{movie:'Filmek',tv:'Sorozatok'}[S.typ]||'Film + sorozat'} ▾</button><button class="chip ${S.onlyMine?'on':''}" data-a="mine">Nálam elérhető</button>${Object.keys(MOOD).map(k=>`<button class="chip ${S.mood===k?'on':''}" data-a="mood" data-v="${k}">${k}</button>`).join('')}</div>${featBub()}<div id="disc"></div></div>`,
list:()=>{const xb=`<div class="chips top2"><button class="chip" data-a="extra" data-v="pick">🎲 Mit nézzek ma?</button><button class="chip" data-both="1">🤝 Közös</button><details class="more"><summary class="chip" aria-label="További funkciók">⋯</summary><div><button class="chip" data-a="extra" data-v="quiz">🖼️ Napi kvíz</button><button class="chip" data-a="extra" data-v="week">📊 Heti összefoglaló</button><button class="chip" data-a="extra" data-v="imp">📥 Import</button><button class="chip" data-a="extra" data-v="night">🍿 Filmest</button><button class="chip" data-a="extra" data-v="rem">🔔 Premierek</button><button class="chip" data-a="extra" data-v="groups">👥 Csoportok</button><button class="chip" data-a="extra" data-v="rec">🎯 Ajánlom neki</button><button class="chip" data-a="extra" data-v="cine">🎟️ Mozipartner</button><button class="chip" data-sec="menu">🔐 Biztonság</button></div></details></div>`,all=Object.entries(S.prof.wl||{}),sec=st=>all.filter(([,w])=>w.st===st).sort((a,b)=>b[1].d-a[1].d);
  const row=([k,w])=>`<div class="res ${w.st==='seen'?'stub':''}">${poster(w)}<div style="flex:1" data-a="title" data-v="${k}"><b>${E(w.t)}</b><br><small class="soon" data-k="${k}"></small><br><small>${w.st==='seen'?'Megnézve '+new Date(w.d).toLocaleDateString('hu-HU'):E(w.y)}</small>${w.mt==='tv'&&w.st==='want'?`<div><button class="ghost" data-a="ep" data-v="${k}">${w.s||1}. évad ${w.ep||0}. rész +1</button> <button class="ghost" data-a="season" data-v="${k}">Új évad</button></div>`:''}</div><button class="del" data-a="wlx" data-v="${k}" aria-label="Törlés">✕</button></div>`;
  const want=sec('want'),seen=sec('seen');
  return `${xb}${want.length>1?'<button class="cta" data-a="spin">Mit nézzek ma este?</button>':''}<label>Megnézném (${want.length})</label>${want.map(row).join('')||'<div class="empty">Nyiss meg egy kritikát a feedben, és koppints a „Megnézném” gombra.</div>'}<label>Jegygyűjtemény (${seen.length})</label>${seen.map(row).join('')||'<div class="empty">A megnézett címekből itt lesznek mozijegyek.</div>'}`},
load:()=>skel(),
login:()=>`<div class="login"><h1>Watch<i>ezz</i></h1><p class="sub">Filmek és sorozatok, ahogy a haverod mesélné.</p>
<button class="cta alt" data-a="google">Belépés Google-lel</button>
${pkOk()?(pkPrepare(),'<button class="cta alt" data-sec="pk">🔑 Belépés jelkulccsal</button>'):''}
<label>E-mail</label><input id="em" type="email" autocomplete="email" inputmode="email">
<label>Jelszó</label><input id="pw" type="password" autocomplete="${S.mode==='in'?'current-password':'new-password'}">
<button class="cta" data-a="email">${S.mode==='in'?'Belépés':'Regisztráció'}</button><p class="meta">A használattal elfogadod a <a href="feltetelek.html">feltételeket</a> és az <a href="privacy.html">adatkezelést</a>.</p>
${accs().filter(x=>x.slot!==SLOT).map(x=>`<button class="cta alt" data-a="switch" data-u="${E(x.slot)}">Vissza: ${E(x.name)}</button>`).join('')}<button class="ghost" style="margin-top:14px;width:100%" data-a="mode">${S.mode==='in'?'Nincs fiókod? Regisztrálj':'Van fiókod? Lépj be'}</button><button class="del" data-a="reset">Elfelejtett jelszó</button> · <button class="del" data-keyin>Régi azonosító kulcs</button> · <a href="privacy.html">Adatvédelem</a></div>`,
ob:()=>`<div class="top"><h1>Fiókod beállítása</h1></div><label>Név</label><input id="nm" maxlength="24" value="${E(S.prof.name)}"><label>Tag (egyedi)</label><input id="tagin" maxlength="20" placeholder="pl. filmes.zoli" autocapitalize="none" autocomplete="off" value="${E(S.tagDraft??S.prof.tag??'')}">${demoFields()}<label>Fiók típusa</label>${typeSeg()}<h3 style="margin-top:18px">Mit nézel szívesen?</h3><p class="sub">Ebből állítjuk össze a feedet. Néha becsempészünk valami mást is.</p>
<div class="chips">${GEN.map(g=>`<button class="chip ${S.prof.genres.includes(g)?'on':''}" data-a="pg" data-v="${g}">${g}</button>`).join('')}</div>
<button class="cta" data-a="obdone">${S.prof.genres.length?'Mehet a feed':'Kihagyom'}</button>`,
dm:()=>`<div id="inbox">${inboxBody()}</div>`,
banned:()=>gate('ban','A fiókodat felfüggesztettük',S.banned?.why||'Ha szerinted tévedés történt, írj az üzemeltetőnek.'),
maint:()=>gate('set','Karbantartás','Hamarosan visszajövünk. Nézz vissza kicsit később!'),
feed:()=>{const inv=ls('wz_noinv',0)?'':'<div class="invc"><button class="chip" data-inv="1">💌 Hívd meg a barátaidat</button><button class="chip" data-invx="1" aria-label="Bezárás">✕</button></div>';if(!S.folReady)return skel();
const tabs=`<div class="seg ftabs" role="tablist">${[['all','Neked'],['fol','Követett']].map(([k,l])=>`<button role="tab" aria-selected="${S.ftab===k}" class="${S.ftab===k?'on':''}" data-a="ftab" data-v="${k}">${l}</button>`).join('')}</div>`;
const all=S.reviews.filter(r=>!hidden(r.uid)&&!notInt(r.id)&&r.kind!=='reel'),head=`${inv}${tabs}${storyRow()}${feedTop()}`;
if(S.ftab==='fol'){const f=all.filter(isNear).sort((a,b)=>feedTime(b)-feedTime(a));
  return head+(f.length?f.map(r=>post(r)).join(''):!S.following.size?`<h3>Ismerősök ajánlása</h3><p class="sub">Kövess valakit, és itt az ő kritikáit látod.</p>${people(S.sugg)}`:'<div class="empty">Akiket követsz, még nem írtak kritikát.</div>')}
const list=forYou(all).map(r=>post(r,r.bot&&!isNear(r)));
return head+(list.map((h,i)=>h+(i===Math.min(2,list.length-1)?sugBox():'')).join('')||`<div class="empty">Még nincs kritika.</div>${people(S.sugg)}`)+(S.more?'<button class="cta alt" data-a="more">Több betöltése</button>':'')},
up:()=>{if(S.cfg.noPost&&!S.admin)return gate('lock','A posztolás szünetel','Az admin átmenetileg leállította az új bejegyzéseket.');if(S.prof.type==='viewer')return `<p class="sub">Kritikát és sztorit kritikus fiókkal tehetsz közzé.</p><label>Fiók típusa</label>${typeSeg()}`;const d=S.draft,st=d.mode==='sto';return `
${d.sel?'':`<label>Most felkapott filmek</label><div id="sug">${sugHTML()}</div>`}
${st?storyTop():''}<label>Melyik filmről van szó?${st?' (nem kötelező)':''}</label><input id="q" value="${E(d.q)}" placeholder="Keress címre…" autocomplete="off">
<div id="res">${resHTML()}</div>
${d.sel?`<div class="res" style="margin-top:12px">${poster(d.sel)}<div><b>${E(d.sel.t)}</b><br><small>${E(d.sel.y)}${d.sel.se?` · ${d.sel.se}. évad ${d.sel.ep}. rész`:''}</small><br><button class="ghost" data-a="unsel">Másikat választok</button></div></div>`:''}
${st?'':`<label>Műfaj</label><div class="chips">${GEN.map(g=>`<button class="chip ${d.g===g?'on':''}" data-a="dg" data-v="${g}">${g}</button>`).join('')}</div>`}
<label>Értékelés${st?' (nem kötelező)':''}</label><div class="stars">${[1,2,3,4,5].map(n=>`<button class="${d.s>=n?'on':d.s===n-.5?'half':''}" data-a="ds" data-v="${n}">★</button>`).join('')}</div>
<label>${st?'Felirat':'Kritika'}</label><textarea id="x" ${st?'maxlength="140" style="min-height:80px"':''} aria-label="Szöveg" placeholder="${st?'Mi jutott eszedbe róla?':'Mit gondolsz a filmről?'}">${E(d.x)}</textarea>${st?'':'<button type="button" class="chip" data-spw>🙈 Kijelölt rész spoiler</button>'}
${st?storyStyle()+storyTools():`<p class="meta">Tipp: használj #hashtaget és @tag említést.</p>${d.editId?'':`${d.photos?.length?`<div class="rphs" data-sort="rph">${d.photos.map(p=>`<figure data-si><img class="rph" src="${E(p)}" alt="Kiválasztott fotó"></figure>`).join('')}</div>${d.photos.length>1?'<p class="meta">Hosszan nyomva húzd át a sorrend módosításához.</p>':''}`:''}${d.photos?.length?'<button class="chip" data-a="nophoto">Fotók törlése</button> ':''}<label class="chip" for="rimg" style="display:inline-block;margin:0 8px 0 0;font-weight:400">📷 Fotók (max. 5)</label><input id="rimg" class="fileh" type="file" accept="image/*" multiple>`}${d.editId?'':`<label>Közreműködő (kölcsönös követők)</label><select id="co"><option value="">Nincs</option>${[...S.following].filter(u=>new Set([...S.followers]).has(u)&&!hidden(u)).map(u=>`<option value="${E(u)}" ${d.co===u?'selected':''}>${E(nameOf(u))}</option>`).join('')}</select><label style="display:block"><input type="checkbox" id="both" ${d.both?'checked':''}> Megosztom bejegyzésként és scrollként is</label>${d.kind==='reel'||d.both?`<label class="chip" for="rvid">${d.vid?'✅ Videó feltöltve':'🎥 Videó (max. 50 MB)'}</label><input id="rvid" class="fileh" type="file" accept="video/*">`:''}`}<button class="chip ${d.sp?'on':''}" data-a="sp1" style="margin-top:8px">Spoilert tartalmaz</button>`}
<button class="cta" data-a="pub">${S.busy?'Küldés…':st?'Sztori közzététele':'Közzététel'}</button>`},
me:()=>{const p=S.prof,me=S.user.uid,all=S.reviews.map(r=>({...r,k:0,mine:r.uid===me||r.co===me?1:0})),mine=all.filter(r=>r.mine),liked=[...all,...Object.values(S.extra).map(r=>({...r,k:0}))].filter(r=>S.likes[r.id]);
const g=(l,msg,a)=>l.length?grid(l,a):`<div class="empty">${msg}</div>`;
return `${profHead(me,{got:S.got,fr:S.followers.size,fg:S.following.size,seen:seenN()},true)}
<div class="ptabs">${[['grid','grid','Kritikáim'],['reels','play','Scrolljaim'],['likes','heart','Kedveltek'],['list','save','Listám']].map(([k,i,l])=>`<button class="${S.ptab===k?'on':''}" data-a="ptab" data-v="${k}" data-tip="${l}" aria-label="${l}">${ico2(i)}</button>`).join('')}</div>
${S.ptab==='grid'?g(myPosts(),'Itt jelennek meg a kritikáid.','mypost'):S.ptab==='reels'?g(myReels(),'Itt jelennek meg a scrolljaid.','myreel'):S.ptab==='likes'?g(liked,'Amit kedvelsz, itt találod.'):V.list()}`},
edit:()=>{const p=S.prof;return `<label>Neved</label><input id="nm" value="${E(p.name)}" maxlength="24"><label>Tag</label><input id="tagin" maxlength="20" autocapitalize="none" autocomplete="off" value="${E(S.tagDraft??p.tag??'')}"><button class="ghost" data-a="savetag" style="margin-top:8px">Tag mentése</button>
<label>Bemutatkozás</label><textarea id="bio" maxlength="150" style="min-height:70px">${E(p.bio||'')}</textarea>
${[['mood','Állapot (pl. 🍿 maratonozom)',40],['link','Weboldal vagy közösségi link',100],['quote','Kedvenc idézeted',120]].map(([k,l,n])=>`<label>${l}</label><input data-f="${k}" maxlength="${n}" value="${E(p[k]||'')}">`).join('')}
<label>Kedvenc műfajok a profilon</label><div class="seg">${[[1,'Látszik'],[0,'Rejtve']].map(([v,l])=>`<button class="${(p.showG??1)===v?'on':''}" data-a="showg" data-v="${v}">${l}</button>`).join('')}</div>
<label>Képek</label>${picBtns()}
<label>Kedvenc műfajaid</label><div class="chips">${GEN.map(g=>`<button class="chip ${p.genres.includes(g)?'on':''}" data-a="pg" data-v="${g}">${g}</button>`).join('')}</div>
`},
set:()=>{const p=S.prof;return `${S.admin?`<label>Személyre szabás</label><div class="chips">${swRow('ac','Kiemelőszín')}${swRow('pbg','Profil háttér')}<select data-ui="font"><option value="">Alap betű</option>${['serif','monospace','cursive'].map(f=>`<option ${ui().font===f?'selected':''}>${f}</option>`).join('')}</select><button class="chip" data-ui="reset">Alaphelyzet</button><button class="chip on" data-ui="save">Mentés</button></div>`:''}${ownRow()}${animRow()}
<div class="box"><h3>Személyes adatok</h3>${demoFields()}<button class="cta alt" data-a="demoset">Adatok mentése</button></div>
<label>Téma</label><div class="seg">${[['auto','Auto'],['light','Világos'],['dark','Sötét']].map(([v,l])=>`<button class="${p.theme===v?'on':''}" data-a="th" data-v="${v}">${l}</button>`).join('')}</div>
<button class="cta alt" data-a="closef">★ Közeli barátok (${(p.cf||[]).length})</button><label>Kedvelések száma a kritikáimnál</label><div class="seg">${[[0,'Látszik'],[1,'Rejtve']].map(([v,l])=>`<button class="${(p.nolc?1:0)===v?'on':''}" data-a="nolc" data-v="${v}">${l}</button>`).join('')}</div><label>Aktív állapot</label><div class="seg">${[[0,'Látszik'],[1,'Rejtve']].map(([v,l])=>`<button class="${(p.hideOn?1:0)===v?'on':''}" data-a="hideon" data-v="${v}">${l}</button>`).join('')}</div>${p.hid?.length?`<button class="cta alt" data-a="unhide">Elrejtett kritikák visszaállítása (${p.hid.length})</button>`:''}
${[['muted','Elnémítottak','mute'],['blocked','Letiltottak','block']].map(([k,l,a])=>p[k]?.length?`<label>${l}</label>${p[k].map(u=>`<div class="res"><span style="flex:1">${E(S.pf[u]?.name||'Felhasználó')}</span><button class="ghost" data-a="${a}" data-u="${E(u)}">Feloldás</button></div>`).join('')}`:'').join('')}<label>Előfizetéseim (forrás: JustWatch)</label><div class="chips" id="prov">Betöltés…</div><label>Fiók típusa</label>${typeSeg()}<label>Fiók</label><div class="meta">${E(S.user.email||'')}</div><button class="cta alt" data-a="accounts">Fiókváltás és új fiók</button><button class="cta alt" data-a="pwmail">Jelszó módosítása e-mailben</button>${S.admin?'<button class="cta alt" data-a="sub" data-v="adm">Admin</button>':''}<button class="cta alt" data-a="out">Kilépés ebből a fiókból</button><p class="meta">Felhasználói azonosító: <button class="del" data-a="copyuid">${E(S.user.uid)} ${ico('copy')}</button></p><p><a href="privacy.html">Adatvédelem</a> · <button class="del" data-a="wipe">Fiók törlése</button></p><div class="chips top2"><button class="chip" data-inv="1">💌 Barátok meghívása</button><details class="more"><summary class="chip" aria-label="További lehetőségek">⋯</summary><div><a class="chip" href="feltetelek.html">Feltételek</a><a class="chip" href="torles.html">Fióktörlés weben</a></div></details></div><p class="ver">Watchezz ${VER}</p>`},
adm:()=>admShell()
};
function resHTML(){return S.draft.res.map((m,i)=>`<button class="res" data-a="pick" data-v="${i}">${poster(m)}<div><b>${E(m.t)}</b><br><small>${m.mt==='tv'?'Sorozat':'Film'} ${E(m.y)}</small></div></button>`).join('')}

function render(){[...(S.reviews||[]),...Object.values(S.extra||{})].forEach(nm);if(S.tab==='up'&&!S.draft.editId){S.tab='feed';const{kind,sel}=S.draft;setTimeout(()=>composer(kind,sel))}
  const r=document.documentElement,p=S.prof,a=$('app');
  if(p){p.theme==='light'||p.theme==='dark'?r.setAttribute('data-theme',p.theme):r.removeAttribute('data-theme');applyUi()}
  r.classList.toggle('noanim',!S.anim);
  let v='load';
  if(S.ready)v=!S.user?'login':S.banned&&!S.admin?'banned':S.cfg.maint&&!S.admin?'maint':(!p||!p.done||!p.tag)?'ob':demoNeed()?'demo':(S.tab==='me'&&S.sub?(S.sub==='adm'&&!S.admin?'me':S.sub):S.tab);
  if(v==='banned'||v==='maint'){PG=[];S.sheet=null;S.story=null;$('pg').innerHTML='';$('sv').innerHTML='';document.body.classList.remove('chat')}
  a.className=p&&p.dense?'dense':'';
  const rs=$('reel')?.scrollTop||0;
  const sc=document.querySelector('#app .ovw')?.scrollTop||0,sid=a.dataset.sheet,prev=a.dataset.v,view=v+(v==='me'?S.ptab:'');if(prev)Y[prev]=scrollY;
  if(a.dataset.view!==view){a.dataset.view=view;a.classList.add('enter');clearTimeout(S.et);S.et=setTimeout(()=>a.classList.remove('enter'),900)}
  else a.classList.toggle('enter',false);
  a.innerHTML=V[v]();a.dataset.v=v;if(v==='reel'){$('reel').scrollTop=rs||S.rs||0;backdrops()}if(v==='me'&&S.ptab==='list')setTimeout(soon);if(v==='disc'){setTimeout(disc);if(S.sq)setTimeout(search)}if(v==='up')setTimeout(loadTrend);if(v==='set')setTimeout(loadProv);if(v==='adm')setTimeout(drawAdm);if(v==='dm')ensurePf([S.user.uid,...S.following,...S.chats.map(peer)]).then(()=>{const el=$('inbox');if(el)el.innerHTML=inboxBody()});a.dataset.sheet=S.sheet||'';if(prev!==v)requestAnimationFrame(()=>scrollTo(0,Y[v]||0));
  drawHead(v);drawNav(v);
  if(S.sheet&&S.user){const r=R(S.sheet);if(r){a.insertAdjacentHTML('beforeend',sheetHTML(r));if(sid===S.sheet){const o=a.querySelector('.ovw');o.style.animation='none';o.scrollTop=sc}info(r)}else S.sheet=null}
  document.body.style.overflow=S.sheet?'hidden':'';watchCm();
  saveDraft();
  if(toast)a.insertAdjacentHTML('beforeend',`<div class="toast">${E(toast)}</div>`)}
function say(m){toast=m;document.querySelector('.toast')?.remove();(editing()?document.body:$('app')).insertAdjacentHTML('beforeend',`<div class="toast" role="status">${E(m)}</div>`);clearTimeout(tm);tm=setTimeout(()=>{toast='';document.querySelector('.toast')?.remove()},2400)}
const pub=()=>{const p=S.prof,o={};for(const k of ['pins','nolc','hideOn','tag','type','top4','name','bio','mood','link','quote','showG','genres'])if(p[k]!==undefined)o[k]=p[k];o.seen=seenN();o.city=o.fav='';return o};
const putPf=async o=>{const me=S.user.uid;S.pf[me]={...S.pf[me],...o};await setDoc(doc(db,'profiles',me),o,{merge:true})};
const saveProf=async()=>{try{await setDoc(doc(db,'users',S.user.uid),S.prof,{merge:true});await putPf(pub())}catch(e){say('A mentés nem sikerült')}};
async function ensurePf(uids){const need=[...new Set(uids)].filter(u=>!(u in S.pf));await Promise.all(need.map(async u=>{try{const x=await getDoc(doc(db,'profiles',u));S.pf[u]=x.exists()?x.data():{};watchPf(u)}catch(e){S.pf[u]={}}}))}
async function loadStories(){try{const since=Timestamp.fromMillis(Date.now()-864e5);const q=await getDocs(query(collection(db,'stories'),where('ts','>=',since),orderBy('ts','asc'),limit(100)));S.pubSt=q.docs.map(d=>({id:d.id,...d.data()}));mergeStories();await ensurePf(S.stories.map(x=>x.uid))}catch(e){console.error(e)}}
function resize(f,w=192,h=192){return new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const k=Math.max(w/im.width,h/im.height),sw=w/k,sh=h/k;c.getContext('2d').drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,0,0,w,h);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.82))};im.onerror=no;im.src=u})}
/* mozgó matricák (KLIPY): a 9:16-os képhez igazítva; csak KLIPY-címet és számokat fogadunk el */
const gsHTML=r=>{const l=(Array.isArray(r.gs)?r.gs:[]).slice(0,10).filter(g=>/^https:\/\/([\w-]+\.)*klipy\.(com|co)\//.test(g?.u)&&[g.x,g.y,g.w,g.h,g.r].every(Number.isFinite));
  return l.length?`<div class="gsw"><div>${l.map(g=>`<img src="${E(g.u)}" alt="Matrica" style="left:${(g.x-g.w/2)*100}%;top:${(g.y-g.h/2)*100}%;width:${g.w*100}%;height:${g.h*100}%;transform:rotate(${g.r}rad)">${/^data:image\/(png|webp);base64,[\w+\/=]+$/.test(g.o)?`<img src="${g.o}" alt="" style="left:0;top:0;width:100%;height:100%">`:''}`).join('')}</div></div>`:''};
function drawStory(){
  const st=S.story,el=$('sv');clearTimeout(S.stm);held=false;S.t0=Date.now();S.left=5000;
  if(!st){el.innerHTML='';return}
  const r=nm(st.list[st.i]);
  if(!S.seen.includes(r.id)){S.seen.push(r.id);try{localStorage.setItem('wzseen',JSON.stringify(S.seen.slice(-300)))}catch(e){}}
  const can=r.uid===S.user.uid||S.admin;
  el.innerHTML=`<div class="sv" style="${sbg(r)}"><div class="shade"></div><div class="bars">${st.list.map((_,k)=>`<i class="${k<st.i?'done':k===st.i?'run':''}"></i>`).join('')}</div><div class="sh">${AV(r.uid,34)}<span>${E(r.a)}${vb(r.uid)} · ${fmt(r.ts)}${r.cf?' <em class="cfb">★ közeli</em>':''}</span>${can?'<button data-a="sdel">Törlés</button>':''}<button data-a="sx" aria-label="Bezár">✕</button></div><div class="zl" data-a="sp"></div><div class="zr" data-a="sn"></div>${gsHTML(r)}${inkSvg(r)+ovt(r)}<div class="cap">${sticker(r,r.uid===S.user.uid)}${r.t?`<b>${E(r.t)}</b>`:''}${r.s?`<div class="st">${stars(r.s)}</div>`:''}${r.x&&r.ty==null?`<div>${E(r.x)}</div>`:''}${storyFoot(r,r.uid===S.user.uid)}</div></div>`;
  pollResults(r);
  if(r.uid!==S.user.uid)setDoc(doc(db,'views',r.id+'_'+S.user.uid),{sid:r.id,uid:S.user.uid,owner:r.uid,ts:serverTimestamp()},{merge:true}).catch(console.error);
  S.stm=setTimeout(nextStory,5000)}
function nextStory(){const st=S.story;if(!st||held)return;if(st.i+1<st.list.length){st.i++;drawStory()}else closeStory()}
function closeStory(){S.story=null;drawStory();render()}
function keep(){if($('x'))S.draft.x=$('x').value}
async function loadProfile(u){
  const ref=doc(db,'users',u.uid),s=await getDoc(ref);
  const base={name:(u.displayName||u.email||'Te').split('@')[0],genres:[],ac:ACC[0],theme:'auto',dense:false,done:false};
  S.prof=s.exists()?{...base,...s.data()}:base;
  for(const k of['annSeen','featSeen','gone'])delete S.prof[k];
  const pr=await getDoc(doc(db,'profiles',u.uid));S.pf[u.uid]=pr.exists()?pr.data():{name:S.prof.name};if(!pr.exists())await setDoc(doc(db,'profiles',u.uid),{name:S.prof.name});
  if(!s.exists())await setDoc(ref,S.prof);
  S.src={photo:S.prof.photoSrc,cover:S.prof.coverSrc};delete S.prof.photoSrc;delete S.prof.coverSrc;
  if(S.prof.cover&&S.pf[u.uid].cover===undefined)await putPf({cover:S.prof.cover});delete S.prof.cover;
  S.src.photo=S.src.photo||S.pf[u.uid].photo;S.src.cover=S.src.cover||S.pf[u.uid].cover;
  S.likes={};(await getDocs(collection(db,'users',u.uid,'likes'))).forEach(d=>S.likes[d.id]=1)}
async function checkAdmin(u){
  try{const ref=doc(db,'config','admin'),s=await getDoc(ref);
    if(s.exists()){S.adminUid=s.data().uid;S.admin=S.adminUid===u.uid}
  }catch(e){console.error(e)}}
/* az AI-bejegyzésekhez nem tartozik műfaj: a TMDB-ből pótoljuk (eszközön gyorsítótárazva) */
const GC=ls('wzg',{});
async function fillGenres(){const c=GC;
  await Promise.all(S.reviews.filter(r=>!r.g&&r.tid).slice(0,40).map(async r=>{const k=(r.mt||'movie')+r.tid;
    try{if(!c[k])c[k]=item(await api((r.mt||'movie')+'/'+r.tid),r.mt||'movie').g;r.g=c[k]}catch(e){}}));
  put('wzg',c)}
async function loadFeed(){
  const q=await getDocs(query(collection(db,'reviews'),orderBy('ts','desc'),limit(30)));S.last=q.docs.at(-1);S.more=q.size===30;
  S.reviews=q.docs.map(d=>({id:d.id,...d.data()}));
  /* a saját bejegyzések akkor is betöltődnek, ha nincsenek a legfrissebb 30 között */
  for(const r of (await Promise.all([rows('reviews','uid',S.user.uid),rows('reviews','co',S.user.uid)])).flat())if(!S.reviews.some(x=>x.id===r.id))S.reviews.push(r);
  await Promise.race([fillGenres(),new Promise(ok=>setTimeout(ok,1500))]);
  if(S.folReady){fkey=null;syncFollowed()}
  try{const a=await getDoc(doc(db,'config','announcement'));S.ann=a.exists()?(a.data().text||''):''}catch(e){}
  if(S.admin){try{S.reports=(await getDocs(collection(db,'reports'))).docs.map(d=>({id:d.id,...d.data()}))}catch(e){}}}
const ERR={'auth/invalid-credential':'Hibás e-mail vagy jelszó','auth/email-already-in-use':'Ez az e-mail már regisztrált','auth/weak-password':'A jelszó legalább 6 karakter legyen','auth/invalid-email':'Hibás e-mail cím','auth/popup-closed-by-user':'A belépés megszakadt','auth/popup-blocked':'A böngésző blokkolta a belépőablakot, engedélyezd a felugrókat','auth/user-disabled':'Ez a fiók le van tiltva'};

/* hol jártál: újratöltés után ugyanoda térünk vissza */
let navOn=false;
function saveNav(){if(!navOn||!S.user)return;put('wznav_'+S.user.uid,{at:Date.now(),tab:S.tab,sub:S.sub,ptab:S.ptab,sheet:S.sheet,y:scrollY,ry:$('reel')?.scrollTop||0,seed:seed0,pg:PG.map(f=>f.k).filter(Boolean),ed:!!$('sted')})}
addEventListener('pagehide',saveNav);document.addEventListener('visibilitychange',saveNav);setInterval(saveNav,1500);
onAuthStateChanged(auth,async u=>{
  navOn=false;let nav=null;
  S.user=u;S.admin=false;S.adminUid=null;
  try{if(u){await loadProfile(u);saveAcc();S.draft={...blank(),...ls('wzd_'+u.uid,{})};await checkAdmin(u);nav=ls('wznav_'+u.uid,null);
    if(nav){const fresh=Date.now()-nav.at<36e5;S.tab=nav.tab||'feed';S.sub=nav.sub||'';S.ptab=nav.ptab||'grid';if(fresh){seed=seed0=nav.seed;S.sheet=nav.sheet;S.rs=nav.ry;Y[S.tab==='me'&&S.sub?S.sub:S.tab]=nav.y}}
    await loadFeed();await loadStories();await ensurePf(S.reviews.map(r=>r.uid));listen()}else stop()}catch(e){console.error(e);toast='Nem sikerült betölteni az adatokat'}
  S.ready=true;render();navOn=!!u;if(u&&demoNeed()&&S.prof.done)return;const h=location.hash.match(/^#(movie|tv)(\d+)$/);if(u&&h&&!PG.length)openPg(titlePg(h[1],+h[2]));const w=location.hash.match(/^#u=([\w-]+)$/);if(u&&w&&!PG.length)openPg(userPg(w[1]));
  if(nav&&Date.now()-nav.at<36e5){if(!PG.length)for(const k of nav.pg||[])openPg(k[0]==='t'?titlePg(k[1],k[2]):userPg(k[1]));if(nav.ed)storyEd()}});

addEventListener('popstate',e=>{if(skipPop){skipPop=false;return}
  if(closeOverlay()){skipPop=true;history.forward();return}
  const d=e.state?.wz||0;
  if(HS.length>d){const s=HS[d];HS.length=d;return restore(s)}
  if(!HS.length)history.back()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!closeOverlay()&&(S.sheet||PG.length))goBack()});
document.addEventListener('change',async e=>{if(e.target.id==='simg'&&e.target.files[0]){try{keep();S.draft.img=await shrink(e.target.files[0]);render()}catch(x){say('A képet nem sikerült megnyitni')}return}
  const k={pf:'photo',cv:'cover'}[e.target.id],f=e.target.files?.[0];if(!k||!f)return;e.target.value='';
  try{openCrop(k,await shrink(f))}catch(err){console.error(err);say('A képet nem sikerült megnyitni')}});
let st;
document.addEventListener('input',e=>{
  if(e.target.id==='nm'){S.prof.name=e.target.value.trim()||'Te';clearTimeout(st);st=setTimeout(saveProf,600)}
  if(e.target.id==='bio'){S.prof.bio=e.target.value;clearTimeout(st);st=setTimeout(saveProf,600)}
  if(e.target.dataset.f){S.prof[e.target.dataset.f]=e.target.value.trim();clearTimeout(st);st=setTimeout(saveProf,600)}
  if(e.target.id==='x'&&S.draft.mode==='sto'){S.draft.x=e.target.value;preview()}
  if(e.target.id==='cmx')S.cmx=e.target.value;
  if(e.target.id==='find')drawFind(e.target.value);
  if(e.target.id==='tagin')S.tagDraft=e.target.value;
  if(e.target.id==='q'){
    const q=e.target.value;S.draft.q=q;clearTimeout(st);
    if(q.trim().length<2){S.draft.res=[];$('res').innerHTML='';return}
    st=setTimeout(async()=>{
      try{
        const r=await (await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${TMDB}&language=hu-HU&query=${encodeURIComponent(q)}`)).json();
        S.draft.res=(r.results||[]).filter(m=>m.media_type!=='person').slice(0,6).map(m=>({tid:m.id,mt:m.media_type,t:m.title||m.name,y:(m.release_date||m.first_air_date||'').slice(0,4),p:m.poster_path?'https://image.tmdb.org/t/p/w500'+m.poster_path:'',g:(m.genre_ids||[]).map(i=>TG[i]).find(Boolean)||'Dráma'}));
        if($('res'))$('res').innerHTML=resHTML()
      }catch(err){say('A filmkeresés most nem elérhető')}},400)}});
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v,P=S.prof;
  try{
  if(a==='sp1'){keep();S.draft.sp=!S.draft.sp;return render()}
  if(a==='reveal'){b.classList.remove('spoil');return}
  if(a==='wl'){const r=S.reviews.find(x=>x.id===b.dataset.id),k=key(r),w=P.wl||(P.wl={});if(w[k]?.st===v)delete w[k];else w[k]={...w[k],tid:r.tid,mt:r.mt||'movie',t:r.t,y:r.y||'',p:r.p||'',g:r.g,st:v,d:Date.now()};render();return saveWl()}
  if(a==='wlx'){delete P.wl[v];render();return saveWl()}
  if(a==='ep'){const w=P.wl[v];w.ep=(w.ep||0)+1;render();return saveWl()}
  if(a==='season'){const w=P.wl[v];w.s=(w.s||1)+1;w.ep=0;render();return saveWl()}
  if(a==='spin'){const l=Object.values(P.wl).filter(w=>w.st==='want');let i=0;b.disabled=true;const end=12+Math.floor(Math.random()*l.length);const go=()=>{b.textContent=l[i%l.length].t;if(i++<end)setTimeout(go,60+i*12);else b.textContent='🍿 Ma este: '+b.textContent};return go()}
  if(a==='mood'){S.mood=S.mood===v?'':v;return render()}
  if(a==='title'){const [,mt,id]=v.match(/^(movie|tv)(\d+)$/);return openPg(titlePg(mt,+id))}
  if(a==='person')return openPg(personPg(+v));
  if(a==='coll')return openPg(collPg(+v));
  if(a==='back')return goBack();
  if(a==='sea'){const c=CUR;PG[PG.length-1]=titlePg('tv',c.tid,{s:+v});return drawPg()}
  if(a==='twl'||a==='upto'){const c=CUR,k=key(c),w=P.wl||(P.wl={});
    if(a==='twl'&&w[k]?.st===v)delete w[k];
    else{const {season,...it}=c;w[k]={...w[k],...it,d:Date.now(),st:a==='twl'?v:'want',...(a==='upto'?{s:season,ep:+v}:{})}}
    saveWl();return drawPg()}
  if(a==='rev'){const {season,...it}=CUR;return composer('post',v?{...it,se:season,ep:+v}:it)}
  if(a==='more'){const q=await getDocs(query(collection(db,'reviews'),orderBy('ts','desc'),startAfter(S.last),limit(30)));S.reviews.push(...q.docs.filter(d=>!S.reviews.some(r=>r.id===d.id)).map(d=>({id:d.id,...d.data()})));S.last=q.docs.at(-1);S.more=q.size===30;await ensurePf(S.reviews.map(r=>r.uid));watchLikes();return render()}
  if(a==='reset'){const em=$('em').value.trim();if(!em)return say('Írd be az e-mail címed');await sendPasswordResetEmail(auth,em);return say('Elküldtük a levelet, nézd meg a postád')}
  if(a==='wipe')return await wipe();
  if(a==='fmt'){const id=b.dataset.id,[w,k]=v.split(':'),r=S.reviews.find(x=>x.id===id)||S.extra[id],fmt={...r?.fmt};k?fmt[w]=k:delete fmt[w];
    try{await updateDoc(doc(db,'reviews',id),{fmt})}catch(x){console.error(x);return say('Nem sikerült menteni')}
    for(const x of [S.reviews.find(y=>y.id===id),S.extra[id]])if(x)x.fmt=fmt;render();return say('Mentve')}
  if(a==='mypost'||a==='myreel')return await openMine(a==='myreel'?myReelsPg:myPostsPg,b.dataset.id);
  if(a==='rlike')return await like(b.dataset.id,b);
  if(a==='save'){const r=R(b.dataset.id),k=key(r),w=P.wl||(P.wl={});if(w[k]?.st==='seen')return say('Ezt már láttad');
    if(w[k])delete w[k];else w[k]={tid:r.tid,mt:r.mt||'movie',t:r.t,y:r.y||'',p:r.p||'',g:r.g,st:'want',d:Date.now()};
    document.querySelectorAll('.slide').forEach(x=>{const o=R(x.dataset.id);if(o&&key(o)===k&&x.querySelector('[data-a=save]'))x.querySelector('[data-a=save]').classList.toggle('on',!!w[k])});say(w[k]?'Elmentve későbbre':'Kivettük a listádból');return saveWl()}
  if(a==='share'){const r=S.reviews.find(x=>x.id===b.dataset.id),url=location.origin+location.pathname+'#'+key(r);
    try{if(navigator.share)await navigator.share({title:r.t,text:`${r.t} – ${r.a}: ${stars(r.s)}`,url});else{await navigator.clipboard.writeText(url);say('Link másolva')}}catch(x){if(x.name!=='AbortError')say('A megosztás nem sikerült')}return}
  if(a==='sheet'){if(S.sheet===b.dataset.id&&!PG.length)return;remember();closePages();S.sheet=b.dataset.id;ensurePf(S.reviews.filter(r=>r.id===S.sheet).map(r=>r.uid)).then(()=>S.sheet&&render());return render()}
  if(a==='sclose')return goBack();
  if(a==='um'){keep();S.draft.mode=v;return render()}
  if(a==='newstory'){e.stopPropagation();return storyEd()}
  if(a==='story'){const list=S.stories.filter(x=>x.uid===b.dataset.u);if(!list.length)return;const i=list.findIndex(x=>!S.seen.includes(x.id));S.story={list,i:i<0?0:i};return drawStory()}
  if(a==='sx')return closeStory();
  if(a==='sn')return nextStory();
  if(a==='sp'){if(S.story&&S.story.i>0){S.story.i--;drawStory()}return}
  if(a==='sdel'){const r=S.story.list[S.story.i];if(!confirm('Törlöd a sztorit?'))return;clearTimeout(S.stm);await deleteDoc(doc(db,r.cf?'cstories':'stories',r.id));S.pubSt=S.pubSt.filter(x=>x.id!==r.id);S.stories=S.stories.filter(x=>x.id!==r.id);S.story.list=S.story.list.filter(x=>x.id!==r.id);if(!S.story.list.length)return closeStory();S.story.i=Math.min(S.story.i,S.story.list.length-1);return drawStory()}
  if(a==='google'){const gp=new GoogleAuthProvider();gp.setCustomParameters({prompt:'select_account'});await mfaTry(()=>signInWithPopup(auth,gp));return}
  if(a==='mode'){S.mode=S.mode==='in'?'up':'in';return render()}
  if(a==='email'){const em=$('em').value.trim(),pw=$('pw').value;if(!em||!pw)return say('Add meg az e-mailt és a jelszót');
    await mfaTry(()=>(S.mode==='in'?signInWithEmailAndPassword:createUserWithEmailAndPassword)(auth,em,pw));return}
  if(a==='out'){HS=[];const rest=accs().filter(x=>x.slot!==SLOT);put('wzacc',rest);await signOut(auth);S.tab='feed';S.sub='';if(rest[0])switchTo(rest[0].slot);return}
  if(a==='accounts')return accSheet();
  if(a==='switch')return switchTo(b.dataset.u);
  if(a==='addacc')return switchTo('acc'+Date.now());
  if(a==='pwmail'){await sendPasswordResetEmail(auth,S.user.email);return say('Elküldtük a jelszó-módosító levelet')}
  if(a==='repost')return await repost(b.dataset.id);
  if(a==='tab'){if(S.tab===v&&!S.sub&&!S.sheet&&!PG.length){($('reel')||window).scrollTo({top:0,behavior:'smooth'});return}return go(v)}
  if(a==='sub'){if(!v)return goBack();remember();S.sub=v;render();return scrollTo(0,0)}
  if(a==='ptab'){S.ptab=v;render();if(v==='likes'){const miss=Object.keys(S.likes).filter(i=>!S.reviews.some(r=>r.id===i)&&!S.extra[i]);for(const i of miss){const d=await getDoc(doc(db,'reviews',i));if(d.exists())S.extra[i]={id:i,...d.data()}}if(miss.length)render()}return}
  if(a==='nocover'){await putPf({cover:''});return render()}
  if(a==='showg'){P.showG=+v;saveProf();return render()}
  if(a==='recrop'){if(!S.src[v])return say('Előbb tölts fel egy képet');return openCrop(v,S.src[v])}
  if(a==='untmp'){await putPf({tmp:{...S.pf[S.user.uid].tmp,[v]:null}});return render()}
  if(a==='user')return openPg(userPg(b.dataset.u));
  if(a==='plist')return openPg(peoplePg(v,b.dataset.u));
  if(a==='follow'){const u=b.dataset.u,me=S.user.uid,ref=doc(db,'follows',me+'_'+u),on=!S.following.has(u);if(on)ping(u,'follow');await ensurePf([u]);
    if(on&&isPriv(u)){const q=doc(db,'requests',me+'_'+u),ask=!S.asked.has(u);ask?S.asked.add(u):S.asked.delete(u);paint();await(ask?setDoc(q,{from:me,to:u,ts:serverTimestamp()}):deleteDoc(q));return say(ask?'Követési kérés elküldve':'Kérés visszavonva')}on?S.following.add(u):S.following.delete(u);paint();
    try{await(on?setDoc(ref,{from:me,to:u,ts:serverTimestamp()}):deleteDoc(ref))}catch(x){on?S.following.delete(u):S.following.add(u);paint();throw x}if(PG.length)drawPg();return}
  if(a==='fresh'){render();return scrollTo(0,0)}
  if(a==='find')return openPg(findPg);
  if(a==='notes'){S.nseen=Date.now()/1e3;try{localStorage.setItem('wzn',S.nseen)}catch(x){}paint();return openPg(notesPg)}
  if(a==='stats')return openPg(statsPg);
  if(a==='csend'){const x=$('cmx').value.trim().slice(0,300),r=S.reviews.find(v=>v.id===S.sheet)||S.extra[S.sheet];if(!x||!r)return;S.cmx='';$('cmx').value='';const re=S.re;S.re=null;$('cmx').placeholder='Írj kommentet…';const m=await mentions(x);if(re&&re.uid!==S.user.uid&&!m.includes(re.uid))m.push(re.uid);if(S.cfg.noCom&&!S.admin)return say('A kommentelés most szünetel');await (ping(r.uid,'comment',x),addDoc)(collection(db,'comments'),{rid:r.id,uid:S.user.uid,a:P.name,x,author:r.uid,m,...(re?{re:re.id,ru:re.uid}:{}),ts:serverTimestamp()});return}
  if(a==='cdel')return await deleteDoc(doc(db,'comments',b.dataset.id));
  if(a==='editrv'){const r=S.reviews.find(x=>x.id===b.dataset.id)||S.extra[b.dataset.id];
    let gal=galOf(r);if(!gal.length)gal=[...(r.p?.startsWith('http')?[r.p.replace('/w500/','/w780/')]:[]),...tmdbPics(r)];
    const map=l=>Object.fromEntries(gal.map((u,i)=>[u,posOf(l?.[i])]).filter(e=>e[1]));
    S.sheet=null;render();return composer(r.kind||'post',null,{editId:r.id,sel:{tid:r.tid,mt:r.mt,t:r.t,y:r.y,p:r.p,g:r.g},se:r.se||'',ep:r.ep||'',gal,pos:map(r.pos),posR:map(r.posR),fmt:{...r.fmt},s:r.s,x:r.x||'',sp:!!r.spoil,lay:r.lay||0,vid:r.vid||'',vpos:r.vpos||null,track:r.track||null,target:r.kind||'post'})}
  if(a==='noedit'){S.draft=blank();return HS.length?goBack():go('feed')}
  if(a==='card')return await shareCard(S.reviews.find(x=>x.id===b.dataset.id)||S.extra[b.dataset.id]);
  if(a==='mute'||a==='block'){const k=a==='mute'?'muted':'blocked',u=b.dataset.u,l=P[k]||(P[k]=[]),i=l.indexOf(u);i<0?l.push(u):l.splice(i,1);await saveProf();
    if(a==='block'&&i<0)for(const id of [S.user.uid+'_'+u,u+'_'+S.user.uid])await deleteDoc(doc(db,'follows',id)).catch(()=>{});
    say(i<0?(k==='muted'?'Elnémítva':'Letiltva'):'Visszavonva');render();if(PG.length)drawPg();return}
  if(a==='top4'){const l=S.prof.top4||[],c=CUR,i=l.findIndex(x=>key(x)===key(c));if(i<0&&l.length>=4)return say('Már van 4, előbb vegyél ki egyet');
    P.top4=i<0?[...l,{tid:c.tid,mt:c.mt,t:c.t,p:c.p,g:c.g}]:l.filter((_,n)=>n!==i);await saveProf();say(i<0?'Bekerült a Top 4-be':'Kikerült a Top 4-ből');return drawPg()}
  if(a==='react'){const r=S.story.list[S.story.i];await setDoc(doc(db,'views',r.id+'_'+S.user.uid),{sid:r.id,uid:S.user.uid,owner:r.uid,e:v,ts:serverTimestamp()},{merge:true});return say('Elküldve '+v)}
  if(a==='viewers'){const r=S.story.list[S.story.i];clearTimeout(S.stm);document.querySelector('.sv').classList.add('paused');
    const l=(await getDocs(query(collection(db,'views'),where('owner','==',S.user.uid),where('sid','==',r.id)))).docs.map(d=>d.data());await ensurePf(l.map(x=>x.uid));
    document.body.insertAdjacentHTML('beforeend',`<div id="qm" data-story><div><h3>Látta: ${l.length}</h3>${l.map(x=>`<p>${E(S.pf[x.uid]?.name||'?')} ${E(x.e||'')}</p>`).join('')}<button>Bezár</button></div></div>`);return}
  if(a==='recpg'){const c=CUR;return openPg(recPg(c))}
  if(a==='rec'){const c=CUR;b.disabled=true;await addDoc(collection(db,'recs'),{from:S.user.uid,to:b.dataset.u,tid:c.tid,mt:c.mt,t:c.t,msg:($('recmsg')?.value||'').trim().slice(0,200),ts:serverTimestamp()});b.textContent='Elküldve';return}
  if(a==='mine'){if(!P.prov?.length)return say('Előbb jelöld be az előfizetéseidet a Beállításokban');S.onlyMine=!S.onlyMine;return render()}
  if(a==='prov'){const l=P.prov||(P.prov=[]),i=l.indexOf(+v);i<0?l.push(+v):l.splice(i,1);saveProf();return render()}
  if(a==='savetag'){if(await claimTag(S.tagDraft??P.tag)){say('Tag mentve');render()}return}
  if(a==='type'){P.type=v;await saveProf();return render()}
  if(a==='accept'){const u=b.dataset.u,me=S.user.uid;await setDoc(doc(db,'follows',u+'_'+me),{from:u,to:me,ts:serverTimestamp()});await deleteDoc(doc(db,'requests',u+'_'+me));b.closest('.res').remove();return}
  if(a==='deny'){await deleteDoc(doc(db,'requests',b.dataset.u+'_'+S.user.uid));b.closest('.res').remove();return}
  if(a==='unsel'){keep();S.draft.sel=null;S.draft.q='';return render()}
  if(a==='trend'){keep();const m=S.trend[+v];S.draft.sel=m;S.draft.g=m.g;S.draft.q=m.t;S.draft.res=[];return render()}
  if(a==='pg'){const i=P.genres.indexOf(v);i<0?P.genres.push(v):P.genres.splice(i,1);saveProf();return render()}
  if(a==='ftab'){if(S.ftab!==v){S.ftab=v;put('wz_ftab',v);render()}scrollTo(0,0);return}
  if(a==='sex'){demoState().sex=v;return render()}
  if(a==='demoset'){if(demoTake()){seed=seed0=Date.now();await saveProf();say('Mentve')}return}
  if(a==='demosave'){if(!demoTake())return;seed=seed0=Date.now();await saveProf();render();const h=location.hash.match(/^#(movie|tv)(\d+)$/),w=location.hash.match(/^#u=([\w-]+)$/);if(h)openPg(titlePg(h[1],+h[2]));else if(w)openPg(userPg(w[1]));return}
  if(a==='obdone'){if(!demoTake())return;if(!await claimTag(S.tagDraft??P.tag))return;P.done=true;seed=seed0=Date.now();saveProf();return render()}
  if(a==='th'){P.theme=v;saveProf();return render()}
  if(a==='ac'){P.ac=v;saveProf();return render()}
  if(a==='dn'){P.dense=v==='1';saveProf();return render()}
  if(a==='like'){e.stopPropagation();return await like(b.dataset.id)}
  if(a==='del'){e.stopPropagation();if(!confirm('Biztosan törlöd a kritikát?'))return;{const o=R(b.dataset.id)?.uid;if(o&&o!==S.user.uid)await unpublish(o)}await dropLikes(b.dataset.id);for(const x of await rows('reposts','rid',b.dataset.id))await deleteDoc(doc(db,'reposts',x.id)).catch(console.error);await deleteDoc(doc(db,'reviews',b.dataset.id));S.reviews=S.reviews.filter(r=>r.id!==b.dataset.id);delete S.extra[b.dataset.id];if(S.sheet&&HS.length)return goBack();S.sheet=null;return render()}
  if(a==='rep'){e.stopPropagation();const id=b.dataset.id;await setDoc(doc(db,'reports',id+'_'+S.user.uid),{rid:id,uid:S.user.uid,ts:serverTimestamp()});return say('Jelentve, köszönjük')}
  if(a==='pin'){e.stopPropagation();const id=b.dataset.id,r=S.reviews.find(v=>v.id===id);await updateDoc(doc(db,'reviews',id),{pin:!r.pin});r.pin=!r.pin;return render()}
  if(a==='annsave'){S.ann=$('ann').value.trim();await setDoc(doc(db,'config','announcement'),{text:S.ann});return say(S.ann?'Közlemény mentve':'Közlemény törölve')}
  if(a==='repno'){await deleteDoc(doc(db,'reports',b.dataset.id));S.reports=S.reports.filter(x=>x.id!==b.dataset.id);return render()}
  if(a==='repdel'){if(!confirm('Törlöd a kritikát?'))return;const rid=b.dataset.rid;{const o=R(rid)?.uid||(await getDoc(doc(db,'reviews',rid))).data()?.uid;if(o&&o!==S.user.uid)await unpublish(o)}await deleteDoc(doc(db,'reviews',rid));S.reviews=S.reviews.filter(r=>r.id!==rid);await Promise.all(S.reports.filter(x=>x.rid===rid).map(x=>deleteDoc(doc(db,'reports',x.id))));S.reports=S.reports.filter(x=>x.rid!==rid);return render()}
  if(a==='pick'){keep();const m=S.draft.res[+v];S.draft.sel=m;S.draft.g=m.g;S.draft.q=m.t;S.draft.res=[];return render()}
  if(a==='dg'){keep();S.draft.g=v;return render()}
  if(a==='ds'){keep();S.draft.s=S.draft.s===+v?+v-.5:+v;return render()}
  if(a==='pub'){keep();const d=S.draft;
    if(S.busy)return;
    if(d.mode==='sto'){
      const x=d.x.trim().slice(0,140),m=d.sel||{tid:0,t:'',y:'',p:''};
      if(!d.sel&&!d.img&&!x)return say('Adj hozzá fotót, filmet vagy feliratot');
      if(!await publishStory(d,x,m))return;
      S.draft={mode:'rev',q:'',res:[],sel:null,g:d.g,s:0,x:''};
      await loadStories();S.busy=false;S.tab='feed';render();say('Sztori közzétéve');return}
    if(d.editId){if(!d.s||d.x.trim().length<10)return say('Kell értékelés és legalább 10 karakter');
      const o={s:d.s,g:d.g,x:d.x.trim(),spoil:!!d.sp,edited:true,h:hashes(d.x),m:await mentions(d.x)};S.busy=true;render();await updateDoc(doc(db,'reviews',d.editId),o);
      for(const r of [S.reviews.find(v=>v.id===d.editId),S.extra[d.editId]])if(r)Object.assign(r,o);
      S.draft=blank();S.busy=false;HS.length?goBack():go('feed');say('Módosítva');return}
    if(!d.sel&&!d.q.trim())return say('Válaszd ki a filmet');
    if(!d.s)return say('Válassz értékelést');
    if(d.x.trim().length<10)return say('Írj egy kicsit többet a filmről');
    S.busy=true;render();
    const m=d.sel||{tid:0,t:d.q.trim(),y:'',p:''};
    if(mfaBlocked())return mfaDialog();
    await addDoc(collection(db,'reviews'),{uid:S.user.uid,a:P.name,tid:m.tid,mt:m.mt||'movie',spoil:!!d.sp,...(m.se?{se:m.se,ep:m.ep}:{}),t:m.t,y:m.y,p:m.p,g:d.g,s:d.s,x:d.x.trim(),h:hashes(d.x),m:await mentions(d.x),kind:d.both?'both':d.kind||'post',...(d.vid&&(d.both||d.kind==='reel')?{vid:d.vid}:{}),...(d.co?{co:d.co,cn:nameOf(d.co)}:{}),...(d.music?{music:d.music}:{}),...(d.photos?.length?{img:d.photos[0],more:d.photos.slice(1)}:{}),ts:serverTimestamp()});
    S.draft={mode:'rev',q:'',res:[],sel:null,g:d.g,s:0,x:''};
    await loadFeed();await ensurePf(S.reviews.map(r=>r.uid));watchLikes();S.fresh=[];S.busy=false;S.tab='feed';seed=seed0=Date.now();render();say('Közzétéve');return}
  }catch(err){console.error(err);S.busy=false;say(ERR[err.code]||'Hiba történt, próbáld újra');}
});
document.addEventListener('click',e=>{const q=e.target.closest('#qm');if(!q)return;const b=e.target.closest('button');if(b?.dataset.a==='rlike'){say(S.likes[b.dataset.id]?'Kedvelted':'Visszavonva');if(S.tab==='me')render()}q.remove();if(q.dataset.story!==undefined&&S.story)drawStory()});
