'use strict';
const lc=id=>[...(S.lk[id]||[])].filter(u=>u!==S.user.uid).length+(S.likes[id]?1:0),seenN=()=>Object.values(S.prof?.wl||{}).filter(w=>w.st==='seen').length;
const fwBtn=u=>u===S.user.uid?'':`<button class="fw" data-a="follow" data-fw="${E(u)}" data-u="${E(u)}">${fwText(u)}</button>`;
function trk(r){const t=r.track;return t&&/^https:\/\/[\w.-]+\.jamendo\.com\//.test(t.u)?`<div class="trk"><button class="chip" data-trk="${E(t.u)}">♫ ${E(t.n)} · ${E(t.a)}</button>${/^https:\/\/(www\.)?jamen(do\.com|\.do)\//.test(t.l)?` <a href="${E(t.l)}" target="_blank" rel="noopener">Jamendo</a>`:''}</div>`:''}
const vb=u=>vb0(u)+aiTag(u);
addEventListener('click',async e=>{if(!e.target.closest('[data-bots]')||!S.admin)return;const url=window.WZ?.BOTS;if(!url)return say('Írd be a botok Worker címét a config.js-be');
  await lazy('bots');openBots({say,shrink,search:async q=>q.trim()?(await api('search/multi','&query='+encodeURIComponent(q))).results.filter(m=>m.media_type!=='person').slice(0,6).map(m=>item(m,m.media_type)):[],
    call:async body=>{const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({token:await S.user.getIdToken(),...body})}),j=await r.json();if(!r.ok)throw Error(j.error||r.status);return j}})});
function nm(r){if(r.p?.[0]==='/')r.p='https://image.tmdb.org/t/p/w500'+r.p;r.a0||=r.a;r.a=(S.pf[r.uid]?.name||r.a0)+(r.co?' és '+(S.pf[r.co]?.name||r.cn||''):'');return r}
/* kép mérete: 1 Kicsi, 2 Közepes, 3 Nagy, 4 Teljes. Ha nincs beállítva, a régi megjelenés marad. */
const LAYN=['','Kicsi','Közepes','Nagy','Teljes'];
/* a hosszú szövegből pár sor látszik, a gomb csak akkor jelenik meg, ha tényleg van még */
const moreBtn='<button class="morebtn" data-more aria-expanded="false" hidden>… tovább</button>';
addEventListener('click',e=>{const b=e.target.closest?.('[data-more]');if(!b)return;const t=b.previousElementSibling,on=t.classList.toggle('open');b.textContent=on?'kevesebb':'… tovább';b.setAttribute('aria-expanded',on);if(!on)t.scrollTop=0},true);
const layOf=(r,reel)=>[1,2,3,4].includes(r.lay)?r.lay:reel?(r.vid?4:2):3;
const layPick=(on,attr)=>`<div class="lays">${[1,2,3,4].map(n=>`<button class="lay ${on===n?'on':''}" ${attr(n)} aria-pressed="${on===n}"><i class="m${n}"><s></s></i>${LAYN[n]}</button>`).join('')}</div>`;
/* előnézet: pontosan azt a kódot futtatja, amit a külső néző lát */
function previewHTML(d,view){
  const m=d.sel,me=S.user.uid,r=nm({id:'__pv',uid:me,a:S.prof.name,tid:m.tid,mt:m.mt||'movie',t:m.t,y:m.y||'',p:m.p||'',g:m.g||'',s:d.s,x:d.x.trim(),spoil:d.sp,kind:d.target,lay:d.lay,
    ...(m.mt==='tv'&&d.se&&d.ep?{se:+d.se,ep:+d.ep}:{}),...(d.vid?{vid:d.vid}:{}),...(d.co?{co:d.co,cn:nameOf(d.co)}:{}),...(d.music?{music:d.music}:{}),...(d.track?{track:d.track}:{}),...mediaFields(d,m),ts:{toDate:()=>new Date()}});
  const pick='';
  if(view!=='reel')return `${pick}<div class="xpv xfeed">${post(r,false,true).replace('<article ','<article data-o="1" ')}</div>`;
  return `${pick}<div class="xpv xphone"><div class="xscreen"><b class="xhead">Scroll</b>${slide(r,true)}<div class="xnav">${NAV.map(([k,i])=>{const on=k==='reel';return `<span class="${on?'on':''}">${ico(i,on?'b':'l')}</span>`}).join('')}</div></div></div>`}
function previewHydrate(el){
  const room=n=>{const m=el.querySelector('main');return m.clientHeight-(n.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop)-14};
  const feed=el.querySelector('.xfeed');if(feed){feed.style.zoom='';const z=Math.min(1,room(feed)/(feed.offsetHeight+32));if(z<1){feed.style.zoom=Math.max(.45,z);feed.style.margin='0 auto'}}
  const box=el.querySelector('.xphone');if(!box)return;
  // a lehető legnagyobb: teljes szélesség, lefelé görgethető
  const main=el.querySelector('main'),W=Math.min(innerWidth,560),H=innerHeight,k=Math.min(1,(main.clientWidth-16)/W,Math.max(.4,room(box)/H)),s=box.firstChild;
  box.style.width=W*k+'px';box.style.height=H*k+'px';s.style.width=W+'px';s.style.height=H+'px';s.style.transform=`scale(${k})`;
  const shot=box.querySelector('.shot[data-k]'),m=shot?.dataset.k.match(/^(movie|tv)(\d+)$/);
  if(m)api(`${m[1]}/${m[2]}`,'&append_to_response=credits,recommendations').then(x=>{if(/^\/[\w.-]+$/.test(x.backdrop_path))shot.style.backgroundImage=`url(https://image.tmdb.org/t/p/w780${x.backdrop_path})`}).catch(()=>{})}
function post(r,rec,ext){nm(r);const id=E(r.id),hide=(r.spoil&&!saw(r)||ahead(r))&&(ext||r.uid!==S.user.uid);
  const by=[...(S.rp[r.id]||[])].filter(u=>S.following.has(u));
  return `<article class="post l${layOf(r)}${fmtCls(r,'post')}" data-id="${id}">${rec?'<div class="recl">✨ Neked ajánljuk <span>AI-kritika</span></div>':''}${by.length?`<div class="meta" style="padding:8px 12px 0;margin:0">🔁 ${by.map(u=>E(S.pf[u]?.name||'?')).join(', ')} újraosztotta</div>`:''}<header><button class="uh" data-a="user" data-u="${E(r.uid)}">${AV(r.uid,38)}<span>${E(r.a)}${vb(r.uid)}<small>${S.pf[r.uid]?.tag?'@'+E(S.pf[r.uid].tag)+' · ':''}${fmt(r.ts)}${r.edited?' · szerkesztve':''}${r.pin?' · Kiemelt':''}</small></span></button>${ext?'<button class="fw">Követés</button>':fwBtn(r.uid)}</header>
${photos(r)}
${trk(r)}<div class="acts">${act('rlike',r.id,'heart','Tetszik',S.likes[r.id])}${act('sheet',r.id,'com','Kommentek')}<button class="${S.rp[r.id]?.has(S.user.uid)?'on':''}" data-a="repost" data-rp="${id}" data-id="${id}" data-tip="Újraosztás" aria-label="Újraosztás">${ico2('rep')}<small data-rc="${id}">${S.rp[r.id]?.size||''}</small></button>${act('sendpost',r.id,'dm','Küldés üzenetben')+(r.tid?act('save',r.id,'save','Megnézném később',prog(r)?.st==='want'):'')}${act('sheet',r.id,'more','Részletek')}</div>
<div class="pb"><b class="lnk2" data-a="likers" data-id="${id}"><span data-lc="${id}">${lcs(r.id)}</span> kedvelés</b><div class="ttl"><div><h3 ${r.tid?`data-a="title" data-v="${E(key(r))}"`:''}>${E(r.t)}</h3><div class="st">${stars(r.s)}</div></div>${pvSlot(r)}</div>${r.spoil?'<div class="spl">⚠️ Spoileres'+(hide?' · koppints a megjelenítéshez':'')+'</div>':''}<div class="txt ${hide?'spoil':''}" data-a="reveal">${rich(r.x,saw(r))}</div>${moreBtn}</div></article>`}
function profHead(uid,n,own){const p=S.pf[uid]||{},tint=/^#[0-9a-f]{6}$/i.test(p.ui?.pbg)?`<div class="ptint" style="background:linear-gradient(${p.ui.pbg},${p.ui.pbg}66 55%,transparent)"></div>`:'',cv=cur(p,'cover'),link=/^https?:\/\//i.test(p.link||'')?p.link:p.link?'https://'+p.link:'';
  const num=(v,l,a,k)=>`<button ${a}><b ${own?`data-stat="${k}"`:''}>${v}</b>${l}</button>`;
  return `${tint}<div class="cover" ${cv?`style="background-image:url(${E(cv)});${own?'':'margin:10px 0 0'}"`:''}>${own?`<label class="cv" for="cv">Fejléc cseréje</label><input id="cv" class="fileh" type="file" accept="image/*">`:''}</div>
<div class="head">${own?`<label class="av-l" for="pf">${AV(uid,86)}<small>+</small></label><input id="pf" class="fileh" type="file" accept="image/*">`:`<span class="av-l">${AV(uid,86)}</span>`}<div class="nums">${num(n.got,'kapott like','','got')}${num(n.fr,'követő',`data-a="plist" data-v="to" data-u="${E(uid)}"`,'fr')}${num(n.fg,'követett',`data-a="plist" data-v="from" data-u="${E(uid)}"`,'fg')}${num(n.seen,'megnézett',own?'data-a="ptab" data-v="list"':'','seen')}</div></div>
<h2 style="font-size:22px;margin-top:8px">${E(p.name||'')}${vb(uid)}</h2><div class="meta">${p.tag?'@'+E(p.tag):''}${p.type==='viewer'?' · 🔒 Néző':' · Kritikus'}</div>${p.mood?`<div class="meta">${E(p.mood)}</div>`:''}<div style="white-space:pre-wrap">${E(p.bio||'')}</div>
${!own&&S.admin?admUserBar(uid):''}<div class="meta">${p.city?'📍 '+E(p.city)+' ':''}${link?`<a href="${E(link)}" target="_blank" rel="noopener nofollow">${E(p.link)}</a>`:''}${p.fav?`<br>Kedvenc film: ${E(p.fav)}`:''}${p.quote?`<br><i>„${E(p.quote)}”</i>`:''}${(p.showG??1)&&p.genres?.length?`<br>${p.genres.map(E).join(', ')}`:''}</div>
${p.top4?.length?`<h3 style="margin-top:12px">Top 4</h3><div class="grid" style="grid-template-columns:repeat(4,1fr);gap:6px">${p.top4.map(card).join('')}</div>`:''}
${profExtra(uid,own)}${own?'<button class="cta alt" style="padding:8px;font-size:14px;margin:8px 0 0" data-a="sub" data-v="edit">Profil szerkesztése</button><button class="cta alt" style="padding:8px;font-size:14px;margin-top:8px" data-a="stats">Éves összegző és jelvények</button>':`<div class="row">${fwBtn(uid)}<button class="fw" data-a="chat" data-u="${E(uid)}">Üzenet</button></div>`}`}
const rows=async(c,f,u)=>{try{return(await getDocs(query(collection(db,c),where(f,'==',u)))).docs.map(d=>({id:d.id,...d.data()}))}catch(e){console.error(e);return[]}};
function userPg(u){return Object.assign(userPg0(u),{k:['u',u]})}
const userPg0=u=>async()=>{await ensurePf([u]);
  if(u!==S.user.uid&&isPriv(u)&&!S.following.has(u)){const p=S.pf[u];return `<div style="text-align:center;margin-top:24px">${AV(u,96)}<h2>${E(p.name||'?')}${vb(u)}</h2><div class="meta">@${E(p.tag||'')}</div>${fwBtn(u)}<div class="empty">🔒 Ez a fiók privát. Kövesd, hogy lásd a profilját.</div></div>`}const [l,fr,fg,rv]=await Promise.all([rows('likes','author',u),rows('follows','to',u),rows('follows','from',u),Promise.all([rows('reviews','uid',u),rows('reviews','co',u)]).then(a=>a.flat())]);
  const mine=await rows('reviews','uid',S.user.uid),my=new Map(mine.filter(r=>r.tid).map(r=>[key(r),r.s])),d=rv.filter(r=>r.tid&&my.has(key(r))).map(r=>Math.abs(r.s-my.get(key(r)))),
    match=u===S.user.uid?'':`<div class="banner" style="margin-top:12px">${d.length?`Ízlésegyezés: ${Math.round(100-d.reduce((a,x)=>a+x,0)/d.length*25)}% (${d.length} közös cím)`:'Még nincs közösen értékelt címetek.'}</div><div class="seg"><button data-a="mute" data-u="${E(u)}">${(S.prof.muted||[]).includes(u)?'Némítás vége':'Némítás'}</button><button data-a="block" data-u="${E(u)}">${(S.prof.blocked||[]).includes(u)?'Tiltás feloldása':'Letiltás'}</button></div>`;
  return `${profHead(u,{got:l.filter(x=>x.uid!==u).length,fr:fr.length,fg:fg.length,seen:S.pf[u].seen||0},false)}${match}<h3 style="margin:18px 0 8px">Kritikák</h3>${(rv.forEach(r=>S.extra[r.id]=r),rv.length?grid(pinSort(rv,S.pf[u].pins||[])):'<div class="empty">Még nincs kritikája.</div>')}`};
const peoplePg=(f,u)=>async()=>{const ids=(await rows('follows',f,u)).map(x=>f==='to'?x.from:x.to);await ensurePf(ids);
  return `<h2 style="margin:12px 0">${f==='to'?'Követők':'Követettek'}</h2>${ids.map(i=>`<div class="res"><button class="uh" data-a="user" data-u="${E(i)}">${AV(i,40)}<span>${E(S.pf[i]?.name||'?')}${vb(i)}</span></button>${fwBtn(i)}${f==='to'&&u===S.user.uid?`<button class="del" data-a="rmf" data-u="${E(i)}" aria-label="Eltávolítás">✕</button>`:''}</div>`).join('')||'<div class="empty">Még senki.</div>'}`};
/* live */
let subs=[],watched=new Set(),pfw=new Set();
const likeErr=e=>{console.error(e);if(e.code==='permission-denied'&&!S.warned){S.warned=1;say('A like-ok nem szinkronizálnak: hiányzik a Firestore szabály')}};
const sub=(q,fn,err=console.error)=>subs.push(onSnapshot(q,fn,err));
function stop(){stopExtra();subs.forEach(f=>f());subs=[];watched=new Set();pfw=new Set();S.pf={};S.lk={};S.got=0;S.rp={};S.rpt={};S.fresh=[];S.following=new Set();S.followers=new Set();fsubs.forEach(f=>f());fsubs=[];fkey=null;S.folReady=false;S.sugg=[];S.nl={};resetAdmin()}
function watchPf(u){if(pfw.has(u))return;pfw.add(u);sub(doc(db,'profiles',u),d=>{if(d.exists()){S.pf[u]=d.data();paint()}})}
function watchLikes(){const ids=S.reviews.map(r=>r.id).filter(i=>!watched.has(i));for(let i=0;i<ids.length;i+=30){const c=ids.slice(i,i+30);c.forEach(x=>watched.add(x));
  sub(query(collection(db,'likes'),where('rid','in',c)),q=>{c.forEach(x=>S.lk[x]=new Set());q.forEach(d=>S.lk[d.data().rid].add(d.data().uid));paint()},likeErr);
  sub(query(collection(db,'reposts'),where('rid','in',c)),q=>{c.forEach(x=>S.rp[x]=new Set());q.forEach(d=>S.rp[d.data().rid].add(d.data().uid));paint()})}}
function listen(){const me=S.user.uid;watchPf(me);watchLikes();
  sub(query(collection(db,'follows'),where('from','==',me)),q=>{S.following=new Set(q.docs.map(d=>d.data().to));S.folReady=true;syncFollowed();paint()},e=>{likeErr(e);S.folReady=true;if($('app').dataset.v==='feed')render()});
  sub(query(collection(db,'follows'),where('to','==',me)),q=>{S.followers=new Set(q.docs.map(d=>d.data().from));note('follow',q);paint()});
  sub(query(collection(db,'likes'),where('author','==',me)),q=>{S.got=q.docs.filter(d=>d.data().uid!==me).length;note('like',q);paint()});
  let first=true;sub(query(collection(db,'reviews'),orderBy('ts','desc'),limit(30)),q=>{q.docChanges().forEach(async c=>{const id=c.doc.id,r={id,...c.doc.data()},old=S.reviews.find(x=>x.id===id);
    if(c.type==='removed'){try{if((await getDoc(c.doc.ref)).exists())return}catch(e){return}S.reviews=S.reviews.filter(x=>x.id!==id);document.querySelectorAll(`.post[data-id="${id}"],.slide[data-id="${id}"]`).forEach(x=>x.remove())}
    else if(old)Object.assign(old,r);
    else if(!first){S.reviews.unshift(r);watchLikes()}});first=false});
  sub(query(collection(db,'stories'),where('ts','>=',Timestamp.fromMillis(Date.now()-864e5)),orderBy('ts','asc'),limit(100)),q=>{S.pubSt=q.docs.map(d=>({id:d.id,...d.data()}));mergeStories();redrawRow()});
  sub(query(collection(db,'comments'),where('author','==',me)),q=>{note('com',q);paint()});
  sub(query(collection(db,'reposts'),where('author','==',me)),q=>{note('repost',q);paint()});
  getDocs(query(collection(db,'profiles'),limit(30))).then(q=>{S.sugg=q.docs.map(d=>{S.pf[d.id]=S.pf[d.id]||d.data();return d.id}).filter(u=>u!==me);if($('app').dataset.v==='feed'&&!S.following.size)render()}).catch(console.error);
  sub(doc(db,'users',me),d=>{S.gone=d.data()?.gone||[];const a=d.data()?.annSeen||'',f=d.data()?.featSeen||'';if(a!==S.annSeen||f!==S.featSeen){S.annSeen=a;S.featSeen=f;safeRender()}document.querySelectorAll('[data-nid],[data-bub]').forEach(el=>gone().includes(el.dataset.nid||el.dataset.bub)&&el.remove());paint()});
  sub(query(collection(db,'views'),where('owner','==',me)),q=>{note('react',q);S.nl.react=S.nl.react.filter(x=>x.e);paint()});
  sub(query(collection(db,'recs'),where('to','==',me)),q=>{note('rec',q);paint()});
  premieres().catch(console.error);
  sub(query(collection(db,'requests'),where('from','==',me)),q=>{S.asked=new Set(q.docs.map(d=>d.data().to));paint()});
  sub(query(collection(db,'requests'),where('to','==',me)),q=>{note('req',q);paint()});
  listenExtra();
  listenAdmin();backfill()}
async function backfill(){const me=S.user.uid,have=new Set((await rows('likes','uid',me)).map(x=>x.rid));
  for(const id of Object.keys(S.likes).filter(i=>!have.has(i)))try{const r=await getDoc(doc(db,'reviews',id));if(r.exists())await (ping(r.data().uid,'like'),setDoc)(doc(db,'likes',id+'_'+me),{rid:id,uid:me,author:r.data().uid,ts:serverTimestamp()})}catch(e){console.error(e);return}}
async function dropLikes(id){for(const x of await rows('likes','rid',id))try{await deleteDoc(doc(db,'likes',x.id))}catch(e){}}
function paint(){if(!S.user||!S.prof)return;const q=s=>document.querySelectorAll(s);
  q('[data-lc]').forEach(x=>x.textContent=lcs(x.dataset.lc));q('[data-dc]').forEach(x=>x.textContent=dmCount()||'');
  q('[data-vb]').forEach(x=>{const h=vbIn(x.dataset.vb);if(x.dataset.k!==(h?h.slice(14,18):'')){x.innerHTML=h;x.dataset.k=h?h.slice(14,18):''}});
  q('[data-like]').forEach(x=>x.classList.toggle('on',!!S.likes[x.dataset.like]));
  q('[data-fw]').forEach(x=>x.textContent=fwText(x.dataset.fw));
  q('[data-av]').forEach(x=>{const h=AV(x.dataset.av,+x.dataset.n),t=document.createElement('template');t.innerHTML=h;const n=t.content.firstChild;if(n.getAttribute('src')!==x.getAttribute('src')||n.textContent!==x.textContent)x.replaceWith(n)});
  const c=document.querySelector('#app>.cover'),cv=cur(S.pf[S.user.uid],'cover');if(c)c.style.backgroundImage=cv?`url(${cv})`:'';
  const n={got:S.got,fr:S.followers.size,fg:S.following.size,seen:seenN()};q('[data-rc]').forEach(x=>x.textContent=S.rp[x.dataset.rc]?.size||'');q('[data-rp]').forEach(x=>x.classList.toggle('on',!!S.rp[x.dataset.rp]?.has(S.user.uid)));q('[data-nc]').forEach(x=>x.textContent=unread()||'');q('[data-stat]').forEach(x=>x.textContent=n[x.dataset.stat])}
setInterval(paint,3e4);
/* skeletons */
const bone=(w,h=12)=>`<div class="sk bone" style="width:${w};height:${h}px"></div>`;
const circ=n=>`<div class="sk" style="width:${n}px;height:${n}px;border-radius:50%;flex:none;margin:0 auto"></div>`;
function skel(){return `<div class="stories">${`<div class="sb">${circ(66)}${bone('48px',10)}</div>`.repeat(6)}</div>${`<article class="post"><header>${circ(38).replace('margin:0 auto','margin:0')}<div>${bone('110px')}${bone('60px',9)}</div></header><div class="sk" style="aspect-ratio:4/5;max-height:72vh;width:100%"></div><div class="pb">${bone('130px',24)}${bone('70px')}${bone('60%',18)}${bone('90px')}${bone('95%')}${bone('70%')}</div></article>`.repeat(2)}`}
const skTiles=n=>'<div class="tile sk"></div>'.repeat(n);
function skStrips(){return `${bone('150px',20)}<div class="strip">${skTiles(4)}</div>`.repeat(3)}
function skPage(){return `<div class="sk poster big"></div>${bone('70%',26)}${bone('40%')}${bone('100%',44)}${bone('100%',50)}${bone('95%')}${bone('80%')}`}
/* trending */
function sugHTML(){return `<div class="strip sug">${S.trend?S.trend.map((m,i)=>`<button class="tile" style="${bg(m)}" data-a="trend" data-v="${i}"><span class="ov"><b>${E(m.t)}</b></span></button>`).join(''):skTiles(10)}</div>`}
async function loadTrend(){if(S.trend||!$('sug'))return;try{S.trend=(await api('trending/movie/week')).results.slice(0,10).map(m=>item(m,'movie'));if($('sug'))$('sug').innerHTML=sugHTML()}catch(e){if($('sug'))$('sug').innerHTML='<p class="meta">Az ajánló most nem elérhető.</p>'}}
/* crop */
const picBtns=()=>{const p=S.pf[S.user.uid]||{};return [['photo','Profilkép','pf'],['cover','Fejléc','cv']].map(([k,l,i])=>{const t=p.tmp?.[k],d=x=>new Date(x).toLocaleString('hu-HU',{dateStyle:'short',timeStyle:'short'});
  return `<div class="row" style="flex-wrap:wrap"><b>${l}</b><label class="ghost" style="margin:0;font-weight:400" for="${i}">Új kép</label><input id="${i}" class="fileh" type="file" accept="image/*"><button class="ghost" data-a="recrop" data-v="${k}">Újravágás</button>${k==='cover'&&p.cover?'<button class="del" data-a="nocover">Törlés</button>':''}</div>${t&&t.to>Date.now()?`<div class="meta">Ideiglenes: ${d(t.from)} – ${d(t.to)} <button class="del" data-a="untmp" data-v="${k}">Leállítás</button></div>`:''}`}).join('')};
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
async function shrink(f){const u=URL.createObjectURL(f);try{const i=await load(u),k=Math.min(1,1100/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}finally{URL.revokeObjectURL(u)}}
async function openCrop(k,src){const im=await load(src),round=k==='photo',[W,H]=round?[320,320]:[960,400],fw=Math.min(innerWidth-32,round?320:480),fh=fw*H/W,base=Math.max(fw/im.width,fh/im.height);
  const loc=t=>new Date(t-new Date(t).getTimezoneOffset()*6e4).toISOString().slice(0,16);
  const m=document.createElement('div');m.id='crop';m.innerHTML=`<div class="in"><h2>${round?'Profilkép':'Fejléc'} vágása</h2><div class="frame ${round?'round':''}" style="width:${fw}px;height:${fh}px"><img src="${src}" alt=""></div>
<label>Nagyítás</label><input type="range" min="1" max="4" step="0.01" value="1">
<label>Meddig legyen kint?</label><div class="seg"><button class="on" data-m="0">Végleges</button><button data-m="1">Ideiglenes</button></div>
<div class="tm" hidden><div class="chips" style="margin-top:10px">${[[1,'1 óra'],[24,'1 nap'],[168,'1 hét']].map(([h,l])=>`<button class="chip" data-h="${h}">${l}</button>`).join('')}</div><label>Ettől</label><input class="f" type="datetime-local" value="${loc(Date.now())}"><label>Eddig</label><input class="t" type="datetime-local" value="${loc(Date.now()+864e5)}"></div>
<button class="cta" data-ok>Mentés</button><button class="cta alt" data-no>Mégse</button></div>`;document.body.append(m);
  const fr=m.querySelector('.frame'),el=fr.firstChild,range=m.querySelector('[type=range]'),pts=new Map();let z=1,x=(fw-im.width*base)/2,y=(fh-im.height*base)/2,temp=false,dist=0;
  const draw=()=>{const s=base*z;x=Math.min(0,Math.max(fw-im.width*s,x));y=Math.min(0,Math.max(fh-im.height*s,y));el.style.transform=`translate(${x}px,${y}px) scale(${s})`};
  const zoom=n=>{n=Math.max(1,Math.min(4,n));x=fw/2-(fw/2-x)*n/z;y=fh/2-(fh/2-y)*n/z;z=n;range.value=n;draw()};draw();
  range.oninput=()=>zoom(+range.value);
  fr.onpointerdown=e=>{fr.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);dist=0};
  fr.onpointermove=e=>{const o=pts.get(e.pointerId);if(!o)return;pts.set(e.pointerId,e);if(pts.size===1){x+=e.clientX-o.clientX;y+=e.clientY-o.clientY;draw()}else{const [a,b]=[...pts.values()],d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(dist)zoom(z*d/dist);dist=d}};
  fr.onpointerup=fr.onpointercancel=e=>{pts.delete(e.pointerId);dist=0};
  m.onclick=async e=>{const b=e.target.closest('button');if(!b)return;const q=s=>m.querySelector(s);
    if(b.dataset.m){temp=b.dataset.m==='1';q('.tm').hidden=!temp;m.querySelectorAll('[data-m]').forEach(n=>n.classList.toggle('on',n===b))}
    if(b.dataset.h){q('.f').value=loc(Date.now());q('.t').value=loc(Date.now()+b.dataset.h*36e5)}
    if(b.hasAttribute('data-no'))m.remove();
    if(!b.hasAttribute('data-ok'))return;
    const from=new Date(q('.f').value).getTime(),to=new Date(q('.t').value).getTime();if(temp&&!(to>from&&to>Date.now()))return say('A befejezés legyen a kezdés után, a jövőben');
    const c=document.createElement('canvas'),s=base*z;c.width=W;c.height=H;c.getContext('2d').drawImage(im,-x/s,-y/s,fw/s,fh/s,0,0,W,H);const out=c.toDataURL('image/jpeg',.82);b.disabled=true;
    try{if(temp)await putPf({tmp:{...S.pf[S.user.uid]?.tmp,[k]:{img:out,from,to}}});
      else{await putPf({[k]:out,tmp:{...S.pf[S.user.uid]?.tmp,[k]:null}});S.src[k]=src;await setDoc(doc(db,'users',S.user.uid),{[k+'Src']:src},{merge:true})}
      m.remove();render();say(temp?'Ideiglenes kép beállítva':'Kép mentve')}catch(err){console.error(err);b.disabled=false;say('A kép mentése nem sikerült')}}}

/* story editor */
const BG={lila:'linear-gradient(160deg,#7c5cff,#1d1038)',naplemente:'linear-gradient(160deg,#2f6bff,#e64980,#2b1d4a)',tenger:'linear-gradient(160deg,#12b886,#228be6,#10213f)',ejjel:'linear-gradient(160deg,#2b2540,#000)'};
const look=d=>({img:d.img||'',fit:d.fit||'cover',bgc:d.bgc||'',col:d.col||'#ffffff',size:d.size||8,ty:d.ty??45,em:d.em||''});
const sbg=r=>r.img?`background:#000 url(${E(r.img)}) center/${r.fit==='contain'?'contain':'cover'} no-repeat`:BG[r.bgc]?`background:${BG[r.bgc]}`:r.p||r.t?bg(r,true)+';background-size:cover':`background:${BG.lila}`;
const ovt=r=>r.ty!=null&&(r.x||r.em)?`<div class="ovt" style="top:${Math.max(12,Math.min(80,+r.ty||45))}%;color:${/^#[0-9a-f]{6}$/i.test(r.col)?r.col:'#fff'};font-size:min(${+r.size||8}cqw,${(+r.size||8)*5}px)">${r.em?`<div style="font-size:2em">${E(r.em)}</div>`:''}${E(r.x)}</div>`:'';
const pv=()=>{const d=S.draft,m=d.sel||{t:'',p:''};return {...m,g:d.g,x:d.x,...look(d)}};
const pvIn=r=>`${inkSvg(S.draft)}${ovt(r)}<div class="pf">${E(r.t)} ${S.draft.s?stars(S.draft.s):''}</div>`;
function preview(){const el=$('prev');if(el)el.innerHTML=pvIn(pv())}
function storyTop(){const d=S.draft;return `<div id="prev" class="prev" style="${sbg(pv())}">${pvIn(pv())}</div><p class="meta" style="text-align:center">A feliratot húzással mozgathatod.</p>
<div class="chips"><label class="chip" for="simg" style="margin:0">📷 Saját fotó</label><input id="simg" class="fileh" type="file" accept="image/*">${d.img?`<button class="chip" data-a="sdraft" data-k="fit" data-v="${d.fit==='contain'?'cover':'contain'}">${d.fit==='contain'?'Kitöltés':'Teljes kép'}</button><button class="chip" data-a="noimg">Fotó törlése</button>`:Object.entries(BG).map(([k,c])=>`<button class="sw ${d.bgc===k?'on':''}" style="background:${c}" data-a="sdraft" data-k="bgc" data-v="${d.bgc===k?'':k}" aria-label="Háttér: ${k}"></button>`).join('')}</div>`}
function storyStyle(){const l=look(S.draft),row=(k,list,f)=>`<div class="chips" style="margin-top:10px">${list.map(([v,t])=>f(v,t,l[k]===v)).join('')}</div>`;
  const chip=k=>(v,t,on)=>`<button class="chip ${on?'on':''}" data-a="sdraft" data-k="${k}" data-v="${v}">${t}</button>`;
  return row('size',[[6,'Kicsi'],[8,'Közepes'],[12,'Nagy']],chip('size'))+row('col',['#ffffff','#111111','#ffd43b','#2f6bff','#69db7c','#74c0fc'].map(c=>[c,c]),(v,t,on)=>`<button class="sw ${on?'on':''}" style="background:${v}" data-a="sdraft" data-k="col" data-v="${v}" aria-label="Szín ${v}"></button>`)+row('em',['','🍿','😂','😭','😱','😍','🔥','💤'].map(x=>[x,x||'Nincs matrica']),chip('em'))}
let drag=false;
const move=e=>{const el=$('prev');if(!drag||!el)return;const b=el.getBoundingClientRect();S.draft.ty=Math.round(Math.max(12,Math.min(80,(e.clientY-b.top)/b.height*100)));preview()};
addEventListener('pointerdown',e=>{if(e.target.closest('#prev')&&!S.inkOn){drag=true;move(e)}});addEventListener('pointermove',move);
addEventListener('pointerup',()=>drag=false);addEventListener('pointercancel',()=>drag=false);

/* followed feed, search, notifications, comments, stats */
let fsubs=[],fkey=null,cmOff,cmId,clOff;
const sec=r=>r.ts?.seconds??Date.now()/1e3;
function syncFollowed(){const ids=[...S.following].sort(),k=ids.join();if(k===fkey)return;fkey=k;fsubs.forEach(f=>f());fsubs=[];S.rpt={};
  const show=()=>{if(editing()){edDirty=true;return}if($('app').dataset.v!=='feed'||S.sheet)return;if(scrollY<300)render();else if(!document.querySelector('.pill'))$('app').insertAdjacentHTML('beforeend','<button class="pill" data-a="fresh">Új kritikák</button>')};
  for(let i=0;i<ids.length;i+=30)fsubs.push(onSnapshot(query(collection(db,'reviews'),where('uid','in',ids.slice(i,i+30))),async q=>{let changed=false;
    for(const c of q.docChanges()){const id=c.doc.id,n=S.reviews.findIndex(x=>x.id===id);if(c.type==='removed'){if(n>=0&&S.following.has(c.doc.data().uid)){S.reviews.splice(n,1);changed=true}}else if(n>=0)Object.assign(S.reviews[n],c.doc.data());else{S.reviews.push({id,...c.doc.data()});changed=true}}
    await ensurePf(ids);watchLikes();if(changed)show()},console.error),onSnapshot(query(collection(db,'reposts'),where('uid','in',ids.slice(i,i+30))),async q=>{for(const c of q.docChanges()){const d=c.doc.data();if(c.type==='removed'){delete S.rpt[d.rid]?.[d.uid];continue}
    (S.rpt[d.rid]||(S.rpt[d.rid]={}))[d.uid]=sec(d);if(!S.reviews.some(x=>x.id===d.rid))try{const x=await getDoc(doc(db,'reviews',d.rid));if(x.exists()&&!S.reviews.some(y=>y.id===d.rid))S.reviews.push({id:d.rid,...x.data()})}catch(e){console.error(e)}}
    await ensurePf([...ids,...S.reviews.map(r=>r.uid)]);watchLikes();show()},console.error));
  show()}
const people=l=>l.filter(u=>!hidden(u)).map(i=>`<div class="res"><button class="uh" data-a="user" data-u="${E(i)}">${AV(i,44)}<span>${E(S.pf[i]?.name||'?')}${vb(i)}<small>${S.pf[i]?.tag?'@'+E(S.pf[i].tag):''}${isPriv(i)?' 🔒':''}</small></span></button>${fwBtn(i)}</div>`).join('')||'<div class="empty">Még nincs kit ajánlani.</div>';
let everyone=[];
function drawFind(t){const el=$('found');if(el)el.innerHTML=people(everyone.filter(u=>(S.pf[u]?.name+' '+(S.pf[u]?.tag||'')).toLowerCase().includes(t.trim().toLowerCase().replace(/^@/,''))).slice(0,30))}
const findPg=async()=>{const q=await getDocs(query(collection(db,'profiles'),limit(300)));everyone=q.docs.map(d=>{S.pf[d.id]=d.data();return d.id}).filter(u=>u!==S.user.uid);return `<label>Felhasználó keresése</label><input id="find" placeholder="Név vagy @tag…" autocomplete="off"><div id="found">${people(everyone.slice(0,30))}</div>`};
try{S.nseen=+localStorage.getItem('wzn')||0}catch(e){S.nseen=0}
S.nl={};S.sugg=[];
function note(k,q){S.nl[k]=q.docs.map(d=>({...d.data(),k,id:d.id})).filter(x=>(x.uid||x.from)!==S.user.uid)}
const nk=x=>x.k+':'+(x.id||sec(x)),local=()=>{try{return JSON.parse(localStorage.wzGone||'[]')}catch{return[]}},gone=()=>[...new Set([...(S.gone||[]),...local()])];
function addGone(id){const d=id.match(/^(ann|feat):([\s\S]*)$/);if(d){const k=d[1]+'Seen';S[k]=d[2];try{localStorage['wz_'+k]=d[2]}catch{}setDoc(doc(db,'users',S.user.uid),{[k]:d[2]},{merge:true}).catch(console.error);return}const l=[...gone().filter(x=>x!==id),id].slice(-500);S.gone=l;try{localStorage.wzGone=JSON.stringify(l)}catch{}setDoc(doc(db,'users',S.user.uid),{gone:l},{merge:true}).catch(console.error);paint()}
const msgNotes=()=>S.chats.filter(c=>c.last&&c.lb&&c.lb!==S.user.uid).map(c=>({k:'msg',id:c.id+':'+mil(c.ts),from:peer(c),x:c.last,ts:c.ts}));
const all=()=>Object.values(S.nl).flat().concat(msgNotes()).filter(x=>!gone().includes(nk(x))&&!hidden(x.uid||x.from)&&!(x.k==='menc'&&x.author===S.user.uid)),unread=()=>all().filter(x=>sec(x)>S.nseen).length;
const notesPg=async()=>{const l=all().sort((a,b)=>sec(b)-sec(a)).slice(0,40);await ensurePf(l.map(x=>x.uid||x.from).filter(Boolean));
  const rq=S.nl.req||[];await ensurePf(rq.map(x=>x.from));
  return `<button class="chip" data-push="1">🔔 Értesítések bekapcsolása ezen az eszközön</button><h2 style="margin:12px 0">Értesítések</h2>${rq.map(x=>`<div class="res">${AV(x.from,36)}<span style="flex:1"><b>${E(S.pf[x.from]?.name||'?')}</b> követni szeretne</span><button class="chip on" data-a="accept" data-u="${E(x.from)}">Elfogad</button><button class="ghost" data-a="deny" data-u="${E(x.from)}">✕</button></div>`).join('')}${l.filter(x=>x.k!=='req').map(x=>{const u=x.uid||x.from;if(x.k==='sys')return `<div class="res">${ico(x.warn?'warn':'speaker')}<div><b>${x.warn?'Figyelmeztetés az admintól':'Watchezz közlemény'}</b><br>${E(x.x)}<br><small>${fmt(x.ts)}</small></div></div>`;if(x.k==='prem')return `<button data-nid="${E(nk(x))}" class="res" data-a="title" data-v="${E(key(x))}"><div>🎬 <b>${E(x.t)}</b> ${E(x.txt)}</div></button>`;
    if(x.k==='msg')return `<button data-nid="${E(nk(x))}" class="res" data-a="chat" data-u="${E(u)}">${AV(u,36)}<div><b>${E(S.pf[u]?.name||'?')}</b> üzenetet küldött: ${E(x.x.slice(0,80))}<br><small>${fmt(x.ts)}</small></div></button>`;
    if(x.k==='menr'||x.k==='menc')return `<button data-nid="${E(nk(x))}" class="res" data-a="openshare" data-id="${E(x.k==='menr'?x.id:x.rid)}">${AV(u,36)}<div><b>${E(S.pf[u]?.name||'?')}</b> ${x.k==='menr'?'megemlített egy kritikában':x.ru===S.user.uid?'válaszolt a kommentedre':'megemlített egy kommentben'}<br><small>${E((x.x||'').slice(0,80))} · ${fmt(x.ts)}</small></div></button>`;
    if(x.k==='rec')return `<button data-nid="${E(nk(x))}" class="res" data-a="title" data-v="${E(key(x))}">${AV(u,36)}<div><b>${E(S.pf[u]?.name||'?')}</b> ajánlja: <b>${E(x.t)}</b>${x.msg?`<br>${E(x.msg)}`:''}</div></button>`;
    return `<button data-nid="${E(nk(x))}" class="res" data-a="user" data-u="${E(u)}">${AV(u,36)}<div><b>${E(S.pf[u]?.name||'?')}</b> ${x.k==='like'?'kedvelte egy kritikádat':x.k==='follow'?'követni kezdett':x.k==='repost'?'újraosztotta egy kritikádat':x.k==='react'?'reagált a sztoridra: '+E(x.e):'kommentelt: '+E(x.x)}<br><small>${fmt(x.ts)}</small></div></button>`}).join('')||'<div class="empty">Még nincs értesítés.</div>'}`};
function watchCm(){if(S.sheet===cmId)return drawCm();cmOff?.();cmOff=null;clOff?.();clOff=null;S.cl={};S.re=null;cmId=S.sheet;S.cms=null;S.cmx='';if(!cmId)return;drawCm();
  clOff=onSnapshot(query(collection(db,'clikes'),where('rid','==',cmId)),q=>{S.cl={};q.forEach(d=>(S.cl[d.data().cid]||=[]).push(d.data().uid));drawCm()},console.error);
  cmOff=onSnapshot(query(collection(db,'comments'),where('rid','==',cmId)),q=>{S.cms=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>sec(a)-sec(b));drawCm()},e=>{console.error(e);const el=$('cm');if(el)el.textContent='A kommentek nem érhetők el (Firestore szabály).'})}
function drawCm(){const el=$('cm');if(el&&S.cms)el.innerHTML=thread(S.cms.filter(c=>!hidden(c.uid)).map(nm))||'<p class="meta">Még nincs komment.</p>'}
const statsPg=async()=>{const rv=await rows('reviews','uid',S.user.uid),y=new Date().getFullYear(),yr=rv.filter(r=>new Date(sec(r)*1e3).getFullYear()===y),w=Object.values(S.prof.wl||{}).filter(x=>x.st==='seen'),
  g={};yr.forEach(r=>g[r.g]=(g[r.g]||0)+1);const top=Object.entries(g).sort((a,b)=>b[1]-a[1])[0],best=[...yr].sort((a,b)=>b.s-a.s).slice(0,3);
  const B=[['✍️ Első kritika',rv.length,1],['📚 10 kritika',rv.length,10],['🏆 50 kritika',rv.length,50],['👻 10 horror',rv.filter(r=>r.g==='Horror').length,10],['🎬 10 megnézett',w.length,10],['🍿 50 megnézett',w.length,50],['⭐ 10 követő',S.followers.size,10]];
  return `<h2 style="margin:12px 0">${y} összegzése</h2><p><b>${w.filter(x=>new Date(x.d).getFullYear()===y).length}</b> megnézett cím, <b>${yr.length}</b> kritika${top?`, kedvenc műfaj: <b>${E(top[0])}</b>`:''}</p>${best.map(r=>`<div class="res">${E(r.t)} <span class="st">${stars(r.s)}</span></div>`).join('')}<h3 style="margin-top:18px">Jelvények</h3>${B.map(([n,v,m])=>`<div class="res" style="opacity:${v>=m?1:.45}"><div style="flex:1">${n}</div>${Math.min(v,m)}/${m}</div>`).join('')}`};

/* accounts and reposts */
const accs=()=>ls('wzacc',[]);
function saveAcc(){const p=S.pf[S.user.uid]||{};put('wzacc',[...accs().filter(x=>x.slot!==SLOT&&x.uid!==S.user.uid),{slot:SLOT,uid:S.user.uid,name:S.prof.name,photo:cur(p,'photo')||''}])}
function switchTo(slot){put('wzslot',slot);location.hash='';location.reload()}
function accSheet(){$('qm')?.remove();document.body.insertAdjacentHTML('beforeend',`<div id="qm"><div><h3>Fiókok</h3>${accs().map(x=>`<button data-a="${x.slot===SLOT?'':'switch'}" data-u="${E(x.slot)}" style="display:flex;align-items:center;gap:10px">${x.photo?`<img class="ab" src="${E(x.photo)}" style="width:36px;height:36px" alt="">`:`<span class="ab" style="width:36px;height:36px">${E(x.name[0]||'?')}</span>`}<span style="flex:1;text-align:left">${E(x.name)}</span>${x.slot===SLOT?'✓':''}</button>`).join('')}<button data-a="addacc">+ Fiók hozzáadása</button><button>Mégse</button></div></div>`)}
addEventListener('contextmenu',e=>{if(S.user&&e.target.closest('nav [data-v=me]')){e.preventDefault();accSheet()}});
let hold;addEventListener('touchstart',e=>{if(S.user&&e.target.closest('nav [data-v=me]'))hold=setTimeout(()=>{block=Date.now()+600;accSheet()},450)},{passive:true});
for(const t of ['touchend','touchmove','touchcancel'])addEventListener(t,()=>clearTimeout(hold),{passive:true});
const rpTime=id=>Math.max(0,...Object.entries(S.rpt[id]||{}).filter(([u])=>S.following.has(u)&&!hidden(u)).map(x=>x[1]));
const feedTime=r=>Math.max(S.following.has(r.uid)||(S.prof.ownFeed&&isMine(r))?sec(r):0,rpTime(r.id));
async function repost(id){const me=S.user.uid,r=S.reviews.find(x=>x.id===id)||S.extra[id];if(!r)return;if(r.uid===me)return say('A saját kritikádat nem oszthatod újra');
  const set=S.rp[id]||(S.rp[id]=new Set()),on=!set.has(me),ref=doc(db,'reposts',id+'_'+me);on?set.add(me):set.delete(me);paint();
  try{await(on?setDoc(ref,{rid:id,uid:me,author:r.uid,ts:serverTimestamp()}):deleteDoc(ref));say(on?'Újraosztva':'Újraosztás visszavonva')}catch(e){on?set.delete(me):set.add(me);paint();throw e}}

/* hide, drafts, share card */
function hidden(u){return !!(S.prof?.muted?.includes(u)||S.prof?.blocked?.includes(u))}
const blank=()=>({mode:'rev',q:'',res:[],sel:null,g:'Akció',s:0,x:''});
function saveDraft(){if(S.user&&!S.draft.editId)put('wzd_'+S.user.uid,{...S.draft,res:[],img:'',photo:''})}
addEventListener('input',e=>{if(e.target.id==='x'){S.draft.x=e.target.value;saveDraft()}});
async function shareCard(r){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=1080;c.height=1920;g.fillStyle='#15121b';g.fillRect(0,0,1080,1920);
  if(r.p)try{const i=new Image();i.crossOrigin='anonymous';i.src=r.p+'?card';await i.decode();g.drawImage(i,190,150,700,1050)}catch(e){}
  g.textAlign='center';let y=1320;
  const line=(t,size,col,max=2)=>{g.font=`700 ${size}px sans-serif`;g.fillStyle=col;let l='',n=0;for(const w of String(t).split(/\s+/)){if(l&&g.measureText(l+' '+w).width>940){if(++n===max){l+='…';break}g.fillText(l,540,y);y+=size*1.25;l=w}else l=l?l+' '+w:w}g.fillText(l,540,y,940);y+=size*1.5};
  line(r.t,68,'#fff');line(stars(r.s),72,S.prof.ac,1);if(!r.spoil)line(r.x,40,'#cfc9d8',4);line(r.a+' · Watchezz',34,'#9d96a8',1);
  const blob=await new Promise(ok=>c.toBlob(ok,'image/png')),file=new File([blob],'watchezz.png',{type:'image/png'}),dl=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click()};
  if(navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')dl()}else dl()}

/* recommendations, premieres, providers */
const recPg=c=>async()=>{const ids=[...S.following].filter(u=>!hidden(u));await ensurePf(ids);
  return `<h2 style="margin:12px 0">${E(c.t)}</h2><input id="recmsg" maxlength="200" placeholder="Rövid üzenet (nem kötelező)">${ids.map(u=>`<div class="res">${AV(u,40)}<span style="flex:1">${E(S.pf[u]?.name||'?')}</span><button class="ghost" data-a="rec" data-u="${E(u)}">Küldés</button></div>`).join('')||'<div class="empty">Előbb kövess valakit.</div>'}`};
async function premieres(){const out=[],now=Date.now(),today=new Date().setHours(0,0,0,0),near=d=>{const x=(new Date(d)-today)/864e5;return d&&x>=-7&&x<=7};
  for(const w of Object.values(S.prof.wl||{}).filter(w=>w.tid&&(w.st==='want'||w.mt==='tv')).slice(-25)){try{const m=await api(`${w.mt}/${+w.tid}`),
    d=w.mt==='tv'?[m.next_episode_to_air?.air_date,m.last_episode_to_air?.air_date].find(near):near(m.release_date)&&m.release_date;if(!d)continue;
    const ms=Math.min(new Date(d).getTime(),today);out.push({k:'prem',tid:w.tid,mt:w.mt,t:w.t,txt:`${w.mt==='tv'?'új rész':'premier'}: ${new Date(d).toLocaleDateString('hu-HU')}`,ts:{seconds:ms/1e3,toDate:()=>new Date(ms)}})}catch(e){}}
  S.nl.prem=out;paint()}
async function loadProv(){const el=$('prov');if(!el)return;try{const l=(await api('watch/providers/movie','&watch_region=HU')).results.sort((a,b)=>(a.display_priorities?.HU??99)-(b.display_priorities?.HU??99)).slice(0,14);
  el.innerHTML=l.map(p=>`<button class="chip ${(S.prof.prov||[]).includes(p.provider_id)?'on':''}" data-a="prov" data-v="${+p.provider_id}">${E(p.provider_name)}</button>`).join('')}catch(e){el.textContent='A szolgáltatók most nem elérhetők.'}}

/* tags and account types */
S.asked=new Set();
const isPriv=u=>S.pf[u]?.type==='viewer';
const fwText=u=>S.following.has(u)?'Követed':S.asked.has(u)?'Kérve':'Követés';
const typeSeg=()=>`<div class="seg">${[['critic','Kritikus (nyilvános)'],['viewer','Néző (privát)']].map(([v,l])=>`<button class="${(S.prof.type||'critic')===v?'on':''}" data-a="type" data-v="${v}">${l}</button>`).join('')}</div>`;
async function claimTag(t){const prev=S.prof?.tag;if(prev)setDoc(doc(db,'profiles',S.user.uid),{was:[...new Set([...(S.pf[S.user.uid]?.was||[]),prev])].slice(-10)},{merge:true}).catch(console.error);t=String(t||'').trim().toLowerCase().replace(/^@/,'');if(!/^[a-z0-9._]{3,20}$/.test(t)){say('A tag 3–20 karakter: betű (ékezet nélkül), szám, pont, aláhúzás');return false}
  const ref=doc(db,'tags',t),d=await getDoc(ref);if(d.exists()&&d.data().uid!==S.user.uid){say('Ez a tag már foglalt');return false}
  if(!d.exists())await setDoc(ref,{uid:S.user.uid});const old=S.prof.tag;if(old&&old!==t)await deleteDoc(doc(db,'tags',old)).catch(console.error);
  S.prof.tag=t;delete S.tagDraft;await saveProf();return true}

/* ═══════════ közösségi extrák: üzenetek, sztori+, kommentek, listák, felfedezés ═══════════ */
S.chats=[];S.pubSt=[];S.cfSt=[];S.cl={};
const isImg=x=>typeof x==='string'&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(x);
const R=id=>S.reviews.find(x=>x.id===id)||S.extra[id];
const mil=ts=>ts?.toMillis?ts.toMillis():Date.now();
const hm=ts=>new Date(mil(ts)).toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit'});
const nameOf=u=>S.pf[u]?.name||'Felhasználó';
const shut=()=>$('qm')?.remove();
function menu(h){shut();document.body.insertAdjacentHTML('beforeend',`<div id="qm"><div>${h}<button>Mégse</button></div></div>`);if(S.story)$('qm').dataset.story=''}
const mb=(a,l,d='')=>`<button data-a="${a}" ${d}>${l}</button>`;

/* szöveg: #hashtag és @említés */
const newTags=h=>h.replace(/(^|\s)@([a-zA-Z0-9._]*[a-zA-Z0-9_])/g,(m,sp,t)=>{const p=Object.values(S.pf).find(p=>p.was?.includes(t.toLowerCase()));return p?.tag?sp+'@'+E(p.tag):m});
const saw=r=>(S.prof.wl||{})[key(r)]?.st==='seen'&&!ahead(r);
const rich=(s,open)=>newTags(E(s)).replace(/\|\|([\s\S]+?)\|\|/g,(_,t)=>`<span class="sp${open?' on':''}" data-a="sp">${t}</span>`).replace(/(^|\s)#([\p{L}\p{N}_]{2,30})/gu,'$1<span class="lnk" data-a="hash" data-v="$2">#$2</span>').replace(/(^|\s)@([a-zA-Z0-9._]*[a-zA-Z0-9_])/g,'$1<span class="lnk" data-a="mention" data-v="$2">@$2</span>');
const hashes=s=>[...new Set([...String(s).matchAll(/(?:^|\s)#([\p{L}\p{N}_]{2,30})/gu)].map(m=>m[1].toLowerCase()))].slice(0,10);
async function mentions(s){const tags=[...new Set([...String(s).matchAll(/(?:^|\s)@([a-zA-Z0-9._]*[a-zA-Z0-9_])/g)].map(m=>m[1].toLowerCase()))].filter(t=>t.length>=3&&t.length<=20).slice(0,5),out=[];
  for(const t of tags)try{const d=await getDoc(doc(db,'tags',t));if(d.exists()&&d.data().uid!==S.user.uid&&!hidden(d.data().uid))out.push(d.data().uid)}catch(e){console.error(e)}return out}
async function openTag(t){const d=await getDoc(doc(db,'tags',t.toLowerCase()));if(!d.exists())return say('Nincs ilyen felhasználó');openPg(userPg(d.data().uid))}
/* a: mit nyisson meg a csempe; a scrollok csempéje álló, videónál az első képkockával */
const vthumb=r=>/^https:\/\/res\.cloudinary\.com\/[^"'()<>\s]+$/.test(r.vid||'')?`background-image:url('${E(r.vid.replace('/upload/','/upload/so_0,w_360/').replace(/\.\w+$/,'.jpg'))}')`:'';
const grid=(l,a='sheet')=>`<div class="grid g3">${l.map(r=>`<button class="tile ${a==='myreel'?'rt':''}" style="${a==='myreel'&&vthumb(r)||bg(r)}" data-a="${a}" data-id="${E(r.id)}" aria-label="${E(r.t)}">${(S.prof.pins||[]).includes(r.id)&&r.uid===S.user.uid?'<span class="bd">📌</span>':a==='myreel'?'<span class="bd">▶</span>':r.img||r.gal?.some(isImg)?'<span class="bd">📷</span>':''}<span class="ov"><b>${E(r.t)}</b><span class="st">${stars(r.s)}</span></span></button>`).join('')}</div>`;
const hashPg=t=>async()=>{const l=(await getDocs(query(collection(db,'reviews'),where('h','array-contains',t.toLowerCase()),limit(60)))).docs.map(d=>({id:d.id,...d.data()})).filter(r=>!hidden(r.uid)).sort((a,b)=>sec(b)-sec(a));
  l.forEach(r=>S.extra[r.id]=r);await ensurePf(l.map(r=>r.uid));return `<h2 style="margin:12px 0">#${E(t)}</h2><p class="sub">${l.length} kritika</p>${l.length?grid(l):'<div class="empty">Még nincs ilyen.</div>'}`};

/* felfedezés rács */
const pop=()=>S.reviews.filter(r=>!hidden(r.uid)&&!notInt(r.id)&&r.uid!==S.user.uid&&!isPriv(r.uid)).sort((a,b)=>lc(b.id)+(S.rp[b.id]?.size||0)*2-lc(a.id)-(S.rp[a.id]?.size||0)*2||sec(b)-sec(a)).slice(0,18);
const explore=()=>{const l=pop(),hs={};S.reviews.forEach(r=>(r.h||[]).forEach(t=>hs[t]=(hs[t]||0)+1));
  const top=Object.entries(hs).sort((a,b)=>b[1]-a[1]).slice(0,10);
  return `<button class="res" data-a="find" style="justify-content:center">🔍 Emberek keresése</button>${top.length?`<div class="chips" style="margin-top:10px">${top.map(([t])=>`<button class="chip" data-a="hash" data-v="${E(t)}">#${E(t)}</button>`).join('')}</div>`:''}${l.length?`<h3 style="margin:18px 0 8px">Népszerű kritikák</h3>${grid(l)}`:''}`};

/* nem érdekel, like-ok elrejtése, kedvelők */
const notInt=id=>(S.prof?.hid||[]).includes(id);
const lcs=id=>{const r=R(id);return r&&r.uid!==S.user.uid&&S.pf[r.uid]?.nolc?'':lc(id)};
const likersPg=id=>async()=>{const r=R(id),me=S.user.uid;if(r&&r.uid!==me&&S.pf[r.uid]?.nolc)return '<div class="empty">A szerző elrejtette a kedveléseket.</div>';
  const l=[...(S.lk[id]||[])].filter(u=>u!==me);if(S.likes[id])l.unshift(me);await ensurePf(l);
  return `<h2 style="margin:12px 0">Kedvelések</h2>${l.map(u=>`<div class="res"><button class="uh" data-a="user" data-u="${E(u)}">${AV(u,40)}<span>${E(nameOf(u))}${vb(u)}</span></button>${fwBtn(u)}</div>`).join('')||'<div class="empty">Még senki.</div>'}`};

/* ── üzenetek ── */
const cid=u=>[S.user.uid,u].sort().join('_');
const peer=c=>c.m.find(u=>u!==S.user.uid);
const isUnread=c=>c.last&&c.lb!==S.user.uid&&mil(c.ts)>mil(c.read?.[S.user.uid]??{toMillis:()=>0});
const dmCount=()=>S.chats.filter(c=>!hidden(peer(c))&&isUnread(c)).length;
const online=u=>{const p=S.pf[u]||{};return !S.prof.hideOn&&!p.hideOn&&p.on&&Date.now()-p.on<3e5};
const activity=u=>{const p=S.pf[u]||{};if(S.prof.hideOn||p.hideOn||!p.on)return '';const m=Math.round((Date.now()-p.on)/6e4);return m<5?'Most aktív':m<60?m+' perce aktív':m<1440?Math.floor(m/60)+' órája aktív':''};
const noteOf=u=>{const n=S.pf[u]?.note;return n&&Date.now()-n.at<864e5?n.x:''};
/* verzió és frissítés. Új kiadásnál: VER itt, v a version.json-ban, C az sw.js-ben */
const VER='1.13';let NEWV=null;
const newer=(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})>0;
function updRow(){return NEWV?`<button class="res unr" data-up="1"><span class="updi">↻</span><div style="flex:1;min-width:0"><b>Új verzió érhető el: ${E(NEWV)}</b><br><small>Koppints ide a frissítéshez</small></div><i class="dot"></i></button>`:''}
async function checkVer(){try{const{v}=await(await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();if(!newer(v,VER)||v===NEWV)return;NEWV=v;$('nav').classList.add('upd');const el=$('inbox');if(el)el.innerHTML=inboxBody();say('Új verzió érkezett, nézd meg az Üzeneteket')}catch(e){}}
addEventListener('click',async e=>{if(!e.target.closest('[data-up]'))return;say('Frissítés…');
  try{const l=['./','index.html','config.js','css/app.css','js/app.js','js/app-alap.js','js/app-nezetek.js','js/app-muveletek.js','js/app-indulas.js','js/composer.js','js/story.js','js/bots.js','sw.js'];
    for(const f of l){const r=await fetch(f,{cache:'reload'});if(!r.ok)throw Error(f)}
    await(await navigator.serviceWorker?.getRegistration())?.update();saveNav();location.reload()}catch(x){console.error(x);say('Nem sikerült frissíteni, próbáld újra')}});
setTimeout(checkVer,3000);setInterval(checkVer,3e5);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVer()});
/* meghívás, közös filmválasztó, offline jelzés */
async function invite(){const url=location.origin+location.pathname;try{if(navigator.share)await navigator.share({title:'Watchezz',text:'Csatlakozz hozzám a Watchezzen!',url});else{await navigator.clipboard.writeText(url);say('Link másolva')}}catch(e){}}
const wants=()=>Object.values(S.prof.wl||{}).filter(x=>x.st==='want').sort((a,b)=>(b.d||0)-(a.d||0)).slice(0,200).map(x=>({k:(x.mt||'movie')+x.tid,t:x.t,y:x.y||''}));
const syncWant=()=>S.user&&S.prof.shareWant?putPf({want:wants()}).catch(console.error):null;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&navOn)syncWant()});
let common=[];
async function bothBox(){let m=$('both');if(!m){m=document.createElement('div');m.id='both';document.body.append(m)}
  await ensurePf([...S.following]);
  m.innerHTML=`<div class="bx"><h3>🤝 Közös filmválasztó</h3><label><input type="checkbox" id="shw" ${S.prof.shareWant?'checked':''}> A „Megnézném” listámat láthatják a bejelentkezett felhasználók</label><div class="chips">${[...S.following].filter(u=>!hidden(u)).map(u=>`<button class="chip" data-friend="${E(u)}">${E(nameOf(u))}</button>`).join('')||'Előbb kövess valakit.'}</div><div id="bres"></div><button class="cta alt" data-bx="1">Bezárás</button></div>`}
addEventListener('change',async e=>{if(e.target.id!=='shw')return;S.prof.shareWant=e.target.checked;await saveProf();await putPf({want:e.target.checked?wants():[]}).catch(()=>say('Nem sikerült menteni'))});
addEventListener('click',async e=>{const t=e.target.closest('[data-both],[data-bx],[data-friend],[data-roll],[data-inv],[data-invx],[data-retry]');if(!t)return;const d=t.dataset;
  if(d.both)return bothBox();if(d.bx)return $('both').remove();if(d.inv)return invite();if(d.invx){put('wz_noinv',1);return t.parentElement.remove()}if(d.retry)return location.reload();
  if(d.roll)return say('🎬 '+common[Math.random()*common.length|0].t);
  const out=$('bres');if(!S.prof.shareWant)return out.textContent='Előbb kapcsold be a fenti megosztást.';
  try{await syncWant();const theirs=new Set(((await getDoc(doc(db,'profiles',d.friend))).data()?.want||[]).map(x=>x.k));common=wants().filter(x=>theirs.has(x.k));
    out.innerHTML=common.length?`<ul>${common.map(x=>`<li>${E(x.t)} ${E(x.y)}</li>`).join('')}</ul><button class="cta" data-roll="1">🎲 Sorsolj egyet</button>`:'Még nincs közös film. A barátodnál is be kell kapcsolni a megosztást.'}catch(x){console.error(x);out.textContent='Nem sikerült betölteni.'}});
function netBar(){$('off')?.remove();if(navigator.onLine)return;const d=document.createElement('div');d.id='off';d.innerHTML='Nincs internetkapcsolat <button data-retry="1">Újra</button>';document.body.append(d)}
addEventListener('online',netBar);addEventListener('offline',netBar);setTimeout(netBar);
function inboxBody(){const me=S.user.uid,l=S.chats.filter(c=>c.last&&!hidden(peer(c))).sort((a,b)=>mil(b.ts)-mil(a.ts)),
    req=l.filter(c=>!S.following.has(peer(c))&&c.lb!==me&&!c.acc?.[me]),main=l.filter(c=>!req.includes(c)),
    row=c=>{const u=peer(c),n=isUnread(c);return `<button class="res ${n?'unr':''}" data-a="chat" data-u="${E(u)}"><span class="onw">${AV(u,46)}${online(u)?'<i class="on-dot"></i>':''}</span><div style="flex:1;min-width:0"><b>${E(nameOf(u))}</b>${vb(u)}<br><small class="one">${c.lb===me?'Te: ':''}${E(c.last)} · ${hm(c.ts)}</small></div>${n?'<i class="dot"></i>':''}</button>`},
    notes=[me,...[...S.following].filter(u=>!hidden(u)&&noteOf(u))];
  return `${updRow()}<div class="stories notes">${notes.map(u=>`<button class="sb" data-a="${u===me?'note':'chat'}" data-u="${E(u)}"><span class="bub">${E(noteOf(u)||'Jegyzet…')}</span>${AV(u,56)}<span class="nm">${u===me?'Te':E(nameOf(u))}</span></button>`).join('')}</div>
${main.map(row).join('')||'<div class="empty">Még nincs üzeneted.</div>'}${req.length?`<h3 style="margin-top:18px">Üzenetkérések (${req.length})</h3>${req.map(row).join('')}`:''}`}
const inboxPg=async()=>{await ensurePf([S.user.uid,...S.following,...S.chats.map(peer)]);
  return `<div class="top"><h2 style="margin-top:8px">Üzenetek</h2><button class="ghost" data-a="newdm">✎ Új</button></div><div id="inbox">${inboxBody()}</div>`};
const newDmPg=async()=>{const ids=[...new Set([...S.following,...S.followers])].filter(u=>!hidden(u));await ensurePf(ids);
  return `<h2 style="margin:12px 0">Új üzenet</h2>${ids.map(u=>`<button class="res" data-a="chat" data-u="${E(u)}">${AV(u,40)}<span>${E(nameOf(u))}</span></button>`).join('')||'<div class="empty">Előbb kövess valakit.</div>'}<p class="meta">Másnak a profilján az „Üzenet” gombbal írhatsz.</p>`};
async function ensureChat(u){const id=cid(u);if(!S.chats.some(c=>c.id===id))await setDoc(doc(db,'chats',id),{m:[S.user.uid,u].sort()},{merge:true});return id}
const preview1=o=>o.x?o.x.slice(0,80):o.img?'📷 Fotó':o.sh?'🎬 '+o.sh.t:'Üzenet';
async function sendTo(u,o){const id=await ensureChat(u),me=S.user.uid;
  await (ping(u,'msg',preview1(o)),addDoc)(collection(db,'chats',id,'msgs'),{uid:me,x:'',...o,ts:serverTimestamp()});
  await updateDoc(doc(db,'chats',id),{last:preview1(o),lb:me,ts:serverTimestamp(),['read.'+me]:serverTimestamp(),['typ.'+me]:0,['acc.'+me]:true})}
let CH=null;
function closeChat(){CH?.off.forEach(f=>f());CH=null}
const chatPg=u=>{const f=async()=>{await ensurePf([u,S.user.uid]);const id=await ensureChat(u);
  if(CH?.id!==id){closeChat();const c=CH={id,u,msgs:null,doc:{},reply:null,fn:f,n:0,off:[]};
    c.off.push(onSnapshot(query(collection(db,'chats',id,'msgs'),orderBy('ts','desc'),limit(100)),q=>{c.msgs=q.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})})).reverse();drawChat()},e=>{console.error(e);say('Az üzenetek nem tölthetők be (Firestore szabály)')}),
      onSnapshot(doc(db,'chats',id),d=>{c.doc=d.data()||{};drawChat()},console.error))}
  CH.n=0;setTimeout(drawChat);
  return `<div class="chh"><button class="uh" data-a="user" data-u="${E(u)}">${AV(u,42)}<span>${E(nameOf(u))}${vb(u)}<small id="chst">${activity(u)}</small></span></button></div><div id="msgs"><div class="empty">Betöltés…</div></div><div class="cbar"><div id="rpl"></div><div class="row"><label class="ib" for="dmimg" style="margin:0" data-tip="Fotó küldése" aria-label="Fotó küldése">${ico("camera")}</label><input id="dmimg" class="fileh" type="file" accept="image/*"><input id="msgx" maxlength="2000" placeholder="Üzenet…" autocomplete="off">${ibtn("msend","send","Küldés")}</div></div>`};f.chat=u;return f};
const shCard=s=>`<span class="sh1" data-a="openshare" data-id="${E(s.rid||'')}" data-v="${s.tid?E(key(s)):''}"><i style="${bg(s)}"></i><b>${E(s.t)}</b><small>${E(s.sub||'')}</small></span>`;
function drawChat(){const c=CH,el=$('msgs');if(!c||!el||!c.msgs||PG.at(-1)!==c.fn)return;const me=S.user.uid,o=el.closest('.ovw'),
    bottom=!c.n||o.scrollHeight-o.scrollTop-o.clientHeight<140,mine=c.msgs.filter(m=>m.uid===me).at(-1),seen=mine&&c.doc.read?.[c.u]&&mil(c.doc.read[c.u])>=mil(mine.ts);
  let day='';
  el.innerHTML=c.msgs.map(m=>{const d=new Date(mil(m.ts)).toLocaleDateString('hu-HU',{month:'short',day:'numeric'}),head=d!==day?`<div class="day">${day=d}</div>`:'',rx=Object.values(m.rx||{});
    return `${head}<div class="msg ${m.uid===me?'me':''}"><div class="mb" data-a="mmenu" data-id="${E(m.id)}">${m.re?`<span class="quote">${E(m.re)}</span>`:''}${m.st?`<span class="quote">Válasz egy sztorira: ${E(m.st)}</span>`:''}${isImg(m.img)?`<img src="${E(m.img)}" alt="Fotó">`:''}${m.sh?shCard(m.sh):''}${m.x?`<span>${rich(m.x)}</span>`:''}<small>${hm(m.ts)}</small></div>${rx.length?`<span class="rxs">${E(rx.join(''))}</span>`:''}</div>`}).join('')+(seen&&c.msgs.at(-1)===mine?'<div class="seen">Látta</div>':'')||'<div class="empty">Írj elsőnek! 👋</div>';
  if(!c.msgs.length)el.innerHTML='<div class="empty">Írj elsőnek! 👋</div>';
  const typing=c.doc.typ?.[c.u]&&Date.now()-mil(c.doc.typ[c.u])<6000;const s=$('chst');if(s)s.textContent=typing?'gépel…':activity(c.u);
  if(typing){clearTimeout(c.tt);c.tt=setTimeout(drawChat,6200)}
  if(bottom&&c.msgs.length!==c.n)o.scrollTop=o.scrollHeight;c.n=c.msgs.length;
  const last=c.msgs.at(-1);if(last&&last.uid!==me&&!document.hidden&&c.marked!==last.id){c.marked=last.id;updateDoc(doc(db,'chats',c.id),{['read.'+me]:serverTimestamp()}).catch(console.error)}}
async function msend(){const c=CH,i=$('msgx'),x=i?.value.trim();if(!c||!x)return;const re=c.reply;i.value='';c.reply=null;$('rpl').innerHTML='';
  try{await sendTo(c.u,{x,...(re?{re}:{})})}catch(e){i.value=x;throw e}}
function shareMenu(o){const ids=[...new Set([...S.chats.filter(c=>c.last).map(peer),...S.following])].filter(u=>!hidden(u));S.sharing=o;
  ensurePf(ids).then(()=>menu(`<h3>Küldés üzenetben</h3><div class="scroll">${ids.map(u=>`<button data-a="sendshare" data-u="${E(u)}" data-keep class="uh">${AV(u,36)}<span>${E(nameOf(u))}</span></button>`).join('')||'<p class="meta">Előbb kövess valakit.</p>'}</div>${mb('extshare','Megosztás más appba')}`))}

/* ── sztorik ── */
function mergeStories(){S.stories=[...S.pubSt,...S.cfSt.filter(x=>mil(x.ts)>Date.now()-864e5)].sort((a,b)=>mil(a.ts)-mil(b.ts))}
async function redrawRow(){if(editing()){edDirty=true;return}await ensurePf(S.stories.map(x=>x.uid));const el=document.querySelector('.stories:not(.notes)');if(el&&$('app').dataset.v==='feed'){const x=el.scrollLeft;el.outerHTML=storyRow();document.querySelector('.stories').scrollLeft=x}}
const sticker=(r,own)=>r.poll?`<div class="stk"><b>${E(r.poll.q)}</b><div class="row">${[r.poll.a,r.poll.b].map((o,i)=>`<button data-a="vote" data-v="${i}">${E(o)} <small id="v${i}"></small></button>`).join('')}</div></div>`:r.ask?`<div class="stk"><b>${E(r.ask)}</b>${own?'<small>A válaszok üzenetben érkeznek.</small>':'<button data-a="answer">Válaszolok…</button>'}</div>`:'';
async function pollResults(r){if(!r.poll)return;try{const l=(await getDocs(query(collection(db,'votes'),where('sid','==',r.id)))).docs.map(d=>d.data()),me=S.user.uid,show=r.uid===me||l.some(v=>v.uid===me);
  if(!show||S.story?.list[S.story.i]?.id!==r.id)return;for(const i of [0,1]){const el=$('v'+i);if(el)el.textContent=(l.length?Math.round(l.filter(v=>v.v===i).length/l.length*100):0)+'%'}}catch(e){console.error(e)}}
const storyFoot=(r,own)=>own?`<div class="rx"><button data-a="viewers">👁 Megtekintők</button>${r.cf?'':'<button data-a="hladd">★ Kiemelés</button>'}</div>`:`<div class="rx">${['❤️','😂','😮','😢','🔥','👏'].map(x=>`<button data-a="react" data-v="${x}" aria-label="Reakció ${x}">${x}</button>`).join('')}</div><div class="srw"><input id="srep" maxlength="500" placeholder="Válasz ${E(r.a)} sztorijára…" autocomplete="off"><button data-a="sreply">➤</button></div>`;
const inkSvg=r=>/^[ML0-9 .]+$/.test(r.ink||'')?`<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"><path d="${r.ink}" fill="none" stroke="${/^#[0-9a-f]{6}$/i.test(r.inkc)?r.inkc:'#ffffff'}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`:'';
const storyTools=()=>{const d=S.draft;return `<label>Rajz</label><div class="chips"><button class="chip ${S.inkOn?'on':''}" data-ink="on">✏️ Rajzolás</button><input type="color" id="inkc" value="${E(d.inkc||'#ffffff')}" aria-label="Toll színe"><button class="chip" data-ink="clear">Rajz törlése</button></div><label>Matrica</label><div class="chips">${[['','Nincs'],['poll','📊 Szavazás'],['ask','❓ Kérdés']].map(([v,l])=>`<button class="chip ${(d.stk||'')===v?'on':''}" data-a="stk" data-v="${v}">${l}</button>`).join('')}</div>
${d.stk?`<input data-d="q1" maxlength="80" placeholder="${d.stk==='poll'?'Kérdés (pl. Láttad?)':'Kérdezz bármit…'}" value="${E(d.q1||'')}" style="margin-top:8px">`:''}${d.stk==='poll'?`<div class="row"><input data-d="o1" maxlength="20" placeholder="Igen" value="${E(d.o1||'')}"><input data-d="o2" maxlength="20" placeholder="Nem" value="${E(d.o2||'')}"></div>`:''}
<label>Ki láthatja?</label><div class="seg">${[[0,'Mindenki'],[1,'★ Közeli barátok']].map(([v,l])=>`<button class="${(d.close?1:0)===v?'on':''}" data-a="aud" data-v="${v}">${l}</button>`).join('')}</div>`};
const loaded={},lazy=f=>loaded[f]||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/'+f+'.js';s.onload=ok;s.onerror=()=>{delete loaded[f];s.remove();say('Nem sikerült betölteni, próbáld újra');no()};document.head.append(s)});
async function storyEd(){await lazy('story');if($('sted'))return;if(S.cfg.noPost&&!S.admin)return say('A posztolás most szünetel');if(S.prof.type==='viewer')return say('Néző fiókkal nem posztolhatsz');
  openStory({user:S.user.uid,publish:async o=>{const to=(S.prof.cf||[]).filter(u=>!hidden(u));
    if(o.stk&&!o.q1){alert('Írd be a kérdést');return false}if(o.close&&!to.length){alert('Előbb adj hozzá közeli barátot a Beállításokban');return false}
    await addDoc(collection(db,o.close?'cstories':'stories'),{uid:S.user.uid,a:S.prof.name,tid:0,mt:'movie',t:'',y:'',p:'',g:'',s:0,x:'',img:o.img,fit:'contain',...(o.gs?.length?{gs:o.gs}:{}),...(o.stk==='poll'?{poll:{q:o.q1,a:'Igen',b:'Nem'}}:o.stk==='ask'?{ask:o.q1}:{}),...(o.close?{to,cf:true}:{}),ts:serverTimestamp()});
    await loadStories();render();say('Sztori közzétéve');return true}})}
async function composer(kind,film,edit){await lazy('composer');if($('cmp'))return;if(S.cfg.noPost&&!S.admin)return say('A posztolás most szünetel');if(S.prof.type==='viewer')return say('Néző fiókkal nem posztolhatsz');
  const me=S.user.uid;ensurePf([...S.following]);
  openComposer({uid:me,suggest:async()=>(await api('trending/all/week')).results.filter(m=>m.media_type!=='person').map(m=>({...item(m,m.media_type),g:''})),feat:()=>S.feat&&S.featSeen!==undefined&&!seenIt('featSeen',key(S.feat))?S.feat:null,featKey:()=>key(S.feat),dismissFeat:()=>addGone('feat:'+key(S.feat)),me:S.prof.name,say,shrink,stopMus,images:async m=>{const x=await api(`${m.mt||'movie'}/${+m.tid}/images`,'&include_image_language=hu,en,null'),url=(l,w)=>(l||[]).filter(i=>/^\/[\w.-]+$/.test(i.file_path)).map(i=>`https://image.tmdb.org/t/p/w780${i.file_path}${w}`);return{b:url(x.backdrops,'#w'),p:url(x.posters,'')}},preview:u=>{song.src=u;song.play().catch(()=>{})},music:async q=>{if(!PUSH)return[];const r=await fetch(PUSH+'/music?q='+encodeURIComponent(q));if(!r.ok)throw Error(r.status);return r.json()},
    friends:()=>[...S.following].filter(u=>new Set([...S.followers]).has(u)&&!hidden(u)).map(u=>[u,nameOf(u)]),
    search:async q=>q.trim()?((await api('search/multi','&query='+encodeURIComponent(q))).results||[]).filter(m=>m.media_type!=='person').slice(0,8).map(m=>({...item(m,m.media_type),g:''})):[],
    upload:async f=>{if(!CLOUD){say('A videófeltöltés nincs beállítva');return}if(f.size>5e7){say('Túl nagy videó (max. 50 MB)');return}say('Videó feltöltése…');const b=new FormData();b.append('file',f);b.append('upload_preset',PRESET);const r=await(await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/video/upload`,{method:'POST',body:b})).json();if(!r.secure_url)throw r;return r.secure_url},
    publish:async d=>{const m=d.sel,x=d.x.trim();
      if(d.editId){const o={...mediaFields(d,m),s:d.s,x,spoil:!!d.sp,edited:true,h:hashes(x),m:await mentions(x),lay:d.lay||0,fmt:d.fmt||{},vid:d.vid||'',vpos:d.vpos||null};
        o.gal=d.gal||[];o.pos||=[];o.posR||=[];
        await updateDoc(doc(db,'reviews',d.editId),o);
        for(const r of [S.reviews.find(v=>v.id===d.editId),S.extra[d.editId]])if(r)Object.assign(r,o);
        render();say('Módosítva');return true}
      await addDoc(collection(db,'reviews'),{uid:me,a:S.prof.name,tid:m.tid,mt:m.mt||'movie',t:m.t,y:m.y||'',p:m.p||'',g:m.g||S.draft.g||'',s:d.s,x,spoil:d.sp,...(m.mt==='tv'&&d.se&&d.ep?{se:+d.se,ep:+d.ep}:{}),h:hashes(x),m:await mentions(x),kind:d.target,...(d.vid?{vid:d.vid}:{}),...(d.co?{co:d.co,cn:nameOf(d.co)}:{}),...(d.music?{music:d.music}:{}),...(d.track?{track:d.track}:{}),...mediaFields(d,m),...(d.lay?{lay:d.lay}:{}),ts:serverTimestamp()});
      await loadFeed();await ensurePf(S.reviews.map(r=>r.uid));watchLikes();go('feed');scrollTo(0,0);say('Közzétéve');return true},
    render:previewHTML,hydrate:previewHydrate},kind||'post',film,edit)}
async function publishStory(d,x,m){const to=(S.prof.cf||[]).filter(u=>!hidden(u));
  if(d.stk&&!(d.q1||'').trim()){say('Írd be a matrica kérdését');return false}
  const st=d.stk==='poll'?{poll:{q:d.q1.trim(),a:(d.o1||'').trim()||'Igen',b:(d.o2||'').trim()||'Nem'}}:d.stk==='ask'?{ask:d.q1.trim()}:{};
  if(d.close&&!to.length){say('Előbb adj hozzá közeli barátot a Beállításokban');return false}
  S.busy=true;render();
  await addDoc(collection(db,d.close?'cstories':'stories'),{uid:S.user.uid,a:S.prof.name,...(d.ink?{ink:d.ink,inkc:d.inkc||"#ffffff"}:{}),tid:m.tid,mt:m.mt||'movie',t:m.t,y:m.y,p:m.p,g:d.g,s:d.s,x,...look(d),...st,...(d.close?{to,cf:true}:{}),ts:serverTimestamp()});
  return true}
const myStories=async()=>(await rows('stories','uid',S.user.uid)).sort((a,b)=>mil(a.ts)-mil(b.ts));
const archivePg=async()=>{const l=await myStories();S.arch=l;return `<h2 style="margin:12px 0">Sztori archívum</h2><p class="sub">Csak te látod.</p>${l.length?`<div class="grid g3">${l.map((r,i)=>`<button class="tile" style="${sbg(r)}" data-a="archopen" data-v="${i}"><span class="ov"><b>${fmt(r.ts)}</b></span></button>`).reverse().join('')}</div>`:'<div class="empty">Még nincs sztorid.</div>'}`};
async function openHl(u,i){const h=S.pf[u]?.hl?.[i];if(!h)return;const list=(await Promise.all(h.ids.map(async id=>{try{const d=await getDoc(doc(db,'stories',id));return d.exists()?{id,...d.data()}:null}catch(e){return null}}))).filter(x=>x&&x.uid===u);
  if(!list.length)return say('Ez a kiemelés üres');S.story={list,i:0,hl:{u,i}};drawStory()}
async function setHl(l){await putPf({hl:l});if(PG.length)drawPg();else render()}
const myHl=()=>(S.pf[S.user.uid]?.hl||[]).map(h=>({n:h.n,ids:[...h.ids]}));

/* ── profil extrák ── */
function profExtra(uid,own){const p=S.pf[uid]||{},hl=p.hl||[],ls_=p.lists||[];
  return `<div class="bar">${own?ibtn('arch','archive','Sztori archívum')+ibtn('newlist','list','Új lista'):''}${ibtn('plink','share','Profil megosztása',`data-u="${E(uid)}"`)}</div>
${hl.length?`<div class="stories" style="margin-top:12px">${hl.map((h,i)=>`<button class="sb" data-a="hl" data-u="${E(uid)}" data-v="${i}"><span class="ring seen"><span class="ab" style="width:60px;height:60px;font-size:26px">★</span></span><span class="nm">${E(h.n)}</span></button>`).join('')}</div>`:''}
${ls_.length?`<div class="chips" style="margin-top:8px">${ls_.map((l,i)=>`<button class="chip" data-a="lst" data-u="${E(uid)}" data-v="${i}">📚 ${E(l.n)} (${l.items.length})</button>`).join('')}</div>`:''}`}
const listPg=(u,i)=>async()=>{await ensurePf([u]);const l=S.pf[u]?.lists?.[i],own=u===S.user.uid;if(!l)return '<div class="empty">A lista már nem létezik.</div>';
  return `<h2 style="margin:12px 0">${E(l.n)}</h2><p class="sub">${E(nameOf(u))} listája · ${l.items.length} cím</p>${l.items.map((m,n)=>`<div class="res">${poster(m)}<div style="flex:1" data-a="title" data-v="${E(key(m))}"><b>${E(m.t)}</b></div>${own?`<button class="del" data-a="lrm" data-u="${i}" data-v="${n}" aria-label="Törlés">✕</button>`:''}</div>`).join('')||'<div class="empty">Adj hozzá címeket a film oldalán.</div>'}${own?`<button class="cta alt" data-a="ldel" data-v="${i}">Lista törlése</button>`:''}`};
const myLists=()=>(S.pf[S.user.uid]?.lists||[]).map(l=>({n:l.n,items:[...l.items]}));
const pinSort=(l,pins=[])=>l.slice().sort((a,b)=>(pins.includes(b.id)?1:0)-(pins.includes(a.id)?1:0)||sec(b)-sec(a));
const postPg=id=>async()=>{if(!R(id)){const d=await getDoc(doc(db,'reviews',id));if(!d.exists())return '<div class="empty">Ezt a kritikát törölték.</div>';S.extra[id]={id,...d.data()}}await ensurePf([R(id).uid]);return `<div style="margin-top:12px">${post(R(id))}</div>`};
const closePg=async()=>{const ids=[...S.followers].filter(u=>!hidden(u));await ensurePf(ids);const cf=S.prof.cf||[];
  return `<h2 style="margin:12px 0">★ Közeli barátok</h2><p class="sub">A követőid közül választhatsz. Ők nem kapnak értesítést a listáról.</p>${ids.map(u=>`<div class="res">${AV(u,40)}<span style="flex:1">${E(nameOf(u))}</span><button class="chip ${cf.includes(u)?'on':''}" data-a="cf" data-u="${E(u)}">${cf.includes(u)?'✓ Közeli':'Hozzáadás'}</button></div>`).join('')||'<div class="empty">Még nincs követőd.</div>'}`};

/* ── kommentek: válasz, like, említés ── */
function cmHTML(c,sub){const l=S.cl[c.id]||[],on=l.includes(S.user.uid);
  return `<div class="res cm ${sub?'sub1':''}"><div style="flex:1"><b class="lnk" data-a="user" data-u="${E(c.uid)}">${E(c.a)}</b>${vb(c.uid)} ${rich(c.x)}<div class="cmeta"><button class="del" data-a="creply" data-id="${E(c.id)}">Válasz</button></div></div><button class="del ${on?'liked':''}" data-a="clike" data-id="${E(c.id)}" aria-label="Komment kedvelése">♥ ${l.length||''}</button>${c.uid===S.user.uid||c.author===S.user.uid||S.admin?`<button class="del" data-a="cdel" data-id="${E(c.id)}" aria-label="Törlés">✕</button>`:''}</div>`}
function thread(list){const ids=new Set(list.map(c=>c.id)),top=list.filter(c=>!c.re||!ids.has(c.re));return top.map(c=>cmHTML(c)+list.filter(x=>x.re===c.id).map(x=>cmHTML(x,true)).join('')).join('')}

/* ── élő kapcsolatok ── */
let beat;
function listenExtra(){const me=S.user.uid;
  sub(query(collection(db,'chats'),where('m','array-contains',me)),q=>{S.chats=q.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));ensurePf(S.chats.map(peer)).then(()=>{const el=$('inbox');if(el)el.innerHTML=inboxBody();paint()})},console.error);
  sub(query(collection(db,'cstories'),where('to','array-contains',me)),q=>{S.cfTo=q.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));cfMix()},console.error);
  sub(query(collection(db,'cstories'),where('uid','==',me)),q=>{S.cfMine=q.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})}));cfMix()},console.error);
  for(const c of ['reviews','comments'])sub(query(collection(db,c),where('m','array-contains',me)),q=>{note(c==='reviews'?'menr':'menc',q);paint()});
  const ping=()=>{if(!document.hidden&&!S.prof.hideOn)putPf({on:Date.now()}).catch(console.error)};clearInterval(beat);beat=setInterval(ping,12e4);ping()}
function cfMix(){S.cfSt=[...(S.cfTo||[]),...(S.cfMine||[])];mergeStories();redrawRow()}
function stopExtra(){clearInterval(beat);closeChat();S.chats=[];S.cfSt=[];S.cfTo=[];S.cfMine=[];S.pubSt=[];S.cl={}}
async function wipeExtra(uid){
  try{for(const c of (await getDocs(query(collection(db,'chats'),where('m','array-contains',uid)))).docs){for(const m of (await getDocs(query(collection(db,'chats',c.id,'msgs'),where('uid','==',uid)))).docs)await deleteDoc(m.ref);if(c.data().last)await updateDoc(c.ref,{last:'Törölt fiók',lb:uid})}}catch(e){console.error(e)}
  for(const c of ['cstories','clikes','votes'])for(const x of await rows(c,'uid',uid))await deleteDoc(doc(db,c,x.id)).catch(console.error)}

/* ── események ── */
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-a]');if(!b||!S.user)return;const a=b.dataset.a,v=b.dataset.v,id=b.dataset.id,u=b.dataset.u,P=S.prof,me=S.user.uid;
  try{
  if(a==='hash')return openPg(hashPg(v));
  if(a==='mention')return await openTag(v);
  if(a==='likers')return openPg(likersPg(id));
  if(a==='dm')return openPg(inboxPg);
  if(a==='newdm')return openPg(newDmPg);
  if(a==='chat'){if(u===me)return;if(PG.at(-1)?.chat===u)return;return openPg(chatPg(u))}
  if(a==='msend')return await msend();
  if(a==='mmenu'){if(e.target.closest('[data-a]')!==b)return;const m=CH?.msgs.find(x=>x.id===id);if(!m)return;
    return menu(`<div class="rx dk">${['❤️','😂','😮','😢','👍','🔥'].map(x=>mb('mrx',x,`data-id="${E(id)}" data-v="${x}"`)).join('')}</div>${mb('mre','↩ Válasz',`data-id="${E(id)}"`)}${m.x?mb('mcopy','Másolás',`data-id="${E(id)}"`):''}${m.uid===me?mb('mdel','Visszavonás',`data-id="${E(id)}"`):''}`)}
  if(a==='openshare'){if(id)return openPg(postPg(id));const k=v.match(/^(movie|tv)(\d+)$/);if(k)return openPg(titlePg(k[1],+k[2]));return}
  if(a==='mrx'){const m=CH.msgs.find(x=>x.id===id),rx={...m.rx};rx[me]===v?delete rx[me]:rx[me]=v;return await updateDoc(doc(db,'chats',CH.id,'msgs',id),{rx})}
  if(a==='mre'){const m=CH.msgs.find(x=>x.id===id);CH.reply=preview1(m);$('rpl').innerHTML=`<div class="meta">↩ ${E(CH.reply)} <button class="del" data-a="mnore">✕</button></div>`;return $('msgx').focus()}
  if(a==='mnore'){CH.reply=null;$('rpl').innerHTML='';return}
  if(a==='mcopy'){await navigator.clipboard.writeText(CH.msgs.find(x=>x.id===id).x);return say('Másolva')}
  if(a==='mdel'){const last=CH.msgs.at(-1).id===id;await deleteDoc(doc(db,'chats',CH.id,'msgs',id));if(last)await updateDoc(doc(db,'chats',CH.id),{last:'Visszavont üzenet'});return}
  if(a==='note'){const x=prompt('Jegyzet (24 óráig látszik a követőidnek, max. 60 karakter). Üresen hagyva törlöd.',noteOf(me));if(x===null)return;await putPf({note:x.trim()?{x:x.trim().slice(0,60),at:Date.now()}:null});const el=$('inbox');if(el)el.innerHTML=inboxBody();return}
  if(a==='sendpost'){const r=R(id);if(!r)return;return shareMenu({sh:{rid:r.id,tid:r.tid||0,mt:r.mt||'movie',t:r.t,p:r.p||'',g:r.g,sub:r.a+': '+stars(r.s)},url:location.origin+location.pathname+(r.tid?'#'+key(r):'')})}
  if(a==='sendtitle'){const c=CUR;return shareMenu({sh:{tid:c.tid,mt:c.mt,t:c.t,p:c.p,g:c.g,sub:c.y},url:location.origin+location.pathname+'#'+key(c)})}
  if(a==='sendshare'){const s=S.sharing;shut();await sendTo(u,{sh:s.sh});return say('Elküldve: '+nameOf(u))}
  if(a==='extshare'){const s=S.sharing;try{if(navigator.share)await navigator.share({title:s.sh.t,url:s.url});else{await navigator.clipboard.writeText(s.url);say('Link másolva')}}catch(x){if(x.name!=='AbortError')say('A megosztás nem sikerült')}return}
  if(a==='plink'){const url=location.origin+location.pathname+'#u='+encodeURIComponent(u);if(navigator.share)await navigator.share({title:nameOf(u)+' – Watchezz',url}).catch(()=>{});else{await navigator.clipboard.writeText(url);say('Link másolva')}return}
  /* sztorik */
  if(a==='stk'){keep();S.draft.stk=v;return render()}
  if(a==='aud'){keep();S.draft.close=v==='1';return render()}
  if(a==='sreply'){const r=S.story.list[S.story.i],i=$('srep'),x=i.value.trim();if(!x)return;i.value='';i.blur();await sendTo(r.uid,{x,st:r.t||r.x||'sztori'});return say('Válasz elküldve')}
  if(a==='answer'){const r=S.story.list[S.story.i];pause();const x=prompt(r.ask);resume();if(!x?.trim())return;await sendTo(r.uid,{x:x.trim().slice(0,500),st:'❓ '+r.ask});return say('Válasz elküldve')}
  if(a==='vote'){const r=S.story.list[S.story.i];if(r.uid===me)return;await setDoc(doc(db,'votes',r.id+'_'+me),{sid:r.id,uid:me,v:+v});return pollResults(r)}
  if(a==='hladd'){const r=S.story.list[S.story.i];pause();const l=myHl();return menu(`<h3>Kiemeléshez adás</h3>${l.map((h,i)=>mb('hlput',(h.ids.includes(r.id)?'✓ ':'')+E(h.n),`data-v="${i}" data-id="${E(r.id)}"`)).join('')}${mb('hlnew','＋ Új kiemelés',`data-id="${E(r.id)}"`)}`)}
  if(a==='hlnew'){const n=prompt('A kiemelés neve');if(!n?.trim())return;const l=myHl();if(l.length>=12)return say('Legfeljebb 12 kiemelés lehet');l.push({n:n.trim().slice(0,20),ids:[id]});await setHl(l);return say('Kiemelés létrehozva')}
  if(a==='hlput'){const l=myHl(),h=l[+v],i=h.ids.indexOf(id);i<0?h.ids.push(id):h.ids.splice(i,1);await setHl(l.filter(x=>x.ids.length));return say(i<0?'Hozzáadva':'Kivéve')}
  if(a==='hl')return await openHl(u,+v);
  if(a==='arch')return openPg(archivePg);
  if(a==='archopen'){S.story={list:S.arch,i:+v,hl:true};return drawStory()}
  if(a==='closef')return openPg(closePg);
  if(a==='cf'){const l=P.cf||(P.cf=[]),i=l.indexOf(u);i<0?l.push(u):l.splice(i,1);await saveProf();return drawPg()}
  /* listák, kitűzés, nem érdekel */
  if(a==='newlist'){const n=prompt('A lista neve');if(!n?.trim())return;const l=myLists();if(l.length>=10)return say('Legfeljebb 10 lista lehet');l.push({n:n.trim().slice(0,30),items:[]});await putPf({lists:l});render();return say('Lista létrehozva')}
  if(a==='tlist'){const c=CUR,l=myLists();return menu(`<h3>Listához adás</h3>${l.map((x,i)=>mb('lput',(x.items.some(m=>key(m)===key(c))?'✓ ':'')+E(x.n),`data-v="${i}"`)).join('')}${mb('lnew','＋ Új lista')}`)}
  if(a==='lnew'){const n=prompt('A lista neve');if(!n?.trim())return;const c=CUR,l=myLists();if(l.length>=10)return say('Legfeljebb 10 lista lehet');l.push({n:n.trim().slice(0,30),items:[{tid:c.tid,mt:c.mt,t:c.t,p:c.p,g:c.g}]});await putPf({lists:l});return say('Hozzáadva')}
  if(a==='lput'){const c=CUR,l=myLists(),it=l[+v].items,i=it.findIndex(m=>key(m)===key(c));if(i<0&&it.length>=50)return say('Egy listában legfeljebb 50 cím lehet');i<0?it.push({tid:c.tid,mt:c.mt,t:c.t,p:c.p,g:c.g}):it.splice(i,1);await putPf({lists:l});return say(i<0?'Hozzáadva':'Kivéve')}
  if(a==='lst')return openPg(listPg(u,+v));
  if(a==='lrm'){const l=myLists();l[+u].items.splice(+v,1);await putPf({lists:l});return drawPg()}
  if(a==='ldel'){if(!confirm('Törlöd a listát?'))return;const l=myLists();l.splice(+v,1);await putPf({lists:l});return goBack()}
  if(a==='pinme'){const l=P.pins||(P.pins=[]),i=l.indexOf(id);if(i<0&&l.length>=3)return say('Legfeljebb 3 kritikát tűzhetsz ki');i<0?l.push(id):l.splice(i,1);await saveProf();say(i<0?'Kitűzve a profilodra':'Kitűzés levéve');return render()}
  if(a==='hide'){(P.hid||(P.hid=[])).push(id);P.hid=P.hid.slice(-200);await saveProf();if(S.sheet&&HS.length)goBack();else{S.sheet=null;render()}return say('Ezt többet nem mutatjuk')}
  if(a==='unhide'){P.hid=[];await saveProf();render();return say('Az elrejtett kritikák újra látszanak')}
  if(a==='nolc'){P.nolc=v==='1';await saveProf();return render()}
  if(a==='hideon'){P.hideOn=v==='1';await saveProf();await putPf(P.hideOn?{on:0}:{on:Date.now()});return render()}
  if(a==='nophoto'){keep();S.draft.photos=[];return render()}
  if(a==='rmf'){if(!confirm('Eltávolítod a követőid közül?'))return;await deleteDoc(doc(db,'follows',u+'_'+me));S.followers.delete(u);if(P.cf?.includes(u)){P.cf=P.cf.filter(x=>x!==u);await saveProf()}return drawPg()}
  /* kommentek */
  if(a==='creply'){const c=S.cms.find(x=>x.id===id);S.re={id:c.re||c.id,uid:c.uid};const i=$('cmx'),tg=S.pf[c.uid]?.tag;i.placeholder='Válasz '+c.a+' kommentjére…';if(tg&&c.uid!==me)i.value=S.cmx='@'+tg+' ';i.focus();return}
  if(a==='clike'){const on=!(S.cl[id]||[]).includes(me),ref=doc(db,'clikes',id+'_'+me);return await(on?setDoc(ref,{cid:id,rid:S.sheet,uid:me}):deleteDoc(ref))}
  }catch(err){console.error(err);say(err.code==='permission-denied'?'Nincs engedély (frissítetted a Firestore szabályokat?)':'Hiba történt, próbáld újra')}
});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.isComposing)return;const b={msgx:'msend',srep:'sreply',cmx:'csend'}[e.target.id];if(b){e.preventDefault();document.querySelector(`[data-a=${b}]`)?.click()}});
