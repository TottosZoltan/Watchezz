/* Admin: AI botok irányítása */
window.openBots=async A=>{
if(document.getElementById('botp'))return;
const el=document.createElement('div');el.id='botp';document.body.append(el);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
let bots=null,view='bots',open=-1,tab='prof',res=[],q='',posts=null,draft=null,fast={note:'',stars:0},msg='',err='',busy=false;
const dirty=new Set(); // nem mentett profilmódosítások
const plan={films:[],bots:new Set(),note:'',stars:0,at:''};
const when=t=>new Date(t).toLocaleString('hu-HU',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
const face=b=>b.photo?`<img src="${E(b.photo)}" alt="">`:`<i>🤖</i>`;
const opt=(list,v)=>list.map(([k,t])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${t}</option>`).join('');
const STARS=[[0,'A bot dönti el'],[1,'★'],[2,'★★'],[3,'★★★'],[4,'★★★★'],[5,'★★★★★']];
const field=(f,label,v,max)=>`<label>${label}<input data-f="${f}" value="${E(v)}" maxlength="${max}"></label>`;
const area=(f,label,v,max,rows=3)=>`<label>${label}<textarea data-f="${f}" rows="${rows}" maxlength="${max}">${E(v)}</textarea></label>`;
const check=(f,label,v)=>`<label class="ck"><input type="checkbox" data-f="${f}" ${v?'checked':''}> ${label}</label>`;
const btn=(k,t,c='')=>`<button class="${c}" data-k="${k}" ${busy?'disabled':''}>${t}</button>`;
const search=()=>`<input id="bq" placeholder="Film vagy sorozat keresése…" value="${E(q)}"><div id="br">${results()}</div>`;
const results=()=>res.map((m,n)=>`<div class="r"><span>${E(m.t)} <small>${E(m.y)}${m.mt==='tv'?' · sorozat':''}</small></span>${btn('pick:'+n,view==='plan'?'+ listára':'+ feladat')}${view==='bots'?btn('go:'+n,'⚡ Most','p')+btn('try:'+n,'Előnézet'):''}</div>`).join('');
const jobLine=j=>[j.stars&&'★'.repeat(j.stars),j.at&&'⏰ '+when(j.at),j.note&&'„'+E(j.note)+'”'].filter(Boolean).join(' · ');

const draftBox=()=>draft?`<div class="box"><b>Előnézet: ${E(draft.t)} (${E(draft.y)})</b><label>Csillag<select id="ds">${opt(STARS.slice(1),draft.s)}</select></label><textarea id="dx" rows="8" maxlength="1800">${E(draft.x)}</textarea><label class="ck"><input type="checkbox" id="dsp" ${draft.spoil?'checked':''}> Spoileres</label>${draft.pics?.length?`<div class="shots">${draft.pics.map((u,n)=>`<button data-k="nopic:${n}" title="Kép kivétele"><img src="${E(u)}" alt=""><i>✕</i></button>`).join('')}</div>`:''}<div class="r">${btn('pub','Közzététel','p')}${btn('retry','Újraírás')}${btn('nodraft','Elvetés')}</div></div>`:'';
const TABS={
prof:b=>`${field('name','Név',b.name,40)}${field('tag','Felhasználónév (@tag)',b.tag,20)}${area('bio','Bemutatkozás',b.bio,150,2)}${field('city','Város',b.city,40)}${field('link','Link',b.link,200)}
<label>Profilkép<input type="file" accept="image/*" data-f="photo"></label>${b.photo?btn('nophoto','Profilkép törlése'):''}
<label>Borítókép<input type="file" accept="image/*" data-f="cover"></label>${b.cover?`<img class="cover" src="${E(b.cover)}" alt="">${btn('nocover','Borítókép törlése')}`:''}
<div class="r">${btn('save','Mentés','p')}</div>`,
style:b=>`${area('style','Hogyan fogalmazzon',b.style,800,5)}
<label>Szigor: <b data-out="strict">${b.strict}</b> <small>(1 megengedő, 5 nagyon kritikus)</small><input type="range" min="1" max="5" data-f="strict" value="${b.strict}"></label>
<label>Hossz<select data-f="len">${opt([[1,'Rövid (40–70 szó)'],[2,'Közepes (90–140 szó)'],[3,'Hosszú (170–240 szó)']],b.len)}</select></label>
${field('likes','Amit szeret',b.likes,200)}${field('avoid','Amit nem szeret',b.avoid,200)}${field('phrase','Saját szófordulat',b.phrase,120)}
${check('on','Aktív (az időzítő dolgoztatja)',b.on)}${check('random','Feladat nélkül is válasszon magának filmet',b.random)}
<label>Saját választásnál legalább ennyi óra teljen el két kritika között<input type="number" min="0" max="720" data-f="every" value="${b.every}"></label>
<div class="r">${btn('save','Mentés','p')}</div>`,
tasks:b=>`${b.queue.map((j,n)=>`<div class="box"><div class="r"><span><b>${n+1}. ${E(j.t)}</b></span>${btn('up:'+n,'↑')}${btn('down:'+n,'↓')}${btn('rm:'+n,'✕')}</div>
<input data-j="${n}" data-jf="note" placeholder="Külön utasítás (pl. a zenéről is írjon)" value="${E(j.note)}" maxlength="300">
<div class="r"><select data-j="${n}" data-jf="stars">${opt(STARS,j.stars)}</select><input type="datetime-local" data-j="${n}" data-jf="at" value="${local(j.at)}"></div>
<div class="r">${btn('now:'+n,'Írja meg most','p')}${btn('see:'+n,'Előnézet')}</div></div>`).join('')||'<p><small>Nincs kiosztott feladat.</small></p>'}
${draftBox()}<h4>⚡ Azonnali kérés vagy új feladat</h4><input id="nn" maxlength="300" placeholder="Mit kérsz tőle? (nem kötelező)" value="${E(fast.note)}"><select id="ns">${opt(STARS,fast.stars)}</select>${search()}<div class="r">${btn('rnd','Írjon most egy általa választott filmről')}</div>`,
posts:()=>posts===null?'<p>Betöltés…</p>':posts.map((p,n)=>`<div class="box"><b>${E(p.t)}</b> <small>${p.ts?when(p.ts):''}${p.edited?' · szerkesztve':''}</small>
<select data-p="${n}" data-pf="s">${opt(STARS.slice(1),p.s)}</select><textarea data-p="${n}" data-pf="x" rows="6" maxlength="1800">${E(p.x)}</textarea>
<label class="ck"><input type="checkbox" data-p="${n}" data-pf="spoil" ${p.spoil?'checked':''}> Spoiler</label>
<div class="r">${btn('ed:'+n,'Mentés','p')}${btn('rw:'+n,'Újraíratás')}${btn('dp:'+n,'Törlés','d')}</div></div>`).join('')||'<p><small>Még nincs bejegyzése.</small></p>'};
function local(t){if(!t)return'';const d=new Date(t);return new Date(t-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)}
const card=(b,i)=>`<section><button class="hd" data-k="o:${i}">${face(b)}<span><b>${E(b.name)}</b><small>${b.on?'aktív':'szünetel'} · szigor ${b.strict}/5 · ${b.queue.length} feladat${dirty.has(i)?' · nincs mentve':''}${b.err?' · ⚠️ hiba':''}</small></span></button>${open===i?`
${b.err?`<p class="err">Utolsó hiba: ${E(b.err)}</p>`:''}<div class="tabs">${[['prof','Profil'],['style','Stílus'],['tasks','Feladatok'],['posts','Bejegyzések']].map(([k,t])=>btn('t:'+k,t,tab===k?'on':'')).join('')}</div>${TABS[tab](b)}`:''}</section>`;
const planView=()=>`<section><h4>1. Mely filmeket?</h4>${plan.films.map((m,n)=>`<div class="r"><span>${n+1}. ${E(m.t)}</span>${btn('unpick:'+n,'✕')}</div>`).join('')||'<small>Keress rá, és tedd a listára sorrendben.</small>'}${search()}
<h4>2. Kik kapják?</h4><div class="chips">${btn('pall','Mindenki',plan.bots.size===bots.length?'on':'')}${bots.map((b,i)=>btn('pb:'+i,E(b.name),plan.bots.has(i)?'on':'')).join('')}</div>
<h4>3. Hogyan? <small>(nem kötelező)</small></h4><label>Külön utasítás<input id="pn" maxlength="300" value="${E(plan.note)}"></label><label>Csillag<select id="ps">${opt(STARS,plan.stars)}</select></label><label>Ne előbb, mint<input type="datetime-local" id="pa" value="${E(plan.at)}"></label>
<div class="r">${btn('assign',`Kiosztás (${plan.films.length} film, ${plan.bots.size} bot)`,'p')}${btn('gonow','⚡ Írják meg most','p')}</div></section>`;
const draw=()=>{const y=el.scrollTop;el.innerHTML=`<header><button data-k="x">✕</button><b>AI botok</b><span></span></header>
<div class="tabs">${btn('v:bots','Botok',view==='bots'?'on':'')}${btn('v:plan','Feladatkiosztás',view==='plan'?'on':'')}</div>
${err?`<p class="err">${E(err)}</p>`:''}${!bots?(err?'':'<p>Betöltés…</p>'):view==='plan'?planView():bots.map(card).join('')+`<div class="r">${btn('syncall','Mind a 10 profil létrehozása / frissítése')}</div>`}
${msg?`<div class="msg" role="status">${E(msg)}</div>`:''}`;el.scrollTop=y};
let tm;const say=m=>{msg=m;draw();clearTimeout(tm);if(!busy)tm=setTimeout(()=>{msg='';el.querySelector('.msg')?.remove()},2600)};

const call=async body=>{const r=await A.call(body);
  if(r.bots)bots=r.bots;
  if(r.bot){const i=body.i;
    // a még nem mentett profilmódosításokat nem írjuk felül
    bots[i]=body.op==='save'||!dirty.has(i)?r.bot:{...bots[i],queue:r.bot.queue,err:r.bot.err,last:r.bot.last};
    if(body.op==='save')dirty.delete(i)}
  return r};
const task=async(fn,ok)=>{busy=true;err='';say('Dolgozom…');let done='';
  try{done=await fn()||ok||''}catch(x){err=x.message}busy=false;say(done)};
const saveQueue=i=>task(()=>call({op:'queue',i,queue:bots[i].queue}).then(()=>''),'Feladatok mentve');
const loadPosts=async i=>{posts=null;draw();try{const r=await A.call({op:'posts',i});if(open===i)posts=r.posts}catch(x){posts=[];err=x.message}draw()};
const job=m=>({id:m.tid,mt:m.mt,t:m.t,note:'',stars:0,at:0});
const preview=(i,j)=>task(async()=>{draft={...(await call({op:'preview',i,job:j})).draft,job:j};return'Elkészült, még nincs közzétéve'});
// profilkép négyzetre vágva, borító arányosan; addig tömörít, amíg belefér
async function picture(file,w,h,max){
  const img=await createImageBitmap(file),k=Math.max(w/img.width,h/img.height),c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(img,(w-img.width*k)/2,(h-img.height*k)/2,img.width*k,img.height*k);
  for(let qu=.85;qu>.2;qu-=.1){const d=c.toDataURL('image/jpeg',qu);if(d.length<=max)return d}
  throw Error('Túl nagy kép, válassz másikat')}

el.oninput=async e=>{const t=e.target,d=t.dataset;
  if(t.id==='bq'){q=t.value;const v=q,r=await A.search(v).catch(()=>[]);if(v===q){res=r;const box=el.querySelector('#br');if(box)box.innerHTML=results()}return}
  if(t.id==='nn')fast.note=t.value;
  if(t.id==='pn')plan.note=t.value;
  if(t.id==='pa')plan.at=t.value;
  if(draft&&t.id==='dx')draft.x=t.value;
  if(d.pf&&d.pf!=='spoil'&&d.pf!=='s')posts[+d.p][d.pf]=t.value;
  if(d.jf==='note')bots[open].queue[+d.j].note=t.value;
  if(d.f&&t.type!=='file'){bots[open][d.f]=t.type==='checkbox'?t.checked:['strict','len','every'].includes(d.f)?+t.value:t.value;dirty.add(open);
    const out=el.querySelector(`[data-out="${d.f}"]`);if(out)out.textContent=t.value}};
el.onchange=async e=>{const t=e.target,d=t.dataset;
  if(t.id==='ns')fast.stars=+t.value;
  if(t.id==='ps')plan.stars=+t.value;
  if(draft&&t.id==='ds')draft.s=+t.value;
  if(draft&&t.id==='dsp')draft.spoil=t.checked;
  if(d.pf==='s')posts[+d.p].s=+t.value;
  if(d.pf==='spoil')posts[+d.p].spoil=t.checked;
  if(d.jf){const j=bots[open].queue[+d.j];j[d.jf]=d.jf==='stars'?+t.value:d.jf==='at'?(t.value?new Date(t.value).getTime():0):t.value;saveQueue(open)}
  if(t.type==='file'&&t.files[0]){const i=open;try{bots[i][d.f]=d.f==='photo'?await picture(t.files[0],400,400,200000):await picture(t.files[0],1100,440,300000);dirty.add(i)}catch(x){err=x.message}draw()}};
el.onclick=async e=>{e.stopPropagation();const b=e.target.closest('[data-k]');if(!b||(busy&&b.dataset.k!=='x'))return;
  const[k,v]=b.dataset.k.split(':'),n=+v,i=open,clear=()=>{res=[];q='';draft=null};
  if(k==='x'){if(dirty.size&&!confirm('Van nem mentett módosítás. Bezárod?'))return;return el.remove()}
  if(k==='v'){view=v;clear()}
  if(k==='o'){open=open===n?-1:n;tab='prof';clear();posts=null}
  if(k==='t'){tab=v;clear();if(v==='posts')return loadPosts(i)}
  if(k==='nophoto'){bots[i].photo='';dirty.add(i)}
  if(k==='nocover'){bots[i].cover='';dirty.add(i)}
  if(k==='save')return task(()=>call({op:'save',i,bot:bots[i]}).then(()=>''),'Mentve');
  if(k==='syncall')return task(async()=>{for(let x=0;x<bots.length;x++){say('Dolgozom…');await call({op:'sync',i:x})}},'Mind a 10 profil kész');
  if(k==='pick'){if(view==='plan'){if(!plan.films.some(f=>f.id===res[n].tid&&f.mt===res[n].mt))plan.films.push(job(res[n]))}
    else{const j=job(res[n]);clear();return task(()=>call({op:'task',i,jobs:[j]}).then(()=>''),'Feladat hozzáadva')}}
  if(k==='go'){const j={...job(res[n]),note:fast.note,stars:fast.stars};
    return task(async()=>{const r=await call({op:'run',i,job:j});clear();fast.note='';fast.stars=0;posts=null;return r.ok})}
  if(k==='gonow'){if(!plan.films.length||!plan.bots.size)return say('Válassz legalább egy filmet és egy botot');
    const total=plan.films.length*plan.bots.size;if(!confirm(`${total} kritika jelenik meg most azonnal. Mehet?`))return;
    return task(async()=>{let ok=0,x=0;const bad=[];for(const b of [...plan.bots])for(const f of plan.films){say(`Írják… ${++x}/${total}`);
        try{await call({op:'run',i:b,job:{...f,note:plan.note,stars:plan.stars}});ok++}catch(e){bad.push(`${bots[b].name} – ${f.t}: ${e.message}`)}}
      if(bad.length)err=bad.join(' · ');else{plan.films=[];plan.note='';plan.stars=0}return`${ok}/${total} kritika kész`})}
  if(k==='try')return preview(i,job(res[n]));
  if(k==='unpick')plan.films.splice(n,1);
  if(k==='pb')plan.bots.has(n)?plan.bots.delete(n):plan.bots.add(n);
  if(k==='pall')plan.bots=new Set(plan.bots.size===bots.length?[]:bots.map((_,x)=>x));
  if(k==='assign'){if(!plan.films.length||!plan.bots.size)return say('Válassz legalább egy filmet és egy botot');
    const at=plan.at?new Date(plan.at).getTime():0,jobs=plan.films.map(f=>({...f,note:plan.note,stars:plan.stars,at}));
    return task(async()=>{const c=plan.bots.size;for(const x of [...plan.bots])await call({op:'task',i:x,jobs});plan.films=[];plan.note='';plan.stars=0;plan.at='';return`Kiosztva ${c} botnak`})}
  if(k==='rm'){bots[i].queue.splice(n,1);return saveQueue(i)}
  if(k==='up'||k==='down'){const a=bots[i].queue,m=n+(k==='up'?-1:1);if(a[m]){[a[n],a[m]]=[a[m],a[n]];return saveQueue(i)}}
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
draw();try{await call({op:'list'})}catch(x){err=x.message}draw()};
document.head.insertAdjacentHTML('beforeend',`<style>#botp{position:fixed;inset:0;z-index:60;overflow-y:auto;background:var(--bg,#111);color:var(--ink,#fff);padding:calc(10px + env(safe-area-inset-top,0px)) 12px 90px}
#botp>*{max-width:640px;margin-left:auto;margin-right:auto}
#botp header,#botp .r{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px}#botp .r>span{flex:1;min-width:0}#botp .r>select,#botp .r>input{flex:1;min-width:0}
#botp section{background:var(--card,#222);border-radius:16px;padding:10px;margin-bottom:8px}#botp .box{border:1px solid var(--line,#444);border-radius:14px;padding:10px;margin-bottom:8px}
#botp label{display:block;margin:8px 0}#botp label.ck{display:flex;gap:8px;align-items:center}#botp input[type=checkbox]{width:20px;height:20px;margin:0;flex:none}#botp small{color:var(--mut,#999)}
#botp button,#botp input,#botp textarea,#botp select{font:inherit;color:inherit;background:var(--bg,#111);border:1px solid var(--line,#444);border-radius:12px;padding:8px 12px}
#botp textarea,#botp select,#botp input:not([type=checkbox]){width:100%;box-sizing:border-box;margin-bottom:6px}
#botp .hd{display:flex;gap:10px;align-items:center;width:100%;border:0;background:none;text-align:left;padding:2px}#botp .hd small{display:block}
#botp .hd img,#botp .hd i{width:40px;height:40px;border-radius:50%;object-fit:cover;flex:none;display:grid;place-items:center;font-style:normal;background:var(--bg,#111)}
#botp .cover{width:100%;border-radius:12px;display:block;margin-bottom:8px}
#botp .shots{display:flex;gap:6px;overflow-x:auto;margin-bottom:8px}#botp .shots button{flex:none;position:relative;padding:0;overflow:hidden}#botp .shots img{display:block;width:96px;height:60px;object-fit:cover}#botp .shots i{position:absolute;right:4px;top:2px;font-style:normal;color:#fff;text-shadow:0 0 4px #000}
#botp .tabs,#botp .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;margin-bottom:8px}#botp .tabs button{flex:1;padding:8px 4px;font-size:14px}
#botp .on,#botp .p{background:var(--ac,#2f6bff);color:#fff;border-color:var(--ac,#2f6bff)}#botp .p{flex:1}#botp .d,#botp .err{color:#e5484d}
#botp button:disabled{opacity:.5}
#botp .msg{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(20px + env(safe-area-inset-bottom,0px));background:var(--ink,#fff);color:var(--bg,#111);padding:10px 18px;border-radius:99px;max-width:88%;width:max-content;text-align:center}</style>`);
