/* plus7.js: hasznos-jelölés, hangos kritika, születésnapok, üzenet-beállítás, kijelentkeztetés mindenhonnan */
{
const {V4,MENU,act,b,page,wait,X,redo,boxes,parts,det,day}=window.X4;
MENU['Fiók']=['Adatvédelem és biztonság','Születésnapok'];
const me=()=>S.user.uid;
const voiceUrl=u=>/^https:\/\/res\.cloudinary\.com\/[\w./-]+$/.test(u||'')?u:'';
const player=u=>`<audio controls preload="none" src="${E(u)}"></audio>`;

/* ── 17: hasznos volt ── */
const counts={};
async function useful(id){if(!counts[id]){const l=(await getDocs(query(collection(db,'useful'),where('rid','==',id)))).docs.map(d=>d.data().uid);counts[id]={n:l.length,on:l.includes(me())}}return counts[id]}
async function paintUseful(){for(const el of document.querySelectorAll('[data-u7]:not([data-ok])')){el.dataset.ok=1;
  try{const c=await useful(el.dataset.v);el.textContent=`👍 Hasznos${c.n?' · '+c.n:''}`;el.classList.toggle('on',c.on)}catch(e){console.warn(e)}}}
act.useful=async id=>{const c=await useful(id),ref=doc(db,'useful',id+'_'+me());
  if(c.on)await deleteDoc(ref);else await setDoc(ref,{uid:me(),rid:id,ts:serverTimestamp()});
  c.on=!c.on;c.n+=c.on?1:-1;document.querySelectorAll('[data-u7]').forEach(x=>{if(x.dataset.v===id)delete x.dataset.ok});await paintUseful()};

/* ── 20: hangos kritika (legfeljebb 30 mp) ── */
let rec,blob,limit30;
boxes.push(k=>{const l=S.reviews.filter(r=>r.tid&&key(r)===k&&r.uid!==me()&&!hidden(r.uid)).slice(0,8);
  const mine=S.reviews.filter(r=>r.uid===me()&&r.tid&&key(r)===k&&voiceUrl(r.voice));
  let h='';
  if(l.length)h+=`<h3>Melyik kritika volt hasznos?</h3>${l.map(r=>`<div class="res"><div style="flex:1"><b>${E(r.a)}</b> · ${+r.s} ★${voiceUrl(r.voice)?player(r.voice):''}</div><button class="chip" data-x4="useful" data-u7 data-v="${E(r.id)}">👍 Hasznos</button></div>`).join('')}`;
  if(canPost())h+=`<h3>Hangos kritika</h3>${mine.map(r=>player(r.voice)).join('')}<div><select id="x7s" aria-label="Csillag"><option value="">★ ?</option>${[1,2,3,4,5].map(n=>`<option value="${n}">${n} ★</option>`).join('')}</select>${b('rec','🎙️ Felvétel (30 mp)')}</div><div id="x7p"></div>`;
  return h});
const stop=()=>{clearTimeout(limit30);if(rec?.state==='recording')rec.stop()};
act.rec=async()=>{const btn=document.querySelector('[data-x4="rec"]');if(rec?.state==='recording')return stop();
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch{return say('A mikrofonhoz nincs engedély')}
  const chunks=[];rec=new MediaRecorder(stream);rec.ondataavailable=e=>chunks.push(e.data);
  rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());blob=new Blob(chunks,{type:rec.mimeType});const p=$('x7p');if(!p)return;
    p.innerHTML=`<audio controls src="${URL.createObjectURL(blob)}"></audio>${b('send','Közzététel',$('x4t').dataset.k,'cta')}`;const x=document.querySelector('[data-x4="rec"]');if(x)x.textContent='🎙️ Újra felveszem'};
  rec.start();btn.textContent='⏹ Leállítás';limit30=setTimeout(stop,30000)};
let sending=false;
act.send=async k=>{const s=+$('x7s').value;if(!s)return say('Adj csillagot is');if(!blob||sending)return;if(mfaBlocked())return mfaDialog();
  if(blob.size>3e6)return say('Túl nagy a felvétel');sending=true;say('Feltöltés…');
  try{const d=new FormData();d.append('file',blob,'voice');d.append('upload_preset',PRESET);
    const up=await(await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/video/upload`,{method:'POST',body:d})).json();if(!voiceUrl(up.secure_url))throw Error('upload');
    const{mt,id}=parts(k),m=item(await det(k),mt);
    await addDoc(collection(db,'reviews'),{uid:me(),a:S.prof.name,tid:id,mt,t:m.t,y:m.y||'',p:m.p||'',g:m.g||'',s,x:'🎙️ Hangos kritika – a film adatlapján hallgathatod meg.',voice:up.secure_url,spoil:false,h:[],m:[],kind:'post',ts:serverTimestamp()});
    blob=null;await loadFeed();watchLikes();redo();say('Közzétéve')}finally{sending=false}};

/* ── 28: születésnapok (csak aki bekapcsolta) ── */
V4['Születésnapok']=async t=>{wait(t);const l=[...S.following].filter(u=>!hidden(u));await ensurePf([...l,me()]);
  const now=new Date();now.setHours(0,0,0,0);
  const up=l.map(u=>{const md=S.pf[u]?.bday;if(!/^\d\d-\d\d$/.test(md||''))return null;const[m,d]=md.split('-').map(Number);let x=new Date(now.getFullYear(),m-1,d);if(x<now)x.setFullYear(x.getFullYear()+1);return{u,x,in:Math.round((x-now)/864e5)}}).filter(x=>x&&x.in<=60).sort((a,c)=>a.in-c.in);
  page(t,`${up.map(o=>`<div class="res"><div style="flex:1"><b>${E(S.pf[o.u].name)}</b><br><small>${o.in?o.in+' nap múlva':'🎂 ma!'} · ${day(o.x)}</small></div>${b('gift','Filmet ajánlok',o.u)}</div>`).join('')||'<p class="meta">A következő 60 napban nincs ismert születésnap. Csak az látszik, aki bekapcsolta.</p>'}`)};
act.gift=u=>{const w=Object.values(S.prof.wl||{}).filter(x=>x.st==='seen').slice(-30);if(!w.length)return say('Előbb jelölj meg látott filmeket');
  page('Születésnapi ajánló',`<p>${E(S.pf[u]?.name||'')} kapja:</p>${w.map(x=>b('giftsend',E(x.t),u+'|'+x.t,'cta alt')).join('')}`)};
act.giftsend=async v=>{const i=v.indexOf('|');await sendTo(v.slice(0,i),{x:`🎂 Boldog születésnapot! Ezt a filmet ajánlom neked: ${v.slice(i+1)}`});say('Elküldve');await V4['Születésnapok']('Születésnapok')};

/* ── 49 és 48: ki írhat, mi látszik, kijelentkeztetés ── */
const DM={all:'Bárki',follow:'Akit követek',none:'Senki (csak a meglévő beszélgetések)'};
V4['Adatvédelem és biztonság']=async t=>{wait(t);await ensurePf([me()]);const p=S.pf[me()]||{},cur=p.dmFrom||'all';
  page(t,`<h3>Ki írhat nekem új üzenetet?</h3><div>${Object.entries(DM).map(([k,v])=>b('dm',(cur===k?'✓ ':'')+v,k)).join('')}</div>
<h3>Születésnap</h3><p class="meta">Ha bekapcsolod, a nap és hónap (évszám nélkül) látható lesz a bejelentkezett felhasználóknak.</p>${b('bday',(p.bday?'✓ Látható':'Rejtve'))}
<h3>Eszközök</h3><p class="meta">Ha elvesztetted a telefonod, vagy gyanús a fiókod. A többi eszköz legfeljebb 1 órán belül esik ki.</p>${b('allout','Kijelentkeztetés minden eszközről','','cta alt')}`)};
const privacy=()=>V4['Adatvédelem és biztonság']('Adatvédelem és biztonság');
act.dm=async v=>{await putPf({dmFrom:v});await privacy()};
act.bday=async()=>{const on=!S.pf[me()]?.bday,bd=S.prof.bd||'';if(on&&!/^\d{4}-\d\d-\d\d$/.test(bd))return say('Előbb add meg a születési dátumod a Beállításokban');
  await putPf({bday:on?bd.slice(5):''});await privacy()};
act.allout=async()=>{if(!confirm('Kijelentkeztetsz minden eszközről, ezt is beleértve?'))return;
  try{await pkCall('/signout-all',{token:await tok()})}catch(e){return say(e.message==='recent'?'Ehhez előbb lépj ki, majd lépj be újra':'Nem sikerült: '+e.message)}
  await signOut(auth);await dropCache();location.reload()};

/* a hírfolyamban: hasznos-gomb és lejátszó */
let raf;new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(!S.user||!inApp())return;
  for(const s of document.querySelectorAll('#app [data-a="share"][data-id]:not([data-v7])')){s.dataset.v7=1;const r=R(s.dataset.id);if(!r)continue;
    if(voiceUrl(r.voice))s.parentElement.insertAdjacentHTML('afterend',player(r.voice));
    if(r.uid!==me())s.insertAdjacentHTML('afterend',`<button class="ghost" data-x4="useful" data-u7 data-v="${E(r.id)}">👍 Hasznos</button>`)}
  paintUseful()})}).observe(document.body,{childList:true,subtree:true});
}
