'use strict';
let typT=0;
document.addEventListener('input',e=>{const t=e.target;if(t.id==='cmx'&&!t.value){S.re=null;t.placeholder='Írj kommentet…'}if(t.dataset.d){S.draft[t.dataset.d]=t.value;saveDraft()}
  if(t.id==='msgx'&&CH&&Date.now()-typT>3000){typT=Date.now();updateDoc(doc(db,'chats',CH.id),{['typ.'+S.user.uid]:serverTimestamp()}).catch(()=>{})}});
document.addEventListener('change',async e=>{const id=e.target.id,f=e.target.files?.[0];if(!f||!['dmimg','rimg'].includes(id))return;const files=[...e.target.files];e.target.value='';
  try{let img=await shrink(f);if(img.length>6e5)img=await resize(f,720,720);
    if(id==='rimg'){const l=[...(S.draft.photos||[])];for(const g of files){const p=g===f?img:await shrink(g);if(l.length>=5||l.join('').length+p.length>900000){say('Nem fért be minden kép');break}l.push(p)}keep();S.draft.photos=l;render()}else if(CH)await sendTo(CH.u,{img})}catch(x){console.error(x);say('A képet nem sikerült elküldeni')}});
document.addEventListener('focusin',e=>{if(e.target.id==='srep')pause()});
document.addEventListener('focusout',e=>{if(e.target.id==='srep')setTimeout(()=>{if(document.activeElement?.id!=='srep'&&!$('srep')?.value){resume();block=0}},200)});
const tmdbPics=r=>(Array.isArray(r.pics)?r.pics:[]).filter(u=>/^https:\/\/image\.tmdb\.org\/t\/p\/w780\/[\w.-]+$/.test(u)).slice(0,r.p?4:5);
const galOf=r=>(Array.isArray(r.gal)?r.gal:[]).filter(u=>isImg(u)||/^https:\/\/image\.tmdb\.org\/t\/p\/w780\/[\w.-]+(#w)?$/.test(u)).slice(0,10);
const carousel=(l,cls='')=>l.length>1?`<div class="carw ${cls}"><div class="carou" data-n="${l.length}">${l.join('')}</div><i class="cnt">1/${l.length}</i></div>`:l[0];
/* Teljes nézet igazítása: {x,y} hely százalékban, z nagyítás */
const posOf=p=>{if(!p)return null;const n=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d;return{x:n(p.x,0,100,50),y:n(p.y,0,100,50),z:n(p.z,1,3,1),f:p.f?1:0}};
/* fekvő kép alaphelyzete teljes nézetben: egészben, felül */
const posDef=(d,u)=>d.wide?.[u]||u.endsWith('#w')?{x:50,y:14,z:1,f:1}:{x:50,y:50,z:1};
const vstyle=p=>p?` style="object-fit:cover;object-position:${p.x}% ${p.y}%;transform:scale(${p.z});transform-origin:${p.x}% ${p.y}%"`:'';
function mediaFields(d,m){const p=(m.p||'').replace('/w500/','/w780/'),l=d.gal??(p.startsWith('http')?[p]:[]),o={};
  if(d.fmt?.post||d.fmt?.reel)o.fmt=d.fmt;
  if((d.lay===4||o.fmt)&&l.length){o.gal=l;o.pos=l.map(u=>d.pos?.[u]||posDef(d,u));o.posR=l.map(u=>d.posR?.[u]||d.pos?.[u]||posDef(d,u))}
  else if(d.gal?.length&&!(d.gal.length===1&&d.gal[0]===p))o.gal=d.gal;
  if(d.vid&&d.vpos)o.vpos=d.vpos;
  return o}
const fmtCls=(r,v)=>['916','23','45','11','169'].includes(r.fmt?.[v])?' f'+r.fmt[v]:'';
const gimg=(r,u,fit,c,p)=>p?`<div class="${c} pos${p.f?' fit':''}" style="--u:url(${E(cssu(u.replace('#w','')))});--x:${p.x}%;--y:${p.y}%;--z:${p.z}" role="img" aria-label="${E(r.t)}"></div>`:fit||u.endsWith('#w')?`<div class="${c} wide" style="--u:url(${E(cssu(u.replace('#w','')))})" role="img" aria-label="${E(r.t)}"></div>`:`<div class="${c}" style="background-image:url(${E(cssu(u))})" role="img" aria-label="${E(r.t)}"></div>`;
const photos=r=>{const own=galOf(r);if(own.length)return carousel(own.map((u,i)=>gimg(r,u,layOf(r)<3,'pimg',layOf(r)===4||r.fmt?.post?posOf(r.pos?.[i]):null)));
  const g=tmdbPics(r),fit=layOf(r)<3,a=fit&&r.p?`<div class="pimg wide" style="--u:url(${E(cssu(r.p.replace('/w500/','/w780/')))})" role="img" aria-label="${E(r.t)}"></div>`:`<div class="pimg" style="${bg(r,true)}" role="img" aria-label="${E(r.t)}">${r.p?'':`<span style="padding:16px">${E(r.t)}</span>`}</div>`;if(g.length){const l=[...(r.p?[a]:[]),...g.map(u=>`<div class="pimg wide" style="--u:url(${E(cssu(u))})" role="img" aria-label="${E(r.t)}"></div>`)];
  return l.length>1?`<div class="carw"><div class="carou" data-n="${l.length}">${l.join('')}</div><i class="cnt">1/${l.length}</i></div>`:l[0]}
  return r.img&&isImg(r.img)?`<div class="carou">${a}${[r.img,...(r.more||[])].filter(isImg).map(u=>`<div class="pimg${fit?' wide':''}" style="${fit?'--u':'background-image'}:url(${E(cssu(u))})" role="img" aria-label="Saját fotó"></div>`).join('')}</div><div class="meta" style="text-align:center;margin:2px 0 0">${2+(r.more?.length||0)} kép, lapozz a fotóért</div>`:a};

/* ═══════════ fejléc és alsó sáv ═══════════ */
/* a funkciók csak befejezett regisztráció után, tiltás és karbantartás nélkül érhetők el */
const inApp=()=>!!(S.user&&S.ready&&S.prof&&S.prof.done&&S.prof.tag&&!demoNeed()&&!wzOpen()&&(S.admin||(!S.banned&&!S.cfg.maint)));
const canPost=()=>!!S.prof&&S.prof.type!=='viewer'&&(S.admin||!S.cfg.noPost);
const hb=(a,ic,tip,ex='',badge='')=>`<button class="hb" data-a="${a}" data-tip="${tip}" aria-label="${tip}" ${ex}>${ico(ic)}${badge}</button>`;
const plus=()=>canPost()?hb('create','add','Új bejegyzés'):'';
const ohd=a=>`<div class="ohd">${hb(a,'back','Vissza')}${plus()}</div>`;
const bell=()=>hb('notes','bell','Értesítések','',`<b data-nc>${unread()||''}</b>`);
function drawHead(v){const el=$('hd'),show=['load','feed','reel','dm','disc','up','me','edit','set','adm'].includes(v);
  document.body.classList.toggle('onreel',v==='reel');el.style.display=show?'grid':'none';if(!show)return;
  let l=v==='disc'?'':plus(),c='',r='';
  if(v==='feed'||v==='load'){c='<span>Watch<i>ezz</i></span>';r=S.user?bell():''}
  if(v==='reel')c='Scroll';
  if(v==='disc')c='Keresés';
  if(v==='dm'){c='Üzenetek';r=hb('newdm','compose','Új üzenet')}
  if(v==='disc'){c='Keresés';r=bell()}
  if(v==='up'){l=hb('noedit','close','Bezárás');c=S.draft.editId?'Szerkesztés':S.draft.mode==='sto'?'Új sztori':S.draft.kind==='reel'?'Új scroll':'Új bejegyzés'}
  if(v==='me'){c=E(S.prof.tag||S.prof.name)+vb(S.user.uid);r=(S.admin?hb('sub','shield','Admin felület','data-v="adm"'):'')+hb('sub','set','Beállítások','data-v="set"')+hb('accounts','people','Fiókváltás')}
  if(['edit','set','adm'].includes(v)){l=hb('sub','back','Vissza','data-v=""')+plus();c={edit:'Profil szerkesztése',set:'Beállítások',adm:'Admin'}[v]}
  const h=`<div class="hl">${l}</div><div class="hc">${c}</div><div class="hr">${r}</div>`;
  if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}
  scrolled()}
const NAV=[['feed','home','Főoldal'],['reel','play','Scroll'],['dm','dm','Üzenetek'],['disc','search','Keresés'],['me','me','Profil']];
function drawNav(v){const n=$('nav'),show=['load','feed','reel','dm','disc','up','me','edit','set','adm'].includes(v)&&!!S.user;
  n.style.display=show?'flex':'none';if(!show)return;
  if(!n.firstChild)n.innerHTML='<i id="ind"></i>'+NAV.map(([k,i,l])=>`<button class="nb" data-a="tab" data-v="${k}" data-tip="${l}" aria-label="${l}"></button>`).join('');
  const i=NAV.findIndex(x=>x[0]===S.tab);$('ind').style.opacity=i<0?0:1;if(i>=0)$('ind').style.transform=`translateX(${i*100}%)`;
  n.querySelectorAll('.nb').forEach((b,x)=>{const [k,ic]=NAV[x],on=k===S.tab,ph=k==='me'&&S.user&&cur(S.pf[S.user.uid],'photo'),
    h=(ph?AV(S.user.uid,28):ico(ic,on?'b':'l'))+(k==='dm'?`<b data-dc>${dmCount()||''}</b>`:'');
    b.classList.toggle('on',on);if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}})}
function scrolled(){const top=$('reel')?$('reel').scrollTop:scrollY;$('hd').classList.toggle('scrolled',top>6)}
addEventListener('scroll',e=>{const t=e.target;if(t===document||t.id==='reel')scrolled();else if(t.classList?.contains('ovw'))t.querySelector('.ohd')?.classList.toggle('scrolled',t.scrollTop>6)},{capture:true,passive:true});

/* ═══════════ súgó buborék: rámutatásra vagy hosszan nyomva ═══════════ */
let tipT,tipEl,tipHide;
function tipShow(el){const t=$('tip');clearTimeout(tipHide);tipEl=el;t.textContent=el.dataset.tip;t.classList.add('show');
  const b=el.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight;
  t.style.left=Math.max(8,Math.min(innerWidth-w-8,b.left+b.width/2-w/2))+'px';t.style.top=(b.top-h-10<8?b.bottom+10:b.top-h-10)+'px'}
function tipOff(ms=0){clearTimeout(tipT);clearTimeout(tipHide);tipHide=setTimeout(()=>{$('tip').classList.remove('show');tipEl=null},ms)}
addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const el=e.target.closest('[data-tip]');if(el===tipEl)return;tipOff();if(el)tipT=setTimeout(()=>tipShow(el),250)});
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')tipOff()});
let tipHeld=false,tipXY;
addEventListener('touchstart',e=>{tipHeld=false;tipOff();const el=e.target.closest('[data-tip]');if(!el)return;tipXY=[e.touches[0].clientX,e.touches[0].clientY];
  tipT=setTimeout(()=>{tipHeld=true;tipShow(el)},380)},{passive:true});
addEventListener('touchmove',e=>{if(!tipXY)return;const t=e.touches[0];
  if(!tipHeld){if(Math.hypot(t.clientX-tipXY[0],t.clientY-tipXY[1])>10)clearTimeout(tipT);return}
  const el=document.elementFromPoint(t.clientX,t.clientY)?.closest('[data-tip]');if(el&&el!==tipEl){clearTimeout(tipHide);tipShow(el)}},{passive:true});
for(const ev of ['touchend','touchcancel'])addEventListener(ev,e=>{tipXY=null;if(tipHeld){tipHeld=false;block=Date.now()+350;if(e.cancelable)e.preventDefault();tipOff(1200)}else clearTimeout(tipT)},{passive:false});
addEventListener('contextmenu',e=>{if(e.target.closest('[data-tip]'))e.preventDefault()});
addEventListener('click',()=>tipOff());

/* ═══════════ görgetésre beúszó elemek ═══════════ */
const rv=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){rv.unobserve(e.target);e.target.classList.add('rvl');e.target.classList.remove('pre');setTimeout(()=>e.target.classList.remove('rvl'),700)}}),{rootMargin:'0px 0px -20px 0px'});
/* annyi sor látszik, amennyi egészben elfér (a felső határ elrendezésenként a CSS-ben) */
function fitSay(x){const t=x.querySelector('.say'),b=t?.nextElementSibling;if(!t||!t.clientHeight||t.classList.contains('open'))return;
  t.style.removeProperty('--n');b.hidden=false;const max=+getComputedStyle(t).webkitLineClamp||2,line=parseFloat(getComputedStyle(t).lineHeight)||24;
  t.style.setProperty('--n',Math.max(1,Math.min(max,Math.floor((t.clientHeight+1)/line))));b.hidden=t.scrollHeight<=t.clientHeight+2}
const pvIO=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;const el=e.target,k=el.dataset.pv.match(/^(movie|tv)(\d+)$/);pvIO.unobserve(el);if(!k)return;el.innerHTML=provMini(await prov(k[1],+k[2]));const sl=el.closest('.slide');if(sl)fitSay(sl)}),{rootMargin:'300px 0px'});
let mo;new MutationObserver(()=>{cancelAnimationFrame(mo);mo=requestAnimationFrame(()=>{
  document.querySelectorAll('[data-more]:not([data-m])').forEach(x=>{const t=x.previousElementSibling;if(!t.clientHeight)return;x.dataset.m=1;if(t.classList.contains('say'))return fitSay(t.closest('.slide'));x.hidden=t.scrollHeight<=t.clientHeight+2});
  document.querySelectorAll('[data-pv]:not([data-o])').forEach(x=>{x.dataset.o=1;pvIO.observe(x)});
  if(S.anim)document.querySelectorAll('.post:not([data-o]),.box:not([data-o]),.res:not([data-o]),.strip:not([data-o]),.grid:not([data-o])').forEach(x=>{x.dataset.o=1;if(x.getBoundingClientRect().top>innerHeight){x.classList.add('pre');rv.observe(x)}})})}).observe(document.body,{childList:true,subtree:true});

/* ═══════════ melyik platformon nézhető (TMDB / JustWatch, HU) ═══════════ */
const PV={};
function prov(mt,tid){const k=mt+tid;return PV[k]||(PV[k]=fetch(`https://api.themoviedb.org/3/${mt}/${+tid}/watch/providers?api_key=${TMDB}`).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(j=>j.results?.HU||{}).catch(()=>{delete PV[k];return null}))}
const logo=p=>/^\/[\w.-]+$/.test(p.logo_path)?`<img src="https://image.tmdb.org/t/p/w92${p.logo_path}" alt="${E(p.provider_name)}" data-tip="${E(p.provider_name)}">`:`<small>${E(p.provider_name)}</small>`;
const uniq=l=>[...new Map(l.map(p=>[p.provider_id,p])).values()];
const pvSlot=r=>r.tid?`<div class="pv" data-pv="${E(key(r))}"></div>`:'';
function provMini(w){if(!w)return'';const s=uniq([...(w.flatrate||[]),...(w.free||[]),...(w.ads||[])]),o=uniq([...(w.rent||[]),...(w.buy||[])]);
  if(s.length)return s.slice(0,4).map(logo).join('')+(s.length>4?`<small>+${s.length-4}</small>`:'');
  return o.length?o.slice(0,3).map(logo).join('')+'<small>kölcsönözhető / megvehető</small>':''}
function provBox(w){if(!w)return'';
  const rows=[['flatrate','Előfizetéssel'],['free','Ingyen'],['ads','Reklámmal'],['rent','Kölcsönzés'],['buy','Vásárlás']].filter(([k])=>w[k]?.length)
    .map(([k,l])=>`<div class="pg-row"><small>${l}</small><div>${uniq(w[k]).map(p=>`<span class="pl">${logo(p)}${E(p.provider_name)}</span>`).join('')}</div></div>`).join('');
  if(!rows)return'';
  return `<div class="box"><h3>Hol nézheted meg? 🇭🇺</h3>${rows}<div class="meta" style="margin:10px 0 0">Forrás: JustWatch${/^https:\/\/www\.themoviedb\.org\//.test(w.link||'')?` · <a href="${E(w.link)}" target="_blank" rel="noopener">Megnyitás</a>`:''}</div></div>`}
const lenOf=(m,mt)=>mt==='tv'?(m.number_of_seasons?`${m.number_of_seasons} évad, ${m.number_of_episodes} rész`:''):m.runtime?`${Math.floor(m.runtime/60)} ó ${m.runtime%60} p`:'';
const trailer=m=>{const l=(m.videos?.results||[]).filter(v=>v.site==='YouTube'&&v.type==='Trailer'),v=l.find(x=>x.iso_639_1==='hu')||l[0];return v?`<a class="cta" style="display:block;text-align:center;text-decoration:none;margin-top:12px" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.key)}">${ico('playc')}Előzetes</a>`:''};

/* ═══════════ keresés ═══════════ */
let sqT,sqN=0,allU=null;
async function search(){const el=$('sres'),q=(S.sq||'').trim();if(!el)return;$('dwrap').hidden=!!q;if(!q){el.innerHTML='';return}const n=++sqN;
  if(!el.innerHTML)el.innerHTML='<div class="res sk" style="height:60px"></div>'.repeat(3);
  if(!allU)allU=getDocs(query(collection(db,'profiles'),limit(500))).then(x=>x.docs.map(d=>{S.pf[d.id]=d.data();return d.id})).catch(e=>{console.error(e);allU=null;return[]});
  const t=q.toLowerCase().replace(/^@/,''),[ids,res]=await Promise.all([allU,fetch(`https://api.themoviedb.org/3/search/multi?api_key=${TMDB}&language=hu-HU&query=${encodeURIComponent(q)}`).then(r=>r.json()).catch(()=>null)]);
  if(n!==sqN||!$('sres'))return;
  const us=ids.filter(u=>u!==S.user.uid&&((S.pf[u]?.name||'')+' '+(S.pf[u]?.tag||'')).toLowerCase().includes(t)).slice(0,6),
    films=(res?.results||[]).filter(m=>m.media_type!=='person').slice(0,10).map(m=>item(m,m.media_type));
  const known=await reviewed().catch(()=>[]);if(n!==sqN||!$('sres'))return;
  films.forEach(f=>{const k=known.find(x=>x.tid===f.tid&&x.mt===f.mt);if(k)Object.assign(f,{n:k.n,sum:k.sum,ai:k.ai})});
  $('sres').innerHTML=`${us.length?`<h3 style="margin:16px 0 4px">Emberek</h3>${people(us)}`:''}<h3 style="margin:16px 0 4px">Filmek és sorozatok</h3>${films.length?mosaic(films):`<div class="empty">${res?'Nincs találat.':'A filmkeresés most nem elérhető.'}</div>`}`}
document.addEventListener('input',e=>{if(e.target.id==='sq'){S.sq=e.target.value;clearTimeout(sqT);sqT=setTimeout(search,350)}if(e.target.id==='aq'){S.aq=e.target.value;drawUsers()}});

/* ═══════════ pipák, admin, rendszerállapot ═══════════ */
function vbIn(u){const g=u&&u===S.adminUid,b=!g&&S.badges.has(u);return g||b?`<span class="vb ${g?'gold':'blue'}" data-tip="${g?'Watchezz admin':'Hitelesített fiók'}">${ico('verify','b')}</span>`:''}
const aiTag=u=>S.pf[u]?.bot?' <span class="aib">🤖 AI</span>':'';
const vb0=u=>{const h=vbIn(u);return `<i class="vbw" data-vb="${E(u)}" data-k="${h?h.slice(14,18):''}">${h}</i>`};
function resetAdmin(){S.badges=new Set();S.banned=null;S.cfg={};S.feat=null;S.bc=null;S.warnMsg=null;S.ad={};allU=null;S.sq=''}
const soft=e=>console.warn('admin/rendszer adat nem olvasható (Firestore szabályok?)',e.code||e);
function sysNotes(){const mk=(o,warn)=>o?.x?{k:'sys',warn,x:o.x,ts:{seconds:o.at/1e3,toDate:()=>new Date(o.at)}}:null;S.nl.sys=[mk(S.bc,false),mk(S.warnMsg,true)].filter(Boolean);paint()}
/* szerkesztés közben a feed nem látszik, nem játszik és nem rajzolódik újra */
let edDirty=false,edWas=null;const editing=()=>!!($('grp')||$('sted')||$('cmp')||$('crop')||$('botp'));
/* a feed ilyenkor display:none (nem számol elrendezést); a görgetési helyeket elmentjük és visszaállítjuk */
const edAt=()=>[S.tab,S.sub,S.sheet,PG.length].join('|');
new MutationObserver(()=>{const on=editing();if(on===!!edWas)return;
  if(on){edWas={y:scrollY,at:edAt(),els:[...document.querySelectorAll('#app *,#pg *')].filter(e=>e.scrollTop||e.scrollLeft).map(e=>[e,e.scrollLeft,e.scrollTop])};
    document.querySelectorAll('#app video,#pg video,#sv video').forEach(v=>v.pause());document.body.classList.add('ed');return}
  const w=edWas;edWas=null;document.body.classList.remove('ed');
  if(w.at===edAt()){scrollTo(0,w.y);w.els.forEach(([e,x,y])=>{if(e.isConnected){e.scrollLeft=x;e.scrollTop=y}})}
  if(edDirty){edDirty=false;safeRender()}}).observe(document.body,{childList:true});
const safeRender=()=>{if(editing()){edDirty=true;return}if(S.ready&&!S.story&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))render()};
function listenAdmin(){const me=S.user.uid;
  sub(collection(db,'badges'),q=>{S.badges=new Set(q.docs.filter(d=>d.data().v).map(d=>d.id));paint();drawUsers()},soft);
  sub(doc(db,'bans',me),d=>{const was=!!S.banned;S.banned=d.exists()?d.data():null;if(was!==!!S.banned)render()},soft);
  sub(doc(db,'warnings',me),d=>{S.warnMsg=d.exists()?d.data():null;sysNotes();if($('app').dataset.v==='feed')safeRender()},soft);
  sub(doc(db,'config','app'),d=>{const o=d.exists()?d.data():{},ch=JSON.stringify(o)!==JSON.stringify(S.cfg);S.cfg=o;if(ch){if(o.maint&&!S.admin)render();else safeRender()}},soft);
  sub(doc(db,'config','featured'),d=>{S.feat=d.exists()&&d.data().tid?d.data():null;if($('app').dataset.v==='feed')safeRender()},soft);
  sub(doc(db,'config','broadcast'),d=>{S.bc=d.exists()?d.data():null;sysNotes()},soft)}
function feedTop(){const f=S.feat;return `${S.warnMsg?`<div class="banner" style="background:#e5484d">${ico('warn')} <b>Figyelmeztetés:</b> ${E(S.warnMsg.x)}<br><button class="ghost" style="color:#fff;margin-top:8px" data-a="warnok">Tudomásul vettem</button></div>`:''}`}
function popBub(id,html){return gone().includes(id)?'':`<div class="pop" data-bub="${E(id)}">${html}<button class="x" data-x="1" aria-label="Bezárás">✕</button></div>`}
const gate=(ic,h,p)=>`<div class="gate">${ico(ic,'b')}<h2 style="margin:14px 0 6px">${E(h)}</h2><p class="sub">${E(p)}</p>${ibtn('out','logout','Kilépés','','','Kilépés')}</div>`;
const ownRow=()=>`<div class="box"><div class="tgl" style="padding:0"><div><b>Saját posztjaim a feeden</b><small>A bejegyzéseid is megjelennek a főoldalon</small></div><button class="sw3 ${S.prof.ownFeed?'on':''}" data-a="ownfeed" role="switch" aria-checked="${!!S.prof.ownFeed}" aria-label="Saját posztjaim a feeden"></button></div></div>`;
const animRow=()=>`<div class="box"><div class="tgl" style="padding:0"><div><b>Animációk</b><small>Átmenetek, beúszások, mozgó ikonok</small></div><button class="sw3 ${S.anim?'on':''}" data-a="anim" role="switch" aria-checked="${S.anim}" aria-label="Animációk"></button></div></div>`;
function createMenu(){menu(`<h3>Új bejegyzés</h3><div class="bar center">${ibtn('newrev','edit','Kritika','','','Kritika')}${ibtn('newreel','image','Scroll','','','Scroll')}${ibtn('newsto','camera','Sztori (24 óra)','','','Sztori')}</div>`);delete $('qm').dataset.story}

/* admin felület */
S.ad={};S.atab='o';S.ctab='reviews';S.ufil='all';S.admStat=ls('wz_admstat',false);
const ATABS=[['o','chart','Áttekintés'],['u','people','Felhasználók'],['c','film','Tartalom'],['r','flag','Jelentések'],['s','set','Vezérlés']];
/* az AI-tartalom csak az AI fülön látszik; a saját (admin) tartalom kapcsolóval vehető be */
const botUids=async()=>(await list(query(collection(db,'profiles'),where('bot','==',true)))).map(x=>x.id);
const exclUids=(bots)=>S.admStat?bots:[...new Set([...bots,S.adminUid].filter(Boolean))];
const admTgl=()=>`<div class="box"><div class="tgl" style="padding:0"><div><b>Admin tartalmak is</b><small>Kikapcsolva csak a felhasználók adatai látszanak. Az AI külön, az AI fülön van.</small></div><button class="sw3 ${S.admStat?'on':''}" data-a="admstat" role="switch" aria-checked="${S.admStat}" aria-label="Admin tartalmak is"></button></div></div>`;
const admShell=()=>`<div class="atabs">${ATABS.map(([k,i,l])=>ibtn('atab',i,l,`data-v="${k}"`,S.atab===k?'on':'')).join('')}${ibtn('aiopen','magic','AI','data-bots="1"')}</div><h3>${ATABS.find(x=>x[0]===S.atab)[2]}</h3><div id="adm"><div class="res sk" style="height:80px"></div></div>`;
const list=async q=>(await getDocs(q)).docs.map(d=>({id:d.id,...d.data()}));
const admUserBar=u=>{if(u===S.user.uid)return'';const v=S.badges.has(u),b=S.ad.bans?.has(u);
  return `<div class="bar">${u!==S.adminUid?ibtn('verify','verify',v?'Kék pipa elvétele':'Kék pipa adása',`data-u="${E(u)}"`,v?'on':'','Pipa'):''}${ibtn('warnu','warn','Figyelmeztetés küldése',`data-u="${E(u)}"`)}${S.cfg.mfa?`<button class="chip" data-sec="reset" data-u="${E(u)}">2FA törlése</button>`:''}${ibtn('banu','ban',b?'Tiltás feloldása':'Fiók felfüggesztése',`data-u="${E(u)}"`,b?'on danger':'danger')}${ibtn('wipeu','trash','Összes tartalmának törlése',`data-u="${E(u)}"`,'danger')}</div>`};
function drawUsers(){const el=$('ulist');if(!el||!S.ad.users)return;const t=(S.aq||'').trim().toLowerCase().replace(/^@/,'');
  const l=S.ad.users.filter(u=>((u.name||'')+' '+(u.tag||'')+' '+u.id).toLowerCase().includes(t)&&(S.ufil==='all'||(S.ufil==='ver'?S.badges.has(u.id):S.ad.bans.has(u.id))));
  el.innerHTML=l.slice(0,60).map(u=>`<div class="urow"><button class="uh" data-a="user" data-u="${E(u.id)}">${AV(u.id,40)}<span>${E(u.name||'?')}${vb(u.id)}<small>${u.tag?'@'+E(u.tag):E(u.id)}${u.type==='viewer'?' · néző':''}${S.ad.bans.has(u.id)?' · <b style="color:#e5484d">felfüggesztve</b>':''}</small></span></button>${admUserBar(u.id)}</div>`).join('')+(l.length>60?`<p class="meta">Még ${l.length-60} találat, szűkíts kereséssel.</p>`:'')||'<div class="empty">Nincs találat.</div>'}
async function drawAdm(){const el=$('adm'),t=S.atab;if(!el||!S.admin)return;const ok=()=>$('adm')===el&&S.atab===t;
  try{
  if(t==='o'){const bots=await botUids(),ex=exclUids(bots),q=c=>collection(db,c);
    const num=async q0=>(await getCountFromServer(q0)).data().count;
    /* összes mínusz a kizártak (AI, illetve admin) */
    const cnt=async([c,,f])=>{try{if(c==='badges')return[...S.badges].filter(u=>!ex.includes(u)).length;
        if(c==='bans')return(await list(q(c))).filter(x=>!ex.includes(x.id)).length;
        const all=await num(q(c));if(!ex.length)return all;
        return all-(f?await num(query(q(c),where(f,'in',ex.slice(0,30)))):ex.length)}catch(e){soft(e);return'–'}};
    const names=[['profiles','felhasználó'],['reviews','kritika','uid'],['comments','komment','uid'],['stories','sztori','uid'],['likes','kedvelés','uid'],['follows','követés','from'],['reports','jelentés','uid'],['badges','kék pipás'],['bans','felfüggesztett']];
    const [n,raw]=await Promise.all([Promise.all(names.map(cnt)),list(query(q('reviews'),orderBy('ts','desc'),limit(500)))]);
    const last=raw.filter(r=>!r.bot&&!ex.includes(r.uid));
    await ensurePf(last.map(r=>r.uid));if(!ok())return;
    const day=new Date().setHours(0,0,0,0),d7=[6,5,4,3,2,1,0].map(i=>{const from=new Date(day);from.setDate(from.getDate()-i);const to=new Date(from);to.setDate(to.getDate()+1);return{l:from.toLocaleDateString('hu-HU',{weekday:'short'}),n:last.filter(r=>sec(r)*1e3>=from&&sec(r)*1e3<to).length}}),max=Math.max(1,...d7.map(x=>x.n));
    const top={};last.forEach(r=>top[r.uid]=(top[r.uid]||0)+1);
    el.innerHTML=admTgl()+`<div class="stats">${names.map((x,i)=>`<div><b>${n[i]}</b>${x[1]}</div>`).join('')}</div><div class="box"><h3>Kritikák az elmúlt 7 napban</h3><div class="bars7">${d7.map(x=>`<div>${x.n}<i style="height:${x.n/max*75}%"></i>${x.l}</div>`).join('')}</div></div><div class="box"><h3>Legaktívabb kritikusok</h3>${Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([u,c])=>`<div class="who"><button class="uh" data-a="user" data-u="${E(u)}">${AV(u,32)}<span>${E(nameOf(u))}${vb(u)}</span></button><b>${c}</b></div>`).join('')||'<p class="meta">Még nincs adat.</p>'}</div>`}
  if(t==='u'){const [users,bans]=await Promise.all([list(query(collection(db,'profiles'),limit(1000))),list(collection(db,'bans')).catch(e=>{soft(e);return[]})]);if(!ok())return;
    users.forEach(u=>{const {id,...d}=u;S.pf[id]=d});S.ad.users=users.filter(u=>!u.bot).sort((a,b)=>(a.name||'').localeCompare(b.name||''));S.ad.bans=new Set(bans.map(x=>x.id));
    el.innerHTML=`<div class="sbar">${ico('search')}<input id="aq" placeholder="Név, @tag vagy azonosító…" value="${E(S.aq||'')}"></div><div class="chips" style="margin-top:8px">${[['all',`Mind (${S.ad.users.length})`],['ver','Kék pipás'],['ban','Felfüggesztett']].map(([k,l])=>`<button class="chip ${S.ufil===k?'on':''}" data-a="ufil" data-v="${k}">${l}</button>`).join('')}</div><div id="ulist"></div>`;drawUsers()}
  if(t==='c'){const c=S.ctab,bots=await botUids(),ex=exclUids(bots),l=(await list(query(collection(db,c),orderBy('ts','desc'),limit(200)))).filter(x=>!x.bot&&!ex.includes(x.uid)).slice(0,50);await ensurePf(l.map(x=>x.uid));if(!ok()||S.ctab!==c)return;
    if(c==='reviews')l.forEach(r=>{if(!S.reviews.some(x=>x.id===r.id))S.extra[r.id]=r});S.ad.content=l;
    el.innerHTML=admTgl()+`<div class="seg">${[['reviews','Kritikák'],['stories','Sztorik'],['comments','Kommentek']].map(([k,n])=>`<button class="${c===k?'on':''}" data-a="ctab" data-v="${k}">${n}</button>`).join('')}</div>${l.map(x=>`<div class="urow"><button class="uh" data-a="user" data-u="${E(x.uid)}">${AV(x.uid,30)}<span>${E(x.a||nameOf(x.uid))}${vb(x.uid)}<small>${fmt(x.ts)}${x.t?' · '+E(x.t):''}</small></span></button><div class="txt">${E(x.x||'')}</div><div class="bar">${c==='reviews'?ibtn('sheet','eye','Megnyitás',`data-id="${E(x.id)}"`)+ibtn('apin','crown',x.pin?'Kiemelés levétele':'Kiemelés',`data-id="${E(x.id)}"`,x.pin?'on':'')+ibtn('aspoil','warn',x.spoil?'Spoiler jelölés levétele':'Spoilernek jelölés',`data-id="${E(x.id)}"`,x.spoil?'on':''):''}${ibtn('adel','trash','Törlés',`data-id="${E(x.id)}"`,'danger')}</div></div>`).join('')||'<div class="empty">Nincs semmi.</div>'}`}
  if(t==='r'){const rp=await list(collection(db,'reports'));S.reports=rp;for(const x of rp)if(x.rid&&!R(x.rid)){const d=await getDoc(doc(db,'reviews',x.rid));if(d.exists())S.extra[x.rid]={id:x.rid,...d.data()}}if(!ok())return;
    el.innerHTML=rp.map(x=>{const r=R(x.rid);if(x.type)return `<div class="urow"><b>${E({comment:'Komment',story:'Sztori',profile:'Profil'}[x.type]||x.type)}</b><div class="meta">${E(x.txt)}</div><div class="bar">${x.owner?ibtn('user','eye','Profil',`data-u="${E(x.owner)}"`)+ibtn('banu','ban','Felfüggesztés',`data-u="${E(x.owner)}"`,'danger'):''}${x.type!=='profile'?ibtn('modx','trash','Tartalom törlése',`data-id="${E(x.id)}"`,'danger'):''}${ibtn('repno','tick','Elvetés',`data-id="${E(x.id)}"`)}</div></div>`;return `<div class="urow"><b>${r?E(r.t):'(már törölt kritika)'}</b><div class="meta">${r?E(r.a)+': '+E((r.x||'').slice(0,200)):''}</div><div class="bar">${r?ibtn('sheet','eye','Megnyitás',`data-id="${E(x.rid)}"`)+ibtn('repdel','trash','Kritika törlése',`data-id="${E(x.id)}" data-rid="${E(x.rid)}"`,'danger')+(r.uid!==S.user.uid?ibtn('banu','ban','Szerző felfüggesztése',`data-u="${E(r.uid)}"`,'danger'):''):''}${ibtn('repno','tick','Elvetés',`data-id="${E(x.id)}"`)}</div></div>`}).join('')||'<div class="empty">Nincs nyitott jelentés. 🎉</div>'}
  if(t==='s'){const f=S.feat,c=S.cfg,tg=(k,n,d)=>`<div class="tgl"><div><b>${n}</b><small>${d}</small></div><button class="sw3 ${c[k]?'on':''}" data-a="cfg" data-v="${k}" role="switch" aria-checked="${!!c[k]}" aria-label="${n}"></button></div>`;
    el.innerHTML=`<div class="box"><h3>Közlemény a feed tetején</h3><textarea id="ann" style="min-height:70px" maxlength="200">${E(S.ann)}</textarea><button class="cta" data-a="annsave">Mentés (üresen: törlés)</button></div>
<div class="box"><h3>Értesítés mindenkinek</h3><textarea id="bcx" style="min-height:70px" maxlength="300" placeholder="Ez mindenkinek megjelenik az értesítések között.">${E(S.bc?.x||'')}</textarea><button class="cta" data-a="bcsend">Kiküldés (üresen: visszavonás)</button></div>
<div class="box"><h3>A hét ajánlata</h3>${f?`<div class="res">${poster(f)}<div style="flex:1"><b>${E(f.t)}</b></div>${ibtn('featx','trash','Levétel','','danger')}</div>`:''}<input id="featq" placeholder="Film vagy sorozat keresése…" autocomplete="off" style="margin-top:8px"><div id="featres"></div></div>
<div class="box"><h3>Kapcsolók</h3>${tg('maint','Karbantartás mód','Csak te látod az appot')}${tg('noPost','Posztolás leállítása','Nincs új kritika és sztori')}${tg('noCom','Kommentek leállítása','Nincs új komment')}</div>
<div class="box"><h3>Adatmentés</h3><button class="cta alt" style="margin:0" data-a="export">${ico('doc')}Felhasználók és kritikák letöltése (JSON)</button></div>`}
  }catch(e){console.error(e);if(ok())el.innerHTML=`<div class="empty">Nem sikerült betölteni.${e.code==='permission-denied'?' Tedd közzé az új firestore.rules fájlt a Firebase Console-ban.':''}</div>`}}
let ftT;
document.addEventListener('input',e=>{if(e.target.id!=='featq')return;const q=e.target.value.trim();clearTimeout(ftT);ftT=setTimeout(async()=>{if(q.length<2){if($('featres'))$('featres').innerHTML='';return}
  try{const r=await(await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${TMDB}&language=hu-HU&query=${encodeURIComponent(q)}`)).json();S.ad.feat=(r.results||[]).filter(m=>m.media_type!=='person').slice(0,5).map(m=>item(m,m.media_type));
    if($('featres'))$('featres').innerHTML=S.ad.feat.map((m,i)=>`<button class="res" data-a="featpick" data-v="${i}">${poster(m)}<div><b>${E(m.t)}</b><br><small>${E(m.y)}</small></div></button>`).join('')}catch(x){say('A keresés nem elérhető')}},350)});
async function purge(uid){await unpublish(uid);for(const r of await rows('reviews','uid',uid)){await dropLikes(r.id);for(const x of await rows('reposts','rid',r.id))await deleteDoc(doc(db,'reposts',x.id)).catch(console.error);await deleteDoc(doc(db,'reviews',r.id));S.reviews=S.reviews.filter(x=>x.id!==r.id);delete S.extra[r.id]}
  for(const c of ['stories','comments'])for(const x of await rows(c,'uid',uid))await deleteDoc(doc(db,c,x.id))}
const redraw=()=>{if(PG.length)drawPg();else if($('app').dataset.v==='adm')drawAdm();else render()};
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-a]');if(!b||!S.user)return;const a=b.dataset.a,v=b.dataset.v,id=b.dataset.id,u=b.dataset.u;
  try{
  if(a==='create')return createMenu();
  if(a==='newsto')return storyEd();
  if(a==='extra')return lazy('extra').then(()=>openExtra(b.dataset.v,{menu,api,fs:{db,collection,doc,addDoc,onSnapshot,query,where,orderBy,limit,serverTimestamp},uid:S.user.uid,name:S.prof.name,makeKey:async()=>{const h=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,'0')).join(''),id=h(6),pw=h(16);await linkWithCredential(S.user,EmailAuthProvider.credential(id+'@key.watchezz.app',pw));return`WZ-${id}-${pw}`},key,sec,say,send:sendTo,friends:async()=>{const l=[...S.following].filter(u=>!hidden(u));await ensurePf(l);return l.map(u=>[u,S.pf[u]?.name||'Ismerős'])},remind:async items=>{const sub=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(!sub)throw Error('Előbb kapcsold be az értesítéseket a Beállításokban');const r=await fetch(window.WZ.PUSH+'/remind',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:await S.user.getIdToken(),items})});if(!r.ok)throw Error('A push worker még a régi ('+r.status+')')},save:async()=>{await saveWl();render()},wl:()=>S.prof.wl||(S.prof.wl={}),reviews:()=>S.reviews}));
  if(a==='newrev'||a==='newreel')return composer(a==='newreel'?'reel':'post');
  if(a==='ownfeed'){S.prof.ownFeed=!S.prof.ownFeed;render();return await saveProf()}
  if(a==='anim'){S.anim=!S.anim;put('wzanim',S.anim);if(!S.anim)document.querySelectorAll('.pre').forEach(x=>x.classList.remove('pre'));return render()}
  if(a==='copyuid'){await navigator.clipboard.writeText(S.user.uid);return say('Azonosító másolva')}
  if(a==='warnok'){await deleteDoc(doc(db,'warnings',S.user.uid));S.warnMsg=null;sysNotes();return render()}
  if(!S.admin)return;
  if(a==='atab'){S.atab=v;return render()}
  if(a==='admstat'){S.admStat=!S.admStat;put('wz_admstat',S.admStat);return drawAdm()}
  if(a==='ctab'){S.ctab=v;return drawAdm()}
  if(a==='ufil'){S.ufil=v;return drawAdm()}
  if(a==='verify'){const on=!S.badges.has(u);await(on?setDoc(doc(db,'badges',u),{v:true,at:Date.now()}):deleteDoc(doc(db,'badges',u)));on?S.badges.add(u):S.badges.delete(u);paint();redraw();return say(on?'Kék pipa megadva':'Kék pipa elvéve')}
  if(a==='banu'){if(u===S.user.uid)return;const ref=doc(db,'bans',u),has=(await getDoc(ref)).exists();if(!has)await unpublish(u);
    if(has)await deleteDoc(ref);else{const why=prompt('Felfüggesztés oka (a felhasználó látja):','');if(why===null)return;await setDoc(ref,{why:why.trim().slice(0,200),at:Date.now()})}
    S.ad.bans=S.ad.bans||new Set();has?S.ad.bans.delete(u):S.ad.bans.add(u);redraw();return say(has?'Tiltás feloldva':'Fiók felfüggesztve')}
  if(a==='warnu'){const x=prompt('Figyelmeztetés szövege:');if(!x?.trim())return;await setDoc(doc(db,'warnings',u),{x:x.trim().slice(0,300),at:Date.now()});return say('Figyelmeztetés elküldve')}
  if(a==='wipeu'){if(u===S.user.uid||!confirm('Törlöd ennek a felhasználónak MINDEN kritikáját, sztoriját és kommentjét? Nem vonható vissza.'))return;say('Törlés folyamatban…');await purge(u);redraw();return say('Tartalom törölve')}
  if(a==='apin'||a==='aspoil'){const x=S.ad.content.find(y=>y.id===id),k=a==='apin'?'pin':'spoil',val=!x[k];await updateDoc(doc(db,'reviews',id),{[k]:val});x[k]=val;const r=R(id);if(r)r[k]=val;return drawAdm()}
  if(a==='adel'){if(!confirm('Biztosan törlöd?'))return;const c=S.ctab;if(c==='reviews'){await dropLikes(id);for(const x of await rows('reposts','rid',id))await deleteDoc(doc(db,'reposts',x.id)).catch(console.error)}
    await deleteDoc(doc(db,c,id));if(c==='reviews'){S.reviews=S.reviews.filter(r=>r.id!==id);delete S.extra[id]}return drawAdm()}
  if(a==='cfg'){const n={...S.cfg,[v]:!S.cfg[v]};if(v==='maint'&&n[v]&&!confirm('Karbantartás módban rajtad kívül senki nem tudja használni az appot. Bekapcsolod?'))return;await setDoc(doc(db,'config','app'),n);S.cfg=n;return drawAdm()}
  if(a==='bcsend'){const x=$('bcx').value.trim().slice(0,300);await setDoc(doc(db,'config','broadcast'),{x,at:Date.now()});return say(x?'Értesítés kiküldve':'Értesítés visszavonva')}
  if(a==='featpick'){const m=S.ad.feat[+v];await setDoc(doc(db,'config','featured'),m);S.feat=m;say('Beállítva a hét ajánlataként');return drawAdm()}
  if(a==='featx'){await setDoc(doc(db,'config','featured'),{tid:0});S.feat=null;return drawAdm()}
  if(a==='export'){const [users,reviews]=await Promise.all([list(collection(db,'profiles')),list(collection(db,'reviews'))]);
    const slim=o=>Object.fromEntries(Object.entries(o).filter(([k])=>!['photo','cover','tmp','img','more','gal'].includes(k)));
    const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify({users:users.map(slim),reviews:reviews.map(slim)},null,1)],{type:'application/json'}));l.download='watchezz-mentes.json';l.click();return say('Letöltve')}
  }catch(err){console.error(err);say(err.code==='permission-denied'?'Nincs engedély (frissítetted a Firestore szabályokat?)':'Hiba történt, próbáld újra')}
});

render();
/* értesítés elhúzása = törlés */
let sw;addEventListener('pointerdown',e=>{const el=e.target.closest('[data-nid]');sw=el&&{el,x:e.clientX,d:0}});
addEventListener('pointermove',e=>{if(!sw)return;sw.d=e.clientX-sw.x;if(Math.abs(sw.d)>10)sw.el.style.transform=`translateX(${sw.d}px)`});
const swEnd=e=>{if(!sw)return;const{el,d}=sw;sw=null;if(Math.abs(d)>10)block=Date.now()+400;
  if(e.type==='pointerup'&&Math.abs(d)>100){addGone(el.dataset.nid);el.remove()}else el.style.transform=''};
addEventListener('pointerup',swEnd);addEventListener('pointercancel',swEnd);
/* egérhúzás = érintés (frissítés, lapozás, sztori) */
let md;const touch=(type,e,t)=>{const v=new Event(type,{bubbles:true,cancelable:true}),p=[{clientX:e.clientX,clientY:e.clientY}];Object.defineProperties(v,{touches:{value:p},changedTouches:{value:p}});t.dispatchEvent(v)};
addEventListener('mousedown',e=>{if(e.button||e.target.closest('input,textarea,select,[contenteditable]'))return;md={t:e.target,x:e.clientX,y:e.clientY};touch('touchstart',e,md.t)});
addEventListener('mousemove',e=>{if(!md)return;if(Math.hypot(e.clientX-md.x,e.clientY-md.y)>10){md.moved=true;getSelection().removeAllRanges()}touch('touchmove',e,md.t)});
addEventListener('mouseup',e=>{if(!md)return;touch('touchend',e,md.t);if(md.moved)block=Date.now()+400;md=null});
addEventListener('mouseup',e=>{const c=e.target.closest('.carou');if(!c)return;const x=c.dataset.x;if(x!=null&&Math.abs(e.clientX-x)>40)c.scrollBy({left:(e.clientX<x?1:-1)*c.clientWidth,behavior:'smooth'})});
addEventListener('mousedown',e=>{const c=e.target.closest('.carou');if(c)c.dataset.x=e.clientX});
addEventListener('dragstart',e=>e.preventDefault());
addEventListener('scroll',e=>{const c=e.target;if(c.classList?.contains('carou')&&c.dataset.n)c.nextElementSibling.textContent=`${Math.round(c.scrollLeft/c.clientWidth)+1}/${c.dataset.n}`},true);
/* sztorirajz */
let pen=false;const pt=(e,c)=>{const r=$('prev').getBoundingClientRect();S.draft.ink=(S.draft.ink||'')+c+((e.clientX-r.left)/r.width*100).toFixed(1)+' '+((e.clientY-r.top)/r.height*100).toFixed(1);preview()};
addEventListener('pointerdown',e=>{if(S.inkOn&&e.target.closest('#prev')&&(S.draft.ink||'').length<20000){pen=true;pt(e,'M')}});
addEventListener('pointermove',e=>{if(pen&&(S.draft.ink||'').length<20000)pt(e,'L')});
for(const t of['pointerup','pointercancel'])addEventListener(t,()=>pen=false);
addEventListener('input',e=>{if(e.target.id==='inkc'){S.draft.inkc=e.target.value;preview()}});
const song=new Audio();song.loop=true;
const stopMus=()=>song.pause();
addEventListener('click',e=>{const b=e.target.closest('[data-ink]');if(!b)return;const{ink}=b.dataset;
  if(ink==='on'){S.inkOn=!S.inkOn;b.classList.toggle('on',S.inkOn)}
  else{S.draft.ink='';preview()}});
/* videó: töltsd ki a saját Cloudinary adataiddal (unsigned upload preset) */
const {CLOUD='',PRESET=''}=window.WZ||{};
addEventListener('change',async e=>{const t=e.target;
  if(t.id==='both'){keep();S.draft.both=t.checked;render()}
  if(t.id!=='rvid'||!t.files[0])return;const f=t.files[0];
  if(!CLOUD)return say('A videófeltöltés még nincs beállítva');if(f.size>5e7)return say('Túl nagy videó');
  const d=new FormData();d.append('file',f);d.append('upload_preset',PRESET);say('Videó feltöltése…');
  try{const r=await(await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/video/upload`,{method:'POST',body:d})).json();if(!r.secure_url)throw r;keep();S.draft.vid=r.secure_url;render()}catch(x){console.error(x);say('A videót nem sikerült feltölteni')}});
/* személyre szabás (később szintekhez köthető) */
const UIC=['#2f6bff','#7c5cff','#e64980','#e5484d','#ff8a00','#12b886'];
function swRow(k,label){const v=ui()[k]||'#2f6bff',own=!UIC.includes(v);return `<div class="uic"><span>${label}</span>${UIC.map(c=>`<button class="${v===c?'on':''}" style="--c:${c}" data-uic="${k}" data-v="${c}" aria-label="Szín ${c}"></button>`).join('')}<label class="own ${own?'on':''}" style="--c:${E(v)}"><input type="color" data-ui="${k}" value="${E(v)}" aria-label="${label}: egyéni szín"></label></div>`}
addEventListener('click',e=>{const b=e.target.closest('[data-uic]');if(!b)return;S.uiD={...ui(),[b.dataset.uic]:b.dataset.v};applyUi();render()});
addEventListener('change',e=>{if(e.target.type==='color'&&e.target.closest('.uic'))render()});
function ui(){return S.uiD||S.prof?.ui||{}}
function applyUi(){const u=ui();document.documentElement.style.setProperty('--ac',u.ac||'#2f6bff');document.body.style.fontFamily=u.font||''}
addEventListener('input',e=>{const k=e.target.dataset?.ui;if(k){S.uiD={...ui(),[k]:e.target.value};applyUi()}});
addEventListener('click',async e=>{const k=e.target.dataset?.ui;if(k!=='save'&&k!=='reset')return;const v=k==='reset'?{ac:'',pbg:'',font:''}:{ac:'',pbg:'',font:'',...ui()},me=S.user.uid;
  try{await setDoc(doc(db,'users',me),{ui:v},{merge:true});await setDoc(doc(db,'profiles',me),{ui:v},{merge:true});S.prof.ui=v;if(S.pf[me])S.pf[me].ui=v;S.uiD=null;applyUi();render();say(k==='save'?'Mentve':'Alaphelyzet visszaállítva')}catch(x){console.error(x);say('Nem sikerült menteni')}});
/* push: lásd push/worker.js */
const {PUSH='',VAPID=''}=window.WZ||{};
const pushPost=async(path,body)=>fetch(PUSH+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:await S.user.getIdToken(),...body})});
function ping(to,kind,x){if(PUSH&&to)setTimeout(()=>pushPost('/send',{to,kind,name:S.prof.name,x}).catch(console.error),2000)}
addEventListener('click',async e=>{if(!e.target.closest('[data-push]'))return;
  if(!PUSH||!VAPID)return say('A push még nincs beállítva');
  try{if(await Notification.requestPermission()!=='granted')return say('Engedélyezd az értesítéseket a böngészőben');
    const reg=await navigator.serviceWorker.ready,sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(VAPID.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))});
    const r=await pushPost('/sub',{sub:sub.toJSON()});say(r.ok?'Értesítések bekapcsolva':'Nem sikerült bekapcsolni')}catch(x){console.error(x);say('Ezen az eszközön nem sikerült (iPhone-on előbb add a kezdőképernyőhöz)')}});
addEventListener('click',e=>{const p=e.target.closest('[data-x]')?.closest('.pop');if(p){addGone(p.dataset.bub);p.remove()}});
/* scroll videók: automatikus lejátszás, hang, hangerő-kiegyenlítés */
let actx;const boost=v=>{actx||=new AudioContext();actx.resume().then(()=>{if(actx.state!=='running'||v.dataset.c)return;v.dataset.c=1;const c=actx.createDynamicsCompressor();c.threshold.value=-24;c.ratio.value=4;actx.createMediaElementSource(v).connect(c).connect(actx.destination)}).catch(console.error)};
/* a képes scrollok zenéje is magától szól; S.snd: undefined = még nem döntött (a zene mehet, a videó néma), true/false = a néző választása */
const playing=u=>song.src===new URL(u,location.href).href;
const centered=x=>{const r=x.getBoundingClientRect();return r.height&&Math.abs(r.top+r.height/2-innerHeight/2)<r.height/2};
/* a látható scroll: a megnyitott oldalé, ha van, különben a Scroll fülé */
const curSlide=()=>[...document.querySelectorAll($('pg').firstChild?'#pg .slide':'#app .slide')].find(centered);
setInterval(()=>{if($('cmp'))return;const cur=document.hidden||S.story||S.sheet||$('sted')?null:curSlide(),m=cur?.querySelector('[data-trk]'),u=m?.dataset.trk;
  document.querySelectorAll('video.rv').forEach(v=>{const on=cur?.contains(v);v.muted=!S.snd||!!m;if(on&&v.paused)v.play().catch(()=>{S.snd=false});else if(!on&&!v.paused)v.pause()});
  if(u&&S.snd!==false&&!song.dataset.off){if(!playing(u))song.src=u;if(song.paused)song.play().catch(()=>{})}
  if(cur!==song.cur){song.cur=cur;delete song.dataset.off}},300);
addEventListener('click',e=>{const x=e.target.closest('.slide');if(!x||x.closest('.xpv')||e.target.closest('button,a,.say'))return;const v=x.querySelector('video'),m=x.querySelector('[data-trk]');if(!v&&!m)return;
  S.snd=m?song.paused:!S.snd;delete song.dataset.off;if(v)v.muted=!S.snd||!!m;
  if(m){if(S.snd){if(!playing(m.dataset.trk))song.src=m.dataset.trk;song.play().catch(console.error)}else song.pause()}else if(S.snd)boost(v);
  say(S.snd?'Hang bekapcsolva':'Némítva')});
addEventListener('error',e=>{const v=e.target;if(v.matches?.('video.rv')&&v.src!==v.dataset.raw)v.src=v.dataset.raw},true);
addEventListener('click',e=>{const b=e.target.closest('[data-trk]');if(!b)return;e.stopPropagation();const same=playing(b.dataset.trk)&&!song.paused;stopMus();
  if(same)song.dataset.off=1;else{delete song.dataset.off;S.snd=true;song.src=b.dataset.trk;song.play().catch(x=>{console.error(x);say('A zenét nem sikerült lejátszani')})}},true);
setInterval(()=>{if(!song.paused&&!$('cmp')&&(document.hidden||S.story||![...document.querySelectorAll('[data-trk]')].some(b=>{const r=b.getBoundingClientRect();return playing(b.dataset.trk)&&r.bottom>0&&r.top<innerHeight})))song.pause()},500);
addEventListener('change',e=>{if(e.target.id==='co')S.draft.co=e.target.value});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

document.head.insertAdjacentHTML('beforeend',`<style>.dgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:8px 0 20px}
.dgrid .dc{position:relative;display:flex;align-items:flex-end;width:100%;aspect-ratio:2/3;padding:0;border:0;border-radius:12px;overflow:hidden;background-size:cover;background-position:center;background-color:var(--card);color:#fff;text-align:left}
.dc span{width:100%;padding:24px 6px 6px;background:linear-gradient(transparent,#000d);font:700 12px/1.2 system-ui,sans-serif}.dc i{position:absolute;top:6px;left:6px;padding:2px 7px;border-radius:9px;background:#000c;font:700 11px system-ui,sans-serif}
.pick{display:flex;align-items:flex-start;gap:6px;margin:4px 0 16px;padding:12px;border:2px solid var(--ac);border-radius:18px;background:var(--card);touch-action:pan-y}
.pick>button:first-child{flex:1;min-width:0;display:flex;gap:14px;align-items:center;padding:0;border:0;background:none;color:inherit;text-align:left}.pick .poster{width:92px}.pick span{display:flex;flex-direction:column;gap:6px}.pick small{color:var(--ac);font-weight:800}.pick b{font-size:20px}.pick em{color:var(--mut)}
.pick>[data-pickx]{border:0;border-radius:50%;width:32px;height:32px;flex:none;background:var(--line);color:inherit}</style>`);

document.addEventListener('click',e=>{const sp=e.target.closest('.sp:not(.on)');if(sp&&!sp.closest('.spoil')){e.stopPropagation();e.preventDefault();return sp.classList.add('on')}
  if(!e.target.closest('[data-spw]'))return;e.stopPropagation();const t=(e.target.closest('#cmp')||document).querySelector('textarea#x');if(!t)return;
  const a=t.selectionStart,b=t.selectionEnd;if(a===b)return say('Előbb jelöld ki a spoileres részt');
  t.setRangeText('||'+t.value.slice(a,b)+'||',a,b,'end');t.dispatchEvent(new Event('input',{bubbles:true}))},true);
document.addEventListener('click',async e=>{if(!e.target.closest('[data-keyin]'))return;const m=(prompt('Írd be az azonosító kulcsod:')||'').trim().toLowerCase().match(/^wz-([0-9a-f]{12})-([0-9a-f]{32})$/);
  if(!m)return say('Hibás kulcs formátum');try{await mfaTry(()=>signInWithEmailAndPassword(auth,m[1]+'@key.watchezz.app',m[2]))}catch(x){console.error(x);say('Nem sikerült belépni ezzel a kulccsal')}});

