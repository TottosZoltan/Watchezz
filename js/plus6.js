/* plus6.js: Extrák 3. adag – gyors értékelés, frissítés, közös lista, kérdés, havi klub, klubmeghívó, idézetkvíz.
   Csak a már meglévő gyűjteményeket használja (reviews, rooms, chats). */
{
const {V4,MENU,act,b,page,wait,X,sv,redo,boxes,parts,det}=window.X4;
MENU['Közösen']=['Közös lista barátokkal','Havi filmklub','Klubmeghívó','Saját idézetkvíz'];
const me=()=>S.user.uid;
const friends=async()=>{const l=[...S.following].filter(u=>!hidden(u));await ensurePf(l);return l.map(u=>[u,S.pf[u]?.name||'Ismerős'])};
const rooms=async(...w)=>(await getDocs(query(collection(db,'rooms'),...w))).docs.map(d=>({id:d.id,...d.data()}));
const clubs=async()=>(await rooms(where('open','==',true),limit(50))).filter(r=>r.type==='club');
let busy=false;
const once=async f=>{if(busy)return;busy=true;try{await f()}finally{busy=false}};

/* ── adatlap: gyors értékelés, „megváltozott a véleményem”, kérdés annak, aki látta ── */
const own=k=>S.reviews.filter(r=>r.uid===me()&&r.tid&&key(r)===k).sort((a,c)=>sec(c)-sec(a))[0];
boxes.push(k=>{const o=own(k),seen=[...new Set(S.reviews.filter(r=>r.tid&&key(r)===k&&S.following.has(r.uid)&&!hidden(r.uid)).map(r=>r.uid))];
  let h='';
  if(o)h+=`<h3>Megváltozott a véleményed?</h3><input id="x6u" maxlength="300" placeholder="Írd le egy-két mondatban">${b('upd','Frissítés hozzáadása',o.id)}`;
  else if(canPost())h+=`<h3>Gyors értékelés</h3><div><select id="x6s" aria-label="Csillag"><option value="">★ ?</option>${[1,2,3,4,5].map(n=>`<option value="${n}">${n} ★</option>`).join('')}</select></div><input id="x6x" maxlength="140" placeholder="Egyetlen mondat (mindenki látja)">${b('quick','Közzététel',k)}`;
  if(seen.length)h+=`<h3>Kérdezd meg, aki látta</h3><input id="x6q" maxlength="300" placeholder="Mit kérdeznél? (spoiler nélkül)">${seen.slice(0,5).map(u=>b('ask',E(S.pf[u]?.name||'?'),u+'|'+k)).join('')}`;
  return h});
act.quick=k=>once(async()=>{const s=+$('x6s').value,x=$('x6x').value.trim();if(!s||!x)return say('Kell csillag és egy mondat');if(mfaBlocked())return mfaDialog();
  const{mt,id}=parts(k),m=item(await det(k),mt);
  await addDoc(collection(db,'reviews'),{uid:me(),a:S.prof.name,tid:id,mt,t:m.t,y:m.y||'',p:m.p||'',g:m.g||'',s,x,spoil:false,h:hashes(x),m:await mentions(x),kind:'post',ts:serverTimestamp()});
  await loadFeed();watchLikes();redo();say('Közzétéve')});
act.upd=id=>once(async()=>{const t=$('x6u').value.trim(),r=S.reviews.find(v=>v.id===id);if(!t||!r)return say('Írj pár szót');
  const x=`${r.x||''}\n\n✏️ Frissítés (${new Date().toLocaleDateString('hu-HU')}): ${t}`,o={x,h:hashes(x)};
  await updateDoc(doc(db,'reviews',id),o);Object.assign(r,o);redo();say('Frissítve')});
act.ask=v=>once(async()=>{const[u,k]=v.split('|'),q=$('x6q').value.trim();if(!q)return say('Írd be a kérdést');
  const d=await det(k);await sendTo(u,{x:`❓ ${d.title||d.name}: ${q}`});$('x6q').value='';say('Elküldve')});

/* ── közös „Megnézném” lista (a Közösség szobáiban lehet rá szavazni) ── */
V4['Közös lista barátokkal']=async t=>{wait(t);const f=await friends(),w=Object.values(S.prof.wl||{}).filter(x=>x.st==='want').slice(0,30);
  page(t,!f.length||!w.length?'<p class="meta">Ehhez kell egy követett ismerős és egy film a „Megnézném” listádon.</p>':`<h3>Kikkel?</h3>${f.map(([u,n])=>`<label class="x6c"><input type="checkbox" data-f value="${E(u)}"> ${E(n)}</label>`).join('')}<h3>Mit teszel bele?</h3>${w.map(x=>`<label class="x6c"><input type="checkbox" data-t value="${E(x.t)}" checked> ${E(x.t)}</label>`).join('')}${b('share','Közös lista létrehozása','','cta')}`)};
const picked=a=>[...document.querySelectorAll(`.p2 [${a}]:checked`)].map(c=>c.value);
act.share=()=>once(async()=>{const f=picked('data-f'),l=picked('data-t');if(!f.length||!l.length)return say('Jelölj ki embert és filmet is');
  const r=await addDoc(collection(db,'rooms'),{type:'list',name:`${S.prof.name} közös listája`,uid:me(),m:[me()],open:false,ts:serverTimestamp()});
  await updateDoc(doc(db,'rooms',r.id),{m:[me(),...f]});
  for(const x of l)await addDoc(collection(db,'rooms',r.id,'items'),{uid:me(),x:x.slice(0,200),v:{},ts:serverTimestamp()});
  page('Közös lista barátokkal',`<p>Kész. A barátaid a 👥 Közösség → Szobáim alatt látják, és ♥-vel szavazhatnak.</p>${b('room','Megnyitás',r.id,'cta')}`)});
/* a szobát a Közösség (plus2) rajzolja ki */
act.room=id=>{act.close();const x=document.createElement('button');x.dataset.p='room';x.dataset.v=id;x.hidden=true;document.body.append(x);x.click();x.remove()};

/* ── havi filmklub (az admin indítja) és meghívólink ── */
const month=()=>new Date().toLocaleDateString('hu-HU',{year:'numeric',month:'long'});
V4['Havi filmklub']=async t=>{wait(t);const l=(await clubs()).filter(r=>r.name?.startsWith('🎬 ')&&r.uid===S.adminUid);
  page(t,`${S.admin?`<input id="x6m" maxlength="40" placeholder="A hónap filmje">${b('monthly','Klub indítása erre a hónapra','','cta')}`:''}${l.map(r=>b('room',E(r.name),r.id,'cta alt')).join('')||'<p class="meta">Még nincs havi klub.</p>'}`)};
act.monthly=()=>once(async()=>{const f=$('x6m').value.trim();if(!f||!S.admin)return say('Írd be a film címét');
  await addDoc(collection(db,'rooms'),{type:'club',name:`🎬 ${month()}: ${f}`,uid:me(),m:[me()],open:true,ts:serverTimestamp()});await V4['Havi filmklub']('Havi filmklub')});
V4['Klubmeghívó']=async t=>{wait(t);const l=(await clubs()).filter(r=>r.m?.includes(me()));
  page(t,l.map(r=>b('link','🔗 '+E(r.name),r.id,'cta alt')).join('')||'<p class="meta">Előbb hozz létre vagy nyiss meg egy klubot a 👥 Közösség alatt.</p>')};
act.link=async id=>{const url=location.origin+location.pathname+'#club='+encodeURIComponent(id);
  if(navigator.share)try{await navigator.share({title:'Watchezz klub',url})}catch(e){if(e.name!=='AbortError')throw e}
  else{await navigator.clipboard.writeText(url);say('Link másolva')}};
const invite=location.hash.match(/^#club=([\w.-]+)$/)?.[1];
if(invite){const wt=setInterval(async()=>{if(!S.ready||!S.user||!inApp())return;clearInterval(wt);history.replaceState(null,'',location.pathname+location.search);
  try{const d=await getDoc(doc(db,'rooms',invite));if(d.exists()&&d.data().type==='club'&&d.data().open)act.room(invite);else say('Ez a meghívó már nem él')}catch(e){console.error(e);say('A klub nem nyitható meg')}},1000)}

/* ── saját idézetkvíz ── */
const qs=()=>X().qq||[];
let cur=0;
V4['Saját idézetkvíz']=t=>page(t,`<p class="meta">Írj fel idézeteket vagy kérdéseket, és kérdezd ki magad, vagy küldd el egy barátnak.</p><input id="x6i" maxlength="200" placeholder="Idézet vagy kérdés"><input id="x6a" maxlength="100" placeholder="Válasz (film vagy szereplő)">${b('qadd','Hozzáadás','','cta')}${qs().length?b('qplay','▶️ Kikérdezés','','cta alt'):''}${qs().map((q,i)=>`<div class="res"><div style="flex:1">${E(q.q)}<br><small>${E(q.a)}</small></div>${b('qsend','Küldés',i)}${b('qdel','✕',i)}</div>`).join('')}`);
const quiz=()=>V4['Saját idézetkvíz']('Saját idézetkvíz');
act.qadd=async()=>{const q=$('x6i').value.trim(),a=$('x6a').value.trim();if(!q||!a)return say('Mindkét mező kell');X().qq=[...qs(),{q,a}].slice(-100);quiz();await sv()};
act.qdel=async i=>{X().qq=qs().filter((_,n)=>n!==+i);quiz();await sv()};
act.qplay=()=>{cur=Math.floor(Math.random()*qs().length);page('Saját idézetkvíz',`<h3>${E(qs()[cur].q)}</h3>${b('qshow','Mutasd a választ','','cta')}`)};
act.qshow=()=>page('Saját idézetkvíz',`<h3>${E(qs()[cur].q)}</h3><p class="x4big">${E(qs()[cur].a)}</p>${b('qplay','Következő','','cta')}${b('go','Vissza a kérdésekhez','Saját idézetkvíz','cta alt')}`);
act.qsend=async i=>{const f=await friends();if(!f.length)return say('Előbb kövess valakit');cur=+i;
  page('Saját idézetkvíz',`<p>Kinek küldöd?</p>${f.map(([u,n])=>b('qto',E(n),u,'cta alt')).join('')}`)};
act.qto=u=>once(async()=>{await sendTo(u,{x:`🎲 Kvíz: ${qs()[cur].q} – melyik film vagy ki mondta?`});say('Elküldve');quiz()});
}
