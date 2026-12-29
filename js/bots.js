/* Admin: AI fül – az AI-tartalom statisztikája és a botok irányítása, mobilra tervezve */
window.openBots=async A=>{
if(document.getElementById('botp'))return;
const el=document.createElement('div');el.id='botp';document.body.append(el);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let bots=null,view='stat',open=null,tab='prof',res=[],q='',posts=null,draft=null,fast={note:'',stars:0},msg='',err='',serr='',busy=false,stat=null,more=15;
const dirty=new Set(); // nem mentett profilmódosítások
const plan={films:[],bots:new Set(),note:'',stars:0,at:''};
const when=t=>new Date(t).toLocaleString('hu-HU',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const face=(b,n=52)=>b.photo?`<img class="x-av" style="width:${n}px;height:${n}px" src="${E(b.photo)}" alt="">`:`<i class="x-av" style="width:${n}px;height:${n}px">${E((b.name||'?')[0])}</i>`;
const btn=(k,t,c='',ex='')=>`<button class="${c}" data-k="${k}" ${ex} ${busy?'disabled':''}>${t}</button>`;
const local=t=>{if(!t)return'';const d=new Date(t);return new Date(t-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
/* csillagválasztó: nagy gombok legördülő helyett */
const starRow=(key,v,auto=true)=>`<div class="x-stars">${(auto?[0,1,2,3,4,5]:[1,2,3,4,5]).map(n=>btn(`st:${key}:${n}`,n?n+'★':'Auto',+v===n?'on':'',`aria-pressed="${+v===n}"`)).join('')}</div>`;
const field=(f,label,v,max)=>`<label>${label}<input data-f="${f}" value="${E(v)}" maxlength="${max}"></label>`;
const area=(f,label,v,max,rows=3)=>`<label>${label}<textarea data-f="${f}" rows="${rows}" maxlength="${max}">${E(v)}</textarea></label>`;
const sw=(f,label,sub,v)=>`<div class="tgl"><div><b>${label}</b><small>${sub}</small></div><button class="sw3 ${v?'on':''}" data-k="sw:${f}" role="switch" aria-checked="${!!v}" aria-label="${label}"></button></div>`;
const results=()=>res.map((m,n)=>{const listed=plan.films.some(f=>f.id===m.tid&&f.mt===m.mt),head=`${m.p?`<img src="${E(m.p.replace('/w500/','/w92/'))}" alt="">`:'<i></i>'}<span><b>${E(m.t)}</b><small>${E(m.y)}${m.mt==='tv'?' · sorozat':' · film'}</small></span>`;
  return view==='plan'?`<button class="x-film" data-k="pick:${n}">${head}<em>${listed?'✓':'+'}</em></button>`:`<div class="x-card"><div class="x-film">${head}</div><div class="x-row">${btn('go:'+n,'⚡ Írja meg','p')}${btn('pick:'+n,'+ Feladat')}${btn('try:'+n,'Előnézet')}</div></div>`}).join('');
const search=()=>`<input id="bq" type="search" enterkeyhint="search" placeholder="Film vagy sorozat keresése…" autocomplete="off" value="${E(q)}"><div id="br">${results()}</div>`;

/* ── áttekintés: csak AI-tartalom ── */
async function loadStat(){
  serr='';
  try{
    const prof=await list(query(collection(db,'profiles'),where('bot','==',true))),ids=prof.map(p=>p.id);
    const count=async(c,f)=>{if(!ids.length)return 0;try{return(await getCountFromServer(query(collection(db,c),where(f,'in',ids.slice(0,30))))).data().count}catch(e){console.warn(e);return'–'}};
    const [raw,n,likes,coms,fols]=await Promise.all([list(query(collection(db,'reviews'),orderBy('ts','desc'),limit(500))),count('reviews','uid'),count('likes','author'),count('comments','author'),count('follows','to')]);
    prof.forEach(p=>{const{id,...d}=p;S.pf[id]=d});
    stat={prof,posts:raw.filter(r=>r.bot),n,likes,coms,fols};
  }catch(e){console.error(e);serr='Az AI statisztika most nem tölthető be.'}
  draw()}
const statView=()=>{
  if(serr)return`<p class="x-err">${E(serr)}</p>${btn('reload','Újra','x-wide')}`;
  if(!stat)return'<p class="x-hint">Betöltés…</p>';
  const day=new Date().setHours(0,0,0,0),d7=[6,5,4,3,2,1,0].map(i=>{const a=new Date(day);a.setDate(a.getDate()-i);const b=new Date(a);b.setDate(b.getDate()+1);return{l:a.toLocaleDateString('hu-HU',{weekday:'short'}),n:stat.posts.filter(r=>sec(r)*1e3>=a&&sec(r)*1e3<b).length}}),max=Math.max(1,...d7.map(x=>x.n));
  const per=stat.prof.map(p=>({p,n:stat.posts.filter(r=>r.uid===p.id).length})).sort((a,b)=>b.n-a.n);
  return `<div class="x-tiles">${[[stat.n,'bejegyzés'],[stat.likes,'kedvelést kapott'],[stat.coms,'kommentet kapott'],[stat.fols,'követő']].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
<div class="x-card"><h4>AI-bejegyzések az elmúlt 7 napban</h4><div class="bars7">${d7.map(x=>`<div>${x.n}<i style="height:${x.n/max*75}%"></i>${x.l}</div>`).join('')}</div></div>
<h4>Profilok</h4>${per.map(({p,n})=>`<div class="x-card x-line">${face(p,40)}<span><b>${E(p.name||'?')}</b><small>${n} bejegyzés</small></span>${btn('badge:'+p.id,S.badges.has(p.id)?'✓ Pipás':'Pipa adása',S.badges.has(p.id)?'on':'')}</div>`).join('')||'<p class="x-hint">Még nincs AI-profil.</p>'}
<h4>Legutóbbi AI-bejegyzések</h4>${stat.posts.slice(0,more).map(r=>`<div class="x-card"><div class="x-line">${face(S.pf[r.uid]||{},36)}<span><b>${E(r.t)}</b><small>${E(S.pf[r.uid]?.name||r.a||'')} · ${fmt(r.ts)} · ${'★'.repeat(r.s|0)}</small></span></div><details><summary>Szöveg</summary><p>${E(r.x)}</p></details><div class="x-row">${btn('pin:'+r.id,r.pin?'Kiemelve':'Kiemelés',r.pin?'on':'')}${btn('spo:'+r.id,'Spoiler',r.spoil?'on':'')}${btn('sdel:'+r.id,'Törlés','d')}</div></div>`).join('')||'<p class="x-hint">Még nincs AI-bejegyzés.</p>'}${stat.posts.length>more?btn('more','Több mutatása','x-wide'):''}`};

/* ── botok listája és egy bot ── */
const listView=()=>bots.map((b,i)=>`<div class="x-card x-line x-bot"><button class="x-open" data-k="o:${i}">${face(b)}<span><b>${E(b.name)}</b><small>${b.queue.length?b.queue.length+' feladat vár':'nincs feladata'} · szigor ${b.strict}/5${dirty.has(i)?' · <u>nincs mentve</u>':''}${b.err?' · ⚠️ hiba':''}</small></span></button><button class="sw3 ${b.on?'on':''}" data-k="on:${i}" role="switch" aria-checked="${!!b.on}" aria-label="${E(b.name)} aktív" ${busy?'disabled':''}></button></div>`).join('')+btn('syncall','Mind a 10 profil létrehozása / frissítése','x-wide');
const draftBox=()=>draft?`<div class="x-card x-draft" id="draft"><h4>Előnézet: ${E(draft.t)} (${E(draft.y)})</h4>${starRow('draft',draft.s,false)}<textarea id="dx" rows="9" maxlength="1800">${E(draft.x)}</textarea>${sw('dsp','Spoileres','Elrejtve jelenik meg annak, aki nem látta',draft.spoil)}${draft.pics?.length?`<div class="x-shots">${draft.pics.map((u,n)=>`<button data-k="nopic:${n}" aria-label="Kép kivétele"><img src="${E(u)}" alt=""><i>✕</i></button>`).join('')}</div>`:''}<div class="x-row">${btn('pub','Közzététel','p')}${btn('retry','Újraírás')}${btn('nodraft','Elvetés','d')}</div></div>`:'';
const TABS={
prof:b=>`<div class="x-card">${field('name','Név',b.name,40)}${field('tag','Felhasználónév (@tag)',b.tag,20)}${area('bio','Bemutatkozás',b.bio,150,3)}${field('link','Link',b.link,200)}</div>
<div class="x-card"><h4>Profilkép</h4><div class="x-line">${face(b,72)}<label class="x-file">Kép választása<input type="file" accept="image/*" data-f="photo"></label>${b.photo?btn('nophoto','Törlés','d'):''}</div>
<h4>Borítókép</h4>${b.cover?`<img class="x-cover" src="${E(b.cover)}" alt="">`:''}<div class="x-line"><label class="x-file">Kép választása<input type="file" accept="image/*" data-f="cover"></label>${b.cover?btn('nocover','Törlés','d'):''}</div></div>`,
style:b=>`<div class="x-card">${sw('on','Aktív','Az időzítő dolgoztatja',b.on)}${sw('random','Magától is ír','Feladat nélkül is választ filmet',b.random)}<label>Két saját bejegyzés között legalább (óra)<input type="number" inputmode="numeric" min="0" max="720" data-f="every" value="${b.every}"></label></div>
<div class="x-card">${area('style','Hogyan fogalmazzon',b.style,800,6)}<label>Szigor: <b data-out="strict">${b.strict}</b> <small>1 megengedő, 5 nagyon kritikus</small><input type="range" min="1" max="5" data-f="strict" value="${b.strict}"></label>
<h4>Hossz</h4><div class="x-stars">${[[1,'Rövid'],[2,'Közepes'],[3,'Hosszú']].map(([v,t])=>btn('len:'+v,t,+b.len===v?'on':'')).join('')}</div>
${field('likes','Amit szeret',b.likes,200)}${field('avoid','Amit nem szeret',b.avoid,200)}${field('phrase','Saját szófordulat',b.phrase,120)}</div>`,
tasks:b=>`${draftBox()}<div class="x-card"><h4>Új kérés</h4>${search()}<input id="nn" maxlength="300" placeholder="Külön utasítás (nem kötelező)" value="${E(fast.note)}">${starRow('fast',fast.stars)}${btn('rnd','🎲 Írjon egy általa választott filmről','x-wide')}</div>
<h4>Várakozó feladatok (${b.queue.length})</h4>${b.queue.map((j,n)=>`<div class="x-card"><div class="x-line"><span><b>${n+1}. ${E(j.t)}</b><small>${j.at?'⏰ '+when(j.at):'amint sorra kerül'}</small></span>${btn('up:'+n,'↑','x-sq','aria-label="Feljebb"')}${btn('down:'+n,'↓','x-sq','aria-label="Lejjebb"')}${btn('rm:'+n,'✕','x-sq d','aria-label="Törlés"')}</div>
<details><summary>Beállítás</summary><input data-j="${n}" data-jf="note" placeholder="Külön utasítás" value="${E(j.note)}" maxlength="300">${starRow('job'+n,j.stars)}<label>Ne előbb, mint<input type="datetime-local" data-j="${n}" data-jf="at" value="${local(j.at)}"></label></details>
<div class="x-row">${btn('now:'+n,'Írja meg most','p')}${btn('see:'+n,'Előnézet')}</div></div>`).join('')||'<p class="x-hint">Nincs kiosztott feladat.</p>'}`,
posts:()=>posts===null?'<p class="x-hint">Betöltés…</p>':posts.map((p,n)=>`<div class="x-card"><div class="x-line"><span><b>${E(p.t)}</b><small>${p.ts?when(p.ts):''}${p.edited?' · szerkesztve':''} · ${'★'.repeat(p.s|0)}</small></span></div>
<details><summary>Szerkesztés</summary>${starRow('post'+n,p.s,false)}<textarea data-p="${n}" rows="8" maxlength="1800">${E(p.x)}</textarea>${sw('spoil'+n,'Spoiler','',p.spoil)}<div class="x-row">${btn('ed:'+n,'Mentés','p')}${btn('rw:'+n,'Újraíratás')}${btn('dp:'+n,'Törlés','d')}</div></details></div>`).join('')||'<p class="x-hint">Még nincs bejegyzése.</p>'};

/* ── közös kiosztás ── */
const planView=()=>`<div class="x-card"><h4>1. Mely filmek?</h4>${plan.films.length?`<div class="x-picked">${plan.films.map((m,n)=>btn('unpick:'+n,`${E(m.t)} ✕`,'on')).join('')}</div>`:''}${search()}</div>
<div class="x-card"><h4>2. Kik kapják? (${plan.bots.size})</h4>${btn('pall',plan.bots.size===bots.length?'Senki':'Mindenki','x-wide')}<div class="x-faces">${bots.map((b,i)=>`<button class="${plan.bots.has(i)?'on':''}" data-k="pb:${i}" aria-pressed="${plan.bots.has(i)}">${face(b,48)}<small>${E(b.name)}</small></button>`).join('')}</div></div>
<div class="x-card"><h4>3. Hogyan? <small>nem kötelező</small></h4><input id="pn" maxlength="300" placeholder="Külön utasítás" value="${E(plan.note)}">${starRow('plan',plan.stars)}<label>Ne előbb, mint<input type="datetime-local" id="pa" value="${E(plan.at)}"></label></div>`;

/* ── keret ── */
const NAV=[['stat','chart','Áttekintés'],['bots','people','Botok'],['plan','list','Kiosztás']];
let lastKey='';
const draw=()=>{
  const sc=el.querySelector('.x-body'),key=view+'|'+open+'|'+tab,y=key===lastKey&&sc?sc.scrollTop:0;lastKey=key;
  const b=open!==null&&bots?.[open];
  const need=()=>!bots?(err?'':'<p class="x-hint">Betöltés…</p>'):null;
  const body=b?(b.err?`<p class="x-err">Utolsó hiba: ${E(b.err)}</p>`:'')+TABS[tab](b):view==='stat'?statView():need()??(view==='plan'?planView():listView());
  const act=b&&(tab==='prof'||tab==='style')?`<div class="x-act">${btn('save',dirty.has(open)?'Mentés':'Mentve ✓','p')}</div>`:!b&&view==='plan'&&bots?`<div class="x-act">${btn('assign',`Kiosztás (${plan.films.length} film · ${plan.bots.size} bot)`,'p')}${btn('gonow','⚡ Most')}</div>`:'';
  el.innerHTML=`<header><button data-k="x" aria-label="${b?'Vissza':'Bezárás'}">${ico(b?'back':'close')}</button><b>${b?E(b.name):'AI'}</b></header>
${b?`<div class="seg x-tabs">${[['prof','Profil'],['style','Stílus'],['tasks','Feladatok'],['posts','Posztok']].map(([k,t])=>btn('t:'+k,t,tab===k?'on':'')).join('')}</div>`:''}
<div class="x-body">${err&&(view!=='stat'||b)?`<p class="x-err">${E(err)}</p>`:''}${body}</div>${msg?`<div class="x-msg" role="status">${E(msg)}</div>`:''}${act}
${b?'':`<div class="x-nv">${NAV.map(([k,i,t])=>`<button class="${view===k?'on':''}" data-k="v:${k}">${ico(i,view===k?'b':'l')}<span>${t}</span></button>`).join('')}</div>`}`;
  el.querySelector('.x-body').scrollTop=y};
let tm;const say=m=>{msg=m;draw();clearTimeout(tm);if(!busy)tm=setTimeout(()=>{msg='';el.querySelector('.x-msg')?.remove()},2600)};

const call=async body=>{const r=await A.call(body);
  if(r.bots)bots=r.bots;
  if(r.bot){const i=body.i;
    // a még nem mentett profilmódosításokat nem írjuk felül
    bots[i]=body.op==='save'||!dirty.has(i)?r.bot:{...bots[i],queue:r.bot.queue,err:r.bot.err,last:r.bot.last};
    if(body.op==='save')dirty.delete(i)}
  return r};
const task=async(fn,ok)=>{busy=true;err='';say('Dolgozom…');let done='';
  try{done=await fn()||ok||''}catch(x){err=x.message;done='⚠️ '+x.message}busy=false;say(done);stat=null;if(view==='stat'&&open===null)loadStat()};
const saveQueue=i=>task(()=>call({op:'queue',i,queue:bots[i].queue}).then(()=>''),'Feladatok mentve');
const loadPosts=async i=>{posts=null;draw();try{const r=await A.call({op:'posts',i});if(open===i)posts=r.posts}catch(x){posts=[];err=x.message}draw()};
const job=m=>({id:m.tid,mt:m.mt,t:m.t,note:'',stars:0,at:0});
const preview=(i,j)=>task(async()=>{draft={...(await call({op:'preview',i,job:j})).draft,job:j};return'Elkészült, még nincs közzétéve'}).then(()=>el.querySelector('#draft')?.scrollIntoView({block:'start'}));
// profilkép négyzetre vágva, borító arányosan; addig tömörít, amíg belefér
async function picture(file,w,h,max){
  const img=await createImageBitmap(file),k=Math.max(w/img.width,h/img.height),c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(img,(w-img.width*k)/2,(h-img.height*k)/2,img.width*k,img.height*k);
  for(let qu=.85;qu>.2;qu-=.1){const d=c.toDataURL('image/jpeg',qu);if(d.length<=max)return d}
  throw Error('Túl nagy kép, válassz másikat')}
const touch=()=>{dirty.add(open);const s=el.querySelector('.x-act [data-k=save]');if(s)s.textContent='Mentés'};

el.oninput=async e=>{const t=e.target,d=t.dataset;
  if(t.id==='bq'){q=t.value;const v=q,r=v.trim()?await A.search(v).catch(()=>[]):[];if(v===q){res=r;const box=el.querySelector('#br');if(box)box.innerHTML=results()}return}
  if(t.id==='nn')fast.note=t.value;
  if(t.id==='pn')plan.note=t.value;
  if(t.id==='pa')plan.at=t.value;
  if(draft&&t.id==='dx')draft.x=t.value;
  if(d.p!==undefined)posts[+d.p].x=t.value;
  if(d.jf==='note')bots[open].queue[+d.j].note=t.value;
  if(d.f&&t.type!=='file'){bots[open][d.f]=['strict','every'].includes(d.f)?+t.value:t.value;touch();
    const out=el.querySelector(`[data-out="${d.f}"]`);if(out)out.textContent=t.value}};
el.onchange=async e=>{const t=e.target,d=t.dataset;
  if(d.jf){bots[open].queue[+d.j][d.jf]=d.jf==='at'?(t.value?new Date(t.value).getTime():0):t.value;saveQueue(open)}
  if(t.type==='file'&&t.files[0]){const i=open;try{bots[i][d.f]=d.f==='photo'?await picture(t.files[0],400,400,200000):await picture(t.files[0],1100,440,300000);dirty.add(i)}catch(x){err=x.message}draw()}};
el.onclick=async e=>{e.stopPropagation();const b=e.target.closest('[data-k]');if(!b||(busy&&b.dataset.k!=='x'))return;
  const[k,v,w]=b.dataset.k.split(':'),n=+v,i=open,clear=()=>{res=[];q='';draft=null;err=''};
  if(k==='x'){if(open!==null){open=null;clear();return draw()}
    if(dirty.size&&!confirm('Van nem mentett módosítás. Bezárod?'))return;el.remove();return A.closed?.()}
  if(k==='v'){view=v;clear();draw();if(v==='stat'&&!stat)loadStat();return}
  if(k==='reload'){serr='';draw();return loadStat()}
  if(k==='more')more+=15;
  if(k==='badge'){const on=!S.badges.has(v);try{await(on?setDoc(doc(db,'badges',v),{v:true,at:Date.now()}):deleteDoc(doc(db,'badges',v)));on?S.badges.add(v):S.badges.delete(v);return say(on?'Kék pipa megadva':'Kék pipa elvéve')}catch(x){return say('Nem sikerült')}}
  if(k==='pin'||k==='spo'||k==='sdel'){const r=stat.posts.find(x=>x.id===v);
    try{
      if(k==='sdel'){if(!confirm(`Törlöd ezt a bejegyzést: ${r.t}?`))return;await dropLikes(v);for(const x of await rows('reposts','rid',v))await deleteDoc(doc(db,'reposts',x.id)).catch(console.error);
        await deleteDoc(doc(db,'reviews',v));stat.posts=stat.posts.filter(x=>x!==r);if(typeof stat.n==='number')stat.n--;S.reviews=S.reviews.filter(x=>x.id!==v);delete S.extra[v];return say('Törölve')}
      const f=k==='pin'?'pin':'spoil',val=!r[f];await updateDoc(doc(db,'reviews',v),{[f]:val});r[f]=val;const live=S.reviews.find(x=>x.id===v);if(live)live[f]=val;return draw()
    }catch(x){console.error(x);return say('Nem sikerült')}}
  if(k==='o'){open=n;tab='prof';clear();posts=null}
  if(k==='t'){tab=v;clear();if(v==='posts')return loadPosts(i)}
  if(k==='on'){const bt={...bots[n],on:!bots[n].on};return task(()=>call({op:'save',i:n,bot:bt}).then(()=>''),bt.on?'Bekapcsolva':'Szüneteltetve')}
  if(k==='sw'){if(v==='dsp')draft.spoil=!draft.spoil;else if(v.startsWith('spoil')){const p=posts[+v.slice(5)];p.spoil=!p.spoil}else{bots[i][v]=!bots[i][v];dirty.add(i)}
    b.classList.toggle('on');b.setAttribute('aria-checked',b.classList.contains('on'));const s=el.querySelector('.x-act [data-k=save]');if(s&&dirty.has(i))s.textContent='Mentés';return}
  if(k==='st'){const val=+w,mark=()=>b.parentNode.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});mark();
    if(v==='draft')draft.s=val;else if(v==='fast')fast.stars=val;else if(v==='plan')plan.stars=val;
    else if(v.startsWith('post'))posts[+v.slice(4)].s=val;else if(v.startsWith('job')){bots[i].queue[+v.slice(3)].stars=val;return saveQueue(i)}
    return}
  if(k==='len'){bots[i].len=n;dirty.add(i)}
  if(k==='nophoto'){bots[i].photo='';dirty.add(i)}
  if(k==='nocover'){bots[i].cover='';dirty.add(i)}
  if(k==='save')return task(()=>call({op:'save',i,bot:bots[i]}).then(()=>''),'Mentve');
  if(k==='syncall')return task(async()=>{for(let x=0;x<bots.length;x++){say(`Profilok… ${x+1}/${bots.length}`);await call({op:'sync',i:x})}},'Mind a 10 profil kész');
  if(k==='pick'){if(view==='plan'&&open===null){const at=plan.films.findIndex(f=>f.id===res[n].tid&&f.mt===res[n].mt);at<0?plan.films.push(job(res[n])):plan.films.splice(at,1)}
    else{const j={...job(res[n]),note:fast.note,stars:fast.stars};clear();return task(()=>call({op:'task',i,jobs:[j]}).then(()=>''),'Feladat hozzáadva')}}
  if(k==='go'){const j={...job(res[n]),note:fast.note,stars:fast.stars};
    return task(async()=>{const r=await call({op:'run',i,job:j});clear();fast.note='';fast.stars=0;posts=null;return r.ok})}
  if(k==='gonow'){if(!plan.films.length||!plan.bots.size)return say('Válassz legalább egy filmet és egy botot');
    const total=plan.films.length*plan.bots.size;if(!confirm(`${total} kritika jelenik meg most azonnal. Mehet?`))return;
    return task(async()=>{let ok=0,x=0;const bad=[];for(const b of [...plan.bots])for(const f of plan.films){say(`Írják… ${++x}/${total}`);
        try{await call({op:'run',i:b,job:{...f,note:plan.note,stars:plan.stars}});ok++}catch(e){bad.push(`${bots[b].name} – ${f.t}: ${e.message}`)}}
      if(bad.length)err=bad.join(' · ');else{plan.films=[];plan.note='';plan.stars=0}return`${ok}/${total} kritika kész`})}
  if(k==='try')return preview(i,{...job(res[n]),note:fast.note,stars:fast.stars});
  if(k==='unpick')plan.films.splice(n,1);
  if(k==='pb')plan.bots.has(n)?plan.bots.delete(n):plan.bots.add(n);
  if(k==='pall')plan.bots=new Set(plan.bots.size===bots.length?[]:bots.map((_,x)=>x));
  if(k==='assign'){if(!plan.films.length||!plan.bots.size)return say('Válassz legalább egy filmet és egy botot');
    const at=plan.at?new Date(plan.at).getTime():0,jobs=plan.films.map(f=>({...f,note:plan.note,stars:plan.stars,at}));
    return task(async()=>{const c=plan.bots.size;for(const x of [...plan.bots])await call({op:'task',i:x,jobs});plan.films=[];plan.note='';plan.stars=0;plan.at='';return`Kiosztva ${c} botnak`})}
  if(k==='rm'){bots[i].queue.splice(n,1);return saveQueue(i)}
  if(k==='up'||k==='down'){const a=bots[i].queue,m=n+(k==='up'?-1:1);if(a[m]){[a[n],a[m]]=[a[m],a[n]];return saveQueue(i)}return}
  if(k==='now')return task(async()=>(await call({op:'run',i,job:bots[i].queue[n]})).ok);
  if(k==='rnd')return task(async()=>(await call({op:'run',i,job:{id:0}})).ok);
  if(k==='see')return preview(i,bots[i].queue[n]);
  if(k==='retry')return preview(i,draft.job);
  if(k==='nodraft')draft=null;
  if(k==='nopic')draft.pics.splice(n,1);
  if(k==='pub')return task(async()=>{const r=await call({op:'publish',i,draft});draft=null;return r.ok});
  if(k==='ed'){const p=posts[n];return task(async()=>(await call({op:'edit',i,id:p.id,x:p.x,s:p.s,spoil:p.spoil})).ok)}
  if(k==='rw'){const p=posts[n];return task(async()=>{const r=await call({op:'preview',i,job:{id:p.tid,mt:p.mt,t:p.t,stars:p.s}});p.x=r.draft.x;p.spoil=r.draft.spoil;return'Új szöveg a mezőben, a Mentéssel kerül ki'})}
  if(k==='dp'){const p=posts[n];if(!confirm(`Törlöd ezt a kritikát: ${p.t}?`))return;return task(async()=>{const r=await call({op:'del',i,id:p.id});posts=posts.filter(x=>x!==p);return r.ok})}
  draw()};
draw();loadStat();
if(A.worker){try{await call({op:'list'})}catch(x){err=x.message}}else err='A botok irányításához írd be a Worker címét a config.js BOTS mezőjébe.';
draw()};
document.head.insertAdjacentHTML('beforeend',`<style>#botp{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);padding-top:env(safe-area-inset-top,0px)}
#botp>*{width:100%;max-width:640px;margin-left:auto;margin-right:auto;box-sizing:border-box}
#botp header{display:flex;align-items:center;gap:10px;padding:8px 12px}#botp header b{font:800 22px 'Bricolage Grotesque',sans-serif;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#botp header button:not(.sw3){width:44px;height:44px;flex:none;display:grid;place-items:center;padding:0}#botp header .ix{width:22px;height:22px}
#botp .x-body{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 12px 24px}
#botp button:not(.sw3){font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:14px;min-height:44px;padding:8px 12px}
#botp button.on:not(.sw3){background:var(--ac);border-color:var(--ac);color:#fff}
#botp button.p{background:var(--ac);border-color:var(--ac);color:#fff;font-weight:700}#botp button.d{color:#e5484d}#botp button:disabled{opacity:.5}
#botp .sw3{min-height:0;padding:0;flex:none}
#botp input:not([type=range]),#botp textarea{width:100%;box-sizing:border-box;margin:4px 0 8px;min-height:46px}#botp input[type=range]{width:100%;min-height:40px}
#botp label{margin:8px 0}#botp h4{margin:14px 0 8px;font-size:15px}#botp .x-card h4:first-child{margin-top:0}#botp small{color:var(--mut);font-weight:400}
#botp .x-card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:12px;margin-bottom:10px}#botp .x-card button:not(.p):not(.on):not(.sw3){background:var(--bg)}
#botp .x-line{display:flex;align-items:center;gap:10px}#botp .x-line>span{flex:1;min-width:0}#botp .x-line small{display:block}#botp .x-line b{display:block;overflow:hidden;text-overflow:ellipsis}
#botp .x-av{flex:none;border-radius:50%;object-fit:cover;display:grid;place-items:center;font-style:normal;font-weight:800;background:var(--bg);border:1px solid var(--line);box-sizing:border-box}
#botp .x-bot .x-open{flex:1;min-width:0;display:flex;align-items:center;gap:12px;text-align:left;border:0;background:none;padding:0}#botp .x-open span{min-width:0}#botp .x-open b,#botp .x-open small{display:block}
#botp .x-row{display:flex;gap:8px;margin-top:8px}#botp .x-row>button{flex:1;min-width:0;padding:8px 6px}
#botp button.x-sq{width:44px;padding:0;flex:none}#botp .x-wide{display:block;width:100%;margin:8px 0}
#botp .x-stars,#botp .x-picked{display:flex;gap:6px;margin:4px 0 10px}#botp .x-stars button{flex:1;padding:6px 0;min-width:0}#botp .x-picked{flex-wrap:wrap}
#botp .x-film{display:flex;align-items:center;gap:10px;width:100%;text-align:left;margin-bottom:6px}#botp .x-film img,#botp .x-film>i{width:42px;height:63px;border-radius:8px;object-fit:cover;flex:none;background:var(--line)}#botp .x-film span{flex:1;min-width:0}#botp .x-film b,#botp .x-film small{display:block}#botp .x-film em{font-style:normal;font-size:22px;width:28px;text-align:center}#botp #br .x-card .x-film{margin:0}
#botp .x-faces{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}#botp .x-faces button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px}#botp .x-faces button .x-av{color:var(--ink)}#botp .x-faces button small{color:inherit;font-size:12px;line-height:1.2}
#botp .x-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}#botp .x-tiles div{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:14px;display:flex;flex-direction:column}#botp .x-tiles b{font-size:26px}#botp .x-tiles span{font-size:13px;color:var(--mut)}
#botp details summary{padding:10px 0;cursor:pointer;color:var(--ac);font-weight:600}#botp details p{margin:0 0 8px;white-space:pre-wrap}
#botp .x-file{position:relative;flex:1;margin:0;text-align:center;border:1px dashed var(--line);border-radius:14px;padding:11px;font-weight:600}#botp .x-file input{position:absolute;inset:0;opacity:0;min-height:0;margin:0}
#botp .x-cover{width:100%;border-radius:14px;display:block;margin-bottom:8px}
#botp .x-shots{display:flex;gap:6px;overflow-x:auto;margin-bottom:8px}#botp .x-shots button{flex:none;position:relative;padding:0;overflow:hidden}#botp .x-shots img{display:block;width:120px;height:74px;object-fit:cover}#botp .x-shots i{position:absolute;right:6px;top:4px;font-style:normal;color:#fff;text-shadow:0 0 4px #000}
#botp .x-tabs{width:calc(100% - 24px);max-width:616px;margin-bottom:8px;flex:none}#botp .x-tabs button{border:0;background:none;border-radius:99px;font-size:14px;padding:6px 2px;min-height:40px}
#botp .x-act{display:flex;gap:8px;padding:8px 12px;border-top:1px solid var(--line);flex:none}#botp .x-act button{flex:1}#botp .x-act button+button{flex:none}
#botp .x-nv{display:flex;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);flex:none}
#botp .x-nv button:not(.sw3){flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;border:0;background:none;font-size:12px;color:var(--mut)}#botp .x-nv button.on:not(.sw3){background:none;color:var(--ac);font-weight:700}#botp .x-nv .ix{width:24px;height:24px}
#botp .x-act:last-child{padding-bottom:calc(8px + env(safe-area-inset-bottom,0px))}
#botp .x-err{color:#e5484d}#botp .x-hint{color:var(--mut);text-align:center;padding:16px 0}
#botp .x-msg{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(130px + env(safe-area-inset-bottom,0px));background:var(--ink);color:var(--bg);padding:10px 18px;border-radius:99px;max-width:88%;width:max-content;text-align:center;z-index:2;pointer-events:none}</style>`);
