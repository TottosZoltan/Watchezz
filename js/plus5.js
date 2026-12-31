/* plus5.js: Extrák 2. adag – alkotók, streaming, részpontok, jóslat, játékok, ranglista, offline, gyors hozzáadás */
{
const {V4,MENU,act,b,page,wait,many,det,parts,X,sv,titleBtn,bars,redo,day,boxes}=window.X4;
MENU['Követés']=['Követett alkotók','Előfizetéseim','Offline lista'];
MENU['Játék'].push('Emojikvíz','Színészlánc','Kritika-párbaj','Heti ranglista','Jóslataim');
const today=()=>new Date().toLocaleDateString('sv');
const wlAll=()=>Object.entries(S.prof.wl||{});
const wants=()=>wlAll().filter(([,w])=>w.st==='want');
const mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);

/* ── követett alkotók ── */
const credits=async id=>{const c=(await api(`person/${+id}/combined_credits`));return[...c.cast,...c.crew.filter(x=>x.job==='Director')]};
async function upcoming(){const out=new Map();await many(X().people?Object.entries(X().people).filter(([,n])=>n):[],async([id,name])=>{
  for(const m of await credits(id)){const d=m.release_date||m.first_air_date;if(d>=today())out.set(m.media_type+m.id,{k:m.media_type+m.id,t:m.title||m.name,d,name})}});
  return[...out.values()].sort((a,c)=>a.d.localeCompare(c.d))}
V4['Követett alkotók']=async t=>{wait(t);const l=await upcoming(),p=Object.entries(X().people||{}).filter(([,n])=>n);
  page(t,`<input id="x5q" placeholder="Színész vagy rendező neve" maxlength="60">${b('pfind','Keresés','','cta')}<div id="x5r"></div>
<h3>Akiket követsz</h3>${p.map(([id,n])=>b('punfollow',E(n)+' ✕',id)).join('')||'<p class="meta">Még senkit.</p>'}<h3>Közelgő megjelenések</h3>${l.map(x=>`<div class="res">${b('title',E(x.t),x.k,'ghost')} <small>${day(x.d)} · ${E(x.name)}</small></div>`).join('')||'<p class="meta">Nincs bejelentett dátum.</p>'}`)};
let people=[];
act.pfind=async()=>{const q=$('x5q').value.trim();if(!q)return;people=(await api('search/person','&query='+encodeURIComponent(q))).results.slice(0,6);
  $('x5r').innerHTML=people.map((p,i)=>b('pfollow','+ '+E(p.name),i)).join('')||'<p class="meta">Nincs találat.</p>'};
act.pfollow=async i=>{const p=people[i];(X().people||(X().people={}))[p.id]=p.name;await sv();await V4['Követett alkotók']('Követett alkotók')};
act.punfollow=async id=>{X().people[id]='';await sv();await V4['Követett alkotók']('Követett alkotók')};

/* ── előfizetések és streaming-figyelő ── */
const flat=async k=>{const{mt,id}=parts(k);return((await api(`${mt}/${id}/watch/providers`)).results?.HU?.flatrate||[])};
const mine=()=>new Set((X().subs||[]).map(Number));
const available=async()=>(await many(wants().slice(0,60),([k])=>flat(k))).map(([e,p])=>[e,p.filter(x=>mine().has(x.provider_id))]).filter(([,p])=>p.length);
let prov=[];
V4['Előfizetéseim']=async t=>{wait(t);if(!prov.length)prov=(await api('watch/providers/movie','&watch_region=HU')).results.sort((a,c)=>(a.display_priority??99)-(c.display_priority??99)).slice(0,20);
  const l=mine().size?await available():[];
  page(t,`<div>${prov.map(p=>b('sub',(mine().has(p.provider_id)?'✓ ':'')+E(p.provider_name),p.provider_id)).join('')}</div><h3>Ezt most megnézheted</h3>${l.map(([e,p])=>titleBtn(e,E(p.map(x=>x.provider_name).join(', ')))).join('')||`<p class="meta">${mine().size?'A „Megnézném” listádról most egy sincs náluk.':'Jelöld be, mire fizetsz elő.'}</p>`}`)};
act.sub=async id=>{const s=mine(),n=+id;s.has(n)?s.delete(n):s.add(n);X().subs=[...s];await sv();await V4['Előfizetéseim']('Előfizetéseim')};
/* naponta egyszer, az app megnyitásakor (nem push) */
async function watch(){const flag='wzw'+S.user.uid;if(ls(flag,'')===today())return;put(flag,today());const msg=[];let dirty=false;
  if(mine().size){const seen=X().avail||(X().avail={});for(const[[k,w]]of await available())if(!seen[k]){seen[k]=1;dirty=true;msg.push('📺 '+w.t)}}
  const told=X().told||(X().told={});for(const x of await upcoming())if(!told[x.k]&&Date.parse(x.d)-Date.now()<30*864e5){told[x.k]=1;dirty=true;msg.push('🎬 '+x.t)}
  if(msg.length){say('Újdonság: '+msg.slice(0,4).join(', '));await sv()}}

/* ── adatlap: részpontok, kedvenc jelenet, jóslat ── */
const PARTS={s:'Történet',a:'Színészek',v:'Látvány',z:'Zene'};
boxes.push(k=>{const p=X().part?.[k]||{},g=X().guess?.[k],w=S.prof.wl?.[k],own=S.reviews.find(r=>r.uid===S.user.uid&&r.tid&&key(r)===k&&r.s);
  const opts=(n,v)=>`<option value="">–</option>${Array.from({length:n},(_,i)=>`<option ${+v===i+1?'selected':''}>${i+1}</option>`).join('')}`;
  return `<h3>Részpontok <small class="meta">(csak te látod)</small></h3><div class="x5parts">${Object.entries(PARTS).map(([i,n])=>`<label>${n}<select data-x5="${i}" data-k="${k}">${opts(10,p[i])}</select></label>`).join('')}</div>
<input id="x5f" maxlength="120" placeholder="Kedvenc jelenet vagy karakter" value="${E(X().fav?.[k]||'')}">${b('fav','Mentés',k)}
${g?`<p>🔮 Jóslatod: ${+g} ★${own?` · végül: ${+own.s} ★`:''}</p>`:w?.st==='seen'?'':`<div><select id="x5g" aria-label="Hány csillagot adsz majd?">${opts(5)}</select>${b('guess','🔮 Megjósolom',k)}</div>`}`});
addEventListener('change',e=>{const s=e.target.closest('[data-x5]');if(!s)return;const o=X().part||(X().part={});(o[s.dataset.k]||={})[s.dataset.x5]=+s.value||0;sv()});
act.fav=async k=>{(X().fav||(X().fav={}))[k]=$('x5f').value.trim();await sv();say('Mentve')};
act.guess=async k=>{const n=+$('x5g').value;if(!n)return say('Válassz csillagot');(X().guess||(X().guess={}))[k]=n;redo();await sv()};
V4['Jóslataim']=async t=>{wait(t);const r=await many(Object.entries(X().guess||{}),([k])=>det(k));
  page(t,r.map(([[k,g],d])=>{const own=S.reviews.find(x=>x.uid===S.user.uid&&x.tid&&key(x)===k&&x.s);return `<div class="res">${b('title',E(d.title||d.name),k,'ghost')} <small>jóslat: ${+g} ★${own?` · tény: ${+own.s} ★ ${Math.abs(own.s-g)<=.5?'🎯':''}`:''}</small></div>`}).join('')||'<p class="meta">Egy még nem látott cím adatlapján tudsz jósolni.</p>')};

/* ── játékok ── */
const EMOJI=[['🚢🧊💔','Titanic'],['🦖🏝️🚙','Jurassic Park'],['🧙‍♂️💍🌋','A Gyűrűk Ura'],['🦁👑🌅','Az oroszlánkirály'],['👻🚫🔫','Szellemirtók'],['🦈🏖️⛵','A cápa'],['🤖❤️🌱','WALL-E'],['🐠🔍🌊','Némó nyomában'],['💊🕶️💻','Mátrix'],['🌀💤🏙️','Eredet'],['🚀🌽⏳','Csillagok között'],['🏠🎈👴','Fel!'],['🐀👨‍🍳🥘','L’ecsó'],['🥊🏃🔔','Rocky'],['⚡👓🚂','Harry Potter'],['🚗⚡🕰️','Vissza a jövőbe'],['🕷️🏙️🕸️','Pókember'],['👽🚲🌕','E. T.']];
let eq,score=0;
V4['Emojikvíz']=t=>{eq=mix(EMOJI)[0];const o=mix([eq,...mix(EMOJI.filter(x=>x!==eq)).slice(0,3)]);page(t,`<p class="x4big">${eq[0]}</p><p class="meta">Sorozat: ${score}</p>${o.map(x=>b('emo',E(x[1]),x[1],'cta alt')).join('')}`)};
act.emo=v=>{const ok=v===eq[1];score=ok?score+1:0;say(ok?'Talált! 🎉':'Nem, ez volt: '+eq[1]);V4['Emojikvíz']('Emojikvíz')};
let ch;
V4['Színészlánc']=async t=>{wait(t);const l=mix((await api('person/popular')).results.filter(p=>p.known_for_department==='Acting'));
  if(l.length<2)return page(t,'<p class="meta">Most nem érhető el.</p>');ch={at:l[0],to:l[1],steps:0,path:[l[0].name]};await actorStep()};
const head=()=>`<p>Juss el innen: <b>${E(ch.at.name)}</b><br>ide: <b>${E(ch.to.name)}</b></p><p class="meta">${ch.steps} film eddig</p>`;
async function actorStep(){wait('Színészlánc');ch.list=(await credits(ch.at.id)).filter(m=>m.media_type==='movie').sort((a,c)=>c.popularity-a.popularity).slice(0,12);
  page('Színészlánc',head()+'<h3>Válassz filmet</h3>'+ch.list.map((m,i)=>b('cfilm',E(m.title),i)).join(''))}
act.cfilm=async i=>{const m=ch.list[i];wait('Színészlánc');ch.cast=(await api(`movie/${+m.id}/credits`)).cast.filter(p=>p.id!==ch.at.id).slice(0,30);
  const goal=ch.cast.find(p=>p.id===ch.to.id);if(!goal)ch.cast=ch.cast.slice(0,15);ch.film=m.title;
  page('Színészlánc',head()+`<h3>${E(m.title)} szereplői</h3>`+ch.cast.map((p,n)=>b('cactor',E(p.name),n)).join(''))};
act.cactor=async i=>{const p=ch.cast[i];ch.steps++;ch.path.push(ch.film,p.name);ch.at=p;
  if(p.id===ch.to.id)return page('Színészlánc',`<p class="x4big">Sikerült! 🎉</p><p>${ch.steps} filmen át: ${ch.path.map(E).join(' → ')}</p>${b('go','Új játék','Színészlánc','cta')}`);await actorStep()};
V4['Kritika-párbaj']=t=>{const by={};for(const r of S.reviews)if(r.tid&&r.s&&r.x&&!r.spoil&&!r.bot&&!hidden(r.uid))(by[key(r)]||=[]).push(r);
  const l=Object.values(by).map(a=>a.sort((x,y)=>x.s-y.s)).filter(a=>a.length>1&&a.at(-1).s-a[0].s>=2);
  if(!l.length)return page(t,'<p class="meta">Most nincs két nagyon eltérő vélemény ugyanarról a címről.</p>');
  const a=mix(l)[0];page(t,`<h3>${E(a[0].t)}</h3><p class="meta">Melyikkel értesz egyet?</p>${[a[0],a.at(-1)].map(r=>`<button class="box x5d" data-x4="side" data-v="${E(r.a)}"><b>${E(r.a)}</b> · ${+r.s} ★<br>${E(r.x.slice(0,300))}</button>`).join('')}`)};
act.side=v=>{say('Te '+v+' oldalán állsz');V4['Kritika-párbaj']('Kritika-párbaj')};
V4['Heti ranglista']=async t=>{const who=new Set([S.user.uid,...S.following].filter(u=>!hidden(u))),n={};await ensurePf([...who]);
  for(const r of S.reviews)if(who.has(r.uid)&&Date.now()/1000-sec(r)<604800)n[r.uid]=(n[r.uid]||0)+1;
  page(t,`<p class="meta">Kritikák az elmúlt 7 napban, te és akiket követsz.</p>${bars(Object.entries(n).sort((a,c)=>c[1]-a[1]).slice(0,15).map(([u,c],i)=>[`${i+1}. ${S.pf[u]?.name||'?'}`,c]))}`)};

/* ── offline lista ── */
V4['Offline lista']=t=>page(t,`${b('off','Borítók mentése offline-ra','','cta')}${wants().map(([k,w])=>`<div class="res">${poster(w)}<div>${b('title',E(w.t),k,'ghost')}<br><small>${E(w.y)}</small></div></div>`).join('')||'<p class="meta">A „Megnézném” listád üres.</p>'}`);
act.off=async()=>{const c=await caches.open('wz-off');let n=0;say('Mentés…');
  await many(wants().filter(([,w])=>/^https:\/\/image\.tmdb\.org\//.test(w.p)).slice(0,200),async([,w])=>{await c.put(w.p,await fetch(w.p,{mode:'no-cors'}));n++});say(n+' borító elmentve')};

/* ── gyors hozzáadás: hosszú nyomás egy címen ── */
let timer,held,from;
const cancel=()=>clearTimeout(timer);
addEventListener('pointerdown',e=>{held=false;const t=e.target.closest('[data-a="title"][data-v]');if(!t||!inApp())return;from=[e.clientX,e.clientY];const k=t.dataset.v;
  timer=setTimeout(async()=>{held=true;try{const w=S.prof.wl||(S.prof.wl={});if(w[k])return say('Már a listádon van');const{mt}=parts(k),m=item(await det(k),mt);
    w[k]={...m,mt,st:'want',d:Date.now()};await saveWl();say(`Hozzáadva: ${m.t}`)}catch(x){console.error(x);say('Nem sikerült hozzáadni')}},600)},true);
addEventListener('pointerup',cancel,true);addEventListener('pointercancel',cancel,true);addEventListener('scroll',cancel,true);
addEventListener('pointermove',e=>{if(from&&Math.hypot(e.clientX-from[0],e.clientY-from[1])>10)cancel()},true);
addEventListener('click',e=>{if(held){held=false;e.stopPropagation();e.preventDefault()}},true);
addEventListener('contextmenu',e=>{if(e.target.closest('[data-a="title"][data-v]'))e.preventDefault()});

const start=setInterval(()=>{if(!S.ready||!S.user||!inApp())return;clearInterval(start);watch().catch(console.error)},3000);
}
